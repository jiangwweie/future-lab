/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  Sliders,
  CheckCircle,
  XCircle,
  Search,
  Terminal,
  AlertTriangle,
  PlayCircle,
  Info,
  DollarSign
} from 'lucide-react';
import { OwnerInterventionItem, StrategyGroupItem } from '../types';
import { Card, Badge, Button } from './ui';

interface ExceptionsViewProps {
  interventionItems: OwnerInterventionItem[];
  setInterventionItems: React.Dispatch<React.SetStateAction<OwnerInterventionItem[]>>;
  strategies: StrategyGroupItem[];
  setStrategies: React.Dispatch<React.SetStateAction<StrategyGroupItem[]>>;
  auditLogs: any[];
}

export default function ExceptionsView({
  interventionItems,
  setInterventionItems,
  strategies,
  setStrategies,
  auditLogs,
}: ExceptionsViewProps) {
  const [logFilter, setLogFilter] = useState<'ALL' | 'WATCHER' | 'FINALGATE' | 'OP_LAYER' | 'POLICY'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Handle proposal resolution
  const handleResolveProposal = (itemId: string, strategyGroupId?: string) => {
    // 1. Remove/resolve item from list
    setInterventionItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, status: 'resolved' as const } : item))
    );

    // 2. If it is strategy group MI-001, activate it
    if (strategyGroupId) {
      setStrategies((prev) =>
        prev.map((s) => {
          if (s.id === strategyGroupId) {
            return {
              ...s,
              enabledState: 'enabled' as const,
              ownerStatus: 'running' as const,
              tradeabilitySummary: '等待机会',
              interventionStatus: '无需操作' as const,
            };
          }
          return s;
        })
      );
    }
  };

  // Filter logs based on search and selected service filter
  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      const matchesSearch = log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            log.service.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = logFilter === 'ALL' || log.service === logFilter;
      return matchesSearch && matchesFilter;
    });
  }, [auditLogs, searchQuery, logFilter]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 animate-fade-in pb-12">
      {/* Column 1 & 2: Intervention Center Policy & Budget gaps */}
      <div className="xl:col-span-2 space-y-6">
        <Card variant="default">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3 mb-4">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-rose-500 animate-pulse" />
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Owner 决策干预中心 (Intervention Center)
              </h3>
            </div>
            <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
              {interventionItems.filter((i) => i.status === 'pending').length} 个待处理干预提案
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-5 font-sans">
            此看板整合了系统级防线（FinalGate）触发的政策阻断事件。
            通过调整分配预算、授权运行范围或启动紧急恢复方案，你可以安全地向防线系统下达政策更新。
            <span className="text-rose-500 font-semibold"> 此面板的操作不会绕过任何安全机制，所有决策仍须经过东京节点的完整验证。</span>
          </p>

          {/* Intervention proposals list */}
          <div className="space-y-4">
            {interventionItems.map((item) => {
              const isPending = item.status === 'pending';
              return (
                <div
                  key={item.id}
                  id={`intervention-card-${item.id}`}
                  className={`p-4 rounded-lg border flex flex-col md:flex-row md:items-start justify-between gap-4 transition-all ${
                    !isPending
                      ? 'bg-slate-50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-900 opacity-60'
                      : item.severity === 'critical'
                      ? 'bg-rose-50 dark:bg-rose-500/5 border-rose-200 dark:border-rose-500/35 shadow-sm'
                      : 'bg-amber-50 dark:bg-amber-500/5 border-amber-200 dark:border-amber-500/35 shadow-sm'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2.5">
                      <span className={`w-2 h-2 rounded-full ${
                        !isPending ? 'bg-slate-400 dark:bg-slate-600' : item.severity === 'critical' ? 'bg-rose-500 animate-pulse' : 'bg-amber-500'
                      }`}></span>
                      <h4 className="text-xs font-semibold text-slate-900 dark:text-white">{item.title}</h4>
                      <span className="font-mono text-[9px] text-slate-500 bg-slate-100 dark:bg-slate-900 px-1.5 py-0.2 rounded border border-slate-200 dark:border-slate-800">
                        {item.type.toUpperCase()}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed max-w-[550px] font-sans">
                      {item.description}
                    </p>

                    {isPending && item.proposedAction && (
                      <div className="p-2 bg-slate-100/50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-900 rounded text-[10px] font-mono text-amber-600 dark:text-amber-500">
                        <span className="font-bold">系统建议方案 (Proposed):</span> {item.proposedAction}
                      </div>
                    )}
                  </div>

                  <div className="shrink-0 pt-1">
                    {isPending ? (
                      <button
                        id={`btn-resolve-${item.id}`}
                        onClick={() => handleResolveProposal(item.id, item.strategyGroup)}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-1.5 rounded text-xs transition-colors cursor-pointer flex items-center space-x-1.5 shadow"
                      >
                        {item.strategyGroup === 'MI-001' ? (
                          <>
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>分配预算并恢复</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>核准并应用政策</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded border border-emerald-200 dark:border-emerald-500/20 flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3" />
                        <span>已解决 (Resolved)</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Column 3: Live System Console & Logs */}
      <div>
        <Card variant="default" className="flex flex-col h-[520px] p-5">
          <div className="border-b border-slate-100 dark:border-slate-900 pb-3 mb-4">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-emerald-500" />
              <span>实时系统对账与防线控制台 (Console)</span>
            </h3>
            <span className="font-mono text-[9px] text-slate-400 dark:text-slate-600 block mt-0.5">Dual Tokyo/Singapore node live telemetry logs</span>
          </div>

          {/* Search box */}
          <div className="relative mb-3.5">
            <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="搜索系统日志..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded px-8 py-2 text-xs font-mono text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-slate-400 dark:focus:border-slate-700"
            />
          </div>

          {/* Micro-service filters */}
          <div className="flex flex-wrap gap-1 mb-4">
            {['ALL', 'WATCHER', 'FINALGATE', 'OP_LAYER', 'POLICY'].map((srv) => (
              <button
                key={srv}
                onClick={() => setLogFilter(srv as any)}
                className={`px-1.5 py-0.5 rounded text-[8px] font-mono cursor-pointer ${
                  logFilter === srv
                    ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 font-semibold'
                    : 'bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-850 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {srv}
              </button>
            ))}
          </div>

          {/* Logs Terminal window */}
          <div className="flex-1 bg-slate-50 dark:bg-slate-900/60 p-3 rounded border border-slate-150 dark:border-slate-900 font-mono text-[10px] overflow-y-auto space-y-2 text-slate-600 dark:text-slate-450">
            {filteredLogs.length > 0 ? (
              filteredLogs.map((log) => (
                <div key={log.id} className="leading-tight hover:bg-slate-100 dark:hover:bg-slate-900 py-0.5 rounded">
                  <span className="text-slate-400 dark:text-slate-600">[{log.timestamp}]</span>{' '}
                  <span className={`font-semibold ${
                    log.level === 'WARNING'
                      ? 'text-amber-600 dark:text-amber-500'
                      : log.level === 'SUCCESS'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}>
                    {log.service}:
                  </span>{' '}
                  <span className="text-slate-700 dark:text-slate-300">{log.message}</span>
                </div>
              ))
            ) : (
              <div className="text-center py-10 text-slate-400 dark:text-slate-600">
                未匹配到对应服务或搜索条件的日志条目
              </div>
            )}
            <div className="pt-2 border-t border-slate-150 dark:border-slate-900/50 flex items-center space-x-1 text-[9px] text-slate-400 dark:text-slate-500 italic">
              <span>Streaming Live Telemetry</span>
              <span className="terminal-cursor"></span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
