import { NextResponse } from 'next/server';
import { stocks, getDateRange } from '@/lib/stock-data';
import { getAllStockQuotes } from '@/lib/trading';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');
  
  if (!date) {
    return NextResponse.json({ error: '缺少日期参数' }, { status: 400 });
  }
  
  const quotes = getAllStockQuotes(date);
  const dateRange = getDateRange();
  
  return NextResponse.json({
    quotes,
    stocks: stocks.map(s => ({ code: s.code, name: s.name })),
    dateRange,
  });
}
