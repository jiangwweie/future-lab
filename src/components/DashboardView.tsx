/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Wallet,
  ShieldCheck,
  Zap,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  History,
  Info,
  ChevronDown,
  ChevronUp,
  Server,
  Activity,
  Maximize2
} from 'lucide-react';
import {
  OwnerExplanationReadModel,
  AccountRiskSummary,
  TradeReplayItem,
  StrategyGroupItem,
} from '../types';
import { Card, Badge, Button, Metric, StatusDot } from './ui';

interface DashboardViewProps {
  explanation: OwnerExplanationReadModel;
  accountSummary: AccountRiskSummary;
  replays: TradeReplayItem[];
  strategies: StrategyGroupItem[];
  setCurrentTab: (tab: string) => void;
  setSelectedReplayId: (id: string) => void;
}

export default function DashboardView({
  explanation,
  accountSummary,
  replays,
  strategies,
  setCurrentTab,
  setSelectedReplayId,
}: DashboardViewProps) {
  const [showGlossary, setShowGlossary] = useState(false);

  // Select leading trade replay according to PRD priority:
  // needs_review/needs_attention -> active_position -> ticket_created_not_submitted -> latest_closed
  const getLeadingReplay = (): TradeReplayItem | undefined => {
    const needsAttention = replays.find((r) => r.status === 'needs-review');
    if (needsAttention) return needsAttention;
    
    const active = replays.find((r) => r.status === 'active');
    if (active) return active;
    
    const ticketNotSubmitted = replays.find((r) => r.status === 'ticket-not-submitted');
    if (ticketNotSubmitted) return ticketNotSubmitted;
    
    return replays[0]; // fallback
  };

  const leadingReplay = getLeadingReplay();

  // Unified mode checker
  const isRealSubmitActive = explanation.ownerState === 'running';

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* 1. Header Grid Metrics - Clean, professional, high-density key indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Metric
          label="系统运行模式 / Operating Mode"
          value={isRealSubmitActive ? "隔离层真实提交" : "只读观察与模拟"}
          trend={{
            type: isRealSubmitActive ? 'up' : 'neutral',
            text: isRealSubmitActive ? "Active-RealSubmit" : "Observation-Only"
          }}
        />
        <Metric
          label="风控前置状态 / Preflight Gate"
          value={explanation.plainLanguageStage}
          subLabel={explanation.technicalStage}
        />
        <Metric
          label="最新触发信号 / Signal Trigger"
          value={`${explanation.opportunitySymbol} • ${explanation.opportunitySide === 'long' ? '做多' : '做空'}`}
          subLabel={`策略: ${explanation.opportunityStrategyGroup}`}
        />
        <Metric
          label="安全监督状态 / Oversight"
          value={explanation.ownerActionRequired ? "需要干预" : "安全正常"}
          trend={{
            type: explanation.ownerActionRequired ? 'down' : 'up',
            text: explanation.ownerActionRequired ? "Action Required" : "Shield Active"
          }}
        />
      </div>

      {/* 2. Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Preflight Sandboxed Gateways (Replacing wall of Chinese text explanation) */}
        <div className="lg:col-span-2">
          <Card className="h-full flex flex-col justify-between" variant="default">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3 mb-5">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-amber-500" />
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    前置隔离网关验证状态 (Gateways & Sandboxes)
                  </h3>
                </div>
                <Badge variant="emerald">实时对账通过</Badge>
              </div>

              {/* Status Matrix - instead of text descriptions, we show a clean, visual grid representing active processes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Gateway 1 */}
                <div className="p-3.5 rounded bg-slate-50 dark:bg-slate-900/40 border border-slate-150 dark:border-slate-900/60 flex items-start space-x-3">
                  <div className="p-1.5 rounded bg-amber-500/10 text-amber-500 mt-0.5">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">1. Watcher 市场观察阀</span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">ACTIVE</span>
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-mono">
                      实时监测 Binance 主干资产波动，安全锁定突破信号。
                    </p>
                  </div>
                </div>

                {/* Gateway 2 */}
                <div className="p-3.5 rounded bg-slate-50 dark:bg-slate-900/40 border border-slate-150 dark:border-slate-900/60 flex items-start space-x-3">
                  <div className="p-1.5 rounded bg-amber-500/10 text-amber-500 mt-0.5">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">2. Signer 信号校验层</span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">VERIFIED</span>
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-mono">
                      最新触发: {explanation.opportunitySymbol} ({explanation.opportunitySide})
                    </p>
                  </div>
                </div>

                {/* Gateway 3 */}
                <div className="p-3.5 rounded bg-slate-50 dark:bg-slate-900/40 border border-slate-150 dark:border-slate-900/60 flex items-start space-x-3">
                  <div className="p-1.5 rounded bg-amber-500/10 text-amber-500 mt-0.5">
                    <Server className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">3. FinalGate 风控拦截阀</span>
                      <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono font-bold">READY (L6)</span>
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-mono">
                      可用预扣、杠杆配比、保护止损锚定全通过。
                    </p>
                  </div>
                </div>

                {/* Gateway 4 */}
                <div className="p-3.5 rounded bg-slate-50 dark:bg-slate-900/40 border border-slate-150 dark:border-slate-900/60 flex items-start space-x-3">
                  <div className="p-1.5 rounded bg-amber-500/10 text-amber-500 mt-0.5">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">4. Operation Layer 真实提交</span>
                      <span className={`text-[10px] font-mono font-bold ${isRealSubmitActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-600'}`}>
                        {isRealSubmitActive ? 'UNLOCKED' : '观察拦截'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-mono">
                      {isRealSubmitActive ? "隔离提交通道开启，挂架自动防守委托。" : "隔离保护机制运行：仅生成电子预审票据。"}
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Quick action notification bar */}
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-900 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-3">
              <div className="flex items-center space-x-2">
                <StatusDot status={isRealSubmitActive ? 'healthy' : 'warning'} />
                <span className="font-mono text-[10px] uppercase">通道代码:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {explanation.firstBlockerClass || "ACTIVE_GATEWAY"}
                </span>
              </div>
              <button
                id="btn-policy-adjust-quick"
                onClick={() => {
                  const settingsBtn = document.getElementById('btn-owner-policy-settings');
                  if (settingsBtn) settingsBtn.click();
                }}
                className="text-amber-500 hover:text-amber-600 font-semibold cursor-pointer flex items-center space-x-1 font-mono"
              >
                <span>修改准入政策 &rarr;</span>
              </button>
            </div>
          </Card>
        </div>

        {/* Right Column: Account & Budget Control */}
        <div>
          <Card className="h-full flex flex-col justify-between" variant="default">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3 mb-4">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-2">
                  <Wallet className="w-4 h-4 text-slate-400" />
                  <span>小额实验账户 (Sub-01)</span>
                </h3>
                <button
                  id="btn-go-to-risk"
                  onClick={() => setCurrentTab('risk')}
                  className="text-[10px] font-mono text-amber-500 hover:text-amber-400 cursor-pointer flex items-center space-x-0.5"
                >
                  <span>风险细则</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 uppercase block">总权益净值 / Net Equity</span>
                  <span className="font-mono text-2xl font-bold text-slate-900 dark:text-white tracking-tight block mt-0.5">
                    ${accountSummary.equity.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-slate-400 dark:text-slate-500">已使用额度</span>
                    <span className="text-slate-700 dark:text-slate-300 font-bold">
                      ${accountSummary.usedBudget.toLocaleString()} / ${accountSummary.budgetLimit.toLocaleString()}
                    </span>
                  </div>
                  {/* Unified styling bar */}
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500"
                      style={{ width: `${(accountSummary.usedBudget / accountSummary.budgetLimit) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div>
                    <span className="font-mono text-[9px] text-slate-400 dark:text-slate-500 uppercase block">可用流动资金</span>
                    <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                      ${accountSummary.availableBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div>
                    <span className="font-mono text-[9px] text-slate-400 dark:text-slate-500 uppercase block">风险预扣额</span>
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      ${accountSummary.reservedBudget.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-900 mt-6 text-[10px] font-mono text-slate-400 dark:text-slate-500 flex justify-between items-center">
              <span>杠杆配比上限:</span>
              <span className="text-slate-700 dark:text-slate-300 font-bold">0.21x / {accountSummary.leverageCap}.00x Max</span>
            </div>
          </Card>
        </div>

      </div>

      {/* 3. Replay Preview and Strategy Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Leading Trade Replay */}
        <Card variant="default">
          {leadingReplay ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-2">
                  <History className="w-4 h-4 text-slate-400" />
                  <span>核心生命周期回放 (Active/Replay)</span>
                </h3>
                <button
                  id="btn-go-to-replay"
                  onClick={() => {
                    setSelectedReplayId(leadingReplay.id);
                    setCurrentTab('replay');
                  }}
                  className="text-[10px] font-mono text-amber-500 hover:text-amber-400 cursor-pointer flex items-center space-x-0.5"
                >
                  <span>回放细节</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">{leadingReplay.symbol}</span>
                    <span className={`text-[10px] uppercase font-bold px-1.5 py-0.2 rounded font-mono ${
                      leadingReplay.side === 'long' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400'
                    }`}>
                      {leadingReplay.side === 'long' ? 'LONG' : 'SHORT'}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                    票据: {leadingReplay.ticketId}
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded border border-slate-150 dark:border-slate-900 font-mono text-[10px] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400 dark:text-slate-500">进场成本价:</span>
                    <span className="text-slate-800 dark:text-white font-medium">${leadingReplay.entryPrice.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 dark:text-slate-500">防护止损 SL:</span>
                    <span className="text-rose-500 font-semibold">${leadingReplay.stopLossPrice?.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded text-center border border-slate-150 dark:border-slate-900">
                  <span className="font-mono text-[9px] text-slate-400 dark:text-slate-500 block uppercase">当前盈亏 / PnL</span>
                  <span className={`font-mono text-xs font-bold block mt-0.5 ${leadingReplay.pnlUsdt >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {leadingReplay.pnlUsdt >= 0 ? '+' : ''}{leadingReplay.pnlUsdt.toFixed(2)} USDT
                  </span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded text-center border border-slate-150 dark:border-slate-900">
                  <span className="font-mono text-[9px] text-slate-400 dark:text-slate-500 block uppercase">风险倍数 / R</span>
                  <span className={`font-mono text-xs font-bold block mt-0.5 ${leadingReplay.rMultiple >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {leadingReplay.rMultiple >= 0 ? '+' : ''}{leadingReplay.rMultiple.toFixed(2)} R
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400 dark:text-slate-500 font-mono text-xs">
              暂无活动交易回放
            </div>
          )}
        </Card>

        {/* Strategy Matrix Panel */}
        <Card variant="default">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3 mb-4">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-slate-400" />
              <span>策略运行准入状况 (Attribution)</span>
            </h3>
            <button
              id="btn-go-to-strategies"
              onClick={() => setCurrentTab('strategies')}
              className="text-[10px] font-mono text-amber-500 hover:text-amber-400 cursor-pointer flex items-center space-x-0.5"
            >
              <span>策略管理</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-3 font-mono text-[11px]">
            {strategies.map((strat) => (
              <div key={strat.id} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900/40 pb-2 last:border-0 last:pb-0">
                <div className="flex items-center space-x-2">
                  <span className="text-slate-800 dark:text-white font-semibold text-xs">{strat.id}</span>
                  <span className="text-[10px] text-slate-450 dark:text-slate-500 truncate max-w-[120px]">{strat.name.split(' (')[0]}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold border ${
                    strat.enabledState === 'enabled'
                      ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40'
                      : strat.enabledState === 'paused'
                      ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/40 animate-pulse'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
                  }`}>
                    {strat.enabledState === 'enabled' ? '运行中' : strat.enabledState === 'paused' ? '已暂停' : '未启用'}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    ${strat.allocatedBudget.toLocaleString()} 预算
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

      </div>

      {/* 4. Bottom Audit Notification Strip */}
      {explanation.interventionItems.length > 0 && (
        <div className="bg-rose-50 dark:bg-rose-500/5 border border-rose-200 dark:border-rose-500/25 rounded-lg p-4 flex items-start space-x-3 shadow-sm">
          <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5 animate-pulse" />
          <div className="flex-1">
            <h4 className="text-xs font-semibold text-slate-900 dark:text-white font-mono flex items-center space-x-1.5">
              <span>[需要干预 / Intervention Action] {explanation.interventionItems[0].title}</span>
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
              {explanation.interventionItems[0].description}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-3">
              <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">建议方案: {explanation.interventionItems[0].proposedAction}</span>
              <button
                id="btn-go-to-intervention-bottom"
                onClick={() => setCurrentTab('intervention')}
                className="text-[10px] font-mono text-rose-600 dark:text-rose-400 hover:underline font-bold cursor-pointer"
              >
                前往干预中心处理 &rarr;
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Glossary Reference Box - Collapsed by default (Perfect solution for terms without cluttering interface) */}
      <div className="border border-slate-200 dark:border-slate-900 rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-950/40">
        <button
          id="btn-toggle-glossary"
          onClick={() => setShowGlossary(!showGlossary)}
          className="w-full flex items-center justify-between p-4 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900/60 transition-colors select-none cursor-pointer"
        >
          <div className="flex items-center space-x-2">
            <Info className="w-4 h-4 text-amber-500" />
            <span>策略口径与专业术语对照说明 (Glossary & Safety Terminology)</span>
          </div>
          {showGlossary ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showGlossary && (
          <div className="p-5 border-t border-slate-200 dark:border-slate-900 text-xs text-slate-500 dark:text-slate-400 leading-relaxed space-y-4 font-sans bg-white dark:bg-slate-950">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">Observation Only (只读观察模式)</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-450">
                  系统仅在隔离沙箱中监控行情并对账。策略触发信号时，仅会向 Owner 生成用于复盘的
                  <span className="text-slate-700 dark:text-slate-300 font-mono"> Action-Time Ticket (电子票据)</span>
                  ，不产生任何交易所写操作或真实订单。
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">FinalGate (最终风控前置校验)</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-450">
                  一客式自动化流程的核心防守门禁。当策略被检测触发，系统将在毫秒级对当前账户可用额度、杠杆比例限额以及交易所止损预扣进行网关审查，审查失败将直接拦截票据。
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">Operation Layer (物理隔离执行层)</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-450">
                  真实网络执行通道。只有在策略准入控制中，由 Owner 亲自手动点击确认解锁
                  <span className="text-amber-500 font-semibold"> "Real-Submit" </span>
                  权限后，通过 FinalGate 验证的安全票据才允许提交到此通道并执行正式平仓/建仓。
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">Double Node Check (双节点同步校验)</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-450">
                  东京执行节点与新加坡主干节点进行物理光纤专线热备双向对账，确保信号一致性，最大化降低对账漏单、双重交易等潜在网格延迟。
                </p>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded text-[11px] border border-slate-200 dark:border-slate-800 font-mono text-slate-400 dark:text-slate-500">
              <span className="font-bold text-slate-600 dark:text-slate-400">注意: </span>
              本控制面中展示的术语说明仅用作知识同步，确保 Owner 与底层交易内核的专业解释对齐。最终准入动作完全由上方 [策略准入控制] 配置决定。
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
