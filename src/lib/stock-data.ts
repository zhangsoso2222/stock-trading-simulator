// A股模拟数据
import type { Stock } from './types';

// 生成模拟价格数据的辅助函数
function generatePrices(startPrice: number, volatility: number, days: number): Record<string, number> {
  const prices: Record<string, number> = {};
  let currentPrice = startPrice;
  
  // 日期范围：2026-04-10 到 2026-05-29
  const startDate = new Date('2026-04-10');
  
  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    
    // 跳过周末
    if (date.getDay() === 0 || date.getDay() === 6) continue;
    
    const dateStr = date.toISOString().split('T')[0];
    
    // 随机波动
    const change = (Math.random() - 0.5) * 2 * volatility * currentPrice;
    currentPrice = Math.max(currentPrice * 0.8, currentPrice + change); // 不低于80%
    
    prices[dateStr] = Math.round(currentPrice * 100) / 100;
  }
  
  return prices;
}

// 计算交易日数量（2026-04-10 到 2026-05-29）
function countTradingDays(): number {
  const startDate = new Date('2026-04-10');
  const endDate = new Date('2026-05-29');
  let count = 0;
  
  const current = new Date(startDate);
  while (current <= endDate) {
    if (current.getDay() !== 0 && current.getDay() !== 6) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  
  return count;
}

const tradingDays = countTradingDays();

// A股股票数据（包含真实股票代码和模拟价格）
export const stocks: Stock[] = [
  {
    code: '600519',
    name: '贵州茅台',
    prices: generatePrices(1800, 0.025, tradingDays), // 茅台波动较小
  },
  {
    code: '000001',
    name: '平安银行',
    prices: generatePrices(12.5, 0.03, tradingDays),
  },
  {
    code: '000858',
    name: '五粮液',
    prices: generatePrices(160, 0.028, tradingDays),
  },
  {
    code: '002594',
    name: '比亚迪',
    prices: generatePrices(280, 0.035, tradingDays),
  },
  {
    code: '600036',
    name: '招商银行',
    prices: generatePrices(35, 0.025, tradingDays),
  },
  {
    code: '000333',
    name: '美的集团',
    prices: generatePrices(65, 0.03, tradingDays),
  },
  {
    code: '600276',
    name: '恒瑞医药',
    prices: generatePrices(48, 0.032, tradingDays),
  },
  {
    code: '002415',
    name: '海康威视',
    prices: generatePrices(35, 0.033, tradingDays),
  },
  {
    code: '601318',
    name: '中国平安',
    prices: generatePrices(50, 0.028, tradingDays),
  },
  {
    code: '000651',
    name: '格力电器',
    prices: generatePrices(38, 0.029, tradingDays),
  },
  {
    code: '002714',
    name: '牧原股份',
    prices: generatePrices(55, 0.035, tradingDays),
  },
  {
    code: '600900',
    name: '长江电力',
    prices: generatePrices(28, 0.02, tradingDays), // 电力股波动小
  },
  {
    code: '603259',
    name: '药明康德',
    prices: generatePrices(85, 0.038, tradingDays),
  },
  {
    code: '600309',
    name: '万华化学',
    prices: generatePrices(95, 0.032, tradingDays),
  },
  {
    code: '002304',
    name: '洋河股份',
    prices: generatePrices(120, 0.028, tradingDays),
  },
];

// 获取所有日期列表
export function getDateRange(): string[] {
  const dates: string[] = [];
  const startDate = new Date('2026-04-10');
  const endDate = new Date('2026-05-29');
  
  const current = new Date(startDate);
  while (current <= endDate) {
    if (current.getDay() !== 0 && current.getDay() !== 6) {
      dates.push(current.toISOString().split('T')[0]);
    }
    current.setDate(current.getDate() + 1);
  }
  
  return dates;
}

// 根据代码获取股票
export function getStockByCode(code: string): Stock | undefined {
  return stocks.find(s => s.code === code);
}
