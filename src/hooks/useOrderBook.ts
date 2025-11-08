import { useMemo } from 'react';
import { trpc } from '../utils/trpc';

export interface OrderBookSnapshot {
  bids: Array<{ price: number; quantity: number }>;
  asks: Array<{ price: number; quantity: number }>;
}

export function useOrderBook(symbol: string, levels = 20) {
  // TODO: Implement actual query when MEXC client is integrated
  const { data: snapshot, isLoading } = trpc.market.getTicker.useQuery(
    { symbol },
    {
      staleTime: 1000,
      refetchInterval: 1000,
    }
  );
  
  // Derived state - NO useEffect needed!
  const bbo = useMemo(() => {
    if (!snapshot) return null;
    
    // Mock data for now
    const bid = snapshot.price * 0.9999;
    const ask = snapshot.price * 1.0001;
    const spread = ask - bid;
    const spreadPercent = (spread / bid) * 100;
    
    return { bid, ask, spread, spreadPercent };
  }, [snapshot]);
  
  // Mock orderbook data
  const mockOrderBook: OrderBookSnapshot = {
    bids: Array.from({ length: levels }, (_, i) => ({
      price: (snapshot?.price || 50000) * (1 - (i * 0.0001)),
      quantity: Math.random() * 10,
    })),
    asks: Array.from({ length: levels }, (_, i) => ({
      price: (snapshot?.price || 50000) * (1 + (i * 0.0001)),
      quantity: Math.random() * 10,
    })),
  };
  
  return {
    snapshot: mockOrderBook,
    bbo,
    isLoading,
  };
}
