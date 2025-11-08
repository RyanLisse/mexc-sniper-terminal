import type {
  MEXCOrderRequest,
  MEXCOrderResponse,
  MEXCTicker,
  MEXCOrderBook,
  MEXCSymbol,
  MEXCCalendarListing,
  MEXCOrderBookLevel,
} from './types';

export interface MEXCClient {
  placeOrder(request: MEXCOrderRequest): Promise<MEXCOrderResponse>;
  cancelOrder(symbol: string, orderId: string): Promise<void>;
  getTicker(symbol: string): Promise<MEXCTicker>;
  getOrderBook(symbol: string, limit?: number): Promise<MEXCOrderBook>;
  getSymbols(vcoinId?: string, status?: 'TRADING' | 'ALL'): Promise<MEXCSymbol[]>;
  getCalendar(): Promise<MEXCCalendarListing[]>;
}

class MEXCClientStub implements MEXCClient {
  private apiKey: string;
  private secretKey: string;
  private baseUrl: string;

  constructor(apiKey: string, secretKey: string) {
    this.apiKey = apiKey;
    this.secretKey = secretKey;
    this.baseUrl = process.env.MEXC_API_URL || 'https://api.mexc.com';
  }

  async placeOrder(request: MEXCOrderRequest): Promise<MEXCOrderResponse> {
    // TODO: Implement actual MEXC API call
    // For now, return mock response
    const orderId = `MEXC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      orderId,
      symbol: request.symbol,
      side: request.side,
      type: request.type,
      status: 'PENDING',
      quantity: request.quantity,
      executedQuantity: 0,
      price: request.price,
    };
  }

  async cancelOrder(symbol: string, orderId: string): Promise<void> {
    // TODO: Implement actual MEXC API call
    console.log(`[STUB] Cancelling order ${orderId} for ${symbol}`);
  }

  async getTicker(symbol: string): Promise<MEXCTicker> {
    // TODO: Implement actual MEXC API call
    // For now, return mock data
    return {
      symbol,
      lastPrice: 50000,
      change24h: 2.5,
      volume24h: 1000000,
      high24h: 51000,
      low24h: 49000,
    };
  }

  async getOrderBook(symbol: string, limit = 20): Promise<MEXCOrderBook> {
    // TODO: Implement actual MEXC API call
    // For now, return mock data
    const basePrice = 50000;
    const bids: MEXCOrderBookLevel[] = [];
    const asks: MEXCOrderBookLevel[] = [];

    for (let i = 0; i < limit; i++) {
      bids.push({
        price: basePrice - (i + 1) * 10,
        quantity: Math.random() * 1,
      });
      asks.push({
        price: basePrice + (i + 1) * 10,
        quantity: Math.random() * 1,
      });
    }

    return {
      symbol,
      bids: bids.reverse(),
      asks,
      timestamp: Date.now(),
      getBBO() {
        const bid = bids[bids.length - 1]?.price || basePrice;
        const ask = asks[0]?.price || basePrice;
        const spread = ask - bid;
        const spreadPercent = (spread / bid) * 100;
        return { bid, ask, spread, spreadPercent };
      },
    };
  }

  async getSymbols(
    vcoinId?: string,
    status: 'TRADING' | 'ALL' = 'TRADING'
  ): Promise<MEXCSymbol[]> {
    // TODO: Implement actual MEXC API call
    return [
      {
        symbol: 'BTCUSDT',
        baseAsset: 'BTC',
        quoteAsset: 'USDT',
        status: '1',
      },
      {
        symbol: 'ETHUSDT',
        baseAsset: 'ETH',
        quoteAsset: 'USDT',
        status: '1',
      },
    ];
  }

  async getCalendar(): Promise<MEXCCalendarListing[]> {
    // TODO: Implement actual MEXC API call
    return [
      {
        vcoinId: '12345',
        symbol: 'NEWTOKEN',
        projectName: 'New Token Project',
        firstOpenTime: Date.now() + 86400000,
      },
    ];
  }
}

let mexcClientInstance: MEXCClient | null = null;

export function getMexcClient(): MEXCClient {
  if (!mexcClientInstance) {
    const apiKey = process.env.MEXC_API_KEY || '';
    const secretKey = process.env.MEXC_SECRET_KEY || '';
    
    if (!apiKey || !secretKey) {
      console.warn(
        'MEXC API credentials not found. Using stub client. Set MEXC_API_KEY and MEXC_SECRET_KEY in .env'
      );
    }
    
    mexcClientInstance = new MEXCClientStub(apiKey, secretKey);
  }
  
  return mexcClientInstance;
}

// Re-export types
export type { MEXCOrderRequest, MEXCOrderResponse, MEXCTicker, MEXCOrderBook };

