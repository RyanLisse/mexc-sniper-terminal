import { db } from '../db/client';
import { marketSnapshots } from '../db/schema';
import type { MEXCClient } from '../data/mexc/client';
import type { Logger } from '../observability/logger';

export class MarketDataRecorder {
  private recordingInterval: NodeJS.Timeout | null = null;
  private symbols: string[] = [];

  constructor(
    private mexcClient: MEXCClient,
    private logger: Logger
  ) {}

  start(symbols: string[], intervalMs = 1000): void {
    this.symbols = symbols;

    this.recordingInterval = setInterval(() => {
      this.recordSnapshot();
    }, intervalMs);

    this.logger.info({ symbols, intervalMs }, 'Market data recording started');
  }

  stop(): void {
    if (this.recordingInterval) {
      clearInterval(this.recordingInterval);
      this.recordingInterval = null;
    }

    this.logger.info({}, 'Market data recording stopped');
  }

  private async recordSnapshot(): Promise<void> {
    try {
      const snapshots = await Promise.all(
        this.symbols.map(async (symbol) => {
          const ticker = await this.mexcClient.getTicker(symbol);
          const orderBook = await this.mexcClient.getOrderBook(symbol);
          const bbo = orderBook.getBBO();

          return {
            id: crypto.randomUUID(),
            symbol,
            timestamp: new Date(),
            price: ticker.lastPrice,
            bidPrice: bbo.bid,
            askPrice: bbo.ask,
            bidQuantity: orderBook.bids[0]?.quantity ?? 0,
            askQuantity: orderBook.asks[0]?.quantity ?? 0,
            volume: ticker.volume24h,
          };
        })
      );

      // Batch insert for performance
      await db.insert(marketSnapshots).values(snapshots);
    } catch (error) {
      this.logger.error({ error }, 'Failed to record market snapshot');
    }
  }
}

