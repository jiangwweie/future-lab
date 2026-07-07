/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Sliders,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  AlertTriangle
} from 'lucide-react';
import { StrategyGroupItem } from '../types';
import { Card, Badge, StatusDot } from './ui';

interface StrategyGroupsViewProps {
  strategies: StrategyGroupItem[];
  setStrategies: React.Dispatch<React.SetStateAction<StrategyGroupItem[]>>;
}

export default function StrategyGroupsView({ strategies, setStrategies }: StrategyGroupsViewProps) {
  const [selectedId, setSelectedId] = useState<string>(strategies[0].id);

  const selectedStrategy = strategies.find((s) => s.id === selectedId) || strategies[0];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20';
      case 'waiting_for_opportunity':
        return 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/20';
      case 'processing':
        return 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20 animate-pulse';
      case 'paused':
        return 'bg-slate-100 dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800';
      case 'needs_intervention':
        return 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/20';
      default:
        return 'bg-slate-100 dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800';
    }
  };

  const getFactStatusBadge = (status: 'ready' | 'missing' | 'stale' | 'not_applicable') => {
    switch (status) {
      case 'ready':
        return (
          <span className="inline-flex items-center space-x-1 font-mono text-[9px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/20">
            <CheckCircle2 className="w-2.5 h-2.5" />
            <span>已满足 (READY)</span>
          </span>
        );
      case 'missing':
        return (
          <span className="inline-flex items-center space-x-1 font-mono text-[9px] text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-500/20 animate-pulse">
            <Clock className="w-2.5 h-2.5" />
            <span>等待中 (PENDING)</span>
          </span>
        );
      case 'stale':
        return (
          <span className="inline-flex items-center space-x-1 font-mono text-[9px] text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-200 dark:border-rose-500/20">
            <XCircle className="w-2.5 h-2.5" />
            <span>已过期 (STALE)</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1 font-mono text-[9px] text-slate-500 bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800">
            <HelpCircle className="w-2.5 h-2.5" />
            <span>不适用 (N/A)</span>
          </span>
        );
    }
  };

  const toggleStrategyActive = (id: string) => {
    setStrategies((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const nextState = s.enabledState === 'enabled' ? 'paused' : 'enabled';
          return {
            ...s,
            enabledState: nextState,
            ownerStatus: nextState === 'enabled' ? 'running' : 'paused',
            tradeabilitySummary: nextState === 'enabled' ? '等待机会' : '待确认风险范围',
          };
        }
        return s;
      })
    );
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 animate-fade-in pb-12">
      {/* Left panel: Strategy Group Grid */}
      <div className="xl:col-span-2 space-y-4">
        <Card variant="default">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3 mb-4">
            <div className="flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-amber-500" />
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                策略运行与准入控制板 (Strategy Control Board)
              </h3>
            </div>
            <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">已准入5个独立策略模型</span>
          </div>

          <div className="space-y-3.5">
            {strategies.map((strat) => {
              const isSelected = strat.id === selectedId;
              const isEnabled = strat.enabledState === 'enabled';
              return (
                <div
                  key={strat.id}
                  id={`strategy-card-${strat.id}`}
                  onClick={() => setSelectedId(strat.id)}
                  className={`p-4 rounded-lg border transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    isSelected
                      ? 'bg-amber-500/5 border-amber-500/40 shadow-sm dark:shadow-none'
                      : 'bg-white hover:bg-slate-50 dark:bg-slate-950 dark:hover:bg-slate-900/40 border-slate-150 dark:border-slate-900'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2.5">
                      <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">{strat.id}</span>
                      <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[260px]">{strat.name}</h4>
                      <span className={`text-[10px] uppercase font-semibold font-mono px-1.5 py-0.2 rounded border ${getStatusColor(strat.ownerStatus)}`}>
                        {strat.ownerStatus === 'running' ? '运行中 (RUNNING)' : strat.ownerStatus === 'waiting_for_opportunity' ? '等待机会' : strat.ownerStatus === 'processing' ? '正在处理' : strat.ownerStatus === 'paused' ? '已挂起/暂停' : '干预中'}
                      </span>
                    </div>
                    
                    <p className="text-[11px] text-slate-450 dark:text-slate-500 max-w-[450px] truncate">{strat.productSummary}</p>
                    
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono text-[10px] text-slate-400 dark:text-slate-500">
                      <div>
                        <span>标的: </span>
                        <span className="text-slate-700 dark:text-slate-300 font-medium">{strat.symbols.join(', ')}</span>
                      </div>
                      <div>
                        <span>方向: </span>
                        <span className="text-slate-700 dark:text-slate-300 font-medium">{strat.supportedSide}</span>
                      </div>
                      <div>
                        <span>预算: </span>
                        <span className="text-slate-700 dark:text-slate-300 font-medium">${strat.allocatedBudget}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 shrink-0">
                    <div className="text-right font-mono text-[11px] hidden md:block pr-2">
                      <span className="text-slate-400 dark:text-slate-500 block uppercase text-[9px]">准入状态</span>
                      <span className="text-slate-800 dark:text-white font-semibold">{strat.tradeabilitySummary}</span>
                    </div>

                    {/* Enable/pause switch slider */}
                    <button
                      id={`toggle-btn-${strat.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleStrategyActive(strat.id);
                      }}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        isEnabled ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          isEnabled ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                    
                    <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-600 hidden md:block" />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Right panel: Strategy Deep Drilldown */}
      <div className="space-y-4">
        <Card variant="default">
          <div className="border-b border-slate-100 dark:border-slate-900 pb-3 mb-4">
            <span className="font-mono text-[10px] text-amber-500 uppercase tracking-widest block">STRATEGY PROFILE</span>
            <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white mt-1 flex items-center space-x-2">
              <span>{selectedStrategy.id} 策略审计清单</span>
              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
            </h3>
          </div>

          <div className="space-y-4">
            {/* Event Spec details */}
            <div className="bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded border border-slate-150 dark:border-slate-900 font-mono text-[11px] space-y-2">
              <h4 className="text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px] border-b border-slate-150 dark:border-slate-800 pb-1 mb-2 flex items-center space-x-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                <span>事件运行参数 (Active Spec)</span>
              </h4>
              <div className="flex justify-between">
                <span className="text-slate-400 dark:text-slate-500">Event Spec (事件编码):</span>
                <span className="text-slate-800 dark:text-white font-semibold">{selectedStrategy.eventSpec}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 dark:text-slate-500">Time Authority (时效权威):</span>
                <span className="text-slate-700 dark:text-slate-300 font-medium text-right max-w-[170px] truncate">{selectedStrategy.eventTimeAuthority}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 dark:text-slate-500">Protection Anchor (保护止损):</span>
                <span className="text-rose-500 font-semibold">{selectedStrategy.protectionReference}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-150 dark:border-slate-800">
                <span className="text-slate-400 dark:text-slate-500">分配预算 (Allocation):</span>
                <span className="text-slate-950 dark:text-white font-bold">${selectedStrategy.allocatedBudget} USDT</span>
              </div>
            </div>

            {/* RequiredFacts Check Matrix */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                <span>必要条件就绪矩阵 (RequiredFacts)</span>
              </h4>
              
              <div className="space-y-2">
                {selectedStrategy.requiredFacts.map((fact) => (
                  <div key={fact.name} className="bg-slate-50/50 dark:bg-slate-900/30 p-2.5 rounded border border-slate-150 dark:border-slate-900/80 flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <span className="font-mono text-xs font-semibold text-slate-800 dark:text-white block">{fact.name}</span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 block leading-tight">{fact.description}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="mb-1">{getFactStatusBadge(fact.status)}</div>
                      <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">{fact.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Keep or Revise Governance Selection */}
            <div className="pt-4 border-t border-slate-150 dark:border-slate-900 space-y-2">
              <h4 className="text-xs font-bold text-slate-450 dark:text-slate-400 uppercase tracking-wider">
                策略状态评估 (Governance Board)
              </h4>
              <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
                <div className="bg-slate-50 dark:bg-slate-900 p-2.5 rounded border border-slate-150 dark:border-slate-800 text-center">
                  <span className="text-slate-400 dark:text-slate-500 block">建议复盘决策</span>
                  <span className="text-amber-500 font-bold mt-0.5 block">{selectedStrategy.reviewOutcome}</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900 p-2.5 rounded border border-slate-150 dark:border-slate-800 text-center">
                  <span className="text-slate-400 dark:text-slate-500 block">东京对账状态</span>
                  <span className="text-emerald-500 font-bold mt-0.5 block">对账无误差</span>
                </div>
              </div>
            </div>

            {selectedStrategy.id === 'MI-001' && (
              <div className="flex items-start space-x-2.5 bg-rose-50 dark:bg-rose-500/5 border border-rose-200 dark:border-rose-500/20 p-3 rounded text-[11px] font-mono text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-4.5 h-4.5 shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <span className="font-semibold uppercase">[警告] </span>
                  MI-001 尚未绑定安全运行配置文件，且未确认分配预算上限。已触发系统级暂停状态（Temporarily Paused）。请在<b>干预中心</b>完成政策确认。
                </div>
              </div>
            )}

          </div>
        </Card>
      </div>
    </div>
  );
}
