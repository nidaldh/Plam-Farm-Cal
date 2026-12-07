import React, { useState, useRef, useEffect, useMemo } from 'react';
import { DEFAULT_STATE } from './calculator/constants';
import {
  calculateTrees,
  calculateScenarioResult,
  calculateMonthlyDemand,
  toNonNegativeNumber,
} from './calculator/calculations';
import { ConfigSection } from './calculator/ConfigSection';
import { AssetSection } from './calculator/AssetSection';
import { ScenarioSection } from './calculator/ScenarioSection';
import { WaterDemandTable } from './calculator/WaterDemandTable';
import { CheckCircleIcon, AlertTriangleIcon } from './calculator/Icons';

const STORAGE_KEY = 'palm-farm-water-calc-v1';

function mergeWithDefaults(parsed) {
  if (!parsed || typeof parsed !== 'object') return DEFAULT_STATE;
  return {
    config: {
      ...DEFAULT_STATE.config,
      ...(parsed.config && typeof parsed.config === 'object' ? parsed.config : {}),
    },
    palmsPerDunum:
      parsed.palmsPerDunum != null && Number.isFinite(Number(parsed.palmsPerDunum))
        ? Number(parsed.palmsPerDunum)
        : DEFAULT_STATE.palmsPerDunum,
    plots: Array.isArray(parsed.plots) ? parsed.plots : DEFAULT_STATE.plots,
    roUnits: Array.isArray(parsed.roUnits) ? parsed.roUnits : DEFAULT_STATE.roUnits,
    wells: Array.isArray(parsed.wells) ? parsed.wells : DEFAULT_STATE.wells,
    scenarios:
      Array.isArray(parsed.scenarios) && parsed.scenarios.length > 0
        ? parsed.scenarios.map((s) => ({
            numPonds: 1,
            roRunDays: 7,
            supplyBufferHours: 12,
            customPeakDemand: 0,
            plotIds: [],
            roIds: [],
            wellIds: [],
            ...s,
          }))
        : DEFAULT_STATE.scenarios,
  };
}

export default function WaterCalculator() {
  const [config, setConfig] = useState(DEFAULT_STATE.config);
  const [palmsPerDunum, setPalmsPerDunum] = useState(DEFAULT_STATE.palmsPerDunum);
  const [plots, setPlots] = useState(DEFAULT_STATE.plots);
  const [roUnits, setRoUnits] = useState(DEFAULT_STATE.roUnits);
  const [wells, setWells] = useState(DEFAULT_STATE.wells);
  const [scenarios, setScenarios] = useState(DEFAULT_STATE.scenarios);
  const [hydrated, setHydrated] = useState(false);
  const [notice, setNotice] = useState(null);

  const fileInputRef = useRef(null);
  const noticeTimerRef = useRef(null);

  const showNotice = (type, message) => {
    setNotice({ type, message });
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(null), 4000);
  };

  // Load saved state safely on client mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const merged = mergeWithDefaults(JSON.parse(saved));
        setConfig(merged.config);
        setPalmsPerDunum(merged.palmsPerDunum);
        setPlots(merged.plots);
        setRoUnits(merged.roUnits);
        setWells(merged.wells);
        setScenarios(merged.scenarios);
      }
    } catch {
      // Ignore corrupt localStorage and stick to defaults
    } finally {
      setHydrated(true);
    }
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  // Persist changes to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ config, palmsPerDunum, plots, roUnits, wells, scenarios })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, config, palmsPerDunum, plots, roUnits, wells, scenarios]);

  // --- CALCULATIONS ---
  const scenarioResults = useMemo(() => {
    const state = { config, palmsPerDunum, plots, roUnits, wells };
    return scenarios.map((scenario) => calculateScenarioResult(scenario, state));
  }, [scenarios, config, palmsPerDunum, plots, roUnits, wells]);

  // --- HANDLERS ---
  const updateConfig = (field, val) =>
    setConfig((prev) => ({ ...prev, [field]: val === '' ? '' : Number(val) }));

  const updatePalmsPerDunum = (val) =>
    setPalmsPerDunum(val === '' ? '' : Number(val));

  const updatePlot = (id, field, val) =>
    setPlots((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: val } : p)));

  const togglePlotFixedTrees = (id) =>
    setPlots((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        if (p.existingTrees != null) {
          const { existingTrees, ...rest } = p;
          return rest;
        }
        return {
          ...p,
          existingTrees: calculateTrees(p, palmsPerDunum),
        };
      })
    );

  const addPlot = () =>
    setPlots((prev) => [
      ...prev,
      { id: Date.now(), name: `Plot ${prev.length + 1}`, dunums: 0 },
    ]);

  const removePlot = (id) => {
    setPlots((prev) => prev.filter((p) => p.id !== id));
    setScenarios((prev) =>
      prev.map((s) => ({ ...s, plotIds: s.plotIds.filter((pid) => pid !== id) }))
    );
  };

  const updateRoUnit = (id, field, val) =>
    setRoUnits((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: val } : r)));

  const addRoUnit = () =>
    setRoUnits((prev) => [
      ...prev,
      { id: Date.now(), name: `RO Unit ${prev.length + 1}`, capacity: 50, inputCapacity: 67 },
    ]);

  const removeRoUnit = (id) => {
    setRoUnits((prev) => prev.filter((r) => r.id !== id));
    setScenarios((prev) =>
      prev.map((s) => ({ ...s, roIds: s.roIds.filter((rid) => rid !== id) }))
    );
  };

  const updateWell = (id, field, val) =>
    setWells((prev) => prev.map((w) => (w.id === id ? { ...w, [field]: val } : w)));

  const addWell = () =>
    setWells((prev) => [
      ...prev,
      { id: Date.now(), name: `Well ${prev.length + 1}`, capacity: 40 },
    ]);

  const removeWell = (id) => {
    setWells((prev) => prev.filter((w) => w.id !== id));
    setScenarios((prev) =>
      prev.map((s) => ({ ...s, wellIds: s.wellIds.filter((wid) => wid !== id) }))
    );
  };

  const updateScenario = (id, field, val) =>
    setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: val } : s)));

  const setScenarioSelection = (id, field, ids) =>
    setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: ids } : s)));

  const addScenario = () =>
    setScenarios((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: `Scenario ${prev.length + 1}`,
        plotIds: plots.map((p) => p.id),
        roIds: roUnits.map((r) => r.id),
        wellIds: wells.map((w) => w.id),
        numPonds: 1,
        roRunDays: toNonNegativeNumber(config.storageDays, 7) || 7,
        supplyBufferHours: 12,
        customPeakDemand: 0,
      },
    ]);

  const duplicateScenario = (id) => {
    const source = scenarios.find((s) => s.id === id);
    if (!source) return;
    setScenarios((prev) => [
      ...prev,
      {
        ...source,
        id: Date.now(),
        name: `${source.name} (Copy)`,
        plotIds: [...source.plotIds],
        roIds: [...source.roIds],
        wellIds: [...source.wellIds],
      },
    ]);
    showNotice('success', `Duplicated "${source.name}".`);
  };

  const removeScenario = (id) => {
    if (scenarios.length <= 1) return;
    setScenarios((prev) => prev.filter((s) => s.id !== id));
  };

  const toggleIdInScenario = (sId, key, itemId) =>
    setScenarios((prev) =>
      prev.map((s) => {
        if (s.id !== sId) return s;
        const exists = s[key].includes(itemId);
        return {
          ...s,
          [key]: exists ? s[key].filter((i) => i !== itemId) : [...s[key], itemId],
        };
      })
    );

  // --- EXPORT / IMPORT / RESET ---
  const handleExportJson = () => {
    const data = { config, palmsPerDunum, plots, roUnits, wells, scenarios };
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `water-calculator-config-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice('success', 'JSON configuration exported.');
  };

  const handleExportExcel = async () => {
    try {
      const XLSX = await import('xlsx');

      const resultsData = scenarioResults.map((r) => ({
        'Scenario Name': r.scenario.name,
        'Total Dunums': Number(r.totalDunums.toFixed(1)),
        'Total Palms': r.totalTrees,
        'Peak Demand (m3/d)': Number(r.dailyPeakDemand.toFixed(1)),
        [`Storage ${r.storageDays}d (m3)`]: Number(r.storageRequired.toFixed(0)),
        'Prod. Ponds': r.numPonds,
        'Pond Side (m)': Number(r.sidePerPond.toFixed(1)),
        'Supply Pond (m3)': Number(r.supplyPondVolume.toFixed(0)),
        'Supply Pond Side (m)': Number(r.supplyPondSide.toFixed(1)),
        'Desal Volume (m3)': Number(r.desalVolNeeded.toFixed(0)),
        'RO Feed (m3)': Number(r.rawWaterForRO.toFixed(0)),
        'Brine Reject (m3)': Number(r.brineVol.toFixed(0)),
        'Direct Well Mixing (m3)': Number(r.wellVolForMixing.toFixed(0)),
        'Total Well Volume (m3)': Number(r.totalWellWaterNeeded.toFixed(0)),
        'Daily RO Op Hours': Number(r.dailyOpHours.toFixed(1)),
        'Daily Well Op Hours': Number(r.dailyWellOpHours.toFixed(1)),
        'Hydraulic Balance (m3/h)': Number(r.flowBalance.toFixed(1)),
        Status: r.systemStatus,
      }));

      const primary = scenarioResults[0];
      const monthlyDemand = primary
        ? calculateMonthlyDemand(
            primary.totalTrees,
            'Y7',
            primary.desalRatio,
            primary.roRecoveryRate
          ).rows.map((row) => ({
            Month: row.label,
            Days: row.days,
            'Per Tree (m3)': row.perTree,
            'Total Demand (m3)': Number(row.total.toFixed(0)),
            'Daily Avg (m3/d)': Number(row.dailyAvg.toFixed(1)),
            'Desal Daily (m3/d)': Number(row.dailyDesal.toFixed(1)),
            'Well Total Daily (m3/d)': Number(row.dailyWellTotal.toFixed(1)),
          }))
        : [];

      const scenariosData = scenarios.map((s) => ({
        ID: s.id,
        Name: s.name,
        'RO Run Days': s.roRunDays,
        'Supply Buffer (h)': s.supplyBufferHours,
        'Custom Peak (m3/tree)': s.customPeakDemand || 'Default (17.0)',
        Ponds: s.numPonds,
        'Included Plots': s.plotIds
          .map((pid) => plots.find((p) => p.id === pid)?.name)
          .filter(Boolean)
          .join(', '),
        'Active ROs': s.roIds
          .map((rid) => roUnits.find((r) => r.id === rid)?.name)
          .filter(Boolean)
          .join(', '),
        'Active Wells': s.wellIds
          .map((wid) => wells.find((w) => w.id === wid)?.name)
          .filter(Boolean)
          .join(', '),
      }));

      const plotsData = plots.map((p) => ({
        Name: p.name,
        Dunums: p.dunums,
        'Calculated Trees': Math.round(
          toNonNegativeNumber(p.dunums, 0) * toNonNegativeNumber(palmsPerDunum, 0)
        ),
        'Fixed Trees': p.existingTrees ?? 'Auto',
        'Effective Trees': calculateTrees(p, palmsPerDunum),
      }));

      const roData = roUnits.map((r) => ({
        Name: r.name,
        'Output Capacity (m3/h)': r.capacity,
        'Input Capacity (m3/h)': r.inputCapacity,
        'Recovery (%)':
          Number(r.inputCapacity) > 0
            ? Number(((Number(r.capacity) / Number(r.inputCapacity)) * 100).toFixed(1))
            : 0,
      }));

      const wellsData = wells.map((w) => ({
        Name: w.name,
        'Capacity (m3/h)': w.capacity,
      }));

      const configData = [
        {
          'Well Salinity (ppm)': config.wellSalinity,
          'Desal Salinity (ppm)': config.desalSalinity,
          'Target Salinity (ppm)': config.targetSalinity,
          'Storage Buffer (Days)': config.storageDays,
          'Storage Pond Depth (m)': config.pondDepth,
          'Supply Pond Depth (m)': config.supplyPondDepth,
          'Palms Per Dunum': palmsPerDunum,
        },
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(resultsData), 'Results Summary');
      if (monthlyDemand.length > 0) {
        XLSX.utils.book_append_sheet(
          wb,
          XLSX.utils.json_to_sheet(monthlyDemand),
          'Monthly Demand (Y7)'
        );
      }
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(scenariosData), 'Scenarios');
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(plotsData), 'Farm Plots');
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(roData), 'RO Units');
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(wellsData), 'Wells');
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(configData), 'Configuration');

      XLSX.writeFile(wb, `Farm_Water_Calc_${new Date().toISOString().split('T')[0]}.xlsx`);
      showNotice('success', 'Excel workbook exported.');
    } catch (error) {
      console.error(error);
      showNotice('error', 'Excel export failed. Please try JSON export instead.');
    }
  };

  const handleImportJson = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        const merged = mergeWithDefaults(parsed);
        setConfig(merged.config);
        setPalmsPerDunum(merged.palmsPerDunum);
        setPlots(merged.plots);
        setRoUnits(merged.roUnits);
        setWells(merged.wells);
        setScenarios(merged.scenarios);
        showNotice('success', 'Configuration imported successfully.');
      } catch {
        showNotice('error', 'Invalid JSON file. Please choose a valid exported configuration.');
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleResetDefaults = () => {
    if (
      typeof window !== 'undefined' &&
      !window.confirm('Reset all configuration, plots, wells, RO units, and scenarios to defaults?')
    ) {
      return;
    }
    setConfig(DEFAULT_STATE.config);
    setPalmsPerDunum(DEFAULT_STATE.palmsPerDunum);
    setPlots(DEFAULT_STATE.plots);
    setRoUnits(DEFAULT_STATE.roUnits);
    setWells(DEFAULT_STATE.wells);
    setScenarios(DEFAULT_STATE.scenarios);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    showNotice('success', 'Restored default configuration.');
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-xs font-semibold shadow-sm ${
            notice.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === 'error' ? (
              <AlertTriangleIcon className="w-4 h-4 flex-shrink-0" />
            ) : (
              <CheckCircleIcon className="w-4 h-4 flex-shrink-0" />
            )}
            <span>{notice.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-current opacity-70 hover:opacity-100"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}

      <ConfigSection
        config={config}
        updateConfig={updateConfig}
        palmsPerDunum={palmsPerDunum}
        setPalmsPerDunum={updatePalmsPerDunum}
        onExportJson={handleExportJson}
        onExportExcel={handleExportExcel}
        onImportClick={() => fileInputRef.current?.click()}
        onResetDefaults={handleResetDefaults}
        fileInputRef={fileInputRef}
        onFileChange={handleImportJson}
      />

      <AssetSection
        plots={plots}
        addPlot={addPlot}
        updatePlot={updatePlot}
        togglePlotFixedTrees={togglePlotFixedTrees}
        removePlot={removePlot}
        wells={wells}
        addWell={addWell}
        updateWell={updateWell}
        removeWell={removeWell}
        roUnits={roUnits}
        addRoUnit={addRoUnit}
        updateRoUnit={updateRoUnit}
        removeRoUnit={removeRoUnit}
        palmsPerDunum={palmsPerDunum}
      />

      <ScenarioSection
        scenarioResults={scenarioResults}
        plots={plots}
        wells={wells}
        roUnits={roUnits}
        config={config}
        updateScenario={updateScenario}
        setScenarioSelection={setScenarioSelection}
        duplicateScenario={duplicateScenario}
        removeScenario={removeScenario}
        addScenario={addScenario}
        togglePlotInScenario={(sId, pid) => toggleIdInScenario(sId, 'plotIds', pid)}
        toggleWellInScenario={(sId, wid) => toggleIdInScenario(sId, 'wellIds', wid)}
        toggleRoInScenario={(sId, rid) => toggleIdInScenario(sId, 'roIds', rid)}
      />

      <WaterDemandTable scenarioResults={scenarioResults} />
    </div>
  );
}
