import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';
import { config, type Config } from '../../../src/utils/config';
import { ConfigRepository } from '../../../src/db/repositories/config.repository';
import { db } from '../../../src/db/client';
import { tradingConfig } from '../../../src/db/schema';

// Mock the config files
vi.mock('fs', () => ({
  readFileSync: vi.fn(),
}));

describe('Config System', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Config Loading', () => {
    it('should load and validate trading config', () => {
      const tradingRaw = {
        mode: 'paper',
        maxPositionSize: 100,
        maxDailyLoss: 50,
        stopLossPercent: 2,
        takeProfitPercent: 5,
        defaultSymbols: ['BTCUSDT', 'ETHUSDT'],
      };

      vi.mocked(readFileSync).mockImplementation((path: string) => {
        if (path.includes('trading.json')) {
          return JSON.stringify(tradingRaw);
        }
        if (path.includes('execution.json')) {
          return JSON.stringify({
            orderType: 'LIMIT_MAKER',
            timeInForce: 'GTC',
            targetLatency: 50,
            alertThreshold: 100,
          });
        }
        if (path.includes('monitoring.json')) {
          return JSON.stringify({
            metricsPort: 9090,
            healthCheckPort: 8080,
            logLevel: 'info',
            enableMetricsPersistence: true,
          });
        }
        if (path.includes('performance.json')) {
          return JSON.stringify({
            circuitBreakerThreshold: 5,
            retryAttempts: 3,
            retryDelay: 1000,
          });
        }
        return '{}';
      });

      // Re-import to trigger config loading
      vi.resetModules();
      const { config: testConfig } = require('../../../src/utils/config');

      expect(testConfig.trading.mode).toBe('paper');
      expect(testConfig.trading.maxPositionSize).toBe(100);
      expect(testConfig.trading.defaultSymbols).toEqual(['BTCUSDT', 'ETHUSDT']);
    });

    it('should validate config schema and reject invalid values', () => {
      const invalidTrading = {
        mode: 'invalid',
        maxPositionSize: -100, // Invalid: negative
        maxDailyLoss: 50,
        stopLossPercent: 150, // Invalid: > 100
        takeProfitPercent: 5,
        defaultSymbols: [], // Invalid: empty array
      };

      vi.mocked(readFileSync).mockImplementation((path: string) => {
        if (path.includes('trading.json')) {
          return JSON.stringify(invalidTrading);
        }
        // Return valid other configs
        return JSON.stringify({});
      });

      expect(() => {
        vi.resetModules();
        require('../../../src/utils/config');
      }).toThrow();
    });

    it('should support environment variable overrides', () => {
      const originalEnv = process.env.TRADING_MODE;
      process.env.TRADING_MODE = 'live';

      vi.mocked(readFileSync).mockImplementation((path: string) => {
        if (path.includes('trading.json')) {
          return JSON.stringify({
            mode: 'paper',
            maxPositionSize: 100,
            maxDailyLoss: 50,
            stopLossPercent: 2,
            takeProfitPercent: 5,
            defaultSymbols: ['BTCUSDT'],
          });
        }
        // Return valid other configs
        return JSON.stringify({});
      });

      vi.resetModules();
      const { config: testConfig } = require('../../../src/utils/config');

      expect(testConfig.trading.mode).toBe('live');

      // Restore
      process.env.TRADING_MODE = originalEnv;
    });
  });

  describe('Config Repository', () => {
    it('should merge file config with database config (database takes precedence)', async () => {
      const userId = 'test-user';
      const symbol = 'BTCUSDT';

      // Mock database query
      const mockDbConfig = {
        userId,
        symbol,
        maxPositionSize: 200, // Different from file config
        maxDailyLoss: 75, // Different from file config
        stopLossPercent: 3,
        takeProfitPercent: 6,
        enabled: true,
      };

      vi.spyOn(db.query.tradingConfig, 'findFirst').mockResolvedValue(mockDbConfig as any);

      const repo = new ConfigRepository();
      const merged = await repo.getTradingConfig(userId, symbol);

      expect(merged.maxPositionSize).toBe(200); // Database value
      expect(merged.maxDailyLoss).toBe(75); // Database value
      expect(merged.stopLossPercent).toBe(3); // Database value
      expect(merged.mode).toBe(config.trading.mode); // File value (not in DB)
    });

    it('should cache config values', async () => {
      const userId = 'test-user';
      const symbol = 'BTCUSDT';

      const findFirstSpy = vi
        .spyOn(db.query.tradingConfig, 'findFirst')
        .mockResolvedValue(null);

      const repo = new ConfigRepository();

      // First call
      await repo.getTradingConfig(userId, symbol);
      expect(findFirstSpy).toHaveBeenCalledTimes(1);

      // Second call should use cache
      await repo.getTradingConfig(userId, symbol);
      expect(findFirstSpy).toHaveBeenCalledTimes(1);
    });

    it('should clear cache when requested', async () => {
      const userId = 'test-user';
      const symbol = 'BTCUSDT';

      const findFirstSpy = vi
        .spyOn(db.query.tradingConfig, 'findFirst')
        .mockResolvedValue(null);

      const repo = new ConfigRepository();

      await repo.getTradingConfig(userId, symbol);
      repo.clearCache(userId, symbol);

      await repo.getTradingConfig(userId, symbol);
      expect(findFirstSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('Config Validation', () => {
    it('should validate execution config alertThreshold > targetLatency', () => {
      const invalidExecution = {
        orderType: 'LIMIT_MAKER',
        timeInForce: 'GTC',
        targetLatency: 100,
        alertThreshold: 50, // Invalid: less than targetLatency
      };

      vi.mocked(readFileSync).mockImplementation((path: string) => {
        if (path.includes('execution.json')) {
          return JSON.stringify(invalidExecution);
        }
        // Return valid other configs
        return JSON.stringify({});
      });

      expect(() => {
        vi.resetModules();
        require('../../../src/utils/config');
      }).toThrow();
    });

    it('should validate monitoring config port ranges', () => {
      const invalidMonitoring = {
        metricsPort: 70000, // Invalid: > 65535
        healthCheckPort: 8080,
        logLevel: 'info',
        enableMetricsPersistence: true,
      };

      vi.mocked(readFileSync).mockImplementation((path: string) => {
        if (path.includes('monitoring.json')) {
          return JSON.stringify(invalidMonitoring);
        }
        // Return valid other configs
        return JSON.stringify({});
      });

      expect(() => {
        vi.resetModules();
        require('../../../src/utils/config');
      }).toThrow();
    });
  });
});

