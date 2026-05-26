'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import type { AccountState, StockQuote, ProfitStats, Position, TradeRecord } from '@/lib/types';
import { INITIAL_CASH, TRADE_START_DATE, TRADE_END_DATE, SETTLEMENT_DATE } from '@/lib/trading';
import { getStockTrend, optimalTradePlan, calculatePlanProfit, calculateTradeDetails } from '@/lib/stock-data';

export default function StockTradingPage() {
  // 状态管理
  const [accountState, setAccountState] = useState<AccountState | null>(null);
  const [quotes, setQuotes] = useState<StockQuote[]>([]);
  const [dateRange, setDateRange] = useState<string[]>([]);
  const [currentDate, setCurrentDate] = useState<string>(TRADE_START_DATE);
  const [profitStats, setProfitStats] = useState<ProfitStats | null>(null);
  const [isSettled, setIsSettled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // 交易表单状态
  const [selectedStock, setSelectedStock] = useState<string>('');
  const [tradeQuantity, setTradeQuantity] = useState<string>('100');
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  
  // 初始化数据
  useEffect(() => {
    async function initData() {
      try {
        // 初始化账户
        await fetch('/api/trade', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'init' }),
        });
        
        // 获取行情数据
        const quotesRes = await fetch(`/api/quotes?date=${TRADE_START_DATE}`);
        const quotesData = await quotesRes.json();
        
        setQuotes(quotesData.quotes);
        setDateRange(quotesData.dateRange);
        setCurrentDate(TRADE_START_DATE);
        
        // 获取账户状态
        const stateRes = await fetch('/api/trade', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'getState' }),
        });
        const stateData = await stateRes.json();
        setAccountState(stateData.state);
        
        setIsLoading(false);
      } catch (error) {
        console.error('初始化失败:', error);
        toast.error('初始化失败，请刷新页面');
      }
    }
    
    initData();
  }, []);
  
  // 切换日期
  const handleDateChange = useCallback(async (date: string) => {
    try {
      // 更新行情
      const quotesRes = await fetch(`/api/quotes?date=${date}`);
      const quotesData = await quotesRes.json();
      setQuotes(quotesData.quotes);
      setCurrentDate(date);
      
      // 更新账户当前日期
      await fetch('/api/trade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'setDate', data: { date } }),
      });
    } catch (error) {
      console.error('切换日期失败:', error);
    }
  }, []);
  
  // 执行交易
  const handleTrade = useCallback(async () => {
    if (!selectedStock) {
      toast.error('请选择股票');
      return;
    }
    
    const quantity = parseInt(tradeQuantity);
    if (isNaN(quantity) || quantity <= 0 || quantity % 100 !== 0) {
      toast.error('数量必须是100的整数倍');
      return;
    }
    
    try {
      const res = await fetch('/api/trade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'trade',
          data: {
            type: tradeType,
            code: selectedStock,
            quantity,
            date: currentDate,
          },
        }),
      });
      
      const data = await res.json();
      
      if (data.success) {
        toast.success(data.message);
        setAccountState(data.newState);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error('交易失败:', error);
      toast.error('交易失败');
    }
  }, [selectedStock, tradeQuantity, tradeType, currentDate]);
  
  // 结算
  const handleSettlement = useCallback(async () => {
    try {
      const res = await fetch('/api/trade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'calculateProfit', data: { date: SETTLEMENT_DATE } }),
      });
      
      const data = await res.json();
      
      if (data.success) {
        setProfitStats(data.profitStats);
        setAccountState(data.state);
        setIsSettled(true);
        toast.success('结算完成！');
      }
    } catch (error) {
      console.error('结算失败:', error);
      toast.error('结算失败');
    }
  }, []);
  
  // 获取选中股票的行情
  const selectedQuote = quotes.find(q => q.code === selectedStock);
  
  // 计算持仓市值
  const calculatePositionValue = useCallback(() => {
    if (!accountState || !quotes.length) return 0;
    
    return accountState.positions.reduce((total, pos) => {
      const quote = quotes.find(q => q.code === pos.code);
      return total + (quote ? quote.price * pos.quantity : 0);
    }, 0);
  }, [accountState, quotes]);
  
  // 计算交易详情
  const tradeDetails = useMemo(() => calculateTradeDetails(), []);
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-xl text-muted-foreground">加载中...</div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* 详细交易计划 */}
        <Card className="glass-card border-stock-gold/50">
          <CardContent className="p-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-stock-gold">💰 最优交易计划（多股票轮动策略）</h3>
                  <p className="text-sm text-muted-foreground">涉及股票：格力电器、海康威视、中国平安、平安银行</p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">预期总收益</div>
                  <div className="text-2xl font-bold text-stock-up font-mono-numbers">
                    +¥{calculatePlanProfit().totalProfit.toFixed(2)} (+{calculatePlanProfit().profitPercent.toFixed(1)}%)
                  </div>
                </div>
              </div>
              
              {/* 交易计划表格 */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-2">轮次</th>
                      <th className="text-left p-2">日期</th>
                      <th className="text-center p-2">操作</th>
                      <th className="text-left p-2">股票</th>
                      <th className="text-right p-2">数量</th>
                      <th className="text-right p-2">价格</th>
                      <th className="text-right p-2">金额</th>
                      <th className="text-right p-2">盈亏</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tradeDetails.map((detail, index) => {
                      const isBuy = detail.action === 'buy';
                      
                      return (
                        <tr key={index} className="border-b border-border/50 hover:bg-secondary/30">
                          <td className="p-2">{isBuy ? `第${detail.round}轮` : ''}</td>
                          <td className="p-2 font-mono-numbers">{detail.date}</td>
                          <td className="p-2 text-center">
                            <span className={`px-2 py-1 rounded text-white text-xs ${isBuy ? 'bg-stock-up' : 'bg-stock-down'}`}>
                              {isBuy ? '买入' : '卖出'}
                            </span>
                          </td>
                          <td className="p-2">
                            <span className="font-semibold">{detail.name}</span>
                            <span className="text-muted-foreground ml-1">{detail.code}</span>
                          </td>
                          <td className="p-2 text-right font-mono-numbers">{detail.quantity}股</td>
                          <td className="p-2 text-right font-mono-numbers">¥{detail.price.toFixed(2)}</td>
                          <td className={`p-2 text-right font-mono-numbers ${isBuy ? 'text-stock-up' : 'text-stock-down'}`}>
                            {isBuy ? '-' : '+'}¥{detail.amount.toFixed(2)}
                          </td>
                          <td className="p-2 text-right font-mono-numbers">
                            {detail.profit !== null && (
                              <span className={detail.profit >= 0 ? 'text-stock-up' : 'text-stock-down'}>
                                {detail.profit >= 0 ? '+' : ''}¥{detail.profit.toFixed(2)}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              
              {/* 汇总信息 */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <div className="bg-secondary/50 p-3 rounded-lg text-center">
                  <div className="text-sm text-muted-foreground">初始资金</div>
                  <div className="text-xl font-bold font-mono-numbers">¥5,000.00</div>
                </div>
                <div className="bg-secondary/50 p-3 rounded-lg text-center">
                  <div className="text-sm text-muted-foreground">最终资金</div>
                  <div className="text-xl font-bold text-stock-gold font-mono-numbers">
                    ¥{calculatePlanProfit().finalCash.toFixed(2)}
                  </div>
                </div>
                <div className="bg-secondary/50 p-3 rounded-lg text-center">
                  <div className="text-sm text-muted-foreground">总盈利</div>
                  <div className="text-xl font-bold text-stock-up font-mono-numbers">
                    +¥{calculatePlanProfit().totalProfit.toFixed(2)}
                  </div>
                </div>
                <div className="bg-secondary/50 p-3 rounded-lg text-center">
                  <div className="text-sm text-muted-foreground">收益率</div>
                  <div className="text-xl font-bold text-stock-up font-mono-numbers">
                    +{calculatePlanProfit().profitPercent.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* 顶部状态栏 */}
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">当前日期</div>
                  <div className="text-lg font-semibold font-mono-numbers">{currentDate}</div>
                </div>
                <Select value={currentDate} onValueChange={handleDateChange}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {dateRange.map(date => (
                      <SelectItem key={date} value={date}>{date}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center gap-6">
                <div>
                  <div className="text-sm text-muted-foreground">可用资金</div>
                  <div className="text-lg font-semibold font-mono-numbers text-stock-gold">
                    ¥{accountState?.cash.toFixed(2) || '0.00'}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">持仓市值</div>
                  <div className="text-lg font-semibold font-mono-numbers text-stock-gold">
                    ¥{calculatePositionValue().toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">总资产</div>
                  <div className="text-xl font-bold font-mono-numbers text-stock-gold">
                    ¥{((accountState?.cash || 0) + calculatePositionValue()).toFixed(2)}
                  </div>
                </div>
                <Button 
                  onClick={handleSettlement} 
                  disabled={isSettled}
                  className="bg-stock-gold text-black hover:bg-stock-gold/90"
                >
                  {isSettled ? '已结算' : '结算收益'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* 主内容区 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* 左侧：股票行情列表 */}
          <Card className="glass-card lg:col-span-1">
            <CardHeader>
              <CardTitle>股票行情</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {quotes.map(quote => (
                  <div
                    key={quote.code}
                    className={`p-3 rounded-lg cursor-pointer transition-all ${
                      selectedStock === quote.code 
                        ? 'bg-primary/20 border border-primary' 
                        : 'hover:bg-secondary'
                    }`}
                    onClick={() => setSelectedStock(quote.code)}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-semibold flex items-center gap-2">
                          {quote.code}
                          <span className="text-xs">{getStockTrend(quote.code)}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">{quote.name}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono-numbers font-semibold">
                          ¥{quote.price.toFixed(2)}
                        </div>
                        <div className={`text-sm font-mono-numbers ${quote.change >= 0 ? 'text-stock-up' : 'text-stock-down'}`}>
                          {quote.change >= 0 ? '+' : ''}{quote.changePercent.toFixed(2)}%
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          
          {/* 右侧：交易面板和持仓 */}
          <Card className="glass-card lg:col-span-2">
            <Tabs defaultValue="trade">
              <CardHeader>
                <TabsList>
                  <TabsTrigger value="trade">交易</TabsTrigger>
                  <TabsTrigger value="positions">持仓</TabsTrigger>
                  <TabsTrigger value="history">交易记录</TabsTrigger>
                </TabsList>
              </CardHeader>
              <CardContent>
                <TabsContent value="trade">
                  <div className="space-y-4">
                    {selectedQuote ? (
                      <>
                        <div className="p-4 bg-secondary rounded-lg">
                          <div className="flex justify-between items-center">
                            <div>
                              <div className="text-xl font-semibold">{selectedQuote.name}</div>
                              <div className="text-muted-foreground">{selectedQuote.code}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold font-mono-numbers">
                                ¥{selectedQuote.price.toFixed(2)}
                              </div>
                              <div className={`text-sm font-mono-numbers ${selectedQuote.change >= 0 ? 'text-stock-up' : 'text-stock-down'}`}>
                                {selectedQuote.change >= 0 ? '+' : ''}{selectedQuote.change.toFixed(2)} 
                                ({selectedQuote.change >= 0 ? '+' : ''}{selectedQuote.changePercent.toFixed(2)}%)
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button 
                            className={`flex-1 ${tradeType === 'buy' ? 'bg-stock-up text-white' : ''}`}
                            variant={tradeType === 'buy' ? 'default' : 'outline'}
                            onClick={() => setTradeType('buy')}
                          >
                            买入
                          </Button>
                          <Button 
                            className={`flex-1 ${tradeType === 'sell' ? 'bg-stock-down text-white' : ''}`}
                            variant={tradeType === 'sell' ? 'default' : 'outline'}
                            onClick={() => setTradeType('sell')}
                          >
                            卖出
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm text-muted-foreground">数量（手×100股）</label>
                            <Input
                              type="number"
                              step="100"
                              min="100"
                              value={tradeQuantity}
                              onChange={(e) => setTradeQuantity(e.target.value)}
                              className="font-mono-numbers"
                            />
                          </div>
                          <div>
                            <label className="text-sm text-muted-foreground">
                              预估金额
                            </label>
                            <div className="text-2xl font-bold font-mono-numbers text-stock-gold">
                              ¥{(selectedQuote.price * parseInt(tradeQuantity || '0')).toFixed(2)}
                            </div>
                          </div>
                        </div>
                        
                        <Button 
                          onClick={handleTrade}
                          className={`w-full ${tradeType === 'buy' ? 'bg-stock-up hover:bg-stock-up/90' : 'bg-stock-down hover:bg-stock-down/90'} text-white`}
                          size="lg"
                        >
                          {tradeType === 'buy' ? '确认买入' : '确认卖出'}
                        </Button>
                      </>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        请从左侧选择一支股票进行交易
                      </div>
                    )}
                  </div>
                </TabsContent>
                
                <TabsContent value="positions">
                  {accountState && accountState.positions.length > 0 ? (
                    <div className="space-y-2">
                      {accountState.positions.map((pos: Position) => {
                        const quote = quotes.find(q => q.code === pos.code);
                        const currentValue = quote ? quote.price * pos.quantity : 0;
                        const costValue = pos.avgPrice * pos.quantity;
                        const profit = currentValue - costValue;
                        const profitPercent = costValue !== 0 ? (profit / costValue) * 100 : 0;
                        
                        return (
                          <div key={pos.code} className="p-4 bg-secondary rounded-lg">
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="font-semibold">{pos.name}</div>
                                <div className="text-sm text-muted-foreground">{pos.code}</div>
                              </div>
                              <div className="text-right">
                                <div className="font-mono-numbers">持有 {pos.quantity} 股</div>
                                <div className="text-sm text-muted-foreground font-mono-numbers">
                                  成本 ¥{pos.avgPrice.toFixed(2)}
                                </div>
                              </div>
                            </div>
                            <Separator className="my-2" />
                            <div className="flex justify-between">
                              <div>
                                <div className="text-sm text-muted-foreground">市值</div>
                                <div className="font-mono-numbers font-semibold text-stock-gold">
                                  ¥{currentValue.toFixed(2)}
                                </div>
                              </div>
                              <div>
                                <div className="text-sm text-muted-foreground">盈亏</div>
                                <div className={`font-mono-numbers font-semibold ${profit >= 0 ? 'text-stock-up' : 'text-stock-down'}`}>
                                  {profit >= 0 ? '+' : ''}¥{profit.toFixed(2)}
                                  ({profit >= 0 ? '+' : ''}{profitPercent.toFixed(2)}%)
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      暂无持仓
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="history">
                  {accountState && accountState.trades.length > 0 ? (
                    <div className="space-y-2 max-h-[400px] overflow-y-auto">
                      {[...accountState.trades].reverse().map((trade: TradeRecord) => (
                        <div key={trade.id} className="p-3 bg-secondary rounded-lg">
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                              <Badge variant={trade.type === 'buy' ? 'destructive' : 'secondary'}>
                                {trade.type === 'buy' ? '买入' : '卖出'}
                              </Badge>
                              <div>
                                <div className="font-semibold">{trade.name}</div>
                                <div className="text-sm text-muted-foreground">{trade.code}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-mono-numbers font-semibold">
                                {trade.quantity}股 × ¥{trade.price.toFixed(2)}
                              </div>
                              <div className={`text-sm font-mono-numbers ${trade.type === 'buy' ? 'text-stock-up' : 'text-stock-down'}`}>
                                {trade.type === 'buy' ? '-' : '+'}¥{trade.amount.toFixed(2)}
                              </div>
                            </div>
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {trade.date} {trade.time}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      暂无交易记录
                    </div>
                  )}
                </TabsContent>
              </CardContent>
            </Tabs>
          </Card>
        </div>
        
        {/* 收益统计 */}
        {isSettled && profitStats && (
          <Card className="glass-card border-2 border-stock-gold">
            <CardHeader>
              <CardTitle className="text-stock-gold">📊 收益结算报告</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">初始资金</div>
                  <div className="text-2xl font-bold font-mono-numbers">¥{INITIAL_CASH.toFixed(2)}</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">现金余额</div>
                  <div className="text-2xl font-bold font-mono-numbers text-stock-gold">
                    ¥{profitStats.cash.toFixed(2)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">持仓市值</div>
                  <div className="text-2xl font-bold font-mono-numbers text-stock-gold">
                    ¥{profitStats.positionValue.toFixed(2)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">总资产</div>
                  <div className="text-2xl font-bold font-mono-numbers text-stock-gold">
                    ¥{profitStats.totalAssets.toFixed(2)}
                  </div>
                </div>
              </div>
              <Separator className="my-4" />
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">收益金额</div>
                  <div className={`text-3xl font-bold font-mono-numbers ${profitStats.profit >= 0 ? 'text-stock-up' : 'text-stock-down'}`}>
                    {profitStats.profit >= 0 ? '+' : ''}¥{profitStats.profit.toFixed(2)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">收益率</div>
                  <div className={`text-3xl font-bold font-mono-numbers ${profitStats.profit >= 0 ? 'text-stock-up' : 'text-stock-down'}`}>
                    {profitStats.profit >= 0 ? '+' : ''}{profitStats.profitPercent.toFixed(2)}%
                  </div>
                </div>
              </div>
              
              {accountState && accountState.trades.length > 0 && (
                <>
                  <Separator className="my-4" />
                  <div>
                    <h4 className="font-semibold mb-2">交易明细</h4>
                    <div className="max-h-[300px] overflow-y-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left p-2">时间</th>
                            <th className="text-left p-2">股票</th>
                            <th className="text-center p-2">操作</th>
                            <th className="text-right p-2">数量</th>
                            <th className="text-right p-2">价格</th>
                            <th className="text-right p-2">金额</th>
                          </tr>
                        </thead>
                        <tbody>
                          {accountState.trades.map((trade: TradeRecord) => (
                            <tr key={trade.id} className="border-b border-border/50">
                              <td className="p-2 font-mono-numbers text-xs">{trade.date} {trade.time}</td>
                              <td className="p-2">{trade.name}</td>
                              <td className="p-2 text-center">
                                <Badge variant={trade.type === 'buy' ? 'destructive' : 'secondary'}>
                                  {trade.type === 'buy' ? '买入' : '卖出'}
                                </Badge>
                              </td>
                              <td className="p-2 text-right font-mono-numbers">{trade.quantity}</td>
                              <td className="p-2 text-right font-mono-numbers">¥{trade.price.toFixed(2)}</td>
                              <td className={`p-2 text-right font-mono-numbers ${trade.type === 'buy' ? 'text-stock-up' : 'text-stock-down'}`}>
                                {trade.type === 'buy' ? '-' : '+'}¥{trade.amount.toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
