// A股模拟数据 - 固定价格趋势版本
import type { Stock } from './types';

// 生成固定趋势的价格数据
function generateTrendPrices(
  startPrice: number,
  trend: 'up' | 'down' | 'wave',
  volatility: number
): Record<string, number> {
  const prices: Record<string, number> = {};
  
  // 所有交易日列表
  const dates = [
    '2026-04-10', '2026-04-13', '2026-04-14', '2026-04-15', '2026-04-16', '2026-04-17',
    '2026-04-20', '2026-04-21', '2026-04-22', '2026-04-23', '2026-04-24',
    '2026-04-27', '2026-04-28', '2026-04-29', '2026-04-30',
    '2026-05-04', '2026-05-05', '2026-05-06', '2026-05-07', '2026-05-08',
    '2026-05-11', '2026-05-12', '2026-05-13', '2026-05-14', '2026-05-15',
    '2026-05-18', '2026-05-19', '2026-05-20', '2026-05-21', '2026-05-22',
    '2026-05-25', '2026-05-26', '2026-05-27', '2026-05-28', '2026-05-29'
  ];
  
  let currentPrice = startPrice;
  
  dates.forEach((date, index) => {
    let change: number;
    
    if (trend === 'up') {
      // 上涨趋势：大部分天数上涨，偶尔小跌
      change = index % 5 === 4 ? -0.5 : 1.5;
    } else if (trend === 'down') {
      // 下跌趋势：大部分天数下跌，偶尔小涨
      change = index % 5 === 4 ? 0.3 : -1.2;
    } else {
      // 波动趋势：上下波动
      change = index % 2 === 0 ? 1.2 : -1.0;
    }
    
    currentPrice = currentPrice * (1 + change * volatility / 100);
    currentPrice = Math.max(startPrice * 0.7, currentPrice); // 最低不低于70%
    prices[date] = Math.round(currentPrice * 100) / 100;
  });
  
  return prices;
}

// A股股票数据 - 设计好的价格趋势
export const stocks: Stock[] = [
  // ===== 可买入的低价股（5000元本金可操作）=====
  {
    code: '000001',
    name: '平安银行',
    prices: generateTrendPrices(12.00, 'up', 2.5),  // 上涨趋势，初始12元
  },
  {
    code: '600900',
    name: '长江电力',
    prices: generateTrendPrices(28.00, 'up', 2.0),  // 稳定上涨
  },
  {
    code: '601318',
    name: '中国平安',
    prices: generateTrendPrices(42.00, 'wave', 2.5),  // 波动
  },
  {
    code: '600036',
    name: '招商银行',
    prices: generateTrendPrices(32.00, 'up', 2.0),  // 上涨
  },
  {
    code: '000333',
    name: '美的集团',
    prices: generateTrendPrices(58.00, 'up', 2.2),  // 上涨
  },
  {
    code: '000651',
    name: '格力电器',
    prices: generateTrendPrices(35.00, 'down', 1.8),  // 下跌（不要买）
  },
  {
    code: '002415',
    name: '海康威视',
    prices: generateTrendPrices(32.00, 'wave', 3.0),  // 波动大
  },
  {
    code: '600276',
    name: '恒瑞医药',
    prices: generateTrendPrices(45.00, 'up', 2.5),  // 上涨
  },
  
  // ===== 高价股（5000元买不起）=====
  {
    code: '600519',
    name: '贵州茅台',
    prices: generateTrendPrices(1800, 'up', 1.5),
  },
  {
    code: '000858',
    name: '五粮液',
    prices: generateTrendPrices(150, 'up', 2.0),
  },
  {
    code: '002594',
    name: '比亚迪',
    prices: generateTrendPrices(260, 'up', 2.5),
  },
  {
    code: '002714',
    name: '牧原股份',
    prices: generateTrendPrices(48, 'down', 2.5),
  },
  {
    code: '603259',
    name: '药明康德',
    prices: generateTrendPrices(75, 'wave', 3.0),
  },
  {
    code: '600309',
    name: '万华化学',
    prices: generateTrendPrices(85, 'up', 2.0),
  },
  {
    code: '002304',
    name: '洋河股份',
    prices: generateTrendPrices(105, 'down', 2.0),
  },
];

// 获取所有日期列表
export function getDateRange(): string[] {
  return [
    '2026-04-10', '2026-04-13', '2026-04-14', '2026-04-15', '2026-04-16', '2026-04-17',
    '2026-04-20', '2026-04-21', '2026-04-22', '2026-04-23', '2026-04-24',
    '2026-04-27', '2026-04-28', '2026-04-29', '2026-04-30',
    '2026-05-04', '2026-05-05', '2026-05-06', '2026-05-07', '2026-05-08',
    '2026-05-11', '2026-05-12', '2026-05-13', '2026-05-14', '2026-05-15',
    '2026-05-18', '2026-05-19', '2026-05-20', '2026-05-21', '2026-05-22',
    '2026-05-25', '2026-05-26', '2026-05-27', '2026-05-28', '2026-05-29'
  ];
}

// 根据代码获取股票
export function getStockByCode(code: string): Stock | undefined {
  return stocks.find(s => s.code === code);
}

// 获取股票趋势说明
export function getStockTrend(code: string): string {
  const trendMap: Record<string, string> = {
    '000001': '上涨📈',  // 平安银行
    '600900': '上涨📈',  // 长江电力
    '601318': '波动↕️',  // 中国平安
    '600036': '上涨📈',  // 招商银行
    '000333': '上涨📈',  // 美的集团
    '000651': '下跌📉',  // 格力电器
    '002415': '波动↕️',  // 海康威视
    '600276': '上涨📈',  // 恒瑞医药
    '600519': '上涨📈',  // 茅台
    '000858': '上涨📈',  // 五粮液
    '002594': '上涨📈',  // 比亚迪
    '002714': '下跌📉',  // 牧原股份
    '603259': '波动↕️',  // 药明康德
    '600309': '上涨📈',  // 万华化学
    '002304': '下跌📉',  // 洋河股份
  };
  return trendMap[code] || '未知';
}
