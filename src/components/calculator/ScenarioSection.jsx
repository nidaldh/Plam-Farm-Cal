import React from 'react';
import { ScenarioInput, KpiCard, LoadBar, StatusBadge } from './UI';
import { BASE_DATA } from './constants';
import {
  TreesIcon,
  DropletIcon,
  PondIcon,
  TrendIcon,
  FactoryIcon,
  WavesIcon,
  ScaleIcon,
  ClockIcon,
  PlusIcon,
  CopyIcon,
  TrashIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
} from './Icons';

function AssetSelectorGroup({
  title,
  summary,
  items,
  selectedIds,
  onToggle,
  onSelectAll,
  onClearAll,
  activeClass,
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-3.5">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="min-w-0">
          <h4 className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">{title}</h4>
          <p className="text-[11px] text-slate-400 tabular-nums truncate">{summary}</p>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0 text-[10px] font-semibold">
          <button
            type="button"
            onClick={onSelectAll}
            className="px-1.5 py-0.5 rounded text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          >
            All
          </button>
          <span className="text-slate-300">/</span>
          <button
            type="button"
            onClick={onClearAll}
            className="px-1.5 py-0.5 rounded text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          >
            None
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => {
          const isActive = selectedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggle(item.id)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                isActive
                  ? `${activeClass} text-white shadow-sm`
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200/80 hover:text-slate-700'
              }`}
            >
              {item.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ScenarioSection({
  scenarioResults,
  plots,
  wells,
  roUnits,
  config,
  updateScenario,
  setScenarioSelection,
  duplicateScenario,
  removeScenario,
  addScenario,
  togglePlotInScenario,
  toggleWellInScenario,
  toggleRoInScenario,
}) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Scenarios & Analysis</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Compare operating configurations, pond dimensions, RO/well loads & hydraulic flow balance
          </p>
        </div>
        <button
          type="button"
          onClick={addScenario}
          className="inline-flex items-center justify-center gap-1.5 bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-800 transition-colors shadow-sm"
        >
          <PlusIcon className="w-4 h-4" />
          New Scenario
        </button>
      </div>

      {/* Multi-Scenario Comparison Table */}
      {scenarioResults.length > 1 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/90 overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Scenario Comparison
            </h3>
            <span className="text-xs text-slate-400">{scenarioResults.length} scenarios</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs text-left tabular-nums">
              <thead className="bg-slate-50/70 text-[11px] uppercase text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3">Scenario</th>
                  <th className="px-4 py-3 text-right">Palms</th>
                  <th className="px-4 py-3 text-right">Peak (m³/d)</th>
                  <th className="px-4 py-3 text-right">Storage (m³)</th>
                  <th className="px-4 py-3 text-right">RO Load</th>
                  <th className="px-4 py-3 text-right">Well Load</th>
                  <th className="px-4 py-3 text-right">Net Flow</th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scenarioResults.map((r) => (
                  <tr key={r.scenario.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-900">{r.scenario.name}</td>
                    <td className="px-4 py-3 text-right text-slate-700">{r.totalTrees.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-slate-700">
                      {r.dailyPeakDemand.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700">
                      {r.storageRequired.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-semibold ${
                        r.isRoOverload ? 'text-rose-600' : 'text-slate-700'
                      }`}
                    >
                      {r.dailyOpHours.toFixed(1)} h/d
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-semibold ${
                        r.isWellOverload ? 'text-rose-600' : 'text-slate-700'
                      }`}
                    >
                      {r.dailyWellOpHours.toFixed(1)} h/d
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-bold ${
                        r.isFlowDeficit ? 'text-rose-600' : 'text-emerald-700'
                      }`}
                    >
                      {r.flowBalance >= 0 ? '+' : ''}
                      {r.flowBalance.toFixed(0)} m³/h
                    </td>
                    <td className="px-4 py-3 text-right">
                      <StatusBadge status={r.systemStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {scenarioResults.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <p className="text-sm text-slate-500 mb-3">No scenarios configured.</p>
          <button
            type="button"
            onClick={addScenario}
            className="inline-flex items-center gap-1.5 bg-slate-900 text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-slate-800"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            Create First Scenario
          </button>
        </div>
      )}

      {scenarioResults.map((result) => {
        const s = result.scenario;
        const canDelete = scenarioResults.length > 1;
        const statusIsError =
          result.systemStatus === 'OVERLOAD' || result.systemStatus === 'CONFIG_ERROR';
        const statusIsWarn =
          result.systemStatus === 'FLOW_DEFICIT' || result.systemStatus === 'WARNING';

        return (
          <div
            key={s.id}
            className="bg-white rounded-2xl shadow-sm border border-slate-200/90 overflow-hidden"
          >
            {/* Scenario Top Control Bar */}
            <div className="bg-slate-50/80 p-5 sm:p-6 border-b border-slate-200/80 space-y-5">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <StatusBadge status={result.systemStatus} />
                  <input
                    type="text"
                    value={s.name}
                    onChange={(e) => updateScenario(s.id, 'name', e.target.value)}
                    className="text-lg sm:text-xl font-bold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-sky-500 focus:outline-none px-1 py-0.5 min-w-0 flex-1 transition-colors"
                    aria-label="Scenario name"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <ScenarioInput
                    label="RO Run"
                    unit="days"
                    value={s.roRunDays}
                    onChange={(v) => updateScenario(s.id, 'roRunDays', v)}
                    width="w-12"
                    title="Number of days RO units operate to fill the storage buffer"
                  />
                  <ScenarioInput
                    label="Supply Buff"
                    unit="h"
                    value={s.supplyBufferHours}
                    onChange={(v) => updateScenario(s.id, 'supplyBufferHours', v)}
                    width="w-12"
                    title="Hours of RO feed buffer stored in the supply pond"
                  />
                  <ScenarioInput
                    label="Custom Peak"
                    unit="m³/tree"
                    value={s.customPeakDemand}
                    onChange={(v) => updateScenario(s.id, 'customPeakDemand', v)}
                    width="w-14"
                    placeholder={BASE_DATA.Aug.Y7.toFixed(1)}
                    title="Override August Year-7 monthly water demand per tree (leave blank for 17.0 m³/tree)"
                  />
                  <ScenarioInput
                    label="Ponds"
                    value={s.numPonds}
                    onChange={(v) => updateScenario(s.id, 'numPonds', v)}
                    width="w-10"
                    title="Number of storage production ponds"
                  />

                  <div className="flex items-center gap-1 pl-1">
                    <button
                      type="button"
                      onClick={() => duplicateScenario(s.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition-colors"
                      title="Duplicate scenario"
                    >
                      <CopyIcon className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Duplicate</span>
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => removeScenario(s.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-white border border-rose-200 hover:bg-rose-50 transition-colors"
                        title="Delete scenario"
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Asset Selectors */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <AssetSelectorGroup
                  title="Included Plots"
                  summary={`${s.plotIds.length}/${plots.length} · ${result.totalTrees.toLocaleString()} palms`}
                  items={plots}
                  selectedIds={s.plotIds}
                  onToggle={(id) => togglePlotInScenario(s.id, id)}
                  onSelectAll={() => setScenarioSelection(s.id, 'plotIds', plots.map((p) => p.id))}
                  onClearAll={() => setScenarioSelection(s.id, 'plotIds', [])}
                  activeClass="bg-emerald-600 hover:bg-emerald-700"
                />
                <AssetSelectorGroup
                  title="Active Wells"
                  summary={`${s.wellIds.length}/${wells.length} · ${result.wellCapacity} m³/h`}
                  items={wells}
                  selectedIds={s.wellIds}
                  onToggle={(id) => toggleWellInScenario(s.id, id)}
                  onSelectAll={() => setScenarioSelection(s.id, 'wellIds', wells.map((w) => w.id))}
                  onClearAll={() => setScenarioSelection(s.id, 'wellIds', [])}
                  activeClass="bg-teal-600 hover:bg-teal-700"
                />
                <AssetSelectorGroup
                  title="Active RO Units"
                  summary={`${s.roIds.length}/${roUnits.length} · ${result.activeROOutputCap}/${result.activeROInputCap} m³/h`}
                  items={roUnits}
                  selectedIds={s.roIds}
                  onToggle={(id) => toggleRoInScenario(s.id, id)}
                  onSelectAll={() => setScenarioSelection(s.id, 'roIds', roUnits.map((r) => r.id))}
                  onClearAll={() => setScenarioSelection(s.id, 'roIds', [])}
                  activeClass="bg-sky-600 hover:bg-sky-700"
                />
              </div>
            </div>

            {/* Scenario Body */}
            <div className="p-5 sm:p-6 space-y-6">
              {/* Alerts Banner */}
              {result.hasWarnings && (
                <div
                  className={`rounded-xl p-3.5 border text-xs flex items-start gap-2.5 ${
                    statusIsError
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}
                >
                  <AlertTriangleIcon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <ul className="space-y-1">
                    {result.warnings.map((w) => (
                      <li key={w.code} className="font-medium">
                        {w.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 5 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <KpiCard
                  title="Total Palms"
                  value={result.totalTrees.toLocaleString()}
                  sub={`${result.totalDunums.toLocaleString(undefined, { maximumFractionDigits: 1 })} dunums · ${s.plotIds.length} plots`}
                  accent="emerald"
                  icon={<TreesIcon className="w-4 h-4" />}
                />
                <KpiCard
                  title={`Storage (${result.storageDays} Days)`}
                  value={`${result.storageRequired.toLocaleString(undefined, { maximumFractionDigits: 0 })} m³`}
                  sub="Irrigation buffer volume"
                  accent="sky"
                  icon={<DropletIcon className="w-4 h-4" />}
                />
                <KpiCard
                  title={`Prod. Ponds (${result.numPonds}×)`}
                  value={`${result.sidePerPond.toFixed(1)}m × ${result.sidePerPond.toFixed(1)}m`}
                  sub={`Depth ${result.pondDepth}m · ${result.areaPerPond.toLocaleString(undefined, { maximumFractionDigits: 0 })} m² each`}
                  accent="cyan"
                  icon={<PondIcon className="w-4 h-4" />}
                />
                <KpiCard
                  title="Supply Pond"
                  value={`${result.supplyPondSide.toFixed(1)}m × ${result.supplyPondSide.toFixed(1)}m`}
                  sub={`${result.supplyPondVolume.toLocaleString(undefined, { maximumFractionDigits: 0 })} m³ · ${s.supplyBufferHours}h · ${result.supplyPondDepth}m deep`}
                  accent="teal"
                  icon={<WavesIcon className="w-4 h-4" />}
                />
                <KpiCard
                  title="Peak Demand"
                  value={`${result.dailyPeakDemand.toLocaleString(undefined, { maximumFractionDigits: 0 })} m³/d`}
                  sub={`${result.peakMultiplier.toFixed(1)} m³/tree/mo (Aug)`}
                  accent="amber"
                  icon={<TrendIcon className="w-4 h-4" />}
                />
              </div>

              {/* 4 Engineering Detail Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {/* Card 1: Desalination (RO) */}
                <div className="bg-sky-50/50 rounded-xl p-4 border border-sky-200/70 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                        Desalination (RO)
                      </span>
                      <FactoryIcon className="w-4 h-4 text-sky-600" />
                    </div>
                    <div className="text-2xl font-bold text-slate-900 tabular-nums">
                      {result.desalVolNeeded.toLocaleString(undefined, { maximumFractionDigits: 0 })} m³
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                      Over {result.roRunDays} run {result.roRunDays === 1 ? 'day' : 'days'} ·{' '}
                      {(result.roRecoveryRate * 100).toFixed(1)}% recovery
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-sky-200/60 text-xs">
                    <div className="flex justify-between tabular-nums">
                      <span className="text-slate-600">Raw Feed (Wells):</span>
                      <strong className="text-slate-900">
                        {result.rawWaterForRO.toLocaleString(undefined, { maximumFractionDigits: 0 })} m³
                      </strong>
                    </div>
                    <div className="flex justify-between tabular-nums">
                      <span className="text-slate-600">Brine / Reject:</span>
                      <strong className="text-slate-700">
                        {result.brineVol.toLocaleString(undefined, { maximumFractionDigits: 0 })} m³
                      </strong>
                    </div>
                    <LoadBar
                      label="Daily RO Load"
                      hours={result.dailyOpHours}
                      percent={(result.dailyOpHours / 24) * 100}
                    />
                  </div>
                </div>

                {/* Card 2: Well Water */}
                <div className="bg-emerald-50/50 rounded-xl p-4 border border-emerald-200/70 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                        Well Water Supply
                      </span>
                      <WavesIcon className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="text-2xl font-bold text-slate-900 tabular-nums">
                      {result.totalWellWaterNeeded.toLocaleString(undefined, { maximumFractionDigits: 0 })} m³
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                      Feed {result.dailySupplyPondWellOpHours.toFixed(1)}h/d + Mixing{' '}
                      {result.dailyMixingWellOpHours.toFixed(1)}h/d
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-emerald-200/60 text-xs">
                    <div className="flex justify-between tabular-nums">
                      <span className="text-slate-600">Direct to Mixing:</span>
                      <strong className="text-slate-900">
                        {result.wellVolForMixing.toLocaleString(undefined, { maximumFractionDigits: 0 })} m³
                      </strong>
                    </div>
                    <div className="flex justify-between tabular-nums">
                      <span className="text-slate-600">To Supply Pond:</span>
                      <strong className="text-slate-900">
                        {result.rawWaterForRO.toLocaleString(undefined, { maximumFractionDigits: 0 })} m³
                      </strong>
                    </div>
                    <LoadBar
                      label="Daily Well Load"
                      hours={result.dailyWellOpHours}
                      percent={(result.dailyWellOpHours / 24) * 100}
                    />
                  </div>
                </div>

                {/* Card 3: Hydraulic Balance */}
                <div
                  className={`rounded-xl p-4 border flex flex-col justify-between gap-3 ${
                    result.isFlowDeficit
                      ? 'bg-rose-50/60 border-rose-200'
                      : 'bg-teal-50/50 border-teal-200/70'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`text-[11px] font-bold uppercase tracking-wider ${
                          result.isFlowDeficit ? 'text-rose-700' : 'text-teal-700'
                        }`}
                      >
                        Hydraulic Balance
                      </span>
                      <ScaleIcon
                        className={`w-4 h-4 ${
                          result.isFlowDeficit ? 'text-rose-600' : 'text-teal-600'
                        }`}
                      />
                    </div>
                    <div
                      className={`text-xl font-bold tabular-nums ${
                        result.isFlowDeficit ? 'text-rose-800' : 'text-teal-900'
                      }`}
                    >
                      {result.flowBalance >= 0 ? '+' : ''}
                      {result.flowBalance.toFixed(1)} m³/h
                    </div>
                    <div
                      className={`text-[11px] font-semibold mt-0.5 ${
                        result.isFlowDeficit ? 'text-rose-600' : 'text-teal-700'
                      }`}
                    >
                      {result.missingWells
                        ? 'No active wells selected'
                        : result.isFlowDeficit
                        ? 'Instantaneous flow deficit'
                        : 'Instantaneous flow balanced'}
                    </div>
                  </div>

                  <div
                    className={`space-y-1.5 pt-2 border-t text-xs tabular-nums ${
                      result.isFlowDeficit ? 'border-rose-200/70' : 'border-teal-200/70'
                    }`}
                  >
                    <div className="flex justify-between">
                      <span className="text-slate-600">Active Well Flow:</span>
                      <strong className="text-slate-900">{result.wellCapacity} m³/h</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">RO Feed + Mixing:</span>
                      <strong className="text-slate-900">
                        {result.instantaneousROFeed} + {result.instantaneousMixingDemand.toFixed(1)} m³/h
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Supply Pond Fill:</span>
                      <strong className="text-slate-900">
                        {result.supplyPondFillTime == null
                          ? '—'
                          : `${result.supplyPondFillTime.toFixed(1)} h`}
                      </strong>
                    </div>
                    {!result.isFlowDeficit &&
                      result.instantaneousTotalDemand > 0 &&
                      result.activeWellsCount > result.neededWellsCount && (
                        <div className="flex justify-between text-teal-700 font-semibold pt-0.5">
                          <span>Wells Needed:</span>
                          <span>
                            {result.neededWellsCount} of {result.activeWellsCount}
                          </span>
                        </div>
                      )}
                  </div>
                </div>

                {/* Card 4: System Status & Blending */}
                <div
                  className={`rounded-xl p-4 border flex flex-col justify-between gap-3 ${
                    statusIsError
                      ? 'bg-rose-50/60 border-rose-200'
                      : statusIsWarn
                      ? 'bg-amber-50/60 border-amber-200'
                      : 'bg-slate-50/80 border-slate-200/80'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        System & Blending
                      </span>
                      {result.systemStatus === 'OPTIMAL' ? (
                        <CheckCircleIcon className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <ClockIcon
                          className={`w-4 h-4 ${
                            statusIsError ? 'text-rose-600' : 'text-amber-600'
                          }`}
                        />
                      )}
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-bold text-slate-900 tabular-nums">
                        {(result.desalRatio * 100).toFixed(0)}% RO / {(result.wellRatio * 100).toFixed(0)}% Well
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                      Achieved salinity:{' '}
                      <strong className="text-slate-700">
                        {Math.round(result.achievedSalinity).toLocaleString()} ppm
                      </strong>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-200/70 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Blend Ratio:</span>
                      <strong className="text-slate-900">
                        {result.desalRatio > 0 && result.desalRatio < 1
                          ? `RO ${(result.desalRatio / result.wellRatio).toFixed(1)} : 1 Well`
                          : result.desalRatio >= 1
                          ? '100% RO'
                          : '100% Well'}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">RO Utilization:</span>
                      <strong className={result.isRoOverload ? 'text-rose-600' : 'text-slate-900'}>
                        {((result.dailyOpHours / 24) * 100).toFixed(0)}%
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Well Utilization:</span>
                      <strong className={result.isWellOverload ? 'text-rose-600' : 'text-slate-900'}>
                        {((result.dailyWellOpHours / 24) * 100).toFixed(0)}%
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
