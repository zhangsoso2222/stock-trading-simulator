// 股票交易系统类型定义

// 单只股票信息
export interface Stock {
  code: string;           // 股票代码，如 '600519'
  name: string;           // 股票名称，如 '贵州茅台'
  prices: Record<string, number>; // 历史价格，key为日期字符串 '2026-04-10'
}

// 持仓信息
export interface Position {
  code: string;           // 股票代码
  name: string;           // 股票名称
  quantity: number;       // 持有数量（股）
  avgPrice: number;       // 平均买入价格
}

// 交易记录
export interface TradeRecord {
  id: string;             // 交易ID
  date: string;           // 交易日期 '2026-04-10'
  time: string;           // 交易时间 '14:30:25'
  code: string;           // 股票代码
  name: string;           // 股票名称
  type: 'buy' | 'sell';   // 买卖类型
  quantity: number;       // 交易数量
  price: number;          // 交易价格
  amount: number;         // 交易金额
}

// 交易请求
export interface TradeRequest {
  code: string;           // 股票代码
  type: 'buy' | 'sell';   // 买卖类型
  quantity: number;       // 数量（必须是100的整数倍）
}

// 账户状态
export interface AccountState {
  cash: number;           // 现金余额
  positions: Position[];  // 持仓列表
  trades: TradeRecord[];  // 交易记录
  currentDate: string;    // 当前模拟日期
}

// 股票行情数据
export interface StockQuote {
  code: string;
  name: string;
  price: number;          // 当前价格
  prevPrice: number;      // 前一日收盘价
  change: number;         // 涨跌金额
  changePercent: number;  // 涨跌幅百分比
}

// 收益统计
export interface ProfitStats {
  totalAssets: number;    // 总资产（现金 + 持仓市值）
  cash: number;           // 现金
  positionValue: number;  // 持仓市值
  profit: number;         // 收益金额
  profitPercent: number;  // 收益率
}
