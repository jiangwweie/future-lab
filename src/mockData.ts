/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  StrategyGroupItem,
  AccountRiskSummary,
  OwnerExplanationReadModel,
  TradeReplayItem,
  SystemHealthStatus,
} from './types';

// Helper to generate a realistic candle path
function generateCandles(startPrice: number, trend: 'up' | 'down' | 'volatile', count: number): any[] {
  const candles = [];
  let currentPrice = startPrice;
  const now = new Date();
  
  for (let i = 0; i < count; i++) {
    const timeVal = new Date(now.getTime() - (count - i) * 15 * 60 * 1000);
    const timeStr = `${String(timeVal.getHours()).padStart(2, '0')}:${String(timeVal.getMinutes()).padStart(2, '0')}`;
    
    let change = 0;
    if (trend === 'up') {
      change = (Math.random() - 0.3) * (startPrice * 0.015);
    } else if (trend === 'down') {
      change = (Math.random() - 0.7) * (startPrice * 0.015);
    } else {
      change = (Math.random() - 0.5) * (startPrice * 0.02);
    }
    
    // Add some interesting specific features like pullback or breakout at specific index
    if (i === 10 && trend === 'up') {
      // simulate pullback low
      change = -startPrice * 0.03;
    }
    if (i === 11 && trend === 'up') {
      // simulate strong reclaim
      change = startPrice * 0.045;
    }
    if (i === 12 && trend === 'down') {
      // simulate breakdown
      change = -startPrice * 0.04;
    }

    const open = currentPrice;
    const close = currentPrice + change;
    const high = Math.max(open, close) + Math.random() * (startPrice * 0.005);
    const low = Math.min(open, close) - Math.random() * (startPrice * 0.005);
    const volume = Math.round(1000 + Math.random() * 5000);
    
    candles.push({
      time: timeStr,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume,
    });
    
    currentPrice = close;
  }
  return candles;
}

// 1. Mock System Health
export const mockSystemHealth: SystemHealthStatus = {
  tokyo: 'healthy',
  pg: 'healthy',
  watcher: 'healthy',
  monitor: 'healthy',
  account: 'healthy',
  protection: 'healthy',
};

// 2. Five BRC StrategyGroups as per STRATEGYGROUP_REGISTRY_CONTRACT
export const mockStrategyGroups: StrategyGroupItem[] = [
  {
    id: 'CPM-RO-001',
    name: 'Pullback Reclaim Continuation (CPM)',
    symbols: ['ETHUSDT', 'SOLUSDT', 'AVAXUSDT', 'SUIUSDT'],
    supportedSide: 'long only (做多)',
    eventSpec: 'CPM-LONG',
    eventTimeAuthority: 'closed 1h reclaim trigger candle close',
    protectionReference: 'pullback_low_reference',
    productSummary: '4h uptrend remains intact, 1h pullback is normal, and 1h reclaim confirms continuation.',
    enabledState: 'enabled',
    ownerStatus: 'running',
    tradeabilitySummary: '等待机会',
    firstBlockerClass: 'market_wait_validated',
    firstBlockerDetail: 'Market condition computed, waiting for 1h reclaim reclaim trigger candle.',
    fundsStatus: '资金正常',
    orderPositionStatus: '1个持仓中',
    protectionStatus: '保护正常',
    interventionStatus: '无需操作',
    allocatedBudget: 3000,
    usedBudget: 1200,
    requiredFacts: [
      { name: 'Trend 4h', description: '4h Trend alignment filter', status: 'ready', value: 'Uptrend (EMA 20 > 50)' },
      { name: 'Pullback Max', description: 'Pullback from 4h high < 15%', status: 'ready', value: '-8.4%' },
      { name: 'Reclaim 1h Close', description: '1h candle close above previous local high', status: 'missing', value: 'Pending' },
      { name: 'Tokyo Node Connection', description: 'Tokyo execution worker signal path', status: 'ready', value: 'Latency 4ms' },
    ],
    reviewOutcome: '保留',
  },
  {
    id: 'MPG-001',
    name: 'Momentum Persistence Continuation (MPG)',
    symbols: ['OPUSDT', 'SOLUSDT', 'AVAXUSDT', 'SUIUSDT'],
    supportedSide: 'long only (做多)',
    eventSpec: 'MPG-LONG',
    eventTimeAuthority: 'closed 1h momentum-persistence trigger candle close',
    protectionReference: 'momentum_floor_reference',
    productSummary: '4h context is upward, 1h momentum persists, and a closed 1h candle confirms continuation or breakout.',
    enabledState: 'enabled',
    ownerStatus: 'waiting_for_opportunity',
    tradeabilitySummary: '等待机会',
    firstBlockerClass: 'market_wait_validated',
    firstBlockerDetail: '1h ATR momentum index 1.2 < threshold 1.5, waiting for momentum persistence.',
    fundsStatus: '资金正常',
    orderPositionStatus: '无持仓',
    protectionStatus: '保护正常',
    interventionStatus: '无需操作',
    allocatedBudget: 2500,
    usedBudget: 0,
    requiredFacts: [
      { name: 'Trend 4h Alignment', description: '4h directional check', status: 'ready', value: 'Aligned' },
      { name: 'Momentum Index 1h', description: 'ATR Momentum > 1.5', status: 'missing', value: '1.20' },
      { name: 'Orderbook Bid Density', description: 'Bid wall depth > 1.2x ask', status: 'ready', value: '1.42x' },
    ],
    reviewOutcome: '保留',
  },
  {
    id: 'MI-001',
    name: '12h Impulse Continuation (MI)',
    symbols: ['AVAXUSDT', 'ETHUSDT', 'SOLUSDT'],
    supportedSide: 'long only / long-first (做多优先)',
    eventSpec: 'MI-LONG',
    eventTimeAuthority: 'closed 1h candle anchoring 12h impulse',
    protectionReference: 'impulse invalidation / fast reversal threshold',
    productSummary: 'A strong 12h close-to-close impulse appears in an allowed high-beta asset and passes exhaustion/reversal checks.',
    enabledState: 'paused',
    ownerStatus: 'paused',
    tradeabilitySummary: '待确认风险范围',
    firstBlockerClass: 'policy_scope_missing',
    firstBlockerDetail: 'Strategy paused by Owner policy config. Awaiting scope review.',
    fundsStatus: '资金正常',
    orderPositionStatus: '无持仓',
    protectionStatus: '待配置',
    interventionStatus: '需要介入',
    allocatedBudget: 0,
    usedBudget: 0,
    requiredFacts: [
      { name: 'Impulse 12h Magnitude', description: '12h price impulse > 6%', status: 'ready', value: '7.2%' },
      { name: 'Exhaustion Check', description: 'Buy volume exhaustion scan', status: 'ready', value: 'Passed' },
      { name: 'Owner Policy Clearance', description: 'Policy state allows live-submit', status: 'missing', value: 'Paused' },
    ],
    reviewOutcome: '待复盘',
  },
  {
    id: 'SOR-001',
    name: 'Session Opening Range Breakout (SOR)',
    symbols: ['ETHUSDT', 'SOLUSDT', 'AVAXUSDT', 'BTCUSDT'],
    supportedSide: 'long & short events (双向突破)',
    eventSpec: 'SOR-LONG, SOR-SHORT',
    eventTimeAuthority: 'closed 15m session breakout/breakdown candle close',
    protectionReference: 'opening-range invalidation',
    productSummary: 'Session opening range is formed, price breaks above/below range, and invalidation holds.',
    enabledState: 'enabled',
    ownerStatus: 'processing',
    tradeabilitySummary: '可继续进入正式链路',
    firstBlockerClass: 'action_time_preflight_ready',
    firstBlockerDetail: 'Opening range breakdown confirmed. Action-Time preflight check passed.',
    fundsStatus: '资金正常',
    orderPositionStatus: '无持仓 (刚刚触发信号)',
    protectionStatus: '保护正常',
    interventionStatus: '无需操作',
    allocatedBudget: 2500,
    usedBudget: 0,
    requiredFacts: [
      { name: 'Opening Range formed', description: '15m opening range boundary', status: 'ready', value: 'BTC 58100 - 58450' },
      { name: 'Breakout Detection', description: '15m candle close outside boundary', status: 'ready', value: 'Breakdown close 58020' },
      { name: 'Preflight FinalGate Check', description: 'Action-time FinalGate verification', status: 'ready', value: 'Passed' },
    ],
    reviewOutcome: '保留',
  },
  {
    id: 'BRF2-001',
    name: 'Bear Rally Failure Short (BRF2)',
    symbols: ['BTCUSDT', 'AVAXUSDT', 'ETHUSDT'],
    supportedSide: 'short only (做空)',
    eventSpec: 'BRF2-SHORT',
    eventTimeAuthority: 'closed 1h rally-failure trigger candle close',
    protectionReference: 'rally_high_reference',
    productSummary: 'A weak or non-strong-uptrend market rallies, rally failure/rejection confirms, and squeeze risk is low.',
    enabledState: 'enabled',
    ownerStatus: 'running',
    tradeabilitySummary: '等待机会',
    firstBlockerClass: 'market_wait_validated',
    firstBlockerDetail: 'Rally threshold not reached. Waiting for bear market retracement rally.',
    fundsStatus: '资金正常',
    orderPositionStatus: '无持仓',
    protectionStatus: '保护正常',
    interventionStatus: '无需操作',
    allocatedBudget: 2000,
    usedBudget: 0,
    requiredFacts: [
      { name: 'Market Context', description: 'Is bear or non-strong-uptrend', status: 'ready', value: 'Bearish (4h EMA 200 > Close)' },
      { name: 'Rally Index', description: '1h retracement rally magnitude > 3%', status: 'missing', value: '1.45%' },
      { name: 'Failure Candlestick Pattern', description: 'Pin bar, shooting star or engulfing close', status: 'missing', value: 'None' },
    ],
    reviewOutcome: '保留',
  },
];

// 3. Mock Account Risk Overview (Small-capital experiment state)
export const mockAccountRisk: AccountRiskSummary = {
  equity: 10425.80,
  availableBalance: 8425.80,
  usedBudget: 1200.00,
  reservedBudget: 800.00,
  budgetLimit: 15000.00,
  leverageCap: 3,
  positions: [
    {
      symbol: 'SOLUSDT',
      side: 'long',
      entryPrice: 142.50,
      currentPrice: 145.20,
      size: 15,
      notional: 2178.00,
      unrealizedPnl: 40.50,
      stopLoss: 139.10,
      takeProfit: 155.00,
      protectionStatus: 'active',
    },
  ],
  riskAlerts: [
    {
      id: 'alert-1',
      severity: 'info',
      message: 'SOLUSDT long position protection stop-loss registered at exchange successfully (pullback_low_reference).',
      timestamp: '2026-07-06 18:45:12',
    },
    {
      id: 'alert-2',
      severity: 'warning',
      message: 'Strategy Group MI-001 is in "Paused" state. Recommended action: Adjust budget or complete scope validation.',
      timestamp: '2026-07-06 14:12:00',
    },
    {
      id: 'alert-3',
      severity: 'info',
      message: 'Daily settlement reconciliation complete. Discrepancy: 0.00 USDT. System state healthy.',
      timestamp: '2026-07-06 00:05:33',
    },
  ],
};

// 4. Mock Owner Explanation Read Model as required by OWNER_EXPLANATION_READ_MODEL_FRONTEND_CONTRACT
export const mockOwnerExplanation: OwnerExplanationReadModel = {
  ownerState: 'running',
  hasOpportunity: true,
  opportunityStrategyGroup: 'SOR-001',
  opportunitySymbol: 'BTCUSDT',
  opportunitySide: 'short',
  opportunitySummary: 'SOR-001 BTCUSDT 15m session opening range breakdown signal triggered at 58,020.',
  plainLanguageStage: '交易前安全检查 (FinalGate)',
  plainLanguageReason: 'BTC 15分钟突破下轨58,100，触发做空信号。系统正在执行交易前正式票据最终检查，确保资金账户、限额配置、保护锚定均处于安全边界内。',
  plainLanguageNextSystemAction: '通过安全检查后将通过官方隔离操作通道 (Operation Layer) 提交正式保护性委托，并在交易所侧同步上架止损保护单。',
  accountSafetySummary: '账户资金正常 (Equity $10,425.80，当前使用实验额度 $1,200.00)。无需额外注资。',
  protectionSummary: '保护链路正常。SOL持仓已激活交易所端止损单 ($139.10)。下一笔交易 (BTCUSDT) 的保护锚定值已自动计算完毕。',
  riskSummary: '风险水平低。杠杆率为 0.21x (小额实验模式限额 3x)，整体爆仓风险为零。',
  ownerActionRequired: false,
  ownerActionReason: undefined,
  interventionItems: [
    {
      id: 'item-1',
      type: 'policy_gap',
      title: '策略MI-001需要运行范围确认',
      description: 'MI-001 由于未绑定有效的执行账号运行范围，已被系统自动挂起。Owner 需要确认分配预算，并勾选"允许生成交易前正式票据"才能使其恢复。',
      strategyGroup: 'MI-001',
      severity: 'warning',
      status: 'pending',
      proposedAction: '进行MI-001初始化策略复盘，绑定 $1,500 实验额度并启用。',
      createdAt: '2026-07-06T14:12:00-07:00',
    },
  ],
  technicalStage: 'Action-Time FinalGate Checks (L6)',
  firstBlockerClass: 'action_time_preflight_ready',
  noTradeReasonCode: 'PREFLIGHT_VERIFY_PASS',
  authorityBoundary: '此读模型仅用于Owner监督展示，不构成、不代表也不授予任何直接对交易所下达交易单或直接绕过安全栅栏执行API写操作的权限。',
  lineageRefs: ['sig_btc_sor_0706_01', 'ticket_btc_sor_0706_129'],
  auditRefs: ['audit_finalgate_btc_sor_129'],
  updatedAt: '2026-07-06T19:06:41-07:00',
};

// 5. Mock Trade Replays for upgraded Trade Replay Ledger (Phase 5A PRD)
const solCandles = generateCandles(140.50, 'up', 30);
const btcCandles = generateCandles(58500, 'down', 30);
const ethCandles = generateCandles(3200, 'volatile', 30);
const opCandles = generateCandles(1.85, 'down', 30);

export const mockTradeReplays: TradeReplayItem[] = [
  {
    id: 'REPLAY-001',
    ticketId: 'TCK-CPM-0706-05',
    strategyGroup: 'CPM-RO-001',
    symbol: 'SOLUSDT',
    side: 'long',
    stage: '持仓中 (未出场)',
    status: 'active',
    ownerState: 'running',
    entryReason: 'SOL 4小时上升趋势中，1小时回踩至 $138.5 后强力收复 $142.0，触发 CPM-LONG 信号。',
    exitReason: '持仓中，等待达到止盈点 $155.00，或者跌破止损点 $139.10。',
    pnlUsdt: 40.50,
    rMultiple: 0.79,
    pctReturn: 1.89,
    slippageBps: 2.1,
    feesUsdt: 1.31,
    holdingDuration: '45分钟',
    entryPrice: 142.50,
    exitPrice: undefined,
    quantity: 15,
    updatedAt: '2026-07-06T18:50:00-07:00',
    
    // Chart Config
    candles: solCandles,
    entryTriggerTime: solCandles[10].time,
    entryTriggerPrice: 138.50, // pullback low
    ticketTime: solCandles[11].time,
    candidateEntryPrice: 142.00,
    filledEntryTime: solCandles[11].time,
    filledEntryPrice: 142.50, // filled with slight slippage
    stopLossPrice: 139.10, // pullback_low_reference
    takeProfitPrice: 155.00,
    invalidationPrice: 138.00,
    
    steps: [
      { name: '1. 信号触发 (Signal)', status: 'completed', timestamp: '18:15:00', description: 'SOLUSDT 1h 周期出现 CPM-LONG 极速反弹信号。', ref: 'sig_sol_0706_05' },
      { name: '2. 票据生成 (Ticket)', status: 'completed', timestamp: '18:15:05', description: '系统生成交易候选票据，计算止损锚定 $139.10 (回踩低点)。', ref: 'tck_sol_0706_05' },
      { name: '3. 最终安全门检查 (FinalGate)', status: 'completed', timestamp: '18:15:06', description: '东京节点、仓位限额及预算覆盖度（预估占用 $2,137）检查通过。', ref: 'gate_sol_0706_05' },
      { name: '4. 官方路径提交 (Submit)', status: 'completed', timestamp: '18:15:08', description: '通过官方隔离操作通道 Operation Layer 提交市价做多单，成交价 $142.50。', ref: 'tx_sol_0706_05' },
      { name: '5. 保护委托挂接 (Protection)', status: 'completed', timestamp: '18:15:10', description: '交易所端止损单成功挂载在 $139.10。', ref: 'prot_sol_0706_05' },
      { name: '6. 实时对账 & 监控', status: 'current', timestamp: '18:16:00', description: '持仓正常，东京、新加坡双节点对账数据一致。', ref: 'recon_sol_0706_05' },
    ],
    entryFacts: [
      { name: '4h EMA Alignment', value: 'EMA 20 (143.2) > EMA 50 (139.8)', isTrigger: true },
      { name: '1h Pullback Low', value: '$138.50 (Max Pullback -7.2%)', isTrigger: true },
      { name: '1h Close Reclaim', value: '$142.00 > previous high $141.50', isTrigger: true },
    ],
    exitFacts: [
      { name: 'Planned Stop Loss', value: '$139.10 (pullback_low_reference)', isTrigger: false },
      { name: 'Planned Take Profit', value: '$155.00', isTrigger: false },
    ],
    auditRefs: ['recon_report_sol_05', 'binance_order_84910283'],
  },
  {
    id: 'REPLAY-002',
    ticketId: 'TCK-SOR-0706-01',
    strategyGroup: 'SOR-001',
    symbol: 'BTCUSDT',
    side: 'short',
    stage: '已平仓 (已复盘)',
    status: 'reviewed',
    ownerState: 'completed',
    entryReason: 'BTC 15m 形成清晰开盘区间 58,100 - 58,450，收盘跌破下沿 58,100 触发 SOR-SHORT 信号。',
    exitReason: '价格向下击穿达到开盘区间宽度 1.5x 的止盈区间 $57,200，触发自动保护止盈单平仓。',
    pnlUsdt: 240.00,
    rMultiple: 2.40,
    pctReturn: 1.55,
    slippageBps: 1.2,
    feesUsdt: 4.50,
    holdingDuration: '2小时15分钟',
    entryPrice: 58100.00,
    exitPrice: 57200.00,
    quantity: 0.1,
    updatedAt: '2026-07-06T12:30:00-07:00',
    
    // Chart Config
    candles: btcCandles,
    entryTriggerTime: btcCandles[12].time,
    entryTriggerPrice: 58020.00,
    ticketTime: btcCandles[12].time,
    candidateEntryPrice: 58100.00,
    filledEntryTime: btcCandles[13].time,
    filledEntryPrice: 58100.00,
    stopLossPrice: 58450.00, // opening-range high
    takeProfitPrice: 57200.00,
    invalidationPrice: 58475.00,
    exitTime: btcCandles[22].time,
    exitPriceActual: 57200.00,
    
    steps: [
      { name: '1. 信号触发 (Signal)', status: 'completed', timestamp: '10:15:00', description: 'BTC 15m K线收于 $58,020，确认跌破开盘区间下轨。', ref: 'sig_btc_01' },
      { name: '2. 票据生成 (Ticket)', status: 'completed', timestamp: '10:15:02', description: '生成交易候选票据，保护锚定开盘区间上轨 $58,450 止损。', ref: 'tck_btc_01' },
      { name: '3. 最终安全门检查 (FinalGate)', status: 'completed', timestamp: '10:15:03', description: '检查通过：可用预算、防插针偏差都在安全阀值内。', ref: 'gate_btc_01' },
      { name: '4. 官方路径提交 (Submit)', status: 'completed', timestamp: '10:15:05', description: '通过隔离路径以 $58,100 限价开空 0.1 BTC 成功成交。', ref: 'tx_btc_01' },
      { name: '5. 保护委托挂接 (Protection)', status: 'completed', timestamp: '10:15:07', description: '双向止损止盈单挂接：止损 $58,450，止盈 $57,200。', ref: 'prot_btc_01' },
      { name: '6. 离场触发 (Exit)', status: 'completed', timestamp: '12:30:00', description: '价格跌至 $57,200，交易所端挂接止盈单自动触发成交平仓。', ref: 'exit_btc_01' },
      { name: '7. 系统对账 & 复盘', status: 'completed', timestamp: '12:35:00', description: '清算已完成，R倍数为 2.40。自动归入本日策略表现复盘。', ref: 'rev_btc_01' },
    ],
    entryFacts: [
      { name: 'Opening Range formed', value: '15m Range 58100 - 58450', isTrigger: true },
      { name: 'Breakdown Price', value: 'K线收盘 58020 < 下沿 58100', isTrigger: true },
    ],
    exitFacts: [
      { name: 'Triggered Take Profit', value: '$57,200.00 (Fired)', isTrigger: true },
      { name: 'Planned Stop Loss', value: '$58,450.00 (Cancelled)', isTrigger: false },
    ],
    auditRefs: ['recon_report_btc_01', 'binance_order_91823901', 'review_ledger_btc_01'],
  },
  {
    id: 'REPLAY-003',
    ticketId: 'TCK-BRF2-0706-09',
    strategyGroup: 'BRF2-001',
    symbol: 'ETHUSDT',
    side: 'short',
    stage: '已生成票据，未提交真实订单',
    status: 'ticket-not-submitted',
    ownerState: 'waiting_for_opportunity',
    entryReason: 'ETH 1h retacement 反弹至 $3,210，触发 BRF2-SHORT rally-failure 做空信号。',
    exitReason: '系统检测到 FinalGate 拦截：交易所端存在活动持仓对冲冲突，或系统根据 Owner 设置未勾选"允许真实提交"策略。',
    pnlUsdt: 0.00,
    rMultiple: 0.00,
    pctReturn: 0.00,
    slippageBps: 0.0,
    feesUsdt: 0.00,
    holdingDuration: '0分钟 (未提交)',
    entryPrice: 3210.00,
    exitPrice: undefined,
    quantity: 1,
    updatedAt: '2026-07-06T15:20:00-07:00',
    
    // Chart Config
    candles: ethCandles,
    entryTriggerTime: ethCandles[10].time,
    entryTriggerPrice: 3215.00,
    ticketTime: ethCandles[11].time,
    candidateEntryPrice: 3210.00, // dashed line on chart
    filledEntryTime: undefined, // empty - ticket only!
    filledEntryPrice: undefined,
    stopLossPrice: 3280.00, // rally_high_reference
    takeProfitPrice: 3050.00,
    invalidationPrice: 3300.00,
    exitTime: undefined,
    exitPriceActual: undefined,
    
    steps: [
      { name: '1. 信号触发 (Signal)', status: 'completed', timestamp: '15:20:00', description: 'ETH 1小时反弹失败，吞没阴线确立，触发做空信号。', ref: 'sig_eth_09' },
      { name: '2. 票据生成 (Ticket)', status: 'completed', timestamp: '15:20:02', description: '生成 Action-Time Ticket 候选交易票据。计划止损 $3,280。', ref: 'tck_eth_09' },
      { name: '3. 最终安全门拦截 (FinalGate Blocked)', status: 'failed', timestamp: '15:20:03', description: '安全检测未通过: Owner 策略配置禁止了该策略的"真实提交" (real-submit disabled)。', ref: 'gate_eth_09_blocked' },
      { name: '4. 官方路径提交 (Submit)', status: 'pending', timestamp: '--:--:--', description: '由于安全拦截，向 Operation Layer 提交的操作已取消。' },
      { name: '5. 保护委托挂接 (Protection)', status: 'pending', timestamp: '--:--:--', description: '无需要挂载的止损保护单。' },
    ],
    entryFacts: [
      { name: '4h Bearish Filter', value: '4h EMA 200 (3320) > Close', isTrigger: true },
      { name: 'Rally Magnitude', value: '1h Retracement +3.2%', isTrigger: true },
      { name: 'Rally Failure Confirm', value: 'Closed engulfing candle at $3210', isTrigger: true },
    ],
    exitFacts: [
      { name: 'Real Submit Eligibility', value: 'False (Blocked)', isTrigger: true },
    ],
    auditRefs: ['blocked_ticket_report_eth_09', 'gate_failure_log_eth_09'],
  },
  {
    id: 'REPLAY-004',
    ticketId: 'TCK-MPG-0706-02',
    strategyGroup: 'MPG-001',
    symbol: 'OPUSDT',
    side: 'long',
    stage: '已平仓 (亏损复盘)',
    status: 'reviewed',
    ownerState: 'completed',
    entryReason: 'OPUSDT 出现 strong buy volume 推动收高 1.88，触发 MPG-LONG 动量延续。',
    exitReason: '反弹动量未能持续，价格回落跌破 $1.82 止损线，自动止损平仓。',
    pnlUsdt: -120.00,
    rMultiple: -1.00,
    pctReturn: -3.19,
    slippageBps: 2.5,
    feesUsdt: 1.10,
    holdingDuration: '1小时20分钟',
    entryPrice: 1.88,
    exitPrice: 1.82,
    quantity: 2000,
    updatedAt: '2026-07-06T09:40:00-07:00',
    
    // Chart Config
    candles: opCandles,
    entryTriggerTime: opCandles[8].time,
    entryTriggerPrice: 1.87,
    ticketTime: opCandles[8].time,
    candidateEntryPrice: 1.88,
    filledEntryTime: opCandles[9].time,
    filledEntryPrice: 1.88,
    stopLossPrice: 1.82, // momentum_floor_reference
    takeProfitPrice: 2.10,
    invalidationPrice: 1.80,
    exitTime: opCandles[16].time,
    exitPriceActual: 1.82,
    
    steps: [
      { name: '1. 信号触发 (Signal)', status: 'completed', timestamp: '08:20:00', description: 'OPUSDT 动量突破 $1.87 触发。', ref: 'sig_op_02' },
      { name: '2. 票据生成 (Ticket)', status: 'completed', timestamp: '08:20:02', description: '生成交易候选票据，计算止损 $1.82。', ref: 'tck_op_02' },
      { name: '3. 安全检查 (FinalGate)', status: 'completed', timestamp: '08:20:03', description: '检查通过：可用预算充足。', ref: 'gate_op_02' },
      { name: '4. 官方路径提交 (Submit)', status: 'completed', timestamp: '08:20:04', description: '通过隔离路径以 $1.88 市价成交。', ref: 'tx_op_02' },
      { name: '5. 保护委托挂接 (Protection)', status: 'completed', timestamp: '08:20:06', description: '止损 $1.82 已上架交易所。', ref: 'prot_op_02' },
      { name: '6. 离场触发 (Exit)', status: 'completed', timestamp: '09:40:00', description: '动量耗尽，跌破 $1.82 止损线，成交平仓。', ref: 'exit_op_02' },
      { name: '7. 系统对账 & 复盘', status: 'completed', timestamp: '09:45:00', description: 'R倍数 -1.00，亏损已清算，正常归档。', ref: 'rev_op_02' },
    ],
    entryFacts: [
      { name: 'ATR Momentum Index', value: '1.68 > 1.50 (High Momentum)', isTrigger: true },
      { name: 'Close Resistance break', value: '$1.88 > resistance $1.86', isTrigger: true },
    ],
    exitFacts: [
      { name: 'Triggered Stop Loss', value: '$1.82 (Fired)', isTrigger: true },
      { name: 'Planned Take Profit', value: '$2.10 (Cancelled)', isTrigger: false },
    ],
    auditRefs: ['recon_report_op_02', 'binance_order_71283102', 'review_ledger_op_02'],
  },
];

// 6. Mock live console audit logs for Developer diagnostics under Intervention Center
export const mockAuditLogs = [
  { id: 'log-1', timestamp: '19:06:30', level: 'INFO', service: 'WATCHER', message: 'BTCUSDT 15m candle close 58020 recorded. Range breakdown validation in progress...' },
  { id: 'log-2', timestamp: '19:06:31', level: 'INFO', service: 'MONITOR', message: 'StrategyGroup SOR-001 state changed to PROCESSING. Signal captured: SOR-SHORT.' },
  { id: 'log-3', timestamp: '19:06:32', level: 'INFO', service: 'TICKET', message: 'Action-Time Ticket generated: ID TCK-SOR-0706-129 for BTCUSDT, side SHORT.' },
  { id: 'log-4', timestamp: '19:06:33', level: 'INFO', service: 'FINALGATE', message: 'Initiating Preflight FinalGate check for TCK-SOR-0706-129...' },
  { id: 'log-5', timestamp: '19:06:34', level: 'INFO', service: 'FINALGATE', message: 'Check 1: Equity coverage limit PASSED (Required: $5810, Covered: $8425).' },
  { id: 'log-6', timestamp: '19:06:35', level: 'INFO', service: 'FINALGATE', message: 'Check 2: Slippage tolerance PASSED (Tolerance: 50bps, Current: 12bps).' },
  { id: 'log-7', timestamp: '19:06:36', level: 'INFO', service: 'FINALGATE', message: 'Check 3: Active position limit PASSED (Max: 2, Current: 1).' },
  { id: 'log-8', timestamp: '19:06:37', level: 'INFO', service: 'FINALGATE', message: 'Check 4: Protection anchor reference PASSED (Stop Loss: 58450).' },
  { id: 'log-9', timestamp: 'INFO', service: 'MONITOR', message: 'Ready to proceed to L7 (Operation Layer Submission). Awaiting Final Authorization state.' },
  { id: 'log-10', timestamp: '18:45:10', level: 'INFO', service: 'PROTECTION', message: 'SOLUSDT long position stop loss successfully synchronized with Binance API ($139.10).' },
  { id: 'log-11', timestamp: '18:15:08', level: 'SUCCESS', service: 'OP_LAYER', message: 'Order submitted successfully via isolating path. SOLUSDT Long size 15, filled at $142.50.' },
  { id: 'log-12', timestamp: '14:12:00', level: 'WARNING', service: 'POLICY', message: 'MI-001 automatic pause triggered: Missing user-defined budget and runtime profile scope.' },
];
