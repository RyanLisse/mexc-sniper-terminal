import { Box, Text, useInput } from '@opentui/react';
import { useTrading } from '../hooks/useTrading';
import { useState, useCallback } from 'react';

export interface TradingPanelProps {
  symbol: string;
}

export function TradingPanel({ symbol }: TradingPanelProps) {
  const { placeOrder, cancelOrder, openOrders, isPlacingOrder, orderLatency } = 
    useTrading(symbol);
  
  const [quantity, setQuantity] = useState(0.01);
  
  // Event handlers - the React way!
  const handleBuyMarket = useCallback(() => {
    placeOrder({
      symbol,
      side: 'BUY',
      type: 'MARKET',
      quantity,
    });
  }, [placeOrder, symbol, quantity]);
  
  const handleSellMarket = useCallback(() => {
    placeOrder({
      symbol,
      side: 'SELL',
      type: 'MARKET',
      quantity,
    });
  }, [placeOrder, symbol, quantity]);
  
  const handleCancelAll = useCallback(() => {
    openOrders.forEach(order => {
      cancelOrder(order.orderId);
    });
  }, [cancelOrder, openOrders]);
  
  // Keyboard input
  useInput((input, key) => {
    if (input === 'b' || input === 'B') handleBuyMarket();
    if (input === 's' || input === 'S') handleSellMarket();
    if (input === 'c' || input === 'C') handleCancelAll();
    
    if (key.upArrow) setQuantity(q => q + 0.01);
    if (key.downArrow) setQuantity(q => Math.max(0.01, q - 0.01));
  });
  
  return (
    <Box flexDirection="column" borderStyle="round" borderColor="yellow" height="100%">
      <Text bold color="yellow" paddingX={1}>
        TRADING PANEL
      </Text>
      
      <Box flexDirection="column" paddingX={1} gap={1}>
        {orderLatency && (
          <Box>
            <Text color="cyan">Last: {orderLatency.toFixed(2)}ms</Text>
          </Box>
        )}
        
        <Box justifyContent="space-between">
          <Text>Quantity:</Text>
          <Text bold color="cyan">
            {quantity.toFixed(4)}
          </Text>
        </Box>
        
        <Box flexDirection="column" gap={1}>
          <ActionButton
            hotkey="B"
            label="Market Buy"
            color="green"
            loading={isPlacingOrder}
          />
          
          <ActionButton
            hotkey="S"
            label="Market Sell"
            color="red"
            loading={isPlacingOrder}
          />
          
          <ActionButton
            hotkey="C"
            label="Cancel All"
            color="yellow"
          />
        </Box>
        
        <Box flexDirection="column" marginTop={1}>
          <Text bold>Open Orders ({openOrders.length})</Text>
          {openOrders.slice(0, 5).map(order => (
            <Box key={order.id} justifyContent="space-between">
              <Text color={order.side === 'BUY' ? 'green' : 'red'}>
                {order.side}
              </Text>
              <Text>{order.quantity.toFixed(4)}</Text>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

function ActionButton({
  hotkey,
  label,
  color,
  loading,
}: {
  hotkey: string;
  label: string;
  color: string;
  loading?: boolean;
}) {
  return (
    <Box gap={2}>
      <Text bold color={color}>
        [{hotkey}]
      </Text>
      <Text>{label}</Text>
      {loading && <Text color="cyan">...</Text>}
    </Box>
  );
}
