import { trpc } from '../utils/trpc';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

export function useTrading(symbol: string) {
  const queryClient = useQueryClient();
  const utils = trpc.useUtils();
  
  // Place order mutation with optimistic update
  const placeOrder = trpc.trading.placeOrder.useMutation({
    onMutate: async (newOrder) => {
      await utils.trading.getOpenOrders.cancel();
      
      const previousOrders = utils.trading.getOpenOrders.getData({ symbol });
      
      utils.trading.getOpenOrders.setData({ symbol }, (old) => [
        ...(old ?? []),
        {
          id: 'pending-' + Date.now(),
          userId: 'default-user',
          orderId: 'pending',
          ...newOrder,
          status: 'PENDING' as const,
          executedQuantity: 0,
          commission: null,
          commissionAsset: null,
          placementLatencyMs: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          filledAt: null,
        },
      ]);
      
      return { previousOrders };
    },
    onError: (err, newOrder, context) => {
      utils.trading.getOpenOrders.setData({ symbol }, context?.previousOrders);
    },
    onSuccess: () => {
      utils.trading.getOpenOrders.invalidate({ symbol });
    },
  });
  
  // Cancel order mutation
  const cancelOrder = trpc.trading.cancelOrder.useMutation({
    onMutate: async (variables) => {
      await utils.trading.getOpenOrders.cancel();
      
      const previousOrders = utils.trading.getOpenOrders.getData({ symbol });
      
      utils.trading.getOpenOrders.setData({ symbol }, (old) =>
        old?.filter(order => order.orderId !== variables.orderId)
      );
      
      return { previousOrders };
    },
    onError: (err, variables, context) => {
      utils.trading.getOpenOrders.setData({ symbol }, context?.previousOrders);
    },
    onSuccess: () => {
      utils.trading.getOpenOrders.invalidate({ symbol });
    },
  });
  
  // Get open orders
  const { data: openOrders = [] } = trpc.trading.getOpenOrders.useQuery(
    { symbol },
    {
      refetchInterval: 5000,
    }
  );
  
  return {
    openOrders,
    placeOrder: useCallback((params: Parameters<typeof placeOrder.mutate>[0]) => {
      placeOrder.mutate(params);
    }, [placeOrder]),
    cancelOrder: useCallback((orderId: string) => {
      cancelOrder.mutate({ symbol, orderId });
    }, [cancelOrder, symbol]),
    isPlacingOrder: placeOrder.isLoading,
    orderLatency: placeOrder.data?.latency,
  };
}
