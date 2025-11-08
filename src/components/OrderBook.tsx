import { Box, Text } from '@opentui/react';
import { useOrderBook } from '../hooks/useOrderBook';
import { memo } from 'react';

export interface OrderBookProps {
  symbol: string;
}

export const OrderBook = memo(function OrderBook({ symbol }: OrderBookProps) {
  const { snapshot, bbo, isLoading } = useOrderBook(symbol);
  
  if (isLoading) {
    return (
      <Box justifyContent="center" alignItems="center" height="100%">
        <Text color="cyan">Loading orderbook...</Text>
      </Box>
    );
  }
  
  if (!snapshot || !bbo) {
    return (
      <Box justifyContent="center" alignItems="center" height="100%">
        <Text color="red">No orderbook data</Text>
      </Box>
    );
  }
  
  return (
    <Box flexDirection="column" borderStyle="round" borderColor="cyan" height="100%">
      <Box justifyContent="space-between" paddingX={1}>
        <Text bold color="cyan">
          ORDER BOOK - {symbol}
        </Text>
        <Text color="yellow">
          Spread: {bbo.spread.toFixed(4)} ({bbo.spreadPercent.toFixed(2)}%)
        </Text>
      </Box>
      
      {/* Asks (reversed) */}
      <Box flexDirection="column-reverse" height={15}>
        {snapshot.asks.slice(0, 15).map((level, i) => (
          <PriceLevel
            key={`ask-${i}`}
            level={level}
            side="ask"
            maxQuantity={snapshot.asks[0].quantity}
          />
        ))}
      </Box>
      
      {/* Spread indicator */}
      <Box justifyContent="center" paddingY={1}>
        <Text bold color="yellow">
          ━━━━━━━━━━━━━━━━━━━━
        </Text>
      </Box>
      
      {/* Bids */}
      <Box flexDirection="column" height={15}>
        {snapshot.bids.slice(0, 15).map((level, i) => (
          <PriceLevel
            key={`bid-${i}`}
            level={level}
            side="bid"
            maxQuantity={snapshot.bids[0].quantity}
          />
        ))}
      </Box>
    </Box>
  );
});

const PriceLevel = memo(function PriceLevel({
  level,
  side,
  maxQuantity,
}: {
  level: { price: number; quantity: number };
  side: 'bid' | 'ask';
  maxQuantity: number;
}) {
  const color = side === 'bid' ? 'green' : 'red';
  const barWidth = Math.floor((level.quantity / maxQuantity) * 15);
  
  return (
    <Box justifyContent="space-between" paddingX={1}>
      <Text color={color} dimColor={false}>
        {level.price.toFixed(2)}
      </Text>
      <Text color="white">{level.quantity.toFixed(4)}</Text>
      <Text color={color}>{"█".repeat(barWidth)}</Text>
    </Box>
  );
});
