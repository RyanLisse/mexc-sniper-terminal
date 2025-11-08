import { eq, and } from 'drizzle-orm';
import { db } from '../client';
import { tradingConfig } from '../schema';
import { config, type TradingConfig, type ExecutionConfig } from '../../utils/config';

type MergedTradingConfig = TradingConfig & {
  enabled: boolean;
};

type MergedExecutionConfig = ExecutionConfig;

/**
 * Repository for managing configuration with database merge
 * Database values take precedence over file config
 */
export class ConfigRepository {
  private tradingCache = new Map<string, MergedTradingConfig>();
  private executionCache = new Map<string, MergedExecutionConfig>();

  /**
   * Get trading config for a user and symbol
   * Merges file config with database config (database takes precedence)
   */
  async getTradingConfig(
    userId: string,
    symbol: string
  ): Promise<MergedTradingConfig> {
    const cacheKey = `${userId}:${symbol}`;

    // Check cache
    if (this.tradingCache.has(cacheKey)) {
      return this.tradingCache.get(cacheKey)!;
    }

    // Get database config
    const dbConfig = await db.query.tradingConfig.findFirst({
      where: and(
        eq(tradingConfig.userId, userId),
        eq(tradingConfig.symbol, symbol)
      ),
    });

    // Merge: database values override file config
    const merged: MergedTradingConfig = {
      ...config.trading,
      enabled: true,
      ...(dbConfig && {
        maxPositionSize: dbConfig.maxPositionSize,
        maxDailyLoss: dbConfig.maxDailyLoss,
        stopLossPercent: dbConfig.stopLossPercent,
        takeProfitPercent: dbConfig.takeProfitPercent,
        enabled: dbConfig.enabled,
      }),
    };

    // Cache result
    this.tradingCache.set(cacheKey, merged);

    return merged;
  }

  /**
   * Get execution config for a user
   * Currently only file config, but can be extended for per-user execution settings
   */
  async getExecutionConfig(userId: string): Promise<MergedExecutionConfig> {
    // Check cache
    if (this.executionCache.has(userId)) {
      return this.executionCache.get(userId)!;
    }

    // For now, return file config
    // Can be extended to fetch from database if needed
    const merged: MergedExecutionConfig = {
      ...config.execution,
    };

    // Cache result
    this.executionCache.set(userId, merged);

    return merged;
  }

  /**
   * Clear cache for a user/symbol (useful after config updates)
   */
  clearCache(userId: string, symbol?: string): void {
    if (symbol) {
      this.tradingCache.delete(`${userId}:${symbol}`);
    } else {
      // Clear all entries for this user
      for (const key of this.tradingCache.keys()) {
        if (key.startsWith(`${userId}:`)) {
          this.tradingCache.delete(key);
        }
      }
    }
    this.executionCache.delete(userId);
  }

  /**
   * Clear all caches
   */
  clearAllCache(): void {
    this.tradingCache.clear();
    this.executionCache.clear();
  }
}

