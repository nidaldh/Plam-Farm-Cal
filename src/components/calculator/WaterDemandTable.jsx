import React, { useState } from 'react';
import { YEAR_OPTIONS } from './constants';
import { calculateMonthlyDemand } from './calculations';
import { CalendarIcon } from './Icons';

export function WaterDemandTable({ scenarioResults }) {
  const [selectedYear, setSelectedYear] = useState('Y7');
  const [selectedScenarioId, setSelectedScenarioId] = useState(
    scenarioResults[0]?.scenario.id ?? null
  );

  const activeResult =
    scenarioResults.find((r) => r.scenario.id === selectedScenarioId) ||
    scenarioResults[0] || {
      scenario: { name: 'All Plots' },
      totalTrees: 0,
      desalRatio: 0,
      roRecoveryRate: 0,
    };

  const demand = calculateMonthlyDemand(
    activeResult.totalTrees,
    selectedYear,
    activeResult.desalRatio,
    activeResult.roRecoveryRate
  );

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-slate-200/90 overflow-hidden">
      <div className="p-5 sm:p-6 bg-slate-50/80 border-b border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-200/70 flex items-center justify-center flex-shrink-0">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base sm:text-lg">
              Monthly Water Demand Schedule ({selectedYear})
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 tabular-nums">
              {activeResult.scenario.name} ·{' '}
              <strong className="text-slate-700">{activeResult.totalTrees.toLocaleString()}</strong>{' '}
              trees · Exact calendar days per month
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {scenarioResults.length > 1 && (
            <select
              value={activeResult.scenario.id}
              onChange={(e) => setSelectedScenarioId(Number(e.target.value))}
              className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              aria-label="Select scenario for monthly table"
            >
              {scenarioResults.map((r) => (
                <option key={r.scenario.id} value={r.scenario.id}>
                  {r.scenario.name}
                </option>
              ))}
            </select>
          )}

          <div
            className="inline-flex items-center bg-white p-1 rounded-lg border border-slate-200"
            role="group"
            aria-label="Tree maturity year"
          >
            {YEAR_OPTIONS.map((yr) => {
              const active = selectedYear === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  {yr}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm text-left tabular-nums">
          <thead className="text-[11px] text-slate-500 uppercase bg-slate-50/70 border-b border-slate-200/70">
            <tr>
              <th className="px-5 py-3.5 font-bold whitespace-nowrap">Month</th>
              <th className="px-4 py-3.5 font-bold whitespace-nowrap text-right">Days</th>
              <th className="px-4 py-3.5 font-bold whitespace-nowrap text-right">Per Tree (m³)</th>
              <th className="px-5 py-3.5 font-bold whitespace-nowrap text-right text-sky-700">
                Total Demand (m³)
              </th>
              <th className="px-4 py-3.5 font-bold whitespace-nowrap text-right">Daily Avg (m³/d)</th>
              <th className="px-4 py-3.5 font-bold whitespace-nowrap text-right">Desal Daily (m³/d)</th>
              <th className="px-5 py-3.5 font-bold whitespace-nowrap text-right">
                Well Total Daily (m³/d)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {demand.rows.map((row) => (
              <tr
                key={row.key}
                className={`transition-colors ${
                  row.isPeak ? 'bg-amber-50/50 hover:bg-amber-50/80' : 'hover:bg-slate-50/70'
                }`}
              >
                <td className="px-5 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span>{row.label}</span>
                    {row.isPeak && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold uppercase">
                        Peak
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3.5 text-right text-slate-500">{row.days}</td>
                <td className="px-4 py-3.5 text-right text-slate-600">{row.perTree.toFixed(2)}</td>
                <td className="px-5 py-3.5 text-right">
                  <div className="flex items-center justify-end gap-2.5">
                    <div className="hidden sm:block w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          row.isPeak ? 'bg-amber-500' : 'bg-sky-500'
                        }`}
                        style={{ width: `${Math.round(row.peakShare * 100)}%` }}
                      />
                    </div>
                    <span className="font-bold text-sky-700">
                      {row.total.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-right font-semibold text-slate-800">
                  {row.dailyAvg.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </td>
                <td className="px-4 py-3.5 text-right text-sky-700">
                  {row.dailyDesal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </td>
                <td className="px-5 py-3.5 text-right text-teal-700 font-medium">
                  {row.dailyWellTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-50 border-t border-slate-200 font-bold text-slate-900">
            <tr>
              <td className="px-5 py-3.5">Annual Total</td>
              <td className="px-4 py-3.5 text-right text-slate-600">365</td>
              <td className="px-4 py-3.5 text-right text-slate-700">
                {demand.annualPerTree.toFixed(2)}
              </td>
              <td className="px-5 py-3.5 text-right text-sky-800">
                {demand.annualTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </td>
              <td className="px-4 py-3.5 text-right">
                {demand.annualDailyAvg.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </td>
              <td className="px-4 py-3.5 text-right text-sky-800">
                {(demand.annualDailyAvg * activeResult.desalRatio).toLocaleString(undefined, {
                  maximumFractionDigits: 0,
                })}
              </td>
              <td className="px-5 py-3.5 text-right text-teal-800">
                {(
                  demand.annualDailyAvg * (1 - activeResult.desalRatio) +
                  (activeResult.roRecoveryRate > 0
                    ? (demand.annualDailyAvg * activeResult.desalRatio) / activeResult.roRecoveryRate
                    : 0)
                ).toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
