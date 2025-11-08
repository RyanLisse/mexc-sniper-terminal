import { z } from 'zod';
import { router, trackedProcedure } from '../trpc';

export const marketRouter = router({
  // Get ticker data
  getTicker: trackedProcedure
    .input(z.object({
      symbol: z.string(),
    }))
    .query(async ({ input, ctx }) => {
      const ticker = await ctx.mexcClient.getTicker(input.symbol);
      return {
        symbol: ticker.symbol,
        price: ticker.lastPrice,
        change24h: ticker.change24h,
        volume24h: ticker.volume24h,
        high24h: ticker.high24h,
        low24h: ticker.low24h,
      };
    }),
  
  // Get symbols
  getSymbols: trackedProcedure
    .input(z.object({
      vcoinId: z.string().optional(),
      status: z.enum(['TRADING', 'ALL']).default('TRADING'),
    }))
    .query(async ({ input, ctx }) => {
      return ctx.mexcClient.getSymbols(input.vcoinId, input.status);
    }),
  
  // Get calendar listings
  getCalendar: trackedProcedure
    .query(async ({ ctx }) => {
      return ctx.mexcClient.getCalendar();
    }),
});
