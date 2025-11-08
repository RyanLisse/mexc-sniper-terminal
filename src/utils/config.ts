import { z } from 'zod';
import { readFileSync } from 'fs';
import { join } from 'path';
import type { OrderType, TradingMode } from '../types';

// Trading config schema
const TradingConfigSchema = z.object({
  mode: z.enum(['paper', 'live']),
  maxPositionSize: z.number().positive(),
  maxDailyLoss: z.number().positive(),
  stopLossPercent: z.number().min(0).max(100),
  takeProfitPercent: z.number().min(0).max(100),
  defaultSymbols: z.array(z.string()).min(1),
});

// Execution config schema
const ExecutionConfigSchema = z.object({
  orderType: z.enum(['MARKET', 'LIMIT', 'LIMIT_MAKER']),
  timeInForce: z.enum(['GTC', 'IOC', 'FOK']),
  targetLatency: z.number().positive(),
  alertThreshold: z.number().positive(),
}).refine(
  (data) => data.alertThreshold > data.targetLatency,
  {
    message: 'alertThreshold must be greater than targetLatency',
    path: ['alertThreshold'],
  }
);

// Monitoring config schema
const MonitoringConfigSchema = z.object({
  metricsPort: z.number().int().min(1).max(65535),
  healthCheckPort: z.number().int().min(1).max(65535),
  logLevel: z.enum(['debug', 'info', 'warn', 'error']),
  enableMetricsPersistence: z.boolean(),
});

// Performance config schema
const PerformanceConfigSchema = z.object({
  circuitBreakerThreshold: z.number().int().positive(),
  retryAttempts: z.number().int().min(0),
  retryDelay: z.number().int().min(0),
});

// Combined config schema
const ConfigSchema = z.object({
  trading: TradingConfigSchema,
  execution: ExecutionConfigSchema,
  monitoring: MonitoringConfigSchema,
  performance: PerformanceConfigSchema,
});

export type TradingConfig = z.infer<typeof TradingConfigSchema>;
export type ExecutionConfig = z.infer<typeof ExecutionConfigSchema>;
export type MonitoringConfig = z.infer<typeof MonitoringConfigSchema>;
export type PerformanceConfig = z.infer<typeof PerformanceConfigSchema>;
export type Config = z.infer<typeof ConfigSchema>;

/**
 * Loads and validates configuration from JSON files
 * Supports environment variable overrides
 */
function loadConfig(): Config {
  const configDir = join(process.cwd(), 'config');

  // Load config files
  const tradingRaw = JSON.parse(
    readFileSync(join(configDir, 'trading.json'), 'utf-8')
  );
  const executionRaw = JSON.parse(
    readFileSync(join(configDir, 'execution.json'), 'utf-8')
  );
  const monitoringRaw = JSON.parse(
    readFileSync(join(configDir, 'monitoring.json'), 'utf-8')
  );
  const performanceRaw = JSON.parse(
    readFileSync(join(configDir, 'performance.json'), 'utf-8')
  );

  // Apply environment variable overrides
  const trading = {
    ...tradingRaw,
    mode: (process.env.TRADING_MODE as TradingMode) || tradingRaw.mode,
    maxPositionSize: process.env.MAX_POSITION_SIZE
      ? Number(process.env.MAX_POSITION_SIZE)
      : tradingRaw.maxPositionSize,
    maxDailyLoss: process.env.MAX_DAILY_LOSS
      ? Number(process.env.MAX_DAILY_LOSS)
      : tradingRaw.maxDailyLoss,
    stopLossPercent: process.env.STOP_LOSS_PERCENT
      ? Number(process.env.STOP_LOSS_PERCENT)
      : tradingRaw.stopLossPercent,
    takeProfitPercent: process.env.TAKE_PROFIT_PERCENT
      ? Number(process.env.TAKE_PROFIT_PERCENT)
      : tradingRaw.takeProfitPercent,
  };

  const execution = {
    ...executionRaw,
    orderType: (process.env.ORDER_TYPE as OrderType) || executionRaw.orderType,
    timeInForce: process.env.TIME_IN_FORCE || executionRaw.timeInForce,
    targetLatency: process.env.TARGET_LATENCY
      ? Number(process.env.TARGET_LATENCY)
      : executionRaw.targetLatency,
    alertThreshold: process.env.ALERT_THRESHOLD
      ? Number(process.env.ALERT_THRESHOLD)
      : executionRaw.alertThreshold,
  };

  const monitoring = {
    ...monitoringRaw,
    metricsPort: process.env.METRICS_PORT
      ? Number(process.env.METRICS_PORT)
      : monitoringRaw.metricsPort,
    healthCheckPort: process.env.HEALTH_CHECK_PORT
      ? Number(process.env.HEALTH_CHECK_PORT)
      : monitoringRaw.healthCheckPort,
    logLevel: process.env.LOG_LEVEL || monitoringRaw.logLevel,
    enableMetricsPersistence: process.env.ENABLE_METRICS_PERSISTENCE
      ? process.env.ENABLE_METRICS_PERSISTENCE === 'true'
      : monitoringRaw.enableMetricsPersistence,
  };

  const performance = {
    ...performanceRaw,
    circuitBreakerThreshold: process.env.CIRCUIT_BREAKER_THRESHOLD
      ? Number(process.env.CIRCUIT_BREAKER_THRESHOLD)
      : performanceRaw.circuitBreakerThreshold,
    retryAttempts: process.env.RETRY_ATTEMPTS
      ? Number(process.env.RETRY_ATTEMPTS)
      : performanceRaw.retryAttempts,
    retryDelay: process.env.RETRY_DELAY
      ? Number(process.env.RETRY_DELAY)
      : performanceRaw.retryDelay,
  };

  // Validate and return
  return ConfigSchema.parse({
    trading,
    execution,
    monitoring,
    performance,
  });
}

// Singleton config instance
export const config = loadConfig();

