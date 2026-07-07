/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

// Card component with unified dark/light theme classes
export function Card({
  id,
  children,
  className = '',
  onClick,
  variant = 'default'
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: 'default' | 'glow' | 'danger' | 'warning';
}) {
  const baseStyle = "rounded-lg border p-5 transition-all";
  
  const themeStyles = {
    default: "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 text-slate-900 dark:text-slate-100 shadow-sm",
    glow: "bg-white dark:bg-slate-950 border-amber-300 dark:border-amber-900/60 shadow-md shadow-amber-500/5 dark:shadow-amber-500/5 text-slate-900 dark:text-slate-100",
    danger: "bg-white dark:bg-slate-950 border-rose-300 dark:border-rose-900/60 shadow-md shadow-rose-500/5 dark:shadow-rose-500/5 text-slate-900 dark:text-slate-100",
    warning: "bg-white dark:bg-slate-950 border-amber-300 dark:border-amber-900/60 shadow-md shadow-amber-500/5 dark:shadow-amber-500/5 text-slate-900 dark:text-slate-100",
  };

  return (
    <div
      id={id}
      onClick={onClick}
      className={`${baseStyle} ${themeStyles[variant]} ${onClick ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/40' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

// Badge component with highly unified status colors
export function Badge({
  children,
  variant = 'slate',
  className = ''
}: {
  children: React.ReactNode;
  variant?: 'slate' | 'emerald' | 'amber' | 'rose' | 'blue';
  className?: string;
}) {
  const styles = {
    slate: "bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800",
    emerald: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40",
    amber: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/40",
    rose: "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/40",
    blue: "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900/40",
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold border leading-none ${styles[variant]} ${className}`}>
      {children}
    </span>
  );
}

// Button component for terminal and actions
export function Button({
  id,
  children,
  onClick,
  variant = 'default',
  className = '',
  disabled = false
}: {
  id?: string;
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  variant?: 'default' | 'primary' | 'danger' | 'ghost';
  className?: string;
  disabled?: boolean;
}) {
  const baseStyle = "px-3.5 py-1.5 text-xs font-semibold rounded border cursor-pointer flex items-center justify-center space-x-1.5 transition-all select-none disabled:opacity-50 disabled:cursor-not-allowed";
  
  const styles = {
    default: "bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-850 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300",
    primary: "bg-amber-500 hover:bg-amber-600 dark:bg-amber-500 dark:hover:bg-amber-600 border-amber-500 text-slate-950 font-bold",
    danger: "bg-rose-500 hover:bg-rose-600 dark:bg-rose-500 dark:hover:bg-rose-600 border-rose-500 text-white",
    ghost: "bg-transparent hover:bg-slate-100 dark:hover:bg-slate-900 border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300",
  };

  return (
    <button
      id={id}
      onClick={onClick}
      className={`${baseStyle} ${styles[variant]} ${className}`}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

// Metric Component with highly concise status labels
export function Metric({
  label,
  value,
  subLabel,
  trend,
  className = ''
}: {
  label: string;
  value: string | number;
  subLabel?: string;
  trend?: {
    type: 'up' | 'down' | 'neutral';
    text: string;
  };
  className?: string;
}) {
  return (
    <div className={`p-4 rounded-lg border border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 shadow-sm ${className}`}>
      <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 uppercase block tracking-wider">{label}</span>
      <span className="font-mono text-xl font-bold text-slate-900 dark:text-white block mt-1 tracking-tight">{value}</span>
      {trend && (
        <span className={`inline-flex items-center space-x-0.5 font-mono text-[9px] mt-1.5 ${
          trend.type === 'up' ? 'text-emerald-500' : trend.type === 'down' ? 'text-rose-500' : 'text-slate-500'
        }`}>
          <span>{trend.type === 'up' ? '▲' : trend.type === 'down' ? '▼' : '●'}</span>
          <span>{trend.text}</span>
        </span>
      )}
      {!trend && subLabel && (
        <span className="font-mono text-[9px] text-slate-400 dark:text-slate-500 block mt-1.5">{subLabel}</span>
      )}
    </div>
  );
}

// Status Indicator Dot with elegant pulsing
export function StatusDot({
  status = 'healthy',
  className = ''
}: {
  status: 'healthy' | 'warning' | 'critical' | 'inactive';
  className?: string;
}) {
  const colors = {
    healthy: "bg-emerald-500",
    warning: "bg-amber-500",
    critical: "bg-rose-500",
    inactive: "bg-slate-500",
  };

  return (
    <span className="relative flex h-2 w-2">
      {status !== 'inactive' && (
        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${colors[status]}`}></span>
      )}
      <span className={`relative inline-flex rounded-full h-2 w-2 ${colors[status]} ${className}`}></span>
    </span>
  );
}
