/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Clock,
  ShieldCheck,
  Zap,
  Activity,
  AlertTriangle,
  Info,
  Server,
  Settings,
  X,
  Plus,
  Sun,
  Moon
} from 'lucide-react';
import { SystemHealthStatus } from '../types';

interface TopbarProps {
  systemHealth: SystemHealthStatus;
  policyState: {
    observation: boolean;
    ticketEligibility: boolean;
    realSubmitEligibility: boolean;
  };
  setPolicyState: (state: any) => void;
  serverTime: string;
  darkMode: boolean;
  setDarkMode: (mode: boolean) => void;
}

export default function Topbar({
  systemHealth,
  policyState,
  setPolicyState,
  serverTime,
  darkMode,
  setDarkMode
}: TopbarProps) {
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [proposedPolicy, setProposedPolicy] = useState({ ...policyState });
  const [logMessages, setLogMessages] = useState<string[]>([]);

  // Update proposed policy when source policy state changes
  useEffect(() => {
    setProposedPolicy({ ...policyState });
  }, [policyState]);

  const handleSavePolicy = () => {
    setPolicyState({ ...proposedPolicy });
    setShowPolicyModal(false);
    
    // Add log
    const timestamp = new Date().toLocaleTimeString('zh-CN', { hour12: false });
    const logMsg = `[${timestamp}] Owner Policy Updated: Observation=${proposedPolicy.observation ? 'ON' : 'OFF'}, Ticket=${proposedPolicy.ticketEligibility ? 'ON' : 'OFF'}, RealSubmit=${proposedPolicy.realSubmitEligibility ? 'ON' : 'OFF'}`;
    setLogMessages((prev) => [logMsg, ...prev].slice(0, 5));
  };

  const getHealthBadge = (status: 'healthy' | 'warning' | 'critical') => {
    if (status === 'healthy') return 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30';
    if (status === 'warning') return 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/30';
    return 'bg-rose-50 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/30';
  };

  return (
    <header id="topbar-container" className="h-16 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-900 px-6 flex items-center justify-between text-slate-700 dark:text-slate-300">
      {/* Current environment details */}
      <div className="flex items-center space-x-6">
        <div className="flex items-center space-x-2">
          <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 uppercase">RUN PROFILE:</span>
          <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1 flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">CPM_SOR_MAINNET_LITE</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 uppercase">API STATUS:</span>
          <div className="flex items-center space-x-1 font-mono text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/10">
            <Server className="w-3 h-3" />
            <span>Binance READ-ONLY</span>
          </div>
        </div>
      </div>

      {/* Right control region */}
      <div className="flex items-center space-x-6">
        {/* System Health Status Badges */}
        <div className="hidden lg:flex items-center space-x-3 text-[10px] font-mono">
          <div className="flex items-center space-x-1.5">
            <span className="text-slate-400 dark:text-slate-500">东京/PG:</span>
            <span className={`px-1.5 py-0.5 rounded border ${getHealthBadge(systemHealth.tokyo)}`}>正常 (OK)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="text-slate-400 dark:text-slate-500">保护机制:</span>
            <span className={`px-1.5 py-0.5 rounded border ${getHealthBadge(systemHealth.protection)}`}>就绪 (Ready)</span>
          </div>
        </div>

        {/* Real-time server clock */}
        <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-300 font-mono text-xs">
          <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
          <span className="text-slate-400 dark:text-slate-500">SERVER UTC+8:</span>
          <span className="text-slate-900 dark:text-white font-medium">{serverTime}</span>
        </div>

        {/* Dark/Light Theme Toggle */}
        <button
          id="btn-theme-toggle"
          onClick={() => setDarkMode(!darkMode)}
          className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-300 transition-all cursor-pointer border border-slate-200 dark:border-slate-800"
          title={darkMode ? "切换到亮色" : "切换到暗黑"}
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>

        {/* Owner Policy Configuration Trigger Button */}
        <button
          id="btn-owner-policy-settings"
          onClick={() => setShowPolicyModal(true)}
          className="bg-slate-150 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-850 text-xs font-semibold px-3 py-1.5 rounded border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white flex items-center space-x-2 cursor-pointer transition-colors"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
          <span>策略准入控制</span>
          <Settings className="w-3 h-3 text-slate-400" />
        </button>
      </div>

      {/* Owner Policy Modal Window */}
      {showPolicyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-lg p-6 w-[550px] shadow-xl max-w-full">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-900 pb-3 mb-4">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-amber-500" />
                <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-white">Owner 政策准入与安全配置</h3>
              </div>
              <button
                onClick={() => setShowPolicyModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
              这里是 Owner 拥有的唯一安全准入配置面。通过开启或关闭对应的政策阀，直接控制整个自动化系统的运行级别。
              <span className="text-amber-500 font-medium"> 注意：系统仅在此范围合法时执行。任何对交易所直接写单、绕过预审模块的指令都是被严格隔离和禁止的。</span>
            </p>

            {/* Toggle sliders */}
            <div className="space-y-4 mb-6">
              <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded border border-slate-100 dark:border-slate-900 flex items-start justify-between">
                <div className="pr-4">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center space-x-1.5">
                    <span>1. 允许市场观察与推荐候选 (Observation)</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                    允许 Watcher 监测市场数据，允许在策略触发时生成非交易性推广候选数据（Candidate）。
                  </p>
                </div>
                <button
                  onClick={() => setProposedPolicy({ ...proposedPolicy, observation: !proposedPolicy.observation })}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    proposedPolicy.observation ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-850'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      proposedPolicy.observation ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded border border-slate-100 dark:border-slate-900 flex items-start justify-between">
                <div className="pr-4">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center space-x-1.5">
                    <span>2. 允许生成交易前正式票据 (Action-Time Ticket)</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                    当行情达到策略边界时，允许自动材料化出具备一客式审计追踪凭证的正式电子交易票据（Ticket）。
                  </p>
                </div>
                <button
                  onClick={() => setProposedPolicy({ ...proposedPolicy, ticketEligibility: !proposedPolicy.ticketEligibility })}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    proposedPolicy.ticketEligibility ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-850'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      proposedPolicy.ticketEligibility ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded border border-slate-100 dark:border-slate-900 flex items-start justify-between">
                <div className="pr-4">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center space-x-1.5">
                    <span>3. 允许隔离层真实提交订单 (Real-Submit Lane)</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                    通过最终安全门 FinalGate 后，允许系统经由官方隔离路径 Operation Layer 自动提交真实止损止盈关联挂单。
                  </p>
                </div>
                <button
                  onClick={() => setProposedPolicy({ ...proposedPolicy, realSubmitEligibility: !proposedPolicy.realSubmitEligibility })}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    proposedPolicy.realSubmitEligibility ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-850'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      proposedPolicy.realSubmitEligibility ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Audit warning info */}
            <div className="flex items-start space-x-2.5 bg-amber-500/5 border border-amber-500/10 p-3 rounded mb-5 text-[11px] text-amber-600 dark:text-amber-500 font-mono">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold uppercase">[安全边界约束] </span>
                保存新政策将修改系统的授权等级并立即写入 PG Policy 表。所有更改均会被记入不可篡改的链上审计证据日志。
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 border-t border-slate-200 dark:border-slate-900 pt-3">
              <button
                onClick={() => setShowPolicyModal(false)}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 px-4 py-1.5 rounded text-xs text-slate-600 dark:text-slate-300 font-medium cursor-pointer transition-colors border border-slate-200 dark:border-slate-800"
              >
                取消
              </button>
              <button
                onClick={handleSavePolicy}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors"
              >
                确认政策生效
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
