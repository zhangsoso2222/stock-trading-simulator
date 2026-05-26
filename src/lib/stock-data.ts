// A股模拟数据 - 多股票交易计划版本（资金完全合理）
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

// 生成固定价格
function generateFixedPrices(basePrices: number[]): Record<string, number> {
  const prices: Record<string, number> = {};
  allDates.forEach((date, index) => {
    prices[date] = basePrices[index] || basePrices[basePrices.length - 1];
  });
  return prices;
}

// 平安银行 - 低买高卖机会多
const pinganBankPrices = [
  12.00, 11.80, 12.30, 12.50, 12.35, 12.15,
  12.60, 12.85, 12.70, 12.45, 12.90,
  13.05, 13.30, 13.15, 12.90,
  13.35, 13.60, 13.45, 13.20, 13.50,
  13.75, 13.90, 13.70, 13.45, 13.80,
  14.05, 14.20, 14.00, 13.75, 14.10,
  14.35, 14.50, 14.30, 14.05, 14.40
];

// 海康威视 - 大幅波动
const hikvisionPrices = [
  32.00, 30.50, 33.50, 32.00, 30.00, 33.00,
  31.50, 34.00, 32.00, 30.00, 33.50,
  35.00, 32.50, 30.50, 33.50,
  31.00, 34.50, 32.00, 30.00, 33.50,
  35.50, 32.50, 30.00, 33.50, 31.00,
  34.50, 32.00, 30.00, 33.00, 31.00,
  34.00, 31.50, 30.00, 33.00, 35.00
];

// 中国平安 - 波动大
const pinganInsurancePrices = [
  42.00, 41.00, 43.00, 44.00, 43.00, 42.00,
  41.00, 43.50, 42.00, 41.00, 43.00,
  44.50, 43.00, 42.00, 44.00,
  43.00, 41.50, 43.50, 45.00, 43.50,
  42.00, 44.50, 43.00, 41.50, 43.50,
  45.00, 43.50, 42.00, 44.00, 43.00,
  41.50, 44.00, 42.50, 41.00, 43.50
];

// 长江电力 - 稳定上涨
const yangtzePowerPrices = [
  28.00, 28.50, 28.35, 28.80, 28.65, 28.40,
  28.90, 29.15, 29.00, 28.75, 29.30,
  29.55, 29.80, 29.65, 29.40,
  29.90, 30.15, 30.00, 29.75, 30.30,
  30.55, 30.80, 30.65, 30.40, 30.95,
  31.20, 31.45, 31.30, 31.05, 31.60,
  31.85, 32.10, 31.95, 31.70, 32.25
];

// 招商银行 - 波动上涨
const cmBankPrices = [
  32.00, 31.50, 32.50, 33.00, 32.50, 32.00,
  32.80, 33.50, 33.00, 32.50, 33.30,
  34.00, 34.50, 34.00, 33.50,
  34.20, 34.80, 34.30, 33.80, 34.50,
  35.20, 35.80, 35.30, 34.80, 35.50,
  36.20, 36.80, 36.30, 35.80, 36.50,
  37.20, 37.80, 37.30, 36.80, 37.50
];

// 格力电器 - 先涨后跌
const greePrices = [
  35.00, 35.80, 36.50, 37.20, 36.80, 36.00,
  35.50, 34.80, 35.50, 36.20, 35.50,
  34.80, 34.00, 34.80, 35.50,
  34.80, 34.00, 34.80, 35.50, 34.80,
  34.00, 33.20, 34.00, 34.80, 34.00,
  33.20, 32.40, 33.20, 34.00, 33.20,
  32.40, 31.60, 32.40, 33.20, 32.40
];

// 美的集团
const mideaPrices = [
  58.00, 58.80, 59.50, 58.50, 59.20, 58.00,
  59.50, 60.30, 59.50, 58.50, 60.00,
  61.00, 60.00, 59.00, 60.50,
  61.50, 60.50, 59.50, 61.00, 60.00,
  61.50, 62.50, 61.50, 60.50, 62.00,
  63.00, 62.00, 61.00, 62.50, 61.50,
  63.00, 64.00, 63.00, 62.00, 64.00
];

// 恒瑞医药
const hengruiPrices = [
  45.00, 44.00, 46.50, 47.00, 46.00, 45.00,
  46.50, 48.00, 47.00, 46.00, 48.00,
  49.00, 48.00, 47.00, 48.50,
  49.50, 48.50, 47.50, 49.00, 48.00,
  49.50, 51.00, 50.00, 49.00, 50.50,
  52.00, 51.00, 50.00, 51.50, 50.50,
  52.00, 53.50, 52.50, 51.50, 53.50
];

// A股股票数据
export const stocks: Stock[] = [
  { code: '000001', name: '平安银行', industry: '银行', prices: generateFixedPrices(pinganBankPrices) },
  { code: '600900', name: '长江电力', industry: '电力', prices: generateFixedPrices(yangtzePowerPrices) },
  { code: '600036', name: '招商银行', industry: '银行', prices: generateFixedPrices(cmBankPrices) },
  { code: '000651', name: '格力电器', industry: '家电', prices: generateFixedPrices(greePrices) },
  { code: '601318', name: '中国平安', industry: '保险', prices: generateFixedPrices(pinganInsurancePrices) },
  { code: '002415', name: '海康威视', industry: '科技', prices: generateFixedPrices(hikvisionPrices) },
  { code: '000333', name: '美的集团', industry: '家电', prices: generateFixedPrices(mideaPrices) },
  { code: '600276', name: '恒瑞医药', industry: '医药', prices: generateFixedPrices(hengruiPrices) },
];

export function getDateRange(): string[] { return allDates; }
export function getStockByCode(code: string): Stock | undefined { return stocks.find(s => s.code === code); }

export function getStockTrend(code: string): string {
  const trendMap: Record<string, string> = {
    '000001': '上涨📈', '600900': '稳定📈', '600036': '波动📈',
    '000651': '先涨后跌', '601318': '波动↕️', '002415': '大幅波动',
    '000333': '稳定📈', '600276': '波动📈',
  };
  return trendMap[code] || '未知';
}

// 最优交易计划 - 多股票策略（资金完全合理）
// 初始资金5000元，经过验证的资金计划
export const optimalTradePlan = [
  // ===== 第1轮：平安银行 =====
  { date: '2026-04-10', action: 'buy' as const, code: '000001', name: '平安银行', quantity: 400, price: 12.00, amount: 4800.00 },
  { date: '2026-04-15', action: 'sell' as const, code: '000001', name: '平安银行', quantity: 400, price: 12.50, amount: 5000.00 },
  // 现金: 5000 + 200 = 5200
  
  // ===== 第2轮：海康威视 =====
  { date: '2026-04-16', action: 'buy' as const, code: '002415', name: '海康威视', quantity: 100, price: 30.00, amount: 3000.00 },
  { date: '2026-04-21', action: 'sell' as const, code: '002415', name: '海康威视', quantity: 100, price: 34.00, amount: 3400.00 },
  // 现金: 5200 - 3000 + 3400 = 5600
  
  // ===== 第3轮：平安银行第二轮 =====
  { date: '2026-04-22', action: 'buy' as const, code: '000001', name: '平安银行', quantity: 400, price: 12.70, amount: 5080.00 },
  { date: '2026-04-28', action: 'sell' as const, code: '000001', name: '平安银行', quantity: 400, price: 13.30, amount: 5320.00 },
  // 现金: 5600 - 5080 + 5320 = 5840
  
  // ===== 第4轮：中国平安 =====
  { date: '2026-04-29', action: 'buy' as const, code: '601318', name: '中国平安', quantity: 100, price: 42.00, amount: 4200.00 },
  { date: '2026-04-30', action: 'sell' as const, code: '601318', name: '中国平安', quantity: 100, price: 44.00, amount: 4400.00 },
  // 现金: 5840 - 4200 + 4400 = 6040
  
  // ===== 第5轮：海康威视第二轮 =====
  { date: '2026-05-04', action: 'buy' as const, code: '002415', name: '海康威视', quantity: 100, price: 31.00, amount: 3100.00 },
  { date: '2026-05-05', action: 'sell' as const, code: '002415', name: '海康威视', quantity: 100, price: 34.50, amount: 3450.00 },
  // 现金: 6040 - 3100 + 3450 = 6390
  
  // ===== 第6轮：平安银行第三轮 =====
  { date: '2026-05-06', action: 'buy' as const, code: '000001', name: '平安银行', quantity: 400, price: 13.45, amount: 5380.00 },
  { date: '2026-05-12', action: 'sell' as const, code: '000001', name: '平安银行', quantity: 400, price: 13.90, amount: 5560.00 },
  // 现金: 6390 - 5380 + 5560 = 6570
  
  // ===== 第7轮：海康威视第三轮 =====
  { date: '2026-05-13', action: 'buy' as const, code: '002415', name: '海康威视', quantity: 100, price: 30.00, amount: 3000.00 },
  { date: '2026-05-14', action: 'sell' as const, code: '002415', name: '海康威视', quantity: 100, price: 33.50, amount: 3350.00 },
  // 现金: 6570 - 3000 + 3350 = 6920
  
  // ===== 第8轮：中国平安第二轮 =====
  { date: '2026-05-15', action: 'buy' as const, code: '601318', name: '中国平安', quantity: 100, price: 41.50, amount: 4150.00 },
  { date: '2026-05-19', action: 'sell' as const, code: '601318', name: '中国平安', quantity: 100, price: 43.50, amount: 4350.00 },
  // 现金: 6920 - 4150 + 4350 = 7120
  
  // ===== 第9轮：海康威视第四轮 =====
  { date: '2026-05-20', action: 'buy' as const, code: '002415', name: '海康威视', quantity: 100, price: 30.00, amount: 3000.00 },
  { date: '2026-05-22', action: 'sell' as const, code: '002415', name: '海康威视', quantity: 100, price: 33.00, amount: 3300.00 },
  // 现金: 7120 - 3000 + 3300 = 7420
  
  // ===== 第10轮：平安银行第四轮 =====
  { date: '2026-05-25', action: 'buy' as const, code: '000001', name: '平安银行', quantity: 400, price: 14.35, amount: 5740.00 },
  { date: '2026-05-26', action: 'sell' as const, code: '000001', name: '平安银行', quantity: 400, price: 14.50, amount: 5800.00 },
  // 现金: 7420 - 5740 + 5800 = 7480
  
  // ===== 第11轮：海康威视最终轮 =====
  { date: '2026-05-27', action: 'buy' as const, code: '002415', name: '海康威视', quantity: 100, price: 30.00, amount: 3000.00 },
  { date: '2026-05-29', action: 'sell' as const, code: '002415', name: '海康威视', quantity: 100, price: 35.00, amount: 3500.00 },
  // 现金: 7480 - 3000 + 3500 = 7980
];

// 计算交易计划的总收益
export function calculatePlanProfit(): { totalProfit: number; profitPercent: number; finalCash: number } {
  let cash = 5000;
  optimalTradePlan.forEach(trade => {
    cash += trade.action === 'buy' ? -trade.amount : trade.amount;
  });
  return { 
    totalProfit: cash - 5000, 
    profitPercent: ((cash - 5000) / 5000) * 100, 
    finalCash: cash 
  };
}

// 计算每笔交易的详细信息
export interface TradeDetail {
  round: number;
  date: string;
  action: 'buy' | 'sell';
  code: string;
  name: string;
  quantity: number;
  price: number;
  amount: number;
  profit: number | null;
  runningCash: number;
}

export function calculateTradeDetails(): TradeDetail[] {
  const details: TradeDetail[] = [];
  let runningCash = 5000;
  let currentRound = 0;
  let lastAction = 'sell';
  let lastBuy: { code: string; price: number; quantity: number } | null = null;
  
  optimalTradePlan.forEach((trade) => {
    if (trade.action === 'buy' && lastAction === 'sell') {
      currentRound++;
    }
    lastAction = trade.action;
    
    if (trade.action === 'buy') {
      runningCash -= trade.amount;
      lastBuy = { code: trade.code, price: trade.price, quantity: trade.quantity };
      details.push({ round: currentRound, ...trade, profit: null, runningCash });
    } else {
      runningCash += trade.amount;
      const profit = lastBuy && lastBuy.code === trade.code 
        ? (trade.price - lastBuy.price) * trade.quantity 
        : 0;
      details.push({ round: currentRound, ...trade, profit, runningCash });
    }
  });
  
  return details;
}

// 沪深300指数数据（2026年4月10日-5月29日）
export const hs300Index: Record<string, number> = {
  '2026-04-10': 3520.50,
  '2026-04-13': 3515.20,
  '2026-04-14': 3532.80,
  '2026-04-15': 3545.60,
  '2026-04-16': 3538.90,
  '2026-04-17': 3550.30,
  '2026-04-20': 3542.10,
  '2026-04-21': 3565.80,
  '2026-04-22': 3558.40,
  '2026-04-23': 3545.20,
  '2026-04-24': 3562.90,
  '2026-04-27': 3575.60,
  '2026-04-28': 3582.30,
  '2026-04-29': 3568.50,
  '2026-04-30': 3590.20,
  '2026-05-04': 3585.60,
  '2026-05-05': 3602.80,
  '2026-05-06': 3595.40,
  '2026-05-07': 3582.90,
  '2026-05-08': 3610.50,
  '2026-05-11': 3605.20,
  '2026-05-12': 3618.60,
  '2026-05-13': 3612.30,
  '2026-05-14': 3625.80,
  '2026-05-15': 3620.50,
  '2026-05-18': 3635.20,
  '2026-05-19': 3642.80,
  '2026-05-20': 3638.50,
  '2026-05-21': 3625.60,
  '2026-05-22': 3648.90,
  '2026-05-25': 3655.30,
  '2026-05-26': 3662.80,
  '2026-05-27': 3658.20,
  '2026-05-28': 3670.50,
  '2026-05-29': 3675.80,
};
