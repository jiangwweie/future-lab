/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  History,
  TrendingUp,
  Activity,
  AlertTriangle,
  Clock,
  CheckCircle,
  Eye,
  Info,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import { TradeReplayItem } from '../types';
import { Card, Badge, Button } from './ui';

interface OrderLedgerViewProps {
  replays: TradeReplayItem[];
  selectedReplayId: string;
  setSelectedReplayId: (id: string) => void;
}

export default function OrderLedgerView({
  replays,
  selectedReplayId,
  setSelectedReplayId,
}: OrderLedgerViewProps) {
  const [filter, setFilter] = useState<'all' | 'active' | 'ticket-not-submitted' | 'closed' | 'needs-review'>('all');
  const [decisionTimeMode, setDecisionTimeMode] = useState<boolean>(false);
  const [hoveredCandleIndex, setHoveredCandleIndex] = useState<number | null>(null);

  // Filtered replays list
  const filteredReplays = useMemo(() => {
    return replays.filter((r) => {
      if (filter === 'all') return true;
      if (filter === 'active') return r.status === 'active';
      if (filter === 'ticket-not-submitted') return r.status === 'ticket-not-submitted';
      if (filter === 'closed') return r.status === 'closed' || r.status === 'reviewed';
      if (filter === 'needs-review') return r.status === 'needs-review';
      return true;
    });
  }, [replays, filter]);

  // Selected replay item
  const selectedReplay = useMemo(() => {
    return replays.find((r) => r.id === selectedReplayId) || replays[0];
  }, [replays, selectedReplayId]);

  // Render SVG Custom Candlestick Chart
  const chartHeight = 280;
  const chartWidth = 520;
  const paddingRight = 60;
  const paddingTop = 20;
  const paddingBottom = 30;
  const paddingLeft = 20;

  const chartSVG = useMemo(() => {
    if (!selectedReplay) return null;

    let candlesToRender = selectedReplay.candles;
    const entryTriggerIdx = 11; // Index where entry signal happens in mock data

    // If decision-time mode is on, mask/hide candles after the entry decision moment
    if (decisionTimeMode) {
      candlesToRender = selectedReplay.candles.slice(0, entryTriggerIdx + 2);
    }

    // Calculate Y-scale boundaries
    const prices = candlesToRender.flatMap((c) => [c.high, c.low]);
    if (selectedReplay.stopLossPrice) prices.push(selectedReplay.stopLossPrice);
    if (selectedReplay.takeProfitPrice) prices.push(selectedReplay.takeProfitPrice);
    if (selectedReplay.candidateEntryPrice) prices.push(selectedReplay.candidateEntryPrice);
    if (selectedReplay.filledEntryPrice) prices.push(selectedReplay.filledEntryPrice);

    const minPrice = Math.min(...prices) * 0.997;
    const maxPrice = Math.max(...prices) * 1.003;
    const priceRange = maxPrice - minPrice;

    // Mapping helper coordinates
    const getX = (index: number) => {
      const step = (chartWidth - paddingLeft - paddingRight) / Math.max(1, selectedReplay.candles.length - 1);
      return paddingLeft + index * step;
    };

    const getY = (price: number) => {
      return chartHeight - paddingBottom - ((price - minPrice) / priceRange) * (chartHeight - paddingTop - paddingBottom);
    };

    // Grid lines coordinates
    const horizontalGridPrices = [
      minPrice + priceRange * 0.25,
      minPrice + priceRange * 0.5,
      minPrice + priceRange * 0.75,
    ];

    return {
      getX,
      getY,
      minPrice,
      maxPrice,
      candlesToRender,
      gridPrices: horizontalGridPrices,
      entryTriggerIdx,
    };
  }, [selectedReplay, decisionTimeMode]);

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20';
      case 'ticket-not-submitted':
        return 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20';
      case 'reviewed':
        return 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700';
      case 'needs-review':
        return 'bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/25 animate-pulse';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 animate-fade-in pb-12">
      {/* Column 1: Trade Replay List */}
      <div className="xl:col-span-1">
        <Card variant="default" className="flex flex-col h-[650px] p-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-900 pb-3 mb-3">
            <History className="w-4 h-4 text-amber-500" />
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              交易与票据生命周期回放
            </h3>
          </div>

          {/* Tab filters */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {[
              { id: 'all', label: '全部' },
              { id: 'active', label: '持仓中' },
              { id: 'ticket-not-submitted', label: '未提交票据' },
              { id: 'closed', label: '已平仓' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id as any)}
                className={`px-2.5 py-1 text-[10px] font-mono font-medium rounded cursor-pointer transition-colors ${
                  filter === tab.id
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* List content */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredReplays.map((replay) => {
              const isSelected = replay.id === selectedReplayId;
              const isProfit = replay.pnlUsdt >= 0;
              return (
                <div
                  key={replay.id}
                  id={`replay-item-${replay.id}`}
                  onClick={() => setSelectedReplayId(replay.id)}
                  className={`p-3 rounded-md border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-amber-500/5 border-amber-500/40 shadow-sm dark:shadow-none'
                      : 'bg-white hover:bg-slate-50 dark:bg-slate-950 dark:hover:bg-slate-900 border-slate-150 dark:border-slate-900 hover:border-slate-200 dark:hover:border-slate-850'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center space-x-1.5">
                      <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">{replay.symbol}</span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase font-mono ${
                        replay.side === 'long' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      }`}>
                        {replay.side === 'long' ? 'LONG' : 'SHORT'}
                      </span>
                    </div>
                    <span className={`px-1.5 py-0.2 rounded text-[8px] font-mono ${getStatusBadgeClass(replay.status)}`}>
                      {replay.id}
                    </span>
                  </div>

                  <p className="text-[10px] text-slate-450 dark:text-slate-500 truncate mb-2">{replay.entryReason}</p>

                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-slate-400 dark:text-slate-500">{replay.strategyGroup}</span>
                    {replay.status !== 'ticket-not-submitted' ? (
                      <span className={`font-bold ${isProfit ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {isProfit ? '+' : ''}{replay.pnlUsdt.toFixed(2)} USDT ({replay.rMultiple >= 0 ? '+' : ''}{replay.rMultiple.toFixed(2)}R)
                      </span>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-500 font-semibold">[安全拦截未提交]</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Column 2 & 3: Detailed Interactive Replay Area */}
      <div className="xl:col-span-2 space-y-4">
        
        {/* Main interactive Candlestick viewer */}
        <Card variant="default">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3 mb-4 gap-2">
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-mono font-bold text-base text-slate-900 dark:text-white">{selectedReplay.symbol}</span>
                <span className={`text-[10px] uppercase font-bold px-1.5 py-0.2 rounded font-mono ${
                  selectedReplay.side === 'long' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400'
                }`}>
                  {selectedReplay.side === 'long' ? 'LONG 做多' : 'SHORT 做空'}
                </span>
                <span className="font-mono text-xs text-slate-400 dark:text-slate-500">[{selectedReplay.strategyGroup}]</span>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 block">{selectedReplay.entryReason}</span>
            </div>

            {/* Anti-Hindsight Decision-Time View Toggle */}
            <div className="flex items-center space-x-2 shrink-0">
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 flex items-center space-x-1">
                <Info className="w-3 h-3 text-amber-500" />
                <span>防后视偏差 mode:</span>
              </span>
              <button
                id="btn-toggle-decision-time"
                onClick={() => setDecisionTimeMode(!decisionTimeMode)}
                className={`px-2.5 py-1 text-[10px] font-mono font-semibold rounded border cursor-pointer flex items-center space-x-1.5 transition-colors ${
                  decisionTimeMode
                    ? 'bg-amber-500/10 border-amber-500 text-amber-600 dark:text-amber-400 font-bold'
                    : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-850 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{decisionTimeMode ? '决策刻度 (Decision View)' : '全景复盘 (Full Replay)'}</span>
              </button>
            </div>
          </div>

          {/* Render the actual Custom SVG Candlestick Chart */}
          {chartSVG && (
            <div className="relative bg-slate-50 dark:bg-slate-950 p-2 border border-slate-150 dark:border-slate-900/60 rounded overflow-hidden flex items-center justify-center">
              
              {/* Floating Candle Info Header on Hover */}
              <div className="absolute top-2 left-3 right-3 flex items-center justify-between text-[9px] font-mono text-slate-500 dark:text-slate-400 bg-white/90 dark:bg-slate-950/80 p-1.5 rounded border border-slate-200 dark:border-slate-900 shadow-sm">
                {hoveredCandleIndex !== null && chartSVG.candlesToRender[hoveredCandleIndex] ? (
                  <>
                    <span className="text-slate-900 dark:text-white font-bold">TIME: {chartSVG.candlesToRender[hoveredCandleIndex].time}</span>
                    <span>O: <span className="text-slate-700 dark:text-slate-300">${chartSVG.candlesToRender[hoveredCandleIndex].open}</span></span>
                    <span>H: <span className="text-slate-700 dark:text-slate-300">${chartSVG.candlesToRender[hoveredCandleIndex].high}</span></span>
                    <span>L: <span className="text-slate-700 dark:text-slate-300">${chartSVG.candlesToRender[hoveredCandleIndex].low}</span></span>
                    <span>C: <span className="text-slate-700 dark:text-slate-300">${chartSVG.candlesToRender[hoveredCandleIndex].close}</span></span>
                    <span className="text-slate-400">V: {chartSVG.candlesToRender[hoveredCandleIndex].volume}</span>
                  </>
                ) : (
                  <>
                    <span>[鼠标移到K线上可查看具体OHLC参数]</span>
                    <span className="text-slate-400 dark:text-slate-600">Decision Frame: 15m/1h Interval</span>
                  </>
                )}
              </div>

              {/* The SVG Canvas */}
              <svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="overflow-visible select-none">
                {/* 1. Horizontal grid lines */}
                {chartSVG.gridPrices.map((p, idx) => (
                  <g key={idx}>
                    <line
                      x1={paddingLeft}
                      y1={chartSVG.getY(p)}
                      x2={chartWidth - paddingRight}
                      y2={chartSVG.getY(p)}
                      stroke="var(--stroke-grid, #e2e8f0)"
                      className="stroke-slate-200 dark:stroke-slate-900"
                      strokeDasharray="2 3"
                    />
                    <text
                      x={chartWidth - paddingRight + 5}
                      y={chartSVG.getY(p) + 3}
                      className="fill-slate-400 dark:fill-slate-600 font-mono text-[9px]"
                    >
                      ${Math.round(p)}
                    </text>
                  </g>
                ))}

                {/* Vertical Decision Partition (Anti-hindsight boundary) */}
                {decisionTimeMode && (
                  <g>
                    <line
                      x1={chartSVG.getX(chartSVG.entryTriggerIdx + 1)}
                      y1={paddingTop}
                      x2={chartSVG.getX(chartSVG.entryTriggerIdx + 1)}
                      y2={chartHeight - paddingBottom}
                      stroke="#f59e0b"
                      strokeWidth={1.5}
                      strokeDasharray="3 3"
                    />
                    <rect
                      x={chartSVG.getX(chartSVG.entryTriggerIdx + 1)}
                      y={paddingTop}
                      width={chartWidth - paddingRight - chartSVG.getX(chartSVG.entryTriggerIdx + 1)}
                      height={chartHeight - paddingTop - paddingBottom}
                      fill="url(#hindsightMask)"
                    />
                    <text
                      x={chartSVG.getX(chartSVG.entryTriggerIdx + 1) + 5}
                      y={paddingTop + 15}
                      fill="#f59e0b"
                      className="font-mono text-[8px] font-bold"
                    >
                      防后视蒙层 (HINDSIGHT MASK ACTIVE)
                    </text>
                  </g>
                )}

                {/* 2. Candlesticks rendering */}
                {chartSVG.candlesToRender.map((candle, idx) => {
                  const x = chartSVG.getX(idx);
                  const highY = chartSVG.getY(candle.high);
                  const lowY = chartSVG.getY(candle.low);
                  const openY = chartSVG.getY(candle.open);
                  const closeY = chartSVG.getY(candle.close);
                  
                  const isUp = candle.close >= candle.open;
                  const bodyHeight = Math.max(1.5, Math.abs(closeY - openY));
                  const bodyY = Math.min(openY, closeY);
                  const candleWidth = 5;

                  return (
                    <g
                      key={idx}
                      onMouseEnter={() => setHoveredCandleIndex(idx)}
                      onMouseLeave={() => setHoveredCandleIndex(null)}
                      className="cursor-pointer"
                    >
                      {/* Shadow wick */}
                      <line
                        x1={x}
                        y1={highY}
                        x2={x}
                        y2={lowY}
                        stroke={isUp ? '#10b981' : '#f43f5e'}
                        strokeWidth={1}
                      />
                      {/* Real body */}
                      <rect
                        x={x - candleWidth / 2}
                        y={bodyY}
                        width={candleWidth}
                        height={bodyHeight}
                        fill={isUp ? '#10b981' : '#f43f5e'}
                        stroke={isUp ? '#10b981' : '#f43f5e'}
                        strokeWidth={0.5}
                      />
                    </g>
                  );
                })}

                {/* 3. Horizontal Price Lines and Markers (SL, TP, Entry) */}
                {selectedReplay.stopLossPrice && (
                  <g>
                    <line
                      x1={paddingLeft}
                      y1={chartSVG.getY(selectedReplay.stopLossPrice)}
                      x2={chartWidth - paddingRight}
                      y2={chartSVG.getY(selectedReplay.stopLossPrice)}
                      stroke="#f43f5e"
                      strokeWidth={1.2}
                      strokeDasharray="4 4"
                    />
                    <text
                      x={paddingLeft + 5}
                      y={chartSVG.getY(selectedReplay.stopLossPrice) - 4}
                      fill="#f43f5e"
                      className="font-mono text-[8px] font-bold"
                    >
                      止损SL: ${selectedReplay.stopLossPrice}
                    </text>
                  </g>
                )}

                {selectedReplay.takeProfitPrice && !decisionTimeMode && (
                  <g>
                    <line
                      x1={paddingLeft}
                      y1={chartSVG.getY(selectedReplay.takeProfitPrice)}
                      x2={chartWidth - paddingRight}
                      y2={chartSVG.getY(selectedReplay.takeProfitPrice)}
                      stroke="#10b981"
                      strokeWidth={1}
                      strokeDasharray="4 4"
                    />
                    <text
                      x={paddingLeft + 5}
                      y={chartSVG.getY(selectedReplay.takeProfitPrice) - 4}
                      fill="#10b981"
                      className="font-mono text-[8px] font-bold"
                    >
                      止盈TP: ${selectedReplay.takeProfitPrice}
                    </text>
                  </g>
                )}

                {/* Candidate Entry Dashed level (for ticket-created only) */}
                {selectedReplay.status === 'ticket-not-submitted' && selectedReplay.candidateEntryPrice && (
                  <g>
                    <line
                      x1={paddingLeft}
                      y1={chartSVG.getY(selectedReplay.candidateEntryPrice)}
                      x2={chartWidth - paddingRight}
                      y2={chartSVG.getY(selectedReplay.candidateEntryPrice)}
                      stroke="#f59e0b"
                      strokeWidth={1}
                      strokeDasharray="3 3"
                    />
                    <text
                      x={paddingLeft + 5}
                      y={chartSVG.getY(selectedReplay.candidateEntryPrice) - 4}
                      fill="#f59e0b"
                      className="font-mono text-[8px] font-bold"
                    >
                      候选入场价格: ${selectedReplay.candidateEntryPrice} (未成交)
                    </text>
                  </g>
                )}

                {/* Real Filled Entry Level */}
                {selectedReplay.filledEntryPrice && (
                  <g>
                    <line
                      x1={chartSVG.getX(chartSVG.entryTriggerIdx + 1)}
                      y1={chartSVG.getY(selectedReplay.filledEntryPrice)}
                      x2={decisionTimeMode ? chartSVG.getX(chartSVG.entryTriggerIdx + 1) + 20 : chartWidth - paddingRight}
                      y2={chartSVG.getY(selectedReplay.filledEntryPrice)}
                      className="stroke-slate-700 dark:stroke-white"
                      strokeWidth={1.5}
                    />
                    <circle
                      cx={chartSVG.getX(chartSVG.entryTriggerIdx + 1)}
                      cy={chartSVG.getY(selectedReplay.filledEntryPrice)}
                      r={4}
                      className="fill-slate-700 dark:fill-white"
                    />
                    <text
                      x={chartSVG.getX(chartSVG.entryTriggerIdx + 1) + 6}
                      y={chartSVG.getY(selectedReplay.filledEntryPrice) - 4}
                      className="fill-slate-800 dark:fill-white font-mono text-[8px] font-bold"
                    >
                      开仓成交: ${selectedReplay.filledEntryPrice}
                    </text>
                  </g>
                )}

                {/* Exit Point Marker */}
                {selectedReplay.exitPriceActual && !decisionTimeMode && (
                  <g>
                    <circle
                      cx={chartSVG.getX(22)}
                      cy={chartSVG.getY(selectedReplay.exitPriceActual)}
                      r={5}
                      fill={selectedReplay.pnlUsdt >= 0 ? '#10b981' : '#f43f5e'}
                      className="stroke-white dark:stroke-slate-900"
                      strokeWidth={1.2}
                    />
                    <text
                      x={chartSVG.getX(22) - 30}
                      y={chartSVG.getY(selectedReplay.exitPriceActual) - 8}
                      fill={selectedReplay.pnlUsdt >= 0 ? '#10b981' : '#f43f5e'}
                      className="font-mono text-[8px] font-bold"
                    >
                      出场离场: ${selectedReplay.exitPriceActual}
                    </text>
                  </g>
                )}

                {/* Bottom X axis times */}
                {chartSVG.candlesToRender.map((c, idx) => {
                  if (idx % 6 === 0) {
                    return (
                      <text
                        key={idx}
                        x={chartSVG.getX(idx)}
                        y={chartHeight - 10}
                        className="fill-slate-450 dark:fill-slate-600 font-mono text-[8px]"
                        textAnchor="middle"
                      >
                        {c.time}
                      </text>
                    );
                  }
                  return null;
                })}

                {/* SVG definitions for Mask */}
                <defs>
                  <linearGradient id="hindsightMask" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#0f172a" stopOpacity="0.75" />
                    <stop offset="100%" stopColor="#0f172a" stopOpacity="0.98" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          )}

          {/* Facts associated with Entry and Exit */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {/* Entry facts panel */}
            <div className="bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded border border-slate-150 dark:border-slate-900">
              <h4 className="text-[10px] font-bold text-slate-800 dark:text-slate-300 uppercase tracking-wider mb-2 flex items-center space-x-1.5 font-mono">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                <span>进场触发事实 (Entry Facts)</span>
              </h4>
              <div className="space-y-1.5 font-mono text-[10px]">
                {selectedReplay.entryFacts.map((fact, idx) => (
                  <div key={idx} className="flex justify-between border-b border-slate-100 dark:border-slate-900/30 pb-1">
                    <span className="text-slate-400 dark:text-slate-500">{fact.name}:</span>
                    <span className="text-slate-700 dark:text-slate-200 font-semibold">{fact.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Exit facts panel */}
            <div className="bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded border border-slate-150 dark:border-slate-900">
              <h4 className="text-[10px] font-bold text-slate-800 dark:text-slate-300 uppercase tracking-wider mb-2 flex items-center space-x-1.5 font-mono">
                <Info className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
                <span>离场/备用止损锚定 (Exit/Planned Overlays)</span>
              </h4>
              <div className="space-y-1.5 font-mono text-[10px]">
                {selectedReplay.exitFacts.map((fact, idx) => (
                  <div key={idx} className="flex justify-between border-b border-slate-100 dark:border-slate-900/30 pb-1">
                    <span className="text-slate-400 dark:text-slate-500">{fact.name}:</span>
                    <span className={`font-semibold ${fact.isTrigger ? 'text-rose-500 dark:text-rose-400 font-bold' : 'text-slate-700 dark:text-slate-400'}`}>
                      {fact.value} {fact.isTrigger ? '(Fired)' : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Bottom Split layout: Stepper on Left, Audit Refs on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          
          {/* Stepper (Completed Steps of Lifecycle) */}
          <Card variant="default" className="lg:col-span-2 p-4">
            <h4 className="text-[10px] font-bold text-slate-850 dark:text-slate-300 uppercase tracking-wider mb-3 flex items-center space-x-1 font-mono">
              <Layers className="w-3.5 h-3.5 text-amber-500" />
              <span>多阶段防线联动步骤 (Replay Stepper)</span>
            </h4>
            
            <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1">
              {selectedReplay.steps.map((step, idx) => (
                <div key={idx} className="flex items-start space-x-3">
                  {/* Circle indicator */}
                  <div className="shrink-0 mt-0.5">
                    {step.status === 'completed' ? (
                      <div className="w-4 h-4 rounded-full bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-[9px] font-bold border border-emerald-200 dark:border-emerald-500/40">
                        ✓
                      </div>
                    ) : step.status === 'current' ? (
                      <div className="w-4 h-4 rounded-full bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center text-[9px] font-bold border border-amber-200 dark:border-amber-500/40 animate-pulse">
                        ●
                      </div>
                    ) : step.status === 'failed' ? (
                      <div className="w-4 h-4 rounded-full bg-rose-50 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center text-[9px] font-bold border border-rose-200 dark:border-rose-500/40 font-mono">
                        ✗
                      </div>
                    ) : (
                      <div className="w-4 h-4 rounded-full bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-600 flex items-center justify-center text-[9px] font-bold border border-slate-200 dark:border-slate-800">
                        -
                      </div>
                    )}
                  </div>

                  {/* Step copy */}
                  <div className="flex-1 font-mono text-[10px]">
                    <div className="flex justify-between">
                      <span className={`font-semibold ${
                        step.status === 'completed' ? 'text-emerald-600 dark:text-emerald-400' : step.status === 'current' ? 'text-amber-600 dark:text-amber-400' : step.status === 'failed' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 dark:text-slate-555'
                      }`}>
                        {step.name}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500 text-[9px]">{step.timestamp}</span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-[10px] leading-tight mt-0.5">{step.description}</p>
                    {step.ref && (
                      <span className="text-[9px] text-slate-400 dark:text-slate-600 font-mono block mt-0.5">Audit Ref: {step.ref}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Audit Refs and Lineage Summary */}
          <Card variant="default" className="p-4 font-mono text-[10px] space-y-3">
            <h4 className="text-[10px] font-bold text-slate-850 dark:text-slate-300 uppercase tracking-wider border-b border-slate-100 dark:border-slate-900 pb-1.5 flex items-center space-x-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>不可篡改审计追踪 (Refs)</span>
            </h4>
            <div className="space-y-1">
              <span className="text-slate-400 dark:text-slate-500 block uppercase text-[8px]">Ticket Ledger Id:</span>
              <span className="text-slate-800 dark:text-slate-300 font-semibold truncate block bg-slate-50 dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-900/50">
                {selectedReplay.ticketId || '未生成'}
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400 dark:text-slate-500 block uppercase text-[8px]">Reconciled Files:</span>
              <div className="space-y-1">
                {selectedReplay.auditRefs.map((ref, idx) => (
                  <span key={idx} className="text-[9px] text-slate-500 dark:text-slate-400 truncate block bg-slate-50 dark:bg-slate-900/40 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-900/40">
                    {ref}
                  </span>
                ))}
              </div>
            </div>
            <div className="p-2 bg-slate-50 dark:bg-slate-900/20 border border-slate-150 dark:border-slate-900/60 rounded text-[9px] text-slate-400 dark:text-slate-500 leading-tight">
              所有回放数据均由东京/新加坡审计对账模块生成。满足 <b>OWNER_EXPLANATION_READ_MODEL</b>。
            </div>
          </Card>

        </div>

      </div>
    </div>
  );
}
