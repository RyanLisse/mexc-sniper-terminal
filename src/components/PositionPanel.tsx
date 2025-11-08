import { Box, Text } from '@opentui/react';
import { trpc } from '../utils/trpc';
import { useMemo } from 'react';

export interface PositionPanelProps {
  symbol?: string;
}

export function PositionPanel({ symbol }: PositionPanelProps) {
  const { data, isLoading } = trpc.trading.getPositions.useQuery(
    { symbol },
    { refetchInterval: 5000 }
  );
  
  const summary = useMemo(() => {
    if (!data) return null;
    
    return {
      totalPositions: data.positions.length,
      totalPnl: data.pnl.total,
      realizedPnl: data.pnl.realized,
      unrealizedPnl: data.pnl.unrealized,
    };
  }, [data]);
  
  if (isLoading) {
    return (
      <Box justifyContent="center" alignItems="center" height="100%">
        <Text color="cyan">Loading positions...</Text>
      </Box>
    );
  }
  
  return (
    <Box flexDirection="column" borderStyle="round" borderColor="magenta" height="100%">
      <Text bold color="magenta" paddingX={1}>
        POSITIONS
      </Text>
      
      <Box flexDirection="column" paddingX={1} gap={1}>
        {summary && (
          <>
            <Box justifyContent="space-between">
              <Text>Total P&L:</Text>
              <Text 
                bold 
                color={summary.totalPnl >= 0 ? 'green' : 'red'}
              >
                ${summary.totalPnl.toFixed(2)}
              </Text>
            </Box>
            
            <Box justifyContent="space-between">
              <Text>Realized:</Text>
              <Text color={summary.realizedPnl >= 0 ? 'green' : 'red'}>
                ${summary.realizedPnl.toFixed(2)}
              </Text>
            </Box>
            
            <Box justifyContent="space-between">
              <Text>Unrealized:</Text>
              <Text color={summary.unrealizedPnl >= 0 ? 'green' : 'red'}>
                ${summary.unrealizedPnl.toFixed(2)}
              </Text>
            </Box>
            
            <Box marginTop={1}>
              <Text bold>Open Positions ({summary.totalPositions})</Text>
            </Box>
          </>
        )}
        
        {data?.positions.map(position => (
          <Box 
            key={position.id} 
            flexDirection="column" 
            borderStyle="single" 
            padding={1}
          >
            <Box justifyContent="space-between">
              <Text bold color={position.side === 'LONG' ? 'green' : 'red'}>
                {position.side} {position.symbol}
              </Text>
              <Text>
                {position.quantity.toFixed(4)}
              </Text>
            </Box>
            
            <Box justifyContent="space-between">
              <Text>Entry:</Text>
              <Text>${position.entryPrice.toFixed(2)}</Text>
            </Box>
            
            <Box justifyContent="space-between">
              <Text>Current:</Text>
              <Text>${position.currentPrice?.toFixed(2) || 'N/A'}</Text>
            </Box>
            
            <Box justifyContent="space-between">
              <Text>P&L:</Text>
              <Text color={(position.unrealizedPnl || 0) >= 0 ? 'green' : 'red'}>
                ${(position.unrealizedPnl || 0).toFixed(2)}
              </Text>
            </Box>
          </Box>
        ))}
        
        {data?.positions.length === 0 && (
          <Box justifyContent="center" marginTop={2}>
            <Text color="gray">No open positions</Text>
          </Box>
        )}
      </Box>
    </Box>
  );
}
