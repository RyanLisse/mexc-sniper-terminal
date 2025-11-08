import { db } from '../db/client';
import { performanceMetrics } from '../db/schema';
import type { Logger } from '../observability/logger';

type MetricBufferEntry = {
  metricType: string;
  value: number;
  timestamp: Date;
  metadata?: string;
};

export class MetricsPersister {
  private flushInterval: NodeJS.Timeout | null = null;
  private metricsBuffer: MetricBufferEntry[] = [];

  constructor(
    private userId: string,
    private logger: Logger
  ) {}

  start(flushIntervalMs = 10000): void {
    this.flushInterval = setInterval(() => {
      this.flush();
    }, flushIntervalMs);

    this.logger.info({ flushIntervalMs }, 'Metrics persister started');
  }

  stop(): void {
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
      this.flushInterval = null;
    }

    // Flush remaining metrics
    this.flush();
  }

  record(metricType: string, value: number, metadata?: unknown): void {
    this.metricsBuffer.push({
      metricType,
      value,
      timestamp: new Date(),
      metadata: metadata ? JSON.stringify(metadata) : undefined,
    });

    // Auto-flush if buffer gets too large
    if (this.metricsBuffer.length > 1000) {
      this.flush();
    }
  }

  private async flush(): Promise<void> {
    if (this.metricsBuffer.length === 0) return;

    const batch = this.metricsBuffer.splice(0);

    try {
      await db.insert(performanceMetrics).values(
        batch.map((m) => ({
          id: crypto.randomUUID(),
          userId: this.userId,
          metricType: m.metricType,
          value: m.value,
          timestamp: m.timestamp,
          metadata: m.metadata,
        }))
      );

      this.logger.debug({ count: batch.length }, 'Metrics flushed to database');
    } catch (error) {
      this.logger.error({ error, count: batch.length }, 'Failed to flush metrics');
      // Re-add to buffer on failure
      this.metricsBuffer.unshift(...batch);
    }
  }
}

