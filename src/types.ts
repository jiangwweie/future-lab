/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type OwnerState =
  | 'not_enabled'
  | 'running'
  | 'waiting_for_opportunity'
  | 'processing'
  | 'temporarily_unavailable'
  | 'needs_intervention'
  | 'paused'
  | 'completed';

export type OpportunitySide = 'long' | 'short' | 'event_specific';

export interface OwnerInterventionItem {
  id: string;
  type: 'policy_gap' | 'budget_gap' | 'scope_gap' | 'runtime_unavailable' | 'safety_stop' | 'recovery_review' | 'strategy_review';
  title: string;
  description: string;
  strategyGroup?: string;
  severity: 'warning' | 'critical' | 'info';
  status: 'pending' | 'resolved' | 'dismissed';
  proposedAction?: string;
  createdAt: string;
}

export interface OwnerExplanationReadModel {
  ownerState: OwnerState;
  hasOpportunity: boolean;
  opportunityStrategyGroup?: string;
  opportunitySymbol?: string;
  opportunitySide?: OpportunitySide;
  opportunitySummary: string;
  plainLanguageStage: string;
  plainLanguageReason: string;
  plainLanguageNextSystemAction: string;
  accountSafetySummary: string;
  protectionSummary: string;
  riskSummary: string;
  ownerActionRequired: boolean;
  ownerActionReason?: string;
  interventionItems: OwnerInterventionItem[];
  technicalStage?: string;
  firstBlockerClass?: string;
  noTradeReasonCode?: string;
  authorityBoundary: string;
  lineageRefs: string[];
  auditRefs: string[];
  updatedAt: string;
}

export interface StrategyGroupItem {
  id: string; // CPM-RO-001, MPG-001, etc.
  name: string; // Pullback Reclaim, Momentum Persistence, etc.
  symbols: string[];
  supportedSide: string;
  eventSpec: string;
  eventTimeAuthority: string;
  protectionReference: string;
  productSummary: string;
  enabledState: 'not_enabled' | 'enabled' | 'paused';
  ownerStatus: OwnerState;
  tradeabilitySummary: string; // 等待机会, 待准入, etc.
  firstBlockerClass?: string;
  firstBlockerDetail?: string;
  fundsStatus: '资金正常' | '预算不足' | '暂未分配';
  orderPositionStatus: string;
  protectionStatus: '保护正常' | '未附带保护' | '待配置';
  interventionStatus: '无需操作' | '需要介入';
  requiredFacts: {
    name: string;
    description: string;
    status: 'ready' | 'missing' | 'stale' | 'not_applicable';
    value?: string;
  }[];
  reviewOutcome: '保留' | '调整' | '暂停' | '停用' | '待复盘';
  allocatedBudget: number;
  usedBudget: number;
}

export interface Candle {
  time: string; // hh:mm or yyyy-MM-dd
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TradeReplayItem {
  id: string; // Replay ID
  ticketId?: string;
  strategyGroup: string;
  symbol: string;
  side: 'long' | 'short';
  stage: string; // e.g. "Reviewed", "Active Position"
  status: 'active' | 'closed' | 'ticket-not-submitted' | 'reviewed' | 'needs-review';
  ownerState: OwnerState;
  entryReason: string;
  exitReason: string;
  pnlUsdt: number;
  rMultiple: number; // R multiple
  pctReturn: number;
  slippageBps: number;
  feesUsdt: number;
  holdingDuration: string;
  entryPrice: number;
  exitPrice?: number;
  quantity: number;
  updatedAt: string;
  
  // Chart markers
  candles: Candle[];
  entryTriggerTime?: string;
  entryTriggerPrice?: number;
  ticketTime?: string;
  candidateEntryPrice?: number;
  filledEntryTime?: string;
  filledEntryPrice?: number;
  stopLossPrice?: number;
  takeProfitPrice?: number;
  invalidationPrice?: number;
  exitTime?: string;
  exitPriceActual?: number;
  
  // Step list for event stepper
  steps: {
    name: string;
    status: 'completed' | 'current' | 'pending' | 'failed';
    timestamp: string;
    description: string;
    ref?: string;
  }[];
  
  // Facts associated with entry/exit
  entryFacts: { name: string; value: string; isTrigger?: boolean }[];
  exitFacts: { name: string; value: string; isTrigger?: boolean }[];
  auditRefs: string[];
}

export interface SystemHealthStatus {
  tokyo: 'healthy' | 'warning' | 'critical';
  pg: 'healthy' | 'warning' | 'critical';
  watcher: 'healthy' | 'warning' | 'critical';
  monitor: 'healthy' | 'warning' | 'critical';
  account: 'healthy' | 'warning' | 'critical';
  protection: 'healthy' | 'warning' | 'critical';
}

export interface AccountRiskSummary {
  equity: number;
  availableBalance: number;
  usedBudget: number;
  reservedBudget: number;
  budgetLimit: number;
  leverageCap: number;
  positions: {
    symbol: string;
    side: 'long' | 'short';
    entryPrice: number;
    currentPrice: number;
    size: number;
    notional: number;
    unrealizedPnl: number;
    stopLoss?: number;
    takeProfit?: number;
    protectionStatus: 'active' | 'warning' | 'none';
  }[];
  riskAlerts: {
    id: string;
    severity: 'info' | 'warning' | 'critical';
    message: string;
    timestamp: string;
  }[];
}
