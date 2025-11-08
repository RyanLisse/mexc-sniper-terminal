import type { OrderSide, OrderType } from '../../types';

export interface MEXCOrderRequest {
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  price?: number;
}

export interface MEXCOrderResponse {
  orderId: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  status: 'PENDING' | 'FILLED' | 'PARTIALLY_FILLED' | 'CANCELLED' | 'REJECTED';
  quantity: number;
  executedQuantity: number;
  price?: number;
  executedPrice?: number;
}

export interface MEXCTicker {
  symbol: string;
  lastPrice: number;
  change24h: number;
  volume24h: number;
  high24h: number;
  low24h: number;
}

export interface MEXCOrderBookLevel {
  price: number;
  quantity: number;
}

export interface MEXCOrderBook {
  symbol: string;
  bids: MEXCOrderBookLevel[];
  asks: MEXCOrderBookLevel[];
  timestamp: number;
  
  getBBO(): {
    bid: number;
    ask: number;
    spread: number;
    spreadPercent: number;
  };
}

export interface MEXCSymbol {
  symbol: string;
  baseAsset: string;
  quoteAsset: string;
  status: string;
}

export interface MEXCCalendarListing {
  vcoinId: string;
  symbol: string;
  projectName: string;
  firstOpenTime: number;
}

