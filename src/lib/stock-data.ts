// A股模拟数据 - 固定价格版本（可精确计算交易计划）
import type { Stock } from './types';

// 所有交易日
const allDates = [
  '2026-04-10', '2026-04-13', '2026-04-14', '2026-04-15', '2026-04-16', '2026-04-17',
  '2026-04-20', '2026-04-21', '2026-04-22', '2026-04-23', '2026-04-24',
  '2026-04-27', '2026-04-28', '2026-04-29', '2026-04-30',
  '2026-05-04', '2026-05-05', '2026-05-06', '2026-05-07', '2026-05-08',
  '2026-05-11', '2026-05-12', '2026-05-13', '2026-05-14', '2026-05-15',
  '2026-05-18', '2026-05-19', '2026-05-20', '2026-05-21', '2026-05-22',
  '2026-05-25', '2026-05-26', '2026-05-27', '2026-05-28', '2026-05-29'
];

// 生成固定价格（基于趋势）
function generateFixedPrices(basePrices: number[]): Record<string, number> {
  const prices: Record<string, number> = {};
  allDates.forEach((date, index) => {
    prices[date] = basePrices[index] || basePrices[basePrices.length - 1];
  });
  return prices;
}

// 平安银行 - 上涨趋势（低买高卖最佳选择）
const pinganBankPrices = [
  12.00, 12.30, 12.50, 12.35, 12.60, 12.85,  // 4月10-17日
  12.70, 12.95, 13.10, 12.95, 13.20,          // 4月20-24日
  13.05, 13.30, 13.45, 13.30,                  // 4月27-30日
  13.50, 13.65, 13.50, 13.75, 13.90,           // 5月4-8日
  13.75, 13.95, 14.10, 13.95, 14.20,           // 5月11-15日
  14.05, 14.25, 14.40, 14.25, 14.50,           // 5月18-22日
  14.35, 14.55, 14.70, 14.55, 14.80            // 5月25-29日
];

// 长江电力 - 稳定上涨
const yangtzePowerPrices = [
  28.00, 28.35, 28.60, 28.45, 28.75, 29.00,
  28.85, 29.15, 29.40, 29.25, 29.55,
  29.40, 29.70, 29.95, 29.80, 30.10,
  29.95, 30.25, 30.50, 30.35, 30.65,
  30.50, 30.80, 31.05, 30.90, 31.20,
  31.05, 31.35, 31.60, 31.45, 31.75,
  31.60, 31.90, 32.15, 32.00, 32.30
];

// 招商银行 - 上涨趋势
const cmBankPrices = [
  32.00, 32.45, 32.80, 32.60, 33.00, 33.35,
  33.15, 33.50, 33.85, 33.65, 34.00,
  33.80, 34.15, 34.50, 34.30, 34.65,
  34.45, 34.80, 35.15, 34.95, 35.30,
  35.10, 35.45, 35.80, 35.60, 35.95,
  35.75, 36.10, 36.45, 36.25, 36.60,
  36.40, 36.75, 37.10, 36.90, 37.25
];

// 美的集团 - 上涨趋势
const mideaPrices = [
  58.00, 58.85, 59.50, 59.10, 59.80, 60.50,
  60.10, 60.80, 61.50, 61.10, 61.80,
  61.40, 62.10, 62.80, 62.40, 63.10,
  62.70, 63.40, 64.10, 63.70, 64.40,
  64.00, 64.70, 65.40, 65.00, 65.70,
  65.30, 66.00, 66.70, 66.30, 67.00,
  66.60, 67.30, 68.00, 67.60, 68.30
];

// 格力电器 - 下跌趋势（不要买）
const greePrices = [
  35.00, 34.65, 34.35, 34.55, 34.20, 33.85,
  34.10, 33.75, 33.40, 33.60, 33.25,
  33.50, 33.15, 32.80, 33.00, 32.65,
  32.90, 32.55, 32.20, 32.40, 32.05,
  32.30, 31.95, 31.60, 31.80, 31.45,
  31.70, 31.35, 31.00, 31.20, 30.85,
  31.10, 30.75, 30.40, 30.60, 30.25
];

// 中国平安 - 波动
const pinganInsurancePrices = [
  42.00, 42.85, 41.90, 42.70, 41.50, 42.60,
  41.40, 42.50, 41.30, 42.40, 41.20,
  42.30, 41.10, 42.20, 41.00, 42.10,
  40.90, 42.00, 40.80, 41.90, 40.70,
  41.80, 40.60, 41.70, 40.50, 41.60,
  40.40, 41.50, 40.30, 41.40, 40.20,
  41.30, 40.10, 41.20, 40.00, 41.10
];

// 海康威视 - 波动大
const hikvisionPrices = [
  32.00, 33.25, 31.80, 33.10, 31.50, 33.00,
  31.20, 32.90, 30.90, 32.80, 30.60,
  32.70, 30.30, 32.60, 30.00, 32.50,
  29.70, 32.40, 29.40, 32.30, 29.10,
  32.20, 28.80, 32.10, 28.50, 32.00,
  28.20, 31.90, 27.90, 31.80, 27.60,
  31.70, 27.30, 31.60, 27.00, 31.50
];

// 恒瑞医药 - 上涨
const hengruiPrices = [
  45.00, 45.65, 46.20, 45.90, 46.50, 47.05,
  46.75, 47.30, 47.85, 47.55, 48.10,
  47.80, 48.35, 48.90, 48.60, 49.15,
  48.85, 49.40, 49.95, 49.65, 50.20,
  49.90, 50.45, 51.00, 50.70, 51.25,
  50.95, 51.50, 52.05, 51.75, 52.30,
  52.00, 52.55, 53.10, 52.80, 53.35
];

// A股股票数据
export const stocks: Stock[] = [
  {
    code: '000001',
    name: '平安银行',
    prices: generateFixedPrices(pinganBankPrices),
  },
  {
    code: '600900',
    name: '长江电力',
    prices: generateFixedPrices(yangtzePowerPrices),
  },
  {
    code: '600036',
    name: '招商银行',
    prices: generateFixedPrices(cmBankPrices),
  },
  {
    code: '000333',
    name: '美的集团',
    prices: generateFixedPrices(mideaPrices),
  },
  {
    code: '000651',
    name: '格力电器',
    prices: generateFixedPrices(greePrices),
  },
  {
    code: '601318',
    name: '中国平安',
    prices: generateFixedPrices(pinganInsurancePrices),
  },
  {
    code: '002415',
    name: '海康威视',
    prices: generateFixedPrices(hikvisionPrices),
  },
  {
    code: '600276',
    name: '恒瑞医药',
    prices: generateFixedPrices(hengruiPrices),
  },
  // 高价股（5000元买不起）
  {
    code: '600519',
    name: '贵州茅台',
    prices: generateFixedPrices([1800]),
  },
  {
    code: '000858',
    name: '五粮液',
    prices: generateFixedPrices([150]),
  },
  {
    code: '002594',
    name: '比亚迪',
    prices: generateFixedPrices([260]),
  },
];

// 获取所有日期列表
export function getDateRange(): string[] {
  return allDates;
}

// 根据代码获取股票
export function getStockByCode(code: string): Stock | undefined {
  return stocks.find(s => s.code === code);
}

// 获取股票趋势说明
export function getStockTrend(code: string): string {
  const trendMap: Record<string, string> = {
    '000001': '上涨📈',
    '600900': '上涨📈',
    '600036': '上涨📈',
    '000333': '上涨📈',
    '000651': '下跌📉',
    '601318': '波动↕️',
    '002415': '波动↕️',
    '600276': '上涨📈',
    '600519': '高价',
    '000858': '高价',
    '002594': '高价',
  };
  return trendMap[code] || '未知';
}

// 最优交易计划
export const optimalTradePlan = [
  // 第一笔：平安银行 - 第一轮
  { date: '2026-04-10', action: 'buy' as const, code: '000001', name: '平安银行', quantity: 400, price: 12.00, amount: 4800.00 },
  { date: '2026-04-14', action: 'sell' as const, code: '000001', name: '平安银行', quantity: 400, price: 12.50, amount: 5000.00 },
  
  // 第二笔：平安银行 - 第二轮
  { date: '2026-04-15', action: 'buy' as const, code: '000001', name: '平安银行', quantity: 400, price: 12.35, amount: 4940.00 },
  { date: '2026-04-21', action: 'sell' as const, code: '000001', name: '平安银行', quantity: 400, price: 12.95, amount: 5180.00 },
  
  // 第三笔：平安银行 - 第三轮
  { date: '2026-04-22', action: 'buy' as const, code: '000001', name: '平安银行', quantity: 400, price: 13.10, amount: 5240.00 },
  { date: '2026-04-28', action: 'sell' as const, code: '000001', name: '平安银行', quantity: 400, price: 13.30, amount: 5320.00 },
  
  // 第四笔：平安银行 - 第四轮
  { date: '2026-04-29', action: 'buy' as const, code: '000001', name: '平安银行', quantity: 400, price: 13.45, amount: 5380.00 },
  { date: '2026-05-05', action: 'sell' as const, code: '000001', name: '平安银行', quantity: 400, price: 13.65, amount: 5460.00 },
  
  // 第五笔：平安银行 - 第五轮
  { date: '2026-05-06', action: 'buy' as const, code: '000001', name: '平安银行', quantity: 400, price: 13.50, amount: 5400.00 },
  { date: '2026-05-12', action: 'sell' as const, code: '000001', name: '平安银行', quantity: 400, price: 13.95, amount: 5580.00 },
  
  // 第六笔：平安银行 - 第六轮
  { date: '2026-05-13', action: 'buy' as const, code: '000001', name: '平安银行', quantity: 400, price: 14.10, amount: 5640.00 },
  { date: '2026-05-19', action: 'sell' as const, code: '000001', name: '平安银行', quantity: 400, price: 14.25, amount: 5700.00 },
  
  // 第七笔：平安银行 - 第七轮
  { date: '2026-05-20', action: 'buy' as const, code: '000001', name: '平安银行', quantity: 400, price: 14.40, amount: 5760.00 },
  { date: '2026-05-26', action: 'sell' as const, code: '000001', name: '平安银行', quantity: 400, price: 14.55, amount: 5820.00 },
  
  // 第八笔：平安银行 - 第八轮
  { date: '2026-05-27', action: 'buy' as const, code: '000001', name: '平安银行', quantity: 400, price: 14.70, amount: 5880.00 },
  { date: '2026-05-29', action: 'sell' as const, code: '000001', name: '平安银行', quantity: 400, price: 14.80, amount: 5920.00 },
];

// 计算交易计划的总收益
export function calculatePlanProfit(): { totalProfit: number; profitPercent: number; finalCash: number } {
  let cash = 5000;
  
  optimalTradePlan.forEach(trade => {
    if (trade.action === 'buy') {
      cash -= trade.amount;
    } else {
      cash += trade.amount;
    }
  });
  
  const totalProfit = cash - 5000;
  const profitPercent = (totalProfit / 5000) * 100;
  
  return { totalProfit, profitPercent, finalCash: cash };
}

// 计算每笔交易的详细信息（包含盈亏）
export interface TradeDetail {
  round: number;
  date: string;
  action: 'buy' | 'sell';
  code: string;
  name: string;
  quantity: number;
  price: number;
  amount: number;
  profit: number | null;  // 卖出时显示盈亏
  runningCash: number;    // 操作后的现金余额
}

export function calculateTradeDetails(): TradeDetail[] {
  const details: TradeDetail[] = [];
  let runningCash = 5000;
  let lastBuyPrice = 0;
  let lastQuantity = 0;
  
  optimalTradePlan.forEach((trade, index) => {
    const round = Math.floor(index / 2) + 1;
    const isBuy = trade.action === 'buy';
    
    if (isBuy) {
      runningCash -= trade.amount;
      lastBuyPrice = trade.price;
      lastQuantity = trade.quantity;
      details.push({
        round,
        ...trade,
        profit: null,
        runningCash,
      });
    } else {
      const profit = (trade.price - lastBuyPrice) * lastQuantity;
      runningCash += trade.amount;
      details.push({
        round,
        ...trade,
        profit,
        runningCash,
      });
    }
  });
  
  return details;
}
