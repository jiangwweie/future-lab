/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import DashboardView from './components/DashboardView';
import AccountRiskView from './components/AccountRiskView';
import OrderLedgerView from './components/OrderLedgerView';
import StrategyGroupsView from './components/StrategyGroupsView';
import ExceptionsView from './components/ExceptionsView';

import {
  mockSystemHealth,
  mockStrategyGroups,
  mockAccountRisk,
  mockOwnerExplanation,
  mockTradeReplays,
  mockAuditLogs
} from './mockData';

import {
  StrategyGroupItem,
  OwnerInterventionItem,
  AccountRiskSummary,
  OwnerExplanationReadModel,
  TradeReplayItem
} from './types';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [selectedReplayId, setSelectedReplayId] = useState<string>('REPLAY-001');
  const [darkMode, setDarkMode] = useState<boolean>(true);

  // Synchronize darkMode with document classList
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Core application states (supporting full client-side mock reactive simulation)
  const [strategies, setStrategies] = useState<StrategyGroupItem[]>(mockStrategyGroups);
  const [interventionItems, setInterventionItems] = useState<OwnerInterventionItem[]>(
    mockOwnerExplanation.interventionItems
  );
  const [accountSummary, setAccountSummary] = useState<AccountRiskSummary>(mockAccountRisk);
  const [replays, setReplays] = useState<TradeReplayItem[]>(mockTradeReplays);
  const [auditLogs, setAuditLogs] = useState<any[]>(mockAuditLogs);
  const [policyState, setPolicyState] = useState({
    observation: true,
    ticketEligibility: true,
    realSubmitEligibility: false, // Default to FALSE to showcase BRC safe boundaries
  });

  const [serverTime, setServerTime] = useState<string>('');

  // Synchronized ticking clock in UTC+8 Beijing Time
  useEffect(() => {
    const updateClock = () => {
      const d = new Date();
      // Calculate local offsets for UTC+8
      const utc = d.getTime() + d.getTimezoneOffset() * 60000;
      const bjTime = new Date(utc + 3600000 * 8);
      const yyyy = bjTime.getFullYear();
      const mm = String(bjTime.getMonth() + 1).padStart(2, '0');
      const dd = String(bjTime.getDate()).padStart(2, '0');
      const hh = String(bjTime.getHours()).padStart(2, '0');
      const min = String(bjTime.getMinutes()).padStart(2, '0');
      const sec = String(bjTime.getSeconds()).padStart(2, '0');
      setServerTime(`${yyyy}-${mm}-${dd} ${hh}:${min}:${sec}`);
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Compute pending intervention items count
  const pendingInterventionsCount = interventionItems.filter((i) => i.status === 'pending').length;

  // Reactively sync policyState into SOR-001 or CPM-RO-001 preflight gates
  useEffect(() => {
    // If realSubmitEligibility is turned ON by user, we can resolve preflight warnings
    setReplays((prev) =>
      prev.map((r) => {
        if (r.id === 'REPLAY-003') {
          // If realSubmitEligibility is enabled, we simulate a gate check transition
          const nextSteps = [...r.steps];
          if (policyState.realSubmitEligibility) {
            nextSteps[2] = {
              name: '3. 最终安全门检查 (FinalGate)',
              status: 'completed',
              timestamp: '15:20:03',
              description: '安全检测已通过: Owner 策略配置开启了"真实提交" (real-submit enabled).',
              ref: 'gate_eth_09_passed',
            };
            nextSteps[3] = {
              name: '4. 官方路径提交 (Submit)',
              status: 'completed',
              timestamp: '15:20:05',
              description: '通过隔离路径以 $3,210.00 市价提交成功。',
              ref: 'tx_eth_09_passed',
            };
            return {
              ...r,
              stage: '已平仓 (核准平仓)',
              status: 'reviewed',
              pnlUsdt: 180.00,
              rMultiple: 1.8,
              steps: nextSteps,
            };
          } else {
            // Restore blocked
            nextSteps[2] = {
              name: '3. 最终安全门拦截 (FinalGate Blocked)',
              status: 'failed',
              timestamp: '15:20:03',
              description: '安全检测未通过: Owner 策略配置禁止了该策略的"真实提交" (real-submit disabled).',
              ref: 'gate_eth_09_blocked',
            };
            nextSteps[3] = {
              name: '4. 官方路径提交 (Submit)',
              status: 'pending',
              timestamp: '--:--:--',
              description: '由于安全拦截，向 Operation Layer 提交的操作已取消。',
            };
            return {
              ...r,
              stage: '已生成票据，未提交真实订单',
              status: 'ticket-not-submitted',
              pnlUsdt: 0,
              rMultiple: 0,
              steps: nextSteps,
            };
          }
        }
        return r;
      })
    );
  }, [policyState.realSubmitEligibility]);

  // Construct OwnerExplanation based on dynamic local states
  const dynamicExplanation: OwnerExplanationReadModel = {
    ...mockOwnerExplanation,
    ownerState: policyState.realSubmitEligibility ? 'running' : 'waiting_for_opportunity',
    plainLanguageStage: policyState.realSubmitEligibility 
      ? '正式多空自动化交易运行中 (Active-RealSubmit)' 
      : '只读观察和模拟票据模式 (Observation-Only)',
    plainLanguageReason: policyState.realSubmitEligibility
      ? '由于你在【策略准入控制】中启用了隔离层真实订单提交权限，系统已解锁 FinalGate -> Operation Layer 正式提交通道。当前 SOLUSDT 仓位持续执行实时保护机制挂接。'
      : '当前已关闭隔离层"真实提交"选项。即便行情触发突破信号，系统也仅生成 Action-Time Ticket 候选票据，不会下达任何真实成交指令。此设计完全符合 Owner 安全隔离防线。',
    plainLanguageNextSystemAction: policyState.realSubmitEligibility
      ? '系统正在轮询观察 SOR-001 信号。若触发，将直接挂接双向止损止盈委托单，并实时与东京/新加坡节点核对。'
      : '系统将在观察到 BTC 突破信号时，安全触发候选票据存档（可在回放中心查看拦截过程），等待你的准入政策确认。',
    interventionItems: interventionItems,
  };

  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <DashboardView
            explanation={dynamicExplanation}
            accountSummary={accountSummary}
            replays={replays}
            strategies={strategies}
            setCurrentTab={setCurrentTab}
            setSelectedReplayId={setSelectedReplayId}
          />
        );
      case 'risk':
        return <AccountRiskView accountSummary={accountSummary} />;
      case 'replay':
        return (
          <OrderLedgerView
            replays={replays}
            selectedReplayId={selectedReplayId}
            setSelectedReplayId={setSelectedReplayId}
          />
        );
      case 'strategies':
        return (
          <StrategyGroupsView
            strategies={strategies}
            setStrategies={setStrategies}
          />
        );
      case 'intervention':
        return (
          <ExceptionsView
            interventionItems={interventionItems}
            setInterventionItems={setInterventionItems}
            strategies={strategies}
            setStrategies={setStrategies}
            auditLogs={auditLogs}
          />
        );
      default:
        return (
          <DashboardView
            explanation={dynamicExplanation}
            accountSummary={accountSummary}
            replays={replays}
            strategies={strategies}
            setCurrentTab={setCurrentTab}
            setSelectedReplayId={setSelectedReplayId}
          />
        );
    }
  };

  return (
    <div id="app-shell" className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden font-sans antialiased">
      {/* Sidebar navigation */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        pendingInterventionsCount={pendingInterventionsCount}
      />

      {/* Main viewport */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Topbar context and action controls */}
        <Topbar
          systemHealth={mockSystemHealth}
          policyState={policyState}
          setPolicyState={setPolicyState}
          serverTime={serverTime}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />

        {/* Tab contents viewport */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-100/40 dark:bg-slate-900/10">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
