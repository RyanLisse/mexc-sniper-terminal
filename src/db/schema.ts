import { sql } from 'drizzle-orm';
import { sqliteTable, text, integer, real, index } from 'drizzle-orm/sqlite-core';

// User configuration
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  mexcApiKey: text('mexc_api_key').notNull(),
  mexcSecretKey: text('mexc_secret_key').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});

// Trading configuration
export const tradingConfig = sqliteTable('trading_config', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  symbol: text('symbol').notNull(),
  maxPositionSize: real('max_position_size').notNull().default(100),
  maxDailyLoss: real('max_daily_loss').notNull().default(50),
  stopLossPercent: real('stop_loss_percent').notNull().default(2),
  takeProfitPercent: real('take_profit_percent').notNull().default(5),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});

// Order history
export const orders = sqliteTable('orders', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  orderId: text('order_id').notNull(),
  symbol: text('symbol').notNull(),
  side: text('side', { enum: ['BUY', 'SELL'] }).notNull(),
  type: text('type', { enum: ['MARKET', 'LIMIT', 'LIMIT_MAKER'] }).notNull(),
  status: text('status', { enum: ['PENDING', 'FILLED', 'PARTIALLY_FILLED', 'CANCELLED', 'REJECTED'] }).notNull(),
  quantity: real('quantity').notNull(),
  price: real('price'),
  executedQuantity: real('executed_quantity').notNull().default(0),
  executedPrice: real('executed_price'),
  commission: real('commission'),
  commissionAsset: text('commission_asset'),
  placementLatencyMs: integer('placement_latency_ms'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  filledAt: integer('filled_at', { mode: 'timestamp' }),
}, (table) => ({
  userIdIdx: index('orders_user_id_idx').on(table.userId),
  symbolIdx: index('orders_symbol_idx').on(table.symbol),
  statusIdx: index('orders_status_idx').on(table.status),
  createdAtIdx: index('orders_created_at_idx').on(table.createdAt),
}));

// Trade executions
export const trades = sqliteTable('trades', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  orderId: text('order_id').notNull().references(() => orders.id),
  tradeId: text('trade_id').notNull(),
  symbol: text('symbol').notNull(),
  side: text('side', { enum: ['BUY', 'SELL'] }).notNull(),
  price: real('price').notNull(),
  quantity: real('quantity').notNull(),
  commission: real('commission').notNull(),
  commissionAsset: text('commission_asset').notNull(),
  realizedPnl: real('realized_pnl'),
  executedAt: integer('executed_at', { mode: 'timestamp' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  userIdIdx: index('trades_user_id_idx').on(table.userId),
  symbolIdx: index('trades_symbol_idx').on(table.symbol),
  executedAtIdx: index('trades_executed_at_idx').on(table.executedAt),
}));

// Positions
export const positions = sqliteTable('positions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  symbol: text('symbol').notNull(),
  side: text('side', { enum: ['LONG', 'SHORT'] }).notNull(),
  entryPrice: real('entry_price').notNull(),
  quantity: real('quantity').notNull(),
  currentPrice: real('current_price'),
  unrealizedPnl: real('unrealized_pnl'),
  realizedPnl: real('realized_pnl').notNull().default(0),
  openedAt: integer('opened_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  closedAt: integer('closed_at', { mode: 'timestamp' }),
}, (table) => ({
  userSymbolIdx: index('positions_user_symbol_idx').on(table.userId, table.symbol),
}));

// Strategy performance
export const strategyPerformance = sqliteTable('strategy_performance', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  strategyName: text('strategy_name').notNull(),
  symbol: text('symbol').notNull(),
  totalTrades: integer('total_trades').notNull().default(0),
  winningTrades: integer('winning_trades').notNull().default(0),
  losingTrades: integer('losing_trades').notNull().default(0),
  totalPnl: real('total_pnl').notNull().default(0),
  winRate: real('win_rate').notNull().default(0),
  avgWin: real('avg_win').notNull().default(0),
  avgLoss: real('avg_loss').notNull().default(0),
  profitFactor: real('profit_factor').notNull().default(0),
  sharpeRatio: real('sharpe_ratio').notNull().default(0),
  maxDrawdown: real('max_drawdown').notNull().default(0),
  avgLatencyMs: real('avg_latency_ms'),
  lastTradeAt: integer('last_trade_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  userStrategyIdx: index('strategy_perf_user_strategy_idx').on(table.userId, table.strategyName),
}));

// Market data snapshots
export const marketSnapshots = sqliteTable('market_snapshots', {
  id: text('id').primaryKey(),
  symbol: text('symbol').notNull(),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
  price: real('price').notNull(),
  bidPrice: real('bid_price').notNull(),
  askPrice: real('ask_price').notNull(),
  bidQuantity: real('bid_quantity').notNull(),
  askQuantity: real('ask_quantity').notNull(),
  volume: real('volume').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (table) => ({
  symbolTimestampIdx: index('snapshots_symbol_timestamp_idx').on(table.symbol, table.timestamp),
}));

// Performance metrics
export const performanceMetrics = sqliteTable('performance_metrics', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  metricType: text('metric_type').notNull(),
  value: real('value').notNull(),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
  metadata: text('metadata', { mode: 'json' }),
}, (table) => ({
  userTypeTimestampIdx: index('metrics_user_type_timestamp_idx').on(
    table.userId,
    table.metricType,
    table.timestamp
  ),
}));

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;

export type Trade = typeof trades.$inferSelect;
export type NewTrade = typeof trades.$inferInsert;

export type Position = typeof positions.$inferSelect;
export type NewPosition = typeof positions.$inferInsert;

export type StrategyPerformance = typeof strategyPerformance.$inferSelect;
export type NewStrategyPerformance = typeof strategyPerformance.$inferInsert;
