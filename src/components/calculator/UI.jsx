import React from 'react';

export function ConfigInput({ label, value, onChange, unit, highlight = false, hint }) {
  return (
    <div className="flex flex-col">
      <label className="text-[11px] font-semibold text-slate-600 mb-1.5 flex items-center justify-between gap-1">
        <span>{label}</span>
        {hint && <span className="text-[10px] font-normal text-slate-400">{hint}</span>}
      </label>
      <div className="relative flex items-center">
        <input
          type="number"
          min="0"
          step="any"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full py-2 pl-3 ${unit ? 'pr-12' : 'pr-3'} rounded-lg border text-sm font-semibold tabular-nums transition-all focus:outline-none focus:ring-2 ${
            highlight
              ? 'bg-emerald-50/50 border-emerald-200 text-emerald-950 focus:ring-emerald-500/30 focus:border-emerald-500'
              : 'bg-slate-50/70 border-slate-200 text-slate-800 hover:border-slate-300 focus:bg-white focus:ring-sky-500/30 focus:border-sky-500'
          }`}
        />
        {unit && (
          <span className="pointer-events-none absolute right-2.5 text-[11px] font-medium text-slate-400 select-none">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}

export function ScenarioInput({ label, value, onChange, width = 'w-16', placeholder, unit, title }) {
  return (
    <label
      title={title || label}
      className="inline-flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20 transition-all"
    >
      <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">{label}</span>
      <input
        type="number"
        min="0"
        step="any"
        value={value === 0 && placeholder ? '' : (value ?? '')}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`${width} text-xs font-bold text-slate-900 text-center bg-transparent tabular-nums focus:outline-none placeholder:text-slate-400 placeholder:font-medium`}
      />
      {unit && <span className="text-[10px] font-medium text-slate-400">{unit}</span>}
    </label>
  );
}

const ACCENT_STYLES = {
  emerald: {
    stripe: 'bg-emerald-500',
    iconBg: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70',
  },
  sky: {
    stripe: 'bg-sky-500',
    iconBg: 'bg-sky-50 text-sky-600 ring-1 ring-sky-200/70',
  },
  cyan: {
    stripe: 'bg-cyan-500',
    iconBg: 'bg-cyan-50 text-cyan-600 ring-1 ring-cyan-200/70',
  },
  teal: {
    stripe: 'bg-teal-500',
    iconBg: 'bg-teal-50 text-teal-600 ring-1 ring-teal-200/70',
  },
  amber: {
    stripe: 'bg-amber-500',
    iconBg: 'bg-amber-50 text-amber-600 ring-1 ring-amber-200/70',
  },
};

export function KpiCard({ title, value, sub, accent = 'sky', icon }) {
  const styles = ACCENT_STYLES[accent] || ACCENT_STYLES.sky;
  return (
    <div className="relative bg-white rounded-xl border border-slate-200/90 p-4 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <div className={`absolute top-0 inset-x-0 h-1 ${styles.stripe}`} />
      <div className="flex items-start justify-between gap-2 mb-2.5 pt-0.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{title}</span>
        <span className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${styles.iconBg}`}>
          {icon}
        </span>
      </div>
      <div className="text-xl sm:text-2xl font-bold text-slate-900 tabular-nums tracking-tight leading-tight">
        {value}
      </div>
      <div className="text-xs text-slate-500 mt-1 font-medium truncate" title={sub}>
        {sub}
      </div>
    </div>
  );
}

export function LoadBar({ label, hours, percent }) {
  const clamped = Math.max(0, Math.min(100, percent));
  const barColor =
    hours > 24 ? 'bg-rose-500' : hours >= 19.2 ? 'bg-amber-500' : 'bg-emerald-500';
  const textColor =
    hours > 24 ? 'text-rose-700' : hours >= 19.2 ? 'text-amber-700' : 'text-slate-700';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-600 font-medium">{label}</span>
        <span className={`font-bold tabular-nums ${textColor}`}>
          {hours.toFixed(1)} h/day ({percent.toFixed(0)}%)
        </span>
      </div>
      <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function StatusBadge({ status }) {
  const map = {
    OPTIMAL: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    FLOW_DEFICIT: 'bg-amber-100 text-amber-800 border-amber-200',
    WARNING: 'bg-amber-100 text-amber-800 border-amber-200',
    OVERLOAD: 'bg-rose-100 text-rose-800 border-rose-200',
    CONFIG_ERROR: 'bg-rose-100 text-rose-800 border-rose-200',
  };
  const labelMap = {
    OPTIMAL: 'Optimal',
    FLOW_DEFICIT: 'Flow Deficit',
    WARNING: 'Salinity Warning',
    OVERLOAD: 'Overload (>24h)',
    CONFIG_ERROR: 'Missing Assets',
  };
  const cls = map[status] || map.OPTIMAL;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${cls}`}>
      {labelMap[status] || status}
    </span>
  );
}
