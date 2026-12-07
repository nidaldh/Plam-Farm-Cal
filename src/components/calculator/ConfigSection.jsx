import React from 'react';
import { ConfigInput } from './UI';
import { calculateSalinityMix } from './calculations';
import {
  SettingsIcon,
  DownloadIcon,
  UploadIcon,
  SheetIcon,
  RotateCcwIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
} from './Icons';

export function ConfigSection({
  config,
  updateConfig,
  palmsPerDunum,
  setPalmsPerDunum,
  onExportJson,
  onExportExcel,
  onImportClick,
  onResetDefaults,
  fileInputRef,
  onFileChange,
}) {
  const salinity = calculateSalinityMix(
    config.wellSalinity,
    config.desalSalinity,
    config.targetSalinity
  );
  const roPct = (salinity.desalRatio * 100).toFixed(0);
  const wellPct = (salinity.wellRatio * 100).toFixed(0);

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-slate-200/90 p-5 sm:p-6">
      {/* Header & Action Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0">
            <SettingsIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">Global Configuration</h2>
            <p className="text-xs text-slate-500">
              Water salinity targets, storage sizing depths & planting density
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportExcel}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-50 text-emerald-700 px-3 py-2 rounded-lg hover:bg-emerald-100 border border-emerald-200/80 transition-colors"
          >
            <SheetIcon className="w-3.5 h-3.5" />
            Export Excel
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-2 rounded-lg hover:bg-slate-200/80 border border-slate-200 transition-colors"
          >
            <DownloadIcon className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={onImportClick}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-sky-50 text-sky-700 px-3 py-2 rounded-lg hover:bg-sky-100 border border-sky-200/80 transition-colors"
          >
            <UploadIcon className="w-3.5 h-3.5" />
            Import JSON
          </button>
          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white text-slate-500 px-3 py-2 rounded-lg hover:bg-slate-100 hover:text-slate-700 border border-slate-200 transition-colors"
            title="Reset all inputs to factory defaults"
          >
            <RotateCcwIcon className="w-3.5 h-3.5" />
            Reset
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={onFileChange}
            className="hidden"
            accept="application/json"
          />
        </div>
      </div>

      {/* Grouped Configuration Fields (No Orphan Field) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Group 1: Water Salinity & Blending */}
        <div className="lg:col-span-5 bg-slate-50/70 rounded-xl border border-slate-200/70 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Water Salinity & Blending
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                salinity.isTargetUnreachable
                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                  : 'bg-sky-100 text-sky-800 border border-sky-200'
              }`}
            >
              {salinity.isTargetUnreachable ? (
                <AlertTriangleIcon className="w-3 h-3" />
              ) : (
                <CheckCircleIcon className="w-3 h-3" />
              )}
              {roPct}% RO / {wellPct}% Well → {Math.round(salinity.achievedSalinity).toLocaleString()} ppm
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <ConfigInput
              label="Well Salinity"
              unit="ppm"
              value={config.wellSalinity}
              onChange={(v) => updateConfig('wellSalinity', v)}
            />
            <ConfigInput
              label="Desal Salinity"
              unit="ppm"
              value={config.desalSalinity}
              onChange={(v) => updateConfig('desalSalinity', v)}
            />
            <ConfigInput
              label="Target Salinity"
              unit="ppm"
              value={config.targetSalinity}
              onChange={(v) => updateConfig('targetSalinity', v)}
              highlight
            />
          </div>
        </div>

        {/* Group 2: Storage & Pond Geometry */}
        <div className="lg:col-span-5 bg-slate-50/70 rounded-xl border border-slate-200/70 p-4 flex flex-col justify-between gap-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Storage & Pond Geometry
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <ConfigInput
              label="Storage Buffer"
              unit="days"
              value={config.storageDays}
              onChange={(v) => updateConfig('storageDays', v)}
            />
            <ConfigInput
              label="Prod. Pond Depth"
              unit="m"
              value={config.pondDepth}
              onChange={(v) => updateConfig('pondDepth', v)}
              highlight
            />
            <ConfigInput
              label="Supply Pond Depth"
              unit="m"
              value={config.supplyPondDepth}
              onChange={(v) => updateConfig('supplyPondDepth', v)}
              highlight
            />
          </div>
        </div>

        {/* Group 3: Planting Density */}
        <div className="lg:col-span-2 bg-emerald-50/40 rounded-xl border border-emerald-200/70 p-4 flex flex-col justify-between gap-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            Planting Density
          </span>
          <ConfigInput
            label="Palms / Dunum"
            unit="trees"
            value={palmsPerDunum}
            onChange={setPalmsPerDunum}
            highlight
          />
        </div>
      </div>
    </section>
  );
}
