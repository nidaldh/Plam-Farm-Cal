import { BASE_DATA, MONTHS } from './constants.js';

/**
 * Parse a value into a finite non-negative number, falling back if invalid or negative.
 */
export function toNonNegativeNumber(val, fallback = 0) {
  if (val === '' || val === null || val === undefined) return fallback;
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return num;
}

/**
 * Compute palm tree count for a plot (fixed existingTrees takes precedence over dunums * palmsPerDunum).
 */
export function calculateTrees(plot, palmsPerDunum) {
  if (!plot) return 0;
  if (plot.existingTrees != null && plot.existingTrees !== '') {
    const fixed = Number(plot.existingTrees);
    return Number.isFinite(fixed) ? Math.max(0, Math.round(fixed)) : 0;
  }
  return Math.round(toNonNegativeNumber(plot.dunums, 0) * toNonNegativeNumber(palmsPerDunum, 0));
}

export function getScenarioTrees(scenario, plots, palmsPerDunum) {
  return (scenario.plotIds || []).reduce((sum, plotId) => {
    const plot = plots.find((p) => p.id === plotId);
    return sum + (plot ? calculateTrees(plot, palmsPerDunum) : 0);
  }, 0);
}

export function getScenarioDunums(scenario, plots) {
  return (scenario.plotIds || []).reduce((sum, plotId) => {
    const plot = plots.find((p) => p.id === plotId);
    return sum + (plot ? toNonNegativeNumber(plot.dunums, 0) : 0);
  }, 0);
}

export function getScenarioRoCapacities(scenario, roUnits) {
  return (scenario.roIds || []).reduce(
    (acc, roId) => {
      const ro = roUnits.find((r) => r.id === roId);
      if (ro) {
        acc.output += toNonNegativeNumber(ro.capacity, 0);
        acc.input += toNonNegativeNumber(ro.inputCapacity, 0);
      }
      return acc;
    },
    { output: 0, input: 0 }
  );
}

export function getScenarioWellCapacity(scenario, wells) {
  return (scenario.wellIds || []).reduce((sum, wellId) => {
    const well = wells.find((w) => w.id === wellId);
    return sum + (well ? toNonNegativeNumber(well.capacity, 0) : 0);
  }, 0);
}

/**
 * Compute RO / Well blending ratio using mass balance on salinity (ppm).
 * Guards against division by zero and unreachable salinity targets.
 */
export function calculateSalinityMix(wellSalinityRaw, desalSalinityRaw, targetSalinityRaw) {
  const wellSalinity = toNonNegativeNumber(wellSalinityRaw, 0);
  const desalSalinity = toNonNegativeNumber(desalSalinityRaw, 0);
  const targetSalinity = toNonNegativeNumber(targetSalinityRaw, 0);

  const invalidSalinityOrder = wellSalinity <= desalSalinity && targetSalinity < wellSalinity;

  let desalRatio;
  if (wellSalinity <= targetSalinity) {
    desalRatio = 0;
  } else if (wellSalinity <= desalSalinity) {
    desalRatio = 0;
  } else {
    const rawRatio = (wellSalinity - targetSalinity) / (wellSalinity - desalSalinity);
    desalRatio = Math.max(0, Math.min(1, rawRatio));
  }

  const wellRatio = 1 - desalRatio;
  const achievedSalinity = desalRatio * desalSalinity + wellRatio * wellSalinity;
  const isTargetUnreachable = targetSalinity < desalSalinity || invalidSalinityOrder;

  return {
    desalRatio,
    wellRatio,
    achievedSalinity,
    isTargetUnreachable,
    invalidSalinityOrder,
  };
}

/**
 * Minimum number of active wells (largest-first) needed to satisfy requiredFlow (m3/h).
 */
export function calculateNeededWells(activeWells, requiredFlow) {
  if (!requiredFlow || requiredFlow <= 0) return 0;
  const sortedCaps = activeWells
    .map((w) => toNonNegativeNumber(w.capacity, 0))
    .filter((cap) => cap > 0)
    .sort((a, b) => b - a);

  let cumulative = 0;
  let count = 0;
  for (const cap of sortedCaps) {
    cumulative += cap;
    count += 1;
    if (cumulative >= requiredFlow - 1e-9) {
      return count;
    }
  }
  return activeWells.length;
}

/**
 * Compute all hydraulic, volume, pond sizing, operating hours, and warning metrics for a scenario.
 */
export function calculateScenarioResult(scenario, { config, palmsPerDunum, plots, roUnits, wells }) {
  const totalTrees = getScenarioTrees(scenario, plots, palmsPerDunum);
  const totalDunums = getScenarioDunums(scenario, plots);
  const { output: activeROOutputCap, input: activeROInputCap } = getScenarioRoCapacities(scenario, roUnits);

  const activeWells = (scenario.wellIds || [])
    .map((id) => wells.find((w) => w.id === id))
    .filter(Boolean);
  const wellCapacity = getScenarioWellCapacity(scenario, wells);

  const salinity = calculateSalinityMix(config.wellSalinity, config.desalSalinity, config.targetSalinity);
  const { desalRatio, wellRatio, achievedSalinity, isTargetUnreachable, invalidSalinityOrder } = salinity;

  const customPeak = Number(scenario.customPeakDemand);
  const peakMultiplier = Number.isFinite(customPeak) && customPeak > 0 ? customPeak : BASE_DATA.Aug.Y7;

  const peakMonthTotal = peakMultiplier * totalTrees;
  const dailyPeakDemand = peakMonthTotal / 31; // August has 31 days
  const storageDays = toNonNegativeNumber(config.storageDays, 0);
  const storageRequired = dailyPeakDemand * storageDays;

  const desalVolNeeded = storageRequired * desalRatio;
  const wellVolForMixing = storageRequired * wellRatio;

  const invalidRoRecovery = activeROOutputCap > activeROInputCap && activeROInputCap > 0;
  const hasValidRO = activeROOutputCap > 0 && activeROInputCap > 0;
  const roRecoveryRate = hasValidRO ? activeROOutputCap / activeROInputCap : 0;
  const missingRO = desalVolNeeded > 0 && activeROOutputCap <= 0;

  const rawWaterForRO = desalVolNeeded <= 0 ? 0 : hasValidRO ? desalVolNeeded / roRecoveryRate : 0;
  const brineVol = Math.max(0, rawWaterForRO - desalVolNeeded);
  const totalWellWaterNeeded = wellVolForMixing + rawWaterForRO;
  const missingWells = totalWellWaterNeeded > 0 && wellCapacity <= 0;

  const numPonds = Math.max(1, parseInt(scenario.numPonds, 10) || 1);
  const volumePerPond = storageRequired / numPonds;
  const pondDepth = Math.max(0.1, Number(config.pondDepth) > 0 ? Number(config.pondDepth) : 1);
  const areaPerPond = volumePerPond / pondDepth;
  const sidePerPond = Math.sqrt(areaPerPond);

  const supplyBufferHours = toNonNegativeNumber(scenario.supplyBufferHours, 0);
  const supplyPondVolume = activeROInputCap * supplyBufferHours;
  const supplyPondDepth = Math.max(0.1, Number(config.supplyPondDepth) > 0 ? Number(config.supplyPondDepth) : 1);
  const supplyPondArea = supplyPondVolume / supplyPondDepth;
  const supplyPondSide = Math.sqrt(supplyPondArea);
  const supplyPondFillTime =
    wellCapacity > 0 ? supplyPondVolume / wellCapacity : supplyPondVolume > 0 ? null : 0;

  const rawRunDays = Number(scenario.roRunDays);
  const roRunDays =
    Number.isFinite(rawRunDays) && rawRunDays > 0 ? rawRunDays : storageDays > 0 ? storageDays : 1;

  const totalOpHours = activeROOutputCap > 0 ? desalVolNeeded / activeROOutputCap : 0;
  const dailyOpHours = totalOpHours / roRunDays;

  const totalWellOpHours = wellCapacity > 0 ? totalWellWaterNeeded / wellCapacity : 0;
  const dailyWellOpHours = totalWellOpHours / roRunDays;

  const dailyMixingWellOpHours =
    wellCapacity > 0 ? (wellVolForMixing / wellCapacity) / roRunDays : 0;
  const dailySupplyPondWellOpHours =
    wellCapacity > 0 ? (rawWaterForRO / wellCapacity) / roRunDays : 0;

  // Instantaneous flow balance when RO units are running at full capacity and blending directly
  let instantaneousROFeed = 0;
  let instantaneousMixingDemand = 0;
  if (desalRatio > 0 && totalTrees > 0 && activeROOutputCap > 0) {
    instantaneousROFeed = activeROInputCap;
    instantaneousMixingDemand = activeROOutputCap * ((1 - desalRatio) / desalRatio);
  }
  const instantaneousTotalDemand = instantaneousROFeed + instantaneousMixingDemand;
  const flowBalance = wellCapacity - instantaneousTotalDemand;
  const isFlowDeficit = flowBalance < 0 || missingWells;

  const activeWellsCount = activeWells.length;
  const neededWellsCount = calculateNeededWells(activeWells, instantaneousTotalDemand);

  const isRoOverload = dailyOpHours > 24;
  const isWellOverload = dailyWellOpHours > 24;

  const warnings = [];
  if (missingRO) {
    warnings.push({
      type: 'error',
      code: 'missingRO',
      message: 'No active RO units selected to produce required desalinated water.',
    });
  }
  if (missingWells) {
    warnings.push({
      type: 'error',
      code: 'missingWells',
      message: 'No active wells selected to supply required well water.',
    });
  }
  if (invalidRoRecovery) {
    warnings.push({
      type: 'error',
      code: 'invalidRoRecovery',
      message: 'RO output capacity exceeds input feed capacity (recovery > 100%).',
    });
  }
  if (isTargetUnreachable) {
    warnings.push({
      type: 'warning',
      code: 'isTargetUnreachable',
      message: invalidSalinityOrder
        ? 'Well salinity is not higher than RO permeate salinity; blending cannot reduce salinity.'
        : `Target salinity (${toNonNegativeNumber(config.targetSalinity)} ppm) is below RO permeate salinity (${toNonNegativeNumber(config.desalSalinity)} ppm).`,
    });
  }
  if (isRoOverload) {
    warnings.push({
      type: 'error',
      code: 'isRoOverload',
      message: `RO units require ${dailyOpHours.toFixed(1)} h/day (exceeds 24h/day limit).`,
    });
  }
  if (isWellOverload) {
    warnings.push({
      type: 'error',
      code: 'isWellOverload',
      message: `Wells require ${dailyWellOpHours.toFixed(1)} h/day (exceeds 24h/day limit).`,
    });
  }
  if (isFlowDeficit && !missingWells) {
    warnings.push({
      type: 'warning',
      code: 'isFlowDeficit',
      message: `Instantaneous demand exceeds well flow capacity by ${Math.abs(flowBalance).toFixed(0)} m³/h.`,
    });
  }

  let systemStatus = 'OPTIMAL';
  if (missingRO || missingWells || invalidRoRecovery) {
    systemStatus = 'CONFIG_ERROR';
  } else if (isRoOverload || isWellOverload) {
    systemStatus = 'OVERLOAD';
  } else if (isFlowDeficit) {
    systemStatus = 'FLOW_DEFICIT';
  } else if (isTargetUnreachable) {
    systemStatus = 'WARNING';
  }

  return {
    scenario,
    totalTrees,
    totalDunums,
    activeROOutputCap,
    activeROInputCap,
    roRecoveryRate,
    wellCapacity,
    desalRatio,
    wellRatio,
    achievedSalinity,
    isTargetUnreachable,
    invalidSalinityOrder,
    invalidRoRecovery,
    missingRO,
    missingWells,
    storageDays,
    storageRequired,
    desalVolNeeded,
    wellVolForMixing,
    rawWaterForRO,
    brineVol,
    totalWellWaterNeeded,
    numPonds,
    volumePerPond,
    pondDepth,
    areaPerPond,
    sidePerPond,
    supplyPondVolume,
    supplyPondDepth,
    supplyPondArea,
    supplyPondSide,
    supplyPondFillTime,
    dailyOpHours,
    dailyWellOpHours,
    dailyMixingWellOpHours,
    dailySupplyPondWellOpHours,
    dailyPeakDemand,
    peakMultiplier,
    roRunDays,
    instantaneousROFeed,
    instantaneousMixingDemand,
    instantaneousTotalDemand,
    flowBalance,
    isFlowDeficit,
    activeWellsCount,
    neededWellsCount,
    isRoOverload,
    isWellOverload,
    systemStatus,
    warnings,
    hasWarnings: warnings.length > 0,
  };
}

/**
 * Compute monthly demand breakdown using exact calendar days per month.
 */
export function calculateMonthlyDemand(totalTrees, yearKey = 'Y7', desalRatio = 0, roRecoveryRate = 0) {
  const safeTrees = toNonNegativeNumber(totalTrees, 0);
  const safeDesalRatio = Math.max(0, Math.min(1, Number(desalRatio) || 0));
  const safeRecovery = Number(roRecoveryRate) > 0 ? Number(roRecoveryRate) : 0;

  let maxMonthlyTotal = 0;
  let peakMonthKey = 'Aug';

  const rawRows = MONTHS.map((m) => {
    const perTree = BASE_DATA[m.key]?.[yearKey] ?? 0;
    const total = perTree * safeTrees;
    if (total > maxMonthlyTotal) {
      maxMonthlyTotal = total;
      peakMonthKey = m.key;
    }
    const dailyAvg = total / m.days;
    const dailyDesal = dailyAvg * safeDesalRatio;
    const dailyWellDirect = dailyAvg * (1 - safeDesalRatio);
    const dailyRoFeed = dailyDesal > 0 && safeRecovery > 0 ? dailyDesal / safeRecovery : 0;
    const dailyWellTotal = dailyWellDirect + dailyRoFeed;

    return {
      key: m.key,
      label: m.label,
      days: m.days,
      perTree,
      total,
      dailyAvg,
      dailyDesal,
      dailyWellDirect,
      dailyWellTotal,
      isPeak: false,
    };
  });

  const rows = rawRows.map((row) => ({
    ...row,
    isPeak: row.key === peakMonthKey && row.total > 0,
    peakShare: maxMonthlyTotal > 0 ? row.total / maxMonthlyTotal : 0,
  }));

  const annualPerTree = rows.reduce((sum, r) => sum + r.perTree, 0);
  const annualTotal = rows.reduce((sum, r) => sum + r.total, 0);
  const annualDailyAvg = annualTotal / 365;
  const peakMonth = rows.find((r) => r.key === peakMonthKey) || rows[7];

  return {
    rows,
    annualPerTree,
    annualTotal,
    annualDailyAvg,
    peakMonth,
  };
}
