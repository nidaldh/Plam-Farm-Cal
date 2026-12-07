import React from 'react';
import { calculateTrees, toNonNegativeNumber } from './calculations';
import {
  TreesIcon,
  WavesIcon,
  FactoryIcon,
  PlusIcon,
  TrashIcon,
  LockIcon,
  UnlockIcon,
} from './Icons';

export function AssetSection({
  plots,
  addPlot,
  updatePlot,
  togglePlotFixedTrees,
  removePlot,
  wells,
  addWell,
  updateWell,
  removeWell,
  roUnits,
  addRoUnit,
  updateRoUnit,
  removeRoUnit,
  palmsPerDunum,
}) {
  const totalDunums = plots.reduce((sum, p) => sum + toNonNegativeNumber(p.dunums, 0), 0);
  const totalTrees = plots.reduce((sum, p) => sum + calculateTrees(p, palmsPerDunum), 0);
  const totalWellCap = wells.reduce((sum, w) => sum + toNonNegativeNumber(w.capacity, 0), 0);
  const totalRoOut = roUnits.reduce((sum, r) => sum + toNonNegativeNumber(r.capacity, 0), 0);
  const totalRoIn = roUnits.reduce((sum, r) => sum + toNonNegativeNumber(r.inputCapacity, 0), 0);
  const overallRecovery = totalRoIn > 0 ? (totalRoOut / totalRoIn) * 100 : 0;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 1. Farm Plots */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200/90 flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70 flex items-center justify-center flex-shrink-0">
              <TreesIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900">Farm Plots</h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {plots.length} plots · {totalDunums.toLocaleString(undefined, { maximumFractionDigits: 1 })} dn ·{' '}
                <strong className="text-emerald-700">{totalTrees.toLocaleString()}</strong> palms
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={addPlot}
            className="inline-flex items-center gap-1 text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1.5 rounded-lg font-semibold hover:bg-emerald-100 border border-emerald-200/70 transition-colors flex-shrink-0"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            Add Plot
          </button>
        </div>

        <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
          {plots.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
              No plots added yet. Click &ldquo;Add Plot&rdquo; to begin.
            </div>
          ) : (
            plots.map((plot) => {
              const isFixed = plot.existingTrees != null;
              const computedTrees = calculateTrees(plot, palmsPerDunum);
              return (
                <div
                  key={plot.id}
                  className="p-2.5 bg-slate-50/80 hover:bg-slate-50 rounded-xl border border-slate-200/70 space-y-2 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={plot.name}
                      onChange={(e) => updatePlot(plot.id, 'name', e.target.value)}
                      className="flex-1 min-w-0 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      placeholder="Plot name"
                    />
                    <div className="relative flex items-center w-24">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={plot.dunums ?? ''}
                        onChange={(e) => updatePlot(plot.id, 'dunums', e.target.value)}
                        className="w-full py-1.5 pl-2 pr-7 bg-white border border-slate-200 rounded-lg text-sm font-semibold tabular-nums text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        placeholder="0"
                      />
                      <span className="pointer-events-none absolute right-2 text-[10px] font-semibold text-slate-400">
                        dn
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePlot(plot.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Remove plot"
                      aria-label={`Remove ${plot.name}`}
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs pl-0.5">
                    {isFixed ? (
                      <div className="flex items-center gap-2 flex-1">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold uppercase">
                          Fixed
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={plot.existingTrees ?? ''}
                          onChange={(e) => updatePlot(plot.id, 'existingTrees', e.target.value)}
                          className="w-24 px-2 py-0.5 bg-white border border-amber-200 rounded text-xs font-bold tabular-nums text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                        />
                        <span className="text-slate-500">trees</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100/80 text-emerald-800 text-[10px] font-bold uppercase">
                          Auto
                        </span>
                        <span className="tabular-nums font-semibold text-slate-700">
                          {computedTrees.toLocaleString()} trees
                        </span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => togglePlotFixedTrees(plot.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 px-2 py-0.5 rounded hover:bg-slate-200/60 transition-colors"
                      title={
                        isFixed
                          ? 'Switch to auto calculation (dunums × palms/dunum)'
                          : 'Lock a fixed tree count for this plot'
                      }
                    >
                      {isFixed ? (
                        <>
                          <UnlockIcon className="w-3 h-3" />
                          Use Auto
                        </>
                      ) : (
                        <>
                          <LockIcon className="w-3 h-3" />
                          Fix Count
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 2. Wells */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200/90 flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 ring-1 ring-teal-200/70 flex items-center justify-center flex-shrink-0">
              <WavesIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900">Wells</h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {wells.length} wells · Total{' '}
                <strong className="text-teal-700">{totalWellCap.toLocaleString()} m³/h</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={addWell}
            className="inline-flex items-center gap-1 text-xs bg-teal-50 text-teal-700 px-2.5 py-1.5 rounded-lg font-semibold hover:bg-teal-100 border border-teal-200/70 transition-colors flex-shrink-0"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            Add Well
          </button>
        </div>

        <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
          {wells.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
              No wells added yet. Click &ldquo;Add Well&rdquo; to begin.
            </div>
          ) : (
            wells.map((well) => (
              <div
                key={well.id}
                className="flex items-center gap-2 p-2.5 bg-teal-50/40 hover:bg-teal-50/70 rounded-xl border border-teal-200/60 transition-colors"
              >
                <input
                  type="text"
                  value={well.name}
                  onChange={(e) => updateWell(well.id, 'name', e.target.value)}
                  className="flex-1 min-w-0 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  placeholder="Well name"
                />
                <div className="relative flex items-center w-28">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={well.capacity ?? ''}
                    onChange={(e) => updateWell(well.id, 'capacity', e.target.value)}
                    className="w-full py-1.5 pl-2.5 pr-11 bg-white border border-slate-200 rounded-lg text-sm font-semibold tabular-nums text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    placeholder="0"
                  />
                  <span className="pointer-events-none absolute right-2 text-[10px] font-semibold text-slate-400">
                    m³/h
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeWell(well.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  title="Remove well"
                  aria-label={`Remove ${well.name}`}
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 3. RO Units */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200/90 flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 ring-1 ring-sky-200/70 flex items-center justify-center flex-shrink-0">
              <FactoryIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900">RO Units</h2>
              <p className="text-xs text-slate-500 tabular-nums">
                <strong className="text-sky-700">{totalRoOut}</strong> / {totalRoIn} m³/h ·{' '}
                {overallRecovery.toFixed(0)}% rec.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={addRoUnit}
            className="inline-flex items-center gap-1 text-xs bg-sky-50 text-sky-700 px-2.5 py-1.5 rounded-lg font-semibold hover:bg-sky-100 border border-sky-200/70 transition-colors flex-shrink-0"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            Add Unit
          </button>
        </div>

        <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
          {roUnits.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
              No RO units added yet. Click &ldquo;Add Unit&rdquo; to begin.
            </div>
          ) : (
            roUnits.map((ro) => {
              const outCap = toNonNegativeNumber(ro.capacity, 0);
              const inCap = toNonNegativeNumber(ro.inputCapacity, 0);
              const recPct = inCap > 0 ? (outCap / inCap) * 100 : 0;
              const invalidRec = inCap > 0 && outCap > inCap;

              return (
                <div
                  key={ro.id}
                  className="p-2.5 bg-sky-50/40 hover:bg-sky-50/70 rounded-xl border border-sky-200/60 space-y-2 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={ro.name}
                      onChange={(e) => updateRoUnit(ro.id, 'name', e.target.value)}
                      className="flex-1 min-w-0 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                      placeholder="RO unit name"
                    />
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                        invalidRec
                          ? 'bg-rose-100 text-rose-700 border border-rose-200'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                      title="Permeate / Feed recovery percentage"
                    >
                      {recPct.toFixed(0)}% rec
                    </span>
                    <button
                      type="button"
                      onClick={() => removeRoUnit(ro.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Remove RO unit"
                      aria-label={`Remove ${ro.name}`}
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">
                        Output (Permeate)
                      </label>
                      <div className="relative flex items-center">
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={ro.capacity ?? ''}
                          onChange={(e) => updateRoUnit(ro.id, 'capacity', e.target.value)}
                          className="w-full py-1 pl-2 pr-10 bg-white border border-slate-200 rounded-lg font-semibold tabular-nums text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                        />
                        <span className="pointer-events-none absolute right-2 text-[10px] text-slate-400">
                          m³/h
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">
                        Input (Feed)
                      </label>
                      <div className="relative flex items-center">
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={ro.inputCapacity ?? ''}
                          onChange={(e) => updateRoUnit(ro.id, 'inputCapacity', e.target.value)}
                          className="w-full py-1 pl-2 pr-10 bg-white border border-slate-200 rounded-lg font-semibold tabular-nums text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                        />
                        <span className="pointer-events-none absolute right-2 text-[10px] text-slate-400">
                          m³/h
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
