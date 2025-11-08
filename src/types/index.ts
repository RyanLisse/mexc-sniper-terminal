// Common types used throughout the application

export type OrderSide = 'BUY' | 'SELL';
export type OrderType = 'MARKET' | 'LIMIT' | 'LIMIT_MAKER';
export type OrderStatus = 'PENDING' | 'FILLED' | 'PARTIALLY_FILLED' | 'CANCELLED' | 'REJECTED';
export type PositionSide = 'LONG' | 'SHORT';
export type TradingMode = 'paper' | 'live';

export interface MarketTicker {
  symbol: string;
  price: number;
  change24h: number;
  volume24h: number;
  high24h: number;
  low24h: number;
}

export interface PriceLevel {
  price: number;
  quantity: number;
  orders?: number;
}

export interface OrderBookSnapshot {
  symbol: string;
  bids: PriceLevel[];
  asks: PriceLevel[];
  timestamp: number;
}

export interface BBO {
  bid: number;
  ask: number;
  spread: number;
  spreadPercent: number;
}

export interface OrderRequest {
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  price?: number;
}

export interface PerformanceMetrics {
  orderLatencyP50?: number;
  orderLatencyP95?: number;
  orderLatencyP99?: number;
  wsLatency?: number;
  messagesPerSecond?: number;
  memoryUsage?: number;
}

export interface StrategyStats {
  strategyName: string;
  totalTrades: number;
  winRate: number;
  profitFactor: number;
  totalPnl: number;
  avgLatency?: number;
}

export interface PnLSummary {
  realized: number;
  unrealized: number;
  total: number;
}
