import { Box } from '@opentui/react';
import { OrderBook } from './OrderBook';
import { TradingPanel } from './TradingPanel';
import { PositionPanel } from './PositionPanel';

export interface DashboardProps {
  symbol: string;
}

export function Dashboard({ symbol }: DashboardProps) {
  return (
    <Box flexGrow={1} flexDirection="row" gap={1} padding={1}>
      <Box width="40%">
        <OrderBook symbol={symbol} />
      </Box>
      
      <Box width="35%">
        <PositionPanel symbol={symbol} />
      </Box>
      
      <Box width="25%">
        <TradingPanel symbol={symbol} />
      </Box>
    </Box>
  );
}
