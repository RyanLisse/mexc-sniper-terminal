import { trpc } from '../utils/trpc';
import { useMemo } from 'react';

export function useOrderHistory(
  symbol?: string,
  timeframe: '24h' | '7d' | '30d' | 'all' = '7d'
) {
  const { data, isLoading } = trpc.trading.getOrderHistory.useQuery(
    { symbol, timeframe, limit: 100 },
    {
      // Cache for 30 seconds (historical data doesn't change often)
      staleTime: 30 * 1000,
    }
  );

  // Derive insights from order history
  const insights = useMemo(() => {
    if (!data?.stats) return null;

    const totalOrders = data.stats.totalOrders || 0;
    const filledOrders = data.stats.filledOrders || 0;
    const cancelledOrders = data.stats.cancelledOrders || 0;

    const fillRate = totalOrders > 0 ? (filledOrders / totalOrders) * 100 : 0;
    const cancelRate = totalOrders > 0 ? (cancelledOrders / totalOrders) * 100 : 0;

    return {
      totalOrders,
      fillRate: fillRate.toFixed(2),
      cancelRate: cancelRate.toFixed(2),
      avgLatency: data.stats.avgLatency?.toFixed(2) || 'N/A',
      p95Latency: data.stats.p95Latency?.toFixed(2) || 'N/A',
      p99Latency: data.stats.p99Latency?.toFixed(2) || 'N/A',
    };
  }, [data]);

  return {
    orders: data?.orders ?? [],
    insights,
    isLoading,
  };
}

