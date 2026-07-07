/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  LayoutDashboard,
  ShieldAlert,
  TrendingUp,
  Sliders,
  History,
  Activity,
  Server,
  Globe2
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  pendingInterventionsCount: number;
}

export default function Sidebar({ currentTab, setCurrentTab, pendingInterventionsCount }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: '运行总览', icon: LayoutDashboard, sub: 'Overview' },
    { id: 'risk', label: '账户风险', icon: TrendingUp, sub: 'Account Risk' },
    { id: 'replay', label: '交易回放', icon: History, sub: 'Trade Replay' },
    { id: 'strategies', label: '策略监管', icon: Sliders, sub: 'Strategy Groups' },
    { id: 'intervention', label: '干预中心', icon: ShieldAlert, sub: 'Interventions', badge: pendingInterventionsCount },
  ];

  return (
    <aside id="sidebar-container" className="w-64 bg-slate-100/40 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-900 flex flex-col h-screen text-slate-700 dark:text-slate-300">
      {/* Brand logo */}
      <div className="p-6 border-b border-slate-200 dark:border-slate-900 flex items-center space-x-3">
        <div className="w-8 h-8 rounded bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 font-display font-bold text-lg tracking-wider">
          B
        </div>
        <div>
          <h1 className="font-display font-semibold text-sm tracking-wide text-slate-900 dark:text-white">BRC Owner</h1>
          <p className="font-mono text-[10px] text-slate-400 dark:text-slate-500 tracking-wider">TRADING CONSOLE v1.0</p>
        </div>
      </div>

      {/* Navigation menu */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <p className="px-3 font-mono text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">
          CONSOLE CONTROL
        </p>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded text-left transition-all ${
                isActive
                  ? 'bg-amber-500/10 border-l-2 border-amber-500 text-slate-900 dark:text-white font-semibold'
                  : 'hover:bg-slate-200/50 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-amber-500' : 'text-slate-400 dark:text-slate-500'}`} />
                <div>
                  <span className="text-xs block leading-tight">{item.label}</span>
                  <span className="font-mono text-[9px] text-slate-400 dark:text-slate-500 block leading-none">{item.sub}</span>
                </div>
              </div>
              {item.badge ? (
                <span className="bg-rose-50 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer with Live Tokyo Node Health status */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-900 bg-slate-50 dark:bg-slate-950/80 space-y-3 font-mono text-[10px] text-slate-400 dark:text-slate-500">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            <Activity className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
            <span className="text-slate-700 dark:text-slate-300">东京执行节点</span>
          </div>
          <span className="text-emerald-600 dark:text-emerald-400">● 运行中 (Running)</span>
        </div>
        
        <div className="space-y-1.5 bg-slate-100/50 dark:bg-slate-900/50 p-2.5 rounded border border-slate-200 dark:border-slate-900">
          <div className="flex items-center justify-between">
            <span className="flex items-center space-x-1">
              <Server className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              <span className="text-slate-500">Node Latency:</span>
            </span>
            <span className="text-slate-700 dark:text-slate-300">4.1ms</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center space-x-1">
              <Globe2 className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              <span className="text-slate-500">Environment:</span>
            </span>
            <span className="text-amber-600 dark:text-amber-500 uppercase font-bold">小额实验</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Server Time:</span>
            <span className="text-slate-700 dark:text-slate-300">UTC+8</span>
          </div>
        </div>

        <div className="text-center text-[9px] text-slate-400 dark:text-slate-600 pt-1">
          Authority: Owner Policy Guarded
        </div>
      </div>
    </aside>
  );
}
