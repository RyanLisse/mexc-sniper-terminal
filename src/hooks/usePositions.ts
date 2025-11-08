import { trpc } from '../utils/trpc';
import { useMemo } from 'react';

export function usePositions(symbol?: string) {
  const { data, isLoading } = trpc.trading.getPositions.useQuery(
    { symbol },
    {
      // Refetch positions every 5 seconds
      refetchInterval: 5000,
      staleTime: 3000,
    }
  );

  // Derive position summary
  const summary = useMemo(() => {
    if (!data) return null;

    const longPositions = data.positions.filter((p) => p.side === 'LONG');
    const shortPositions = data.positions.filter((p) => p.side === 'SHORT');

    return {
      totalPositions: data.positions.length,
      longCount: longPositions.length,
      shortCount: shortPositions.length,
      totalPnl: data.pnl.total,
      realizedPnl: data.pnl.realized,
      unrealizedPnl: data.pnl.unrealized,
    };
  }, [data]);

  return {
    positions: data?.positions ?? [],
    summary,
    isLoading,
  };
}

