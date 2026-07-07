/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Wallet,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  FileCheck,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Server
} from 'lucide-react';
import { AccountRiskSummary } from '../types';
import { Card, Badge, Metric, StatusDot } from './ui';

interface AccountRiskViewProps {
  accountSummary: AccountRiskSummary;
}

export default function AccountRiskView({ accountSummary }: AccountRiskViewProps) {
  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* 1. Statistics Cards using unified UI elements */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Metric
          label="总资产净值 / Equity"
          value={`$${accountSummary.equity.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
          trend={{
            type: 'up',
            text: "昨日清算 +0.42% (小额实验)"
          }}
        />
        <Metric
          label="可用预扣额度 / Available"
          value={`$${accountSummary.availableBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
          subLabel="100% 具备 Action-Time 覆盖"
        />
        <Metric
          label="活动持仓占用 / Used Budget"
          value={`$${accountSummary.usedBudget.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
          subLabel="当前占用率: 11.5%"
        />
        <Metric
          label="授权实验上限 / Budget Limit"
          value={`$${accountSummary.budgetLimit.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
          subLabel="Owner 政策分配安全上限"
        />
      </div>

      {/* 2. Active Positions Table wrapped in custom Card */}
      <Card variant="default" className="p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-emerald-500" />
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              活动实验仓位 (Active Positions)
            </h3>
          </div>
          <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">双边同步时间: 10秒前</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-900 bg-slate-50 dark:bg-slate-900/10 font-mono text-[10px] text-slate-400 dark:text-slate-500 uppercase">
                <th className="px-6 py-3">合约 symbol</th>
                <th className="px-6 py-3">方向 side</th>
                <th className="px-6 py-3 text-right">开仓均价 entry</th>
                <th className="px-6 py-3 text-right">当前价格 mark</th>
                <th className="px-6 py-3 text-right">持仓数量 size</th>
                <th className="px-6 py-3 text-right">名义价值 notional</th>
                <th className="px-6 py-3 text-right">浮动盈亏 pnl (usdt)</th>
                <th className="px-6 py-3 text-center">保护止损 stop loss</th>
                <th className="px-6 py-3 text-center">保护状态 status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-900 font-mono text-xs">
              {accountSummary.positions.length > 0 ? (
                accountSummary.positions.map((pos) => {
                  const isProfit = pos.unrealizedPnl >= 0;
                  return (
                    <tr key={pos.symbol} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 text-slate-700 dark:text-slate-300">
                      <td className="px-6 py-3.5 font-bold text-slate-900 dark:text-white">{pos.symbol}</td>
                      <td className="px-6 py-3.5">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          pos.side === 'long' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400'
                        }`}>
                          {pos.side === 'long' ? 'LONG (做多)' : 'SHORT (做空)'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right font-medium text-slate-800 dark:text-slate-200">${pos.entryPrice.toFixed(2)}</td>
                      <td className="px-6 py-3.5 text-right font-medium text-slate-800 dark:text-slate-200">${pos.currentPrice.toFixed(2)}</td>
                      <td className="px-6 py-3.5 text-right text-slate-500">{pos.size}</td>
                      <td className="px-6 py-3.5 text-right text-slate-500">${pos.notional.toFixed(2)}</td>
                      <td className={`px-6 py-3.5 text-right font-bold ${isProfit ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        <span className="flex items-center justify-end">
                          {isProfit ? <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />}
                          {isProfit ? '+' : ''}{pos.unrealizedPnl.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-center text-rose-500 font-semibold">${pos.stopLoss || '未挂接'}</td>
                      <td className="px-6 py-3.5 text-center">
                        <span className={`inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          pos.protectionStatus === 'active'
                            ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40'
                            : pos.protectionStatus === 'warning'
                            ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/40 animate-pulse'
                            : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/40'
                        }`}>
                          <span className="w-1 h-1 rounded-full bg-current"></span>
                          <span>{pos.protectionStatus === 'active' ? '交易所SL双向挂接中' : '保护单失效/未挂单'}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="px-6 py-10 text-center text-slate-400 dark:text-slate-500 font-mono">
                    当前无活动实验仓位
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 3. Risk Warnings and Security Policy explanation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Risk Audit Log */}
        <div className="lg:col-span-2">
          <Card variant="default" className="h-full">
            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-900 pb-3 mb-4">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                账户风险与防线事件审计 (Risk Events)
              </h3>
            </div>

            <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
              {accountSummary.riskAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3 rounded border text-[11px] font-mono leading-relaxed ${
                    alert.severity === 'critical'
                      ? 'bg-rose-50 dark:bg-rose-500/5 border-rose-200 dark:border-rose-500/25 text-rose-600 dark:text-rose-400'
                      : alert.severity === 'warning'
                      ? 'bg-amber-50 dark:bg-amber-500/5 border-amber-200 dark:border-amber-500/25 text-amber-600 dark:text-amber-400'
                      : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-900 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5 border-b border-slate-100 dark:border-slate-900/40 pb-1">
                    <span className="font-bold flex items-center space-x-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                      <span>{alert.severity === 'critical' ? 'CRITICAL RISK ALERT' : alert.severity === 'warning' ? 'SECURITY ALERT' : 'SYSTEM AUDIT'}</span>
                    </span>
                    <span className="text-slate-400 dark:text-slate-500 text-[10px]">{alert.timestamp}</span>
                  </div>
                  <p>{alert.message}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Security boundary policy card */}
        <div>
          <Card variant="default" className="h-full">
            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-900 pb-3 mb-4">
              <FileCheck className="w-4 h-4 text-emerald-500" />
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                防线联动自动保护声明
              </h3>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
              本控制台遵循 <span className="font-mono text-slate-800 dark:text-white bg-slate-100 dark:bg-slate-900 px-1 py-0.5 rounded">OWNER_RUNTIME_OPERATING_MODEL</span>，Owner 不具备直接在交易所层开平仓的直接控制权限，所有提交必须通过防线系统的最终安全门 (FinalGate)。
            </p>

            <div className="space-y-3 font-mono text-[10px] text-slate-500 dark:text-slate-500 bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded border border-slate-150 dark:border-slate-900 mt-4">
              <div className="flex items-start space-x-2">
                <span className="text-emerald-500 font-bold mt-0.5">✔</span>
                <div>
                  <span className="text-slate-800 dark:text-slate-300 font-semibold block">自动止损挂接机制 (Pullback Anchor)</span>
                  系统在 Operation Layer 开仓成交的同时，在同一微秒向交易所 API 下达双向止损委托挂件。
                </div>
              </div>
              
              <div className="flex items-start space-x-2">
                <span className="text-emerald-500 font-bold mt-0.5">✔</span>
                <div>
                  <span className="text-slate-800 dark:text-slate-300 font-semibold block">多层级差错对账 (Daily Reconciliation)</span>
                  每周期进行东京主节点、新加坡冗余节点与 Binance API 账目核对。差错率超过 0.01% 将直接触发 Hard Safety Stop。
                </div>
              </div>
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
}
