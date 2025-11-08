import { z } from 'zod';
import { router, trackedProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';

export const tradingRouter = router({
  // Place order with database persistence
  placeOrder: trackedProcedure
    .input(z.object({
      symbol: z.string(),
      side: z.enum(['BUY', 'SELL']),
      type: z.enum(['MARKET', 'LIMIT', 'LIMIT_MAKER']),
      quantity: z.number().positive(),
      price: z.number().positive().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const startTime = performance.now();
      
      try {
        // Get merged config (file + database, database takes precedence)
        const tradingConfig = await ctx.getTradingConfig(input.symbol);
        const executionConfig = await ctx.getExecutionConfig();

        // Validate trading config is enabled
        if (!tradingConfig.enabled) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: `Trading is disabled for symbol ${input.symbol}`,
          });
        }

        // Calculate order value in USDT
        const orderValue = input.price 
          ? input.quantity * input.price 
          : 0; // For market orders, we'd need current price from orderbook

        // Validate max position size
        if (orderValue > 0 && orderValue > tradingConfig.maxPositionSize) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: `Order value ${orderValue.toFixed(2)} USDT exceeds max position size ${tradingConfig.maxPositionSize} USDT`,
          });
        }

        // Check daily loss limit
        const dailyPnl = await ctx.repositories.positions.getDailyPnl(
          ctx.userId,
          input.symbol
        );
        if (dailyPnl <= -tradingConfig.maxDailyLoss) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: `Daily loss limit reached. Current daily P&L: ${dailyPnl.toFixed(2)} USDT, Limit: ${tradingConfig.maxDailyLoss} USDT`,
          });
        }

        // Validate order type matches execution config (if enforced)
        // Note: This is a soft check - you may want to allow overrides
        if (input.type !== executionConfig.orderType) {
          // Log warning but don't block - allows flexibility
          console.warn(
            `Order type ${input.type} does not match config orderType ${executionConfig.orderType}`
          );
        }

        // Place order on MEXC
        const mexcOrder = await ctx.mexcClient.placeOrder({
          symbol: input.symbol,
          side: input.side,
          type: input.type,
          quantity: input.quantity,
          price: input.price,
        });
        
        const latency = performance.now() - startTime;
        
        // Update metrics
        ctx.metrics.histogram('order_placement_ms', latency, {
          symbol: input.symbol,
          side: input.side,
        });
        ctx.metrics.counter('orders_placed_total').inc({ symbol: input.symbol, side: input.side });
        
        // Log
        ctx.logger.info(
          { symbol: input.symbol, side: input.side, quantity: input.quantity, latency },
          'Order placed successfully'
        );

        // Check latency against target and alert threshold
        if (latency > executionConfig.alertThreshold) {
          console.error(
            `Order placement latency ${latency.toFixed(2)}ms exceeds alert threshold ${executionConfig.alertThreshold}ms`
          );
        } else if (latency > executionConfig.targetLatency) {
          console.warn(
            `Order placement latency ${latency.toFixed(2)}ms exceeds target ${executionConfig.targetLatency}ms`
          );
        }
        
        // Persist to database
        const dbOrder = await ctx.repositories.orders.createOrder({
          userId: ctx.userId,
          orderId: mexcOrder.orderId,
          symbol: input.symbol,
          side: input.side,
          type: input.type,
          status: mexcOrder.status,
          quantity: input.quantity,
          price: input.price,
          executedQuantity: mexcOrder.executedQuantity,
          placementLatencyMs: latency,
        });
        
        return {
          success: true,
          order: dbOrder,
          latency,
        };
      } catch (error) {
        ctx.metrics.counter('order_errors_total').inc();
        ctx.logger.error({ error, input }, 'Failed to place order');
        
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error instanceof Error ? error.message : 'Failed to place order',
        });
      }
    }),
  
  // Get order history
  getOrderHistory: trackedProcedure
    .input(z.object({
      symbol: z.string().optional(),
      limit: z.number().min(1).max(1000).default(100),
      timeframe: z.enum(['24h', '7d', '30d', 'all']).default('7d'),
    }))
    .query(async ({ input, ctx }) => {
      const orders = await ctx.repositories.orders.getOrderHistory(
        ctx.userId,
        input.symbol,
        input.limit
      );
      
      const stats = await ctx.repositories.orders.getOrderStats(
        ctx.userId,
        input.timeframe
      );
      
      return { orders, stats };
    }),
  
  // Get open orders
  getOpenOrders: trackedProcedure
    .input(z.object({
      symbol: z.string().optional(),
    }))
    .query(async ({ input, ctx }) => {
      return ctx.repositories.orders.getOpenOrders(ctx.userId, input.symbol);
    }),
  
  // Get positions
  getPositions: trackedProcedure
    .input(z.object({
      symbol: z.string().optional(),
    }))
    .query(async ({ input, ctx }) => {
      const positions = await ctx.repositories.positions.getOpenPositions(
        ctx.userId,
        input.symbol
      );
      
      const pnl = await ctx.repositories.positions.getTotalPnl(
        ctx.userId,
        input.symbol
      );
      
      return { positions, pnl };
    }),
  
  // Get strategy performance
  getStrategyPerformance: trackedProcedure
    .input(z.object({
      strategyName: z.string().optional(),
    }))
    .query(async ({ input, ctx }) => {
      return ctx.repositories.performance.getPerformance(
        ctx.userId,
        input.strategyName
      );
    }),
  
  // Cancel order
  cancelOrder: trackedProcedure
    .input(z.object({
      symbol: z.string(),
      orderId: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      // Cancel order on MEXC
      await ctx.mexcClient.cancelOrder(input.symbol, input.orderId);
      
      // Update database
      const updated = await ctx.repositories.orders.updateOrderStatus(
        input.orderId,
        'CANCELLED'
      );
      
      ctx.logger.info(
        { orderId: input.orderId, symbol: input.symbol },
        'Order cancelled successfully'
      );
      
      return { success: true, order: updated };
    }),
});
