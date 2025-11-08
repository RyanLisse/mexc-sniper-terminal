import { Box, Text } from '@opentui/react';
import { useStrategyPerformance } from '../hooks/useStrategyPerformance';
import { useOrderHistory } from '../hooks/useOrderHistory';
import { usePositions } from '../hooks/usePositions';

export function PerformanceDashboard() {
  const { performance } = useStrategyPerformance();
  const { insights: orderInsights } = useOrderHistory(undefined, '7d');
  const { summary: positionSummary } = usePositions();

  return (
    <Box flexDirection="column" borderStyle="round" borderColor="cyan">
      <Text bold color="cyan" paddingX={1}>
        PERFORMANCE DASHBOARD
      </Text>

      <Box flexDirection="row" gap={2} paddingX={1}>
        {/* P&L Summary */}
        <Box flexDirection="column" width="33%">
          <Text bold color="yellow">
            P&L Summary
          </Text>
          <MetricRow
            label="Total P&L"
            value={`$${positionSummary?.totalPnl.toFixed(2) ?? '0.00'}`}
            color={positionSummary && positionSummary.totalPnl > 0 ? 'green' : 'red'}
          />
          <MetricRow
            label="Realized"
            value={`$${positionSummary?.realizedPnl.toFixed(2) ?? '0.00'}`}
          />
          <MetricRow
            label="Unrealized"
            value={`$${positionSummary?.unrealizedPnl.toFixed(2) ?? '0.00'}`}
          />
        </Box>

        {/* Order Stats */}
        <Box flexDirection="column" width="33%">
          <Text bold color="yellow">
            Order Statistics
          </Text>
          <MetricRow label="Total Orders" value={orderInsights?.totalOrders ?? '0'} />
          <MetricRow label="Fill Rate" value={`${orderInsights?.fillRate ?? '0'}%`} />
          <MetricRow label="P95 Latency" value={`${orderInsights?.p95Latency ?? 'N/A'}ms`} />
        </Box>

        {/* Strategy Performance */}
        <Box flexDirection="column" width="33%">
          <Text bold color="yellow">
            Top Strategy
          </Text>
          {performance.length > 0 && (
            <>
              <MetricRow
                label="Win Rate"
                value={`${performance[0].winRate.toFixed(2)}%`}
              />
              <MetricRow
                label="Profit Factor"
                value={performance[0].profitFactor.toFixed(2)}
              />
              <MetricRow label="Total Trades" value={performance[0].totalTrades} />
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
}

function MetricRow({
  label,
  value,
  color = 'white',
}: {
  label: string;
  value: string | number;
  color?: string;
}) {
  return (
    <Box justifyContent="space-between">
      <Text>{label}:</Text>
      <Text bold color={color}>
        {value}
      </Text>
    </Box>
  );
}

