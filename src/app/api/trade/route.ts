import { NextResponse } from 'next/server';
import type { AccountState, TradeRequest } from '@/lib/types';
import { buy, sell, calculateProfit, SETTLEMENT_DATE } from '@/lib/trading';

// 使用全局变量存储账户状态（简单方案，适合单用户演示）
declare global {
  // eslint-disable-next-line no-var
  var accountState: AccountState | undefined;
}

function getState(): AccountState {
  if (!global.accountState) {
    const { initAccountState } = require('@/lib/trading');
    global.accountState = initAccountState();
  }
  return global.accountState!;
}

function setState(state: AccountState) {
  global.accountState = state;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, data } = body;
    
    if (action === 'init') {
      // 初始化账户
      const { initAccountState } = require('@/lib/trading');
      const newState = initAccountState();
      setState(newState);
      
      return NextResponse.json({
        success: true,
        state: newState,
        message: '账户已初始化',
      });
    }
    
    if (action === 'getState') {
      const state = getState();
      return NextResponse.json({ success: true, state });
    }
    
    if (action === 'trade') {
      const { type, code, quantity, date } = data as TradeRequest & { date: string };
      const state = getState();
      
      let result;
      if (type === 'buy') {
        result = buy(state, { code, type, quantity }, date);
      } else {
        result = sell(state, { code, type, quantity }, date);
      }
      
      if (result.success) {
        setState(result.newState);
      }
      
      return NextResponse.json(result);
    }
    
    if (action === 'setDate') {
      const { date } = data;
      const state = getState();
      const newState = { ...state, currentDate: date };
      setState(newState);
      
      return NextResponse.json({
        success: true,
        state: newState,
      });
    }
    
    if (action === 'calculateProfit') {
      const state = getState();
      const date = data?.date || SETTLEMENT_DATE;
      const profitStats = calculateProfit(state, date);
      
      return NextResponse.json({
        success: true,
        profitStats,
        state,
      });
    }
    
    return NextResponse.json({ error: '未知操作' }, { status: 400 });
  } catch (error) {
    console.error('Trade API error:', error);
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}
