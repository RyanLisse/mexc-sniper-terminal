import { trpc } from '../utils/trpc';
import { useMemo } from 'react';

export function useStrategyPerformance(strategyName?: string) {
  const { data: performance, isLoading } = trpc.trading.getStrategyPerformance.useQuery(
    { strategyName },
    {
      // Cache strategy performance for 1 minute
      staleTime: 60 * 1000,
    }
  );

  // Find best performing strategy
  const bestStrategy = useMemo(() => {
    if (!performance || performance.length === 0) return null;

    return performance.reduce((best, current) =>
      (current.profitFactor || 0) > (best.profitFactor || 0) ? current : best
    );
  }, [performance]);

  return {
    performance: performance ?? [],
    bestStrategy,
    isLoading,
  };
}

