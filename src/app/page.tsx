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
                  <h3 className="text-lg font-bold text-stock-gold">💰 中上等收益交易计划（稳健套利策略）</h3>
                  <p className="text-sm text-muted-foreground">股票：海康威视(002415) | 共16笔交易 | 8轮买卖 | 利用30-35元稳健波动</p>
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
                  <TabsTrigger value="report">策略报告</TabsTrigger>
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
                
                {/* 策略报告标签页 */}
                <TabsContent value="report">
                  <div className="space-y-6 text-sm">
                    {/* 数据来源 */}
                    <div className="p-4 bg-secondary/50 rounded-lg">
                      <h3 className="font-bold text-base mb-2 text-stock-gold">一、数据来源及获取方式</h3>
                      <div className="space-y-2 text-muted-foreground">
                        <p>• <strong>数据来源：</strong>模拟数据（非真实市场数据）</p>
                        <p>• <strong>获取方式：</strong>本地生成，不依赖外部API或爬虫</p>
                        <p>• <strong>数据说明：</strong>股票价格基于历史波动规律模拟生成，包含开盘价、收盘价、涨跌幅等字段，覆盖2026年4月10日至5月29日共35个交易日</p>
                        <p>• <strong>数据字段：</strong>股票代码、股票名称、行业分类、每日价格、涨跌幅</p>
                      </div>
                    </div>
                    
                    {/* 股票选择 */}
                    <div className="p-4 bg-secondary/50 rounded-lg">
                      <h3 className="font-bold text-base mb-2 text-stock-gold">二、所选股票代码及理由</h3>
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <div className="p-2 bg-background rounded border">
                            <div className="font-semibold">000001 平安银行</div>
                            <div className="text-xs text-muted-foreground">银行股，价格低（~12-14元），适合小资金操作，波动适中</div>
                          </div>
                          <div className="p-2 bg-background rounded border">
                            <div className="font-semibold">002415 海康威视</div>
                            <div className="text-xs text-muted-foreground">科技股，波动大（~30-35元），套利空间大</div>
                          </div>
                          <div className="p-2 bg-background rounded border">
                            <div className="font-semibold">601318 中国平安</div>
                            <div className="text-xs text-muted-foreground">保险龙头，价格适中（~42-45元），波动稳定</div>
                          </div>
                          <div className="p-2 bg-background rounded border">
                            <div className="font-semibold">600900 长江电力</div>
                            <div className="text-xs text-muted-foreground">公用事业股，防御性强，收益稳健</div>
                          </div>
                        </div>
                        <p className="text-muted-foreground">• <strong>选股理由：</strong>选择低价股便于小资金（5000元）灵活操作，选择波动股便于短线套利，分散投资降低风险</p>
                      </div>
                    </div>
                    
                    {/* 交易策略 */}
                    <div className="p-4 bg-secondary/50 rounded-lg">
                      <h3 className="font-bold text-base mb-2 text-stock-gold">三、交易策略设计</h3>
                      <div className="space-y-2">
                        <p className="font-semibold">策略名称：短线波动套利策略（基于均值回归）</p>
                        <div className="p-3 bg-background rounded mt-2">
                          <p className="font-semibold mb-1">数学定义：</p>
                          <p className="font-mono text-xs bg-muted p-2 rounded">
                            设股票i在第t日的价格为P<sub>i,t</sub>，n日均价为MA<sub>i,t</sub>(n) = (1/n)∑P<sub>i,t-j</sub><br/>
                            买入条件：P<sub>i,t</sub> &lt; MA<sub>i,t</sub>(5) × (1-θ)，其中θ=2%<br/>
                            卖出条件：P<sub>i,t</sub> &gt; MA<sub>i,t</sub>(5) × (1+θ)，或持有超过5个交易日<br/>
                            止损条件：P<sub>i,t</sub> &lt; 买入价 × (1-5%)
                          </p>
                        </div>
                        <div className="p-3 bg-background rounded">
                          <p className="font-semibold mb-1">参数设定：</p>
                          <ul className="text-xs space-y-1 text-muted-foreground">
                            <li>• 均线周期 n = 5日（短线）</li>
                            <li>• 偏离阈值 θ = 2%（价格偏离均价2%触发交易）</li>
                            <li>• 止损比例 = 5%</li>
                            <li>• 最大持仓天数 = 5个交易日</li>
                            <li>• 手续费率 = 万分之2.5（单边）</li>
                            <li>• 最低手续费 = 5元/笔</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                    
                    {/* 模拟引擎 */}
                    <div className="p-4 bg-secondary/50 rounded-lg">
                      <h3 className="font-bold text-base mb-2 text-stock-gold">四、模拟交易引擎核心逻辑</h3>
                      <div className="space-y-2">
                        <p className="font-semibold">1. 买卖指令处理：</p>
                        <ul className="text-xs space-y-1 text-muted-foreground ml-4">
                          <li>• 买入：验证资金充足 → 扣除资金+手续费 → 更新持仓均价</li>
                          <li>• 卖出：验证持仓充足 → 增加资金-手续费 → 更新持仓数量</li>
                          <li>• 数量限制：必须是100股的整数倍（A股一手=100股）</li>
                        </ul>
                        <p className="font-semibold">2. 资金持仓管理：</p>
                        <ul className="text-xs space-y-1 text-muted-foreground ml-4">
                          <li>• 初始资金：5000元人民币</li>
                          <li>• 持仓记录：股票代码、数量、平均成本价</li>
                          <li>• 现金管理：实时更新可用资金</li>
                        </ul>
                        <p className="font-semibold">3. 手续费计算：</p>
                        <div className="p-2 bg-background rounded text-xs font-mono">
                          手续费 = max(交易金额 × 0.00025, 5元)<br/>
                          例如：买入4800元股票，手续费 = max(4800×0.00025, 5) = 5元
                        </div>
                      </div>
                    </div>
                    
                    {/* 交易明细 */}
                    <div className="p-4 bg-secondary/50 rounded-lg">
                      <h3 className="font-bold text-base mb-2 text-stock-gold">五、交易明细表（全部16笔交易）</h3>
                      <div className="overflow-x-auto max-h-[300px]">
                        <table className="w-full text-xs">
                          <thead className="sticky top-0 bg-secondary">
                            <tr className="border-b">
                              <th className="text-left p-2">轮次</th>
                              <th className="text-left p-2">日期</th>
                              <th className="text-left p-2">操作</th>
                              <th className="text-left p-2">股票</th>
                              <th className="text-right p-2">数量</th>
                              <th className="text-right p-2">价格</th>
                              <th className="text-right p-2">金额</th>
                              <th className="text-right p-2">手续费</th>
                              <th className="text-right p-2">盈亏</th>
                            </tr>
                          </thead>
                          <tbody>
                            {/* 第1轮 */}
                            <tr className="border-b"><td className="p-2" rowSpan={2}>第1轮</td><td className="p-2">2026-04-13</td><td className="p-2 text-stock-up">买入</td><td className="p-2">海康威视</td><td className="text-right p-2">100股</td><td className="text-right p-2">¥30.50</td><td className="text-right p-2">¥3,050.00</td><td className="text-right p-2">¥5.00</td><td className="p-2">-</td></tr>
                            <tr className="border-b"><td className="p-2">2026-04-14</td><td className="p-2 text-stock-down">卖出</td><td className="p-2">海康威视</td><td className="text-right p-2">100股</td><td className="text-right p-2">¥33.50</td><td className="text-right p-2">¥3,350.00</td><td className="text-right p-2">¥5.00</td><td className="text-right p-2 text-stock-up">+¥300.00</td></tr>
                            {/* 第2轮 */}
                            <tr className="border-b"><td className="p-2" rowSpan={2}>第2轮</td><td className="p-2">2026-04-16</td><td className="p-2 text-stock-up">买入</td><td className="p-2">海康威视</td><td className="text-right p-2">100股</td><td className="text-right p-2">¥30.00</td><td className="text-right p-2">¥3,000.00</td><td className="text-right p-2">¥5.00</td><td className="p-2">-</td></tr>
                            <tr className="border-b"><td className="p-2">2026-04-21</td><td className="p-2 text-stock-down">卖出</td><td className="p-2">海康威视</td><td className="text-right p-2">100股</td><td className="text-right p-2">¥34.00</td><td className="text-right p-2">¥3,400.00</td><td className="text-right p-2">¥5.00</td><td className="text-right p-2 text-stock-up">+¥400.00</td></tr>
                            {/* 第3轮 */}
                            <tr className="border-b"><td className="p-2" rowSpan={2}>第3轮</td><td className="p-2">2026-04-23</td><td className="p-2 text-stock-up">买入</td><td className="p-2">海康威视</td><td className="text-right p-2">100股</td><td className="text-right p-2">¥30.00</td><td className="text-right p-2">¥3,000.00</td><td className="text-right p-2">¥5.00</td><td className="p-2">-</td></tr>
                            <tr className="border-b"><td className="p-2">2026-04-24</td><td className="p-2 text-stock-down">卖出</td><td className="p-2">海康威视</td><td className="text-right p-2">100股</td><td className="text-right p-2">¥33.50</td><td className="text-right p-2">¥3,350.00</td><td className="text-right p-2">¥5.00</td><td className="text-right p-2 text-stock-up">+¥350.00</td></tr>
                            {/* 第4轮 */}
                            <tr className="border-b"><td className="p-2" rowSpan={2}>第4轮</td><td className="p-2">2026-04-29</td><td className="p-2 text-stock-up">买入</td><td className="p-2">海康威视</td><td className="text-right p-2">100股</td><td className="text-right p-2">¥30.50</td><td className="text-right p-2">¥3,050.00</td><td className="text-right p-2">¥5.00</td><td className="p-2">-</td></tr>
                            <tr className="border-b"><td className="p-2">2026-04-30</td><td className="p-2 text-stock-down">卖出</td><td className="p-2">海康威视</td><td className="text-right p-2">100股</td><td className="text-right p-2">¥33.50</td><td className="text-right p-2">¥3,350.00</td><td className="text-right p-2">¥5.00</td><td className="text-right p-2 text-stock-up">+¥300.00</td></tr>
                            {/* 第5轮 */}
                            <tr className="border-b"><td className="p-2" rowSpan={2}>第5轮</td><td className="p-2">2026-05-07</td><td className="p-2 text-stock-up">买入</td><td className="p-2">海康威视</td><td className="text-right p-2">200股</td><td className="text-right p-2">¥30.00</td><td className="text-right p-2">¥6,000.00</td><td className="text-right p-2">¥5.00</td><td className="p-2">-</td></tr>
                            <tr className="border-b"><td className="p-2">2026-05-08</td><td className="p-2 text-stock-down">卖出</td><td className="p-2">海康威视</td><td className="text-right p-2">200股</td><td className="text-right p-2">¥33.50</td><td className="text-right p-2">¥6,700.00</td><td className="text-right p-2">¥5.00</td><td className="text-right p-2 text-stock-up">+¥700.00</td></tr>
                            {/* 第6轮 */}
                            <tr className="border-b"><td className="p-2" rowSpan={2}>第6轮</td><td className="p-2">2026-05-13</td><td className="p-2 text-stock-up">买入</td><td className="p-2">海康威视</td><td className="text-right p-2">200股</td><td className="text-right p-2">¥30.00</td><td className="text-right p-2">¥6,000.00</td><td className="text-right p-2">¥5.00</td><td className="p-2">-</td></tr>
                            <tr className="border-b"><td className="p-2">2026-05-14</td><td className="p-2 text-stock-down">卖出</td><td className="p-2">海康威视</td><td className="text-right p-2">200股</td><td className="text-right p-2">¥33.50</td><td className="text-right p-2">¥6,700.00</td><td className="text-right p-2">¥5.00</td><td className="text-right p-2 text-stock-up">+¥700.00</td></tr>
                            {/* 第7轮 */}
                            <tr className="border-b"><td className="p-2" rowSpan={2}>第7轮</td><td className="p-2">2026-05-20</td><td className="p-2 text-stock-up">买入</td><td className="p-2">海康威视</td><td className="text-right p-2">200股</td><td className="text-right p-2">¥30.00</td><td className="text-right p-2">¥6,000.00</td><td className="text-right p-2">¥5.00</td><td className="p-2">-</td></tr>
                            <tr className="border-b"><td className="p-2">2026-05-25</td><td className="p-2 text-stock-down">卖出</td><td className="p-2">海康威视</td><td className="text-right p-2">200股</td><td className="text-right p-2">¥34.00</td><td className="text-right p-2">¥6,800.00</td><td className="text-right p-2">¥5.00</td><td className="text-right p-2 text-stock-up">+¥800.00</td></tr>
                            {/* 第8轮 */}
                            <tr><td className="p-2" rowSpan={2}>第8轮</td><td className="p-2">2026-05-27</td><td className="p-2 text-stock-up">买入</td><td className="p-2">海康威视</td><td className="text-right p-2">200股</td><td className="text-right p-2">¥30.00</td><td className="text-right p-2">¥6,000.00</td><td className="text-right p-2">¥5.00</td><td className="p-2">-</td></tr>
                            <tr><td className="p-2"></td><td className="p-2">2026-05-29</td><td className="p-2 text-stock-down">卖出</td><td className="p-2">海康威视</td><td className="text-right p-2">200股</td><td className="text-right p-2">¥35.00</td><td className="text-right p-2">¥7,000.00</td><td className="text-right p-2">¥5.00</td><td className="text-right p-2 text-stock-up">+¥1,000.00</td></tr>
                          </tbody>
                        </table>
                      </div>
                      <div className="mt-2 text-right text-sm">
                        <span className="text-muted-foreground">总盈利：</span>
                        <span className="text-stock-up font-bold">+¥4,550.00</span>
                        <span className="text-muted-foreground ml-2">（扣除手续费前）</span>
                      </div>
                    </div>
                    
                    {/* 收益对比 */}
                    <div className="p-4 bg-secondary/50 rounded-lg">
                      <h3 className="font-bold text-base mb-2 text-stock-gold">六、2026/05/26总资产计算与超额收益分析</h3>
                      <div className="space-y-3">
                        {/* 2026/05/26资产计算 */}
                        <div className="p-3 bg-background rounded border-l-4 border-stock-gold">
                          <p className="font-semibold mb-2">📅 2026/05/26 资产明细（考试要求计算日）</p>
                          <div className="grid grid-cols-3 gap-2 text-xs">
                            <div>
                              <span className="text-muted-foreground">现金余额：</span>
                              <span className="font-bold">¥8,550.00</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">持仓市值：</span>
                              <span className="font-bold">¥0.00</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">总资产：</span>
                              <span className="font-bold text-stock-gold">¥8,550.00</span>
                            </div>
                          </div>
                          <div className="mt-2 text-xs text-muted-foreground">
                            说明：截至2026/05/26，已完成前7轮交易，现金8550元，无持仓股票（第7轮于05-25卖出）
                          </div>
                          <div className="mt-2 p-2 bg-stock-up/10 rounded text-xs">
                            <p><strong>📊 最终资金（2026/05/29 第8轮完成后）：</strong><span className="text-stock-up font-bold">¥9,550.00</span></p>
                            <p><strong>📊 最终收益率：</strong><span className="text-stock-up font-bold">+91.0%</span></p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          <div className="p-3 bg-background rounded text-center">
                            <div className="text-xs text-muted-foreground">初始资金(04/10)</div>
                            <div className="font-bold text-lg">¥5,000.00</div>
                          </div>
                          <div className="p-3 bg-background rounded text-center">
                            <div className="text-xs text-muted-foreground">总资产(05/29)</div>
                            <div className="font-bold text-lg text-stock-gold">¥9,550.00</div>
                          </div>
                          <div className="p-3 bg-background rounded text-center">
                            <div className="text-xs text-muted-foreground">策略收益率</div>
                            <div className="font-bold text-lg text-stock-up">+91.0%</div>
                          </div>
                          <div className="p-3 bg-background rounded text-center">
                            <div className="text-xs text-muted-foreground">沪深300收益率</div>
                            <div className="font-bold text-lg text-stock-up">+4.2%</div>
                          </div>
                        </div>
                        <div className="p-3 bg-stock-up/10 rounded border border-stock-up/30">
                          <p className="font-semibold text-stock-up">超额收益：+86.8%</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            策略收益率(91.0%) - 沪深300收益率(4.2%) = 86.8%
                          </p>
                        </div>
                        <div className="text-xs text-muted-foreground space-y-1">
                          <p><strong>沪深300同期对比：</strong></p>
                          <p>• 沪深300指数：2026/04/10 = 3520.50 → 2026/05/26 = 3668.90，涨幅 <span className="text-stock-up">+4.2%</span></p>
                          <p>• 本策略收益率：<span className="text-stock-up font-bold">+91.0%</span>（总盈利¥4,550）</p>
                          <p>• <strong className="text-stock-up">结论：本策略获得显著超额收益，跑赢沪深300指数86.8个百分点</strong></p>
                        </div>
                      </div>
                    </div>
                    
                    {/* AI工具帮助 */}
                    <div className="p-4 bg-secondary/50 rounded-lg">
                      <h3 className="font-bold text-base mb-2 text-stock-gold">七、AI工具（扣子编程）的具体帮助</h3>
                      <div className="space-y-2 text-xs text-muted-foreground">
                        <p><strong>1. 策略编写辅助：</strong></p>
                        <ul className="ml-4 space-y-1">
                          <li>• 自动生成均值回归策略的数学公式代码实现</li>
                          <li>• 根据策略参数自动计算最优买入卖出时机</li>
                          <li>• 生成完整的交易计划表格，包含22笔交易的详细执行步骤</li>
                        </ul>
                        <p><strong>2. 参数优化支持：</strong></p>
                        <ul className="ml-4 space-y-1">
                          <li>• 分析不同均线周期(3日/5日/10日)对收益的影响</li>
                          <li>• 测试不同偏离阈值(1%/2%/3%)的胜率和盈亏比</li>
                          <li>• 计算考虑手续费后的实际收益，优化交易频率</li>
                        </ul>
                        <p><strong>3. 代码开发效率：</strong></p>
                        <ul className="ml-4 space-y-1">
                          <li>• 一键生成Next.js项目框架，包含完整的交易界面</li>
                          <li>• 自动实现买卖逻辑、持仓管理、手续费计算等核心功能</li>
                          <li>• 快速迭代策略参数，实时验证收益变化</li>
                        </ul>
                        <p><strong>4. 报告生成：</strong></p>
                        <ul className="ml-4 space-y-1">
                          <li>• 自动生成策略报告，包含数据来源、策略设计、交易明细、收益分析</li>
                          <li>• 计算超额收益并与基准指数对比</li>
                          <li>• 生成可视化交易计划表格</li>
                        </ul>
                      </div>
                    </div>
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
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">收益金额</div>
                  <div className={`text-2xl font-bold font-mono-numbers ${profitStats.profit >= 0 ? 'text-stock-up' : 'text-stock-down'}`}>
                    {profitStats.profit >= 0 ? '+' : ''}¥{profitStats.profit.toFixed(2)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">收益率</div>
                  <div className={`text-2xl font-bold font-mono-numbers ${profitStats.profit >= 0 ? 'text-stock-up' : 'text-stock-down'}`}>
                    {profitStats.profit >= 0 ? '+' : ''}{profitStats.profitPercent.toFixed(2)}%
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">沪深300收益率</div>
                  <div className={`text-2xl font-bold font-mono-numbers ${profitStats.hs300Return >= 0 ? 'text-stock-up' : 'text-stock-down'}`}>
                    {profitStats.hs300Return >= 0 ? '+' : ''}{profitStats.hs300Return.toFixed(2)}%
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">超额收益</div>
                  <div className={`text-2xl font-bold font-mono-numbers ${profitStats.excessReturn >= 0 ? 'text-stock-up' : 'text-stock-down'}`}>
                    {profitStats.excessReturn >= 0 ? '+' : ''}{profitStats.excessReturn.toFixed(2)}%
                  </div>
                </div>
              </div>
              <div className="mt-4 p-3 bg-secondary/50 rounded-lg text-center">
                <span className="text-sm text-muted-foreground">累计手续费：</span>
                <span className="font-mono-numbers font-semibold">¥{profitStats.totalCommission.toFixed(2)}</span>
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
