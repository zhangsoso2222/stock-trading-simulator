// 类型定义
export interface Stock {
  code: string;
  name: string;
  industry: string;
  prices: Record<string, number>;
}

export interface StockQuote {
  code: string;
  name: string;
  price: number;
  prevPrice: number;
  change: number;
  changePercent: number;
}

export interface Position {
  code: string;
  name: string;
  quantity: number;
  avgPrice: number;
}

export interface TradeRecord {
  id: string;
  date: string;
  time: string;
  code: string;
  name: string;
  type: 'buy' | 'sell';
  quantity: number;
  price: number;
  amount: number;
  commission: number; // 手续费
}

export interface AccountState {
  cash: number;
  positions: Position[];
  trades: TradeRecord[];
  currentDate: string;
  totalCommission: number; // 累计手续费
}

export interface TradeRequest {
  code: string;
  quantity: number;
  type?: 'buy' | 'sell'; // 交易类型
}

export interface ProfitStats {
  totalAssets: number;
  cash: number;
  positionValue: number;
  profit: number;
  profitPercent: number;
  totalCommission: number;
  hs300Return: number; // 沪深300收益率
  excessReturn: number; // 超额收益
}

export interface TradePlanItem {
  date: string;
  action: 'buy' | 'sell';
  code: string;
  name: string;
  quantity: number;
  price: number;
  amount: number;
}
