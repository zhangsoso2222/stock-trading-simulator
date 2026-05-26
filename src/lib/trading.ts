// 交易管理核心逻辑
import type { AccountState, Position, TradeRecord, TradeRequest, StockQuote, ProfitStats } from './types';
import { stocks, getStockByCode, hs300Index } from './stock-data';

const INITIAL_CASH = 5000; // 初始资金5000元
const TRADE_START_DATE = '2026-04-10';
const TRADE_END_DATE = '2026-05-29';
const SETTLEMENT_DATE = '2026-05-30'; // 结算日期
const COMMISSION_RATE = 0.00025; // 手续费率：万分之2.5

// 生成唯一ID
function generateId(): string {
  return `trade_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// 获取当前时间字符串
function getCurrentTime(): string {
  const now = new Date();
  return now.toTimeString().split(' ')[0];
}

// 计算手续费
function calculateCommission(amount: number): number {
  const commission = amount * COMMISSION_RATE;
  // 最低手续费5元
  return Math.max(commission, 5);
}

// 初始化账户状态
export function initAccountState(): AccountState {
  return {
    cash: INITIAL_CASH,
    positions: [],
    trades: [],
    currentDate: TRADE_START_DATE,
    totalCommission: 0,
  };
}

// 获取股票行情
export function getStockQuote(code: string, date: string): StockQuote | null {
  const stock = getStockByCode(code);
  if (!stock) return null;
  
  const price = stock.prices[date];
  if (!price) return null;
  
  // 获取前一个交易日
  const dates = Object.keys(stock.prices).sort();
  const currentIndex = dates.indexOf(date);
  const prevDate = currentIndex > 0 ? dates[currentIndex - 1] : date;
  const prevPrice = stock.prices[prevDate] || price;
  
  const change = price - prevPrice;
  const changePercent = prevPrice !== 0 ? (change / prevPrice) * 100 : 0;
  
  return {
    code: stock.code,
    name: stock.name,
    price,
    prevPrice,
    change,
    changePercent,
  };
}

// 获取所有股票行情
export function getAllStockQuotes(date: string): StockQuote[] {
  return stocks
    .map(stock => getStockQuote(stock.code, date))
    .filter((quote): quote is StockQuote => quote !== null);
}

// 执行买入操作
export function buy(
  state: AccountState,
  request: TradeRequest,
  date: string
): { success: boolean; message: string; newState: AccountState } {
  const stock = getStockByCode(request.code);
  if (!stock) {
    return { success: false, message: '股票代码不存在', newState: state };
  }
  
  const price = stock.prices[date];
  if (!price) {
    return { success: false, message: '当前日期没有交易数据', newState: state };
  }
  
  // 数量必须是100的整数倍（一手）
  if (request.quantity % 100 !== 0 || request.quantity <= 0) {
    return { success: false, message: '买入数量必须是100的整数倍', newState: state };
  }
  
  const amount = price * request.quantity;
  const commission = calculateCommission(amount);
  const totalCost = amount + commission;
  
  // 检查资金是否足够（包含手续费）
  if (state.cash < totalCost) {
    return { 
      success: false, 
      message: `资金不足，需要 ${totalCost.toFixed(2)} 元（含手续费 ${commission.toFixed(2)} 元），可用 ${state.cash.toFixed(2)} 元`, 
      newState: state 
    };
  }
  
  // 创建交易记录
  const trade: TradeRecord = {
    id: generateId(),
    date,
    time: getCurrentTime(),
    code: stock.code,
    name: stock.name,
    type: 'buy',
    quantity: request.quantity,
    price,
    amount,
    commission,
  };
  
  // 更新持仓
  const existingPosition = state.positions.find(p => p.code === stock.code);
  let newPositions: Position[];
  
  if (existingPosition) {
    // 计算新的平均价格
    const totalQuantity = existingPosition.quantity + request.quantity;
    const totalCost_position = existingPosition.avgPrice * existingPosition.quantity + amount;
    const newAvgPrice = totalCost_position / totalQuantity;
    
    newPositions = state.positions.map(p =>
      p.code === stock.code
        ? { ...p, quantity: totalQuantity, avgPrice: newAvgPrice }
        : p
    );
  } else {
    newPositions = [
      ...state.positions,
      {
        code: stock.code,
        name: stock.name,
        quantity: request.quantity,
        avgPrice: price,
      },
    ];
  }
  
  const newState: AccountState = {
    cash: state.cash - totalCost,
    positions: newPositions,
    trades: [...state.trades, trade],
    currentDate: date,
    totalCommission: state.totalCommission + commission,
  };
  
  return {
    success: true,
    message: `买入成功：${stock.name} ${request.quantity}股，单价 ${price.toFixed(2)} 元，金额 ${amount.toFixed(2)} 元，手续费 ${commission.toFixed(2)} 元`,
    newState,
  };
}

// 执行卖出操作
export function sell(
  state: AccountState,
  request: TradeRequest,
  date: string
): { success: boolean; message: string; newState: AccountState } {
  const stock = getStockByCode(request.code);
  if (!stock) {
    return { success: false, message: '股票代码不存在', newState: state };
  }
  
  const price = stock.prices[date];
  if (!price) {
    return { success: false, message: '当前日期没有交易数据', newState: state };
  }
  
  // 检查持仓
  const position = state.positions.find(p => p.code === stock.code);
  if (!position) {
    return { success: false, message: '没有持有该股票', newState: state };
  }
  
  // 数量必须是100的整数倍
  if (request.quantity % 100 !== 0 || request.quantity <= 0) {
    return { success: false, message: '卖出数量必须是100的整数倍', newState: state };
  }
  
  // 检查持仓是否足够
  if (position.quantity < request.quantity) {
    return { success: false, message: `持仓不足，持有 ${position.quantity} 股，尝试卖出 ${request.quantity} 股`, newState: state };
  }
  
  const amount = price * request.quantity;
  const commission = calculateCommission(amount);
  
  // 创建交易记录
  const trade: TradeRecord = {
    id: generateId(),
    date,
    time: getCurrentTime(),
    code: stock.code,
    name: stock.name,
    type: 'sell',
    quantity: request.quantity,
    price,
    amount,
    commission,
  };
  
  // 更新持仓
  let newPositions: Position[];
  if (position.quantity === request.quantity) {
    // 全部卖出
    newPositions = state.positions.filter(p => p.code !== stock.code);
  } else {
    // 部分卖出
    newPositions = state.positions.map(p =>
      p.code === stock.code
        ? { ...p, quantity: p.quantity - request.quantity }
        : p
    );
  }
  
  const newState: AccountState = {
    cash: state.cash + amount - commission,
    positions: newPositions,
    trades: [...state.trades, trade],
    currentDate: date,
    totalCommission: state.totalCommission + commission,
  };
  
  return {
    success: true,
    message: `卖出成功：${stock.name} ${request.quantity}股，单价 ${price.toFixed(2)} 元，金额 ${amount.toFixed(2)} 元，手续费 ${commission.toFixed(2)} 元`,
    newState,
  };
}

// 计算收益统计（在结算日期）
export function calculateProfit(state: AccountState, date: string): ProfitStats {
  let positionValue = 0;
  
  // 计算持仓市值
  for (const position of state.positions) {
    const stock = getStockByCode(position.code);
    if (stock) {
      const price = stock.prices[date] || Object.values(stock.prices).pop() || 0;
      positionValue += price * position.quantity;
    }
  }
  
  const totalAssets = state.cash + positionValue;
  const profit = totalAssets - INITIAL_CASH;
  const profitPercent = (profit / INITIAL_CASH) * 100;
  
  // 计算沪深300同期收益率
  const hs300Start = hs300Index[TRADE_START_DATE] || 3500;
  const hs300End = hs300Index[date] || hs300Index[TRADE_END_DATE] || 3600;
  const hs300Return = ((hs300End - hs300Start) / hs300Start) * 100;
  
  // 计算超额收益
  const excessReturn = profitPercent - hs300Return;
  
  return {
    totalAssets,
    cash: state.cash,
    positionValue,
    profit,
    profitPercent,
    totalCommission: state.totalCommission,
    hs300Return,
    excessReturn,
  };
}

// 导出常量
export { INITIAL_CASH, TRADE_START_DATE, TRADE_END_DATE, SETTLEMENT_DATE, COMMISSION_RATE };
