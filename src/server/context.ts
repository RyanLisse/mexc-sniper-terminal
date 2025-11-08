import type { Database } from '../db/client';
import { db } from '../db/client';
import { OrdersRepository } from '../db/repositories/orders.repository';
import { PositionsRepository } from '../db/repositories/positions.repository';
import { StrategyPerformanceRepository } from '../db/repositories/strategy-performance.repository';
import { ConfigRepository } from '../db/repositories/config.repository';
import type { TradingConfig, ExecutionConfig } from '../utils/config';
import type { Logger } from '../observability/logger';
import type { MetricsCollector } from '../observability/metrics';
import type { MEXCClient } from '../data/mexc/client';
import { createLogger } from '../observability/logger';
import { getMetrics } from '../observability/metrics';
import { getMexcClient } from '../data/mexc/client';

export interface Context {
  db: Database;
  repositories: {
    orders: OrdersRepository;
    positions: PositionsRepository;
    performance: StrategyPerformanceRepository;
    config: ConfigRepository;
  };
  userId: string;
  logger: Logger;
  metrics: MetricsCollector;
  mexcClient: MEXCClient;
  /**
   * Get merged trading config for a symbol (file config + database, database takes precedence)
   */
  getTradingConfig: (symbol: string) => Promise<TradingConfig & { enabled: boolean }>;
  /**
   * Get merged execution config (file config + database, database takes precedence)
   */
  getExecutionConfig: () => Promise<ExecutionConfig>;
}

export async function createContext(): Promise<Context> {
  const configRepo = new ConfigRepository();
  const userId = process.env.USER_ID || 'default-user';

  return {
    db,
    repositories: {
      orders: new OrdersRepository(),
      positions: new PositionsRepository(),
      performance: new StrategyPerformanceRepository(),
      config: configRepo,
    },
    userId,
    logger: createLogger('trpc'),
    metrics: getMetrics(),
    mexcClient: getMexcClient(),
    getTradingConfig: (symbol: string) => configRepo.getTradingConfig(userId, symbol),
    getExecutionConfig: () => configRepo.getExecutionConfig(userId),
  };
}
