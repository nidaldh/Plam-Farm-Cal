import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_STATE } from './constants.js';
import {
  calculateTrees,
  calculateSalinityMix,
  calculateScenarioResult,
  calculateMonthlyDemand,
} from './calculations.js';

function approxEqual(actual, expected, tolerance = 1e-3) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `Expected ${actual} to be within ${tolerance} of ${expected}`
  );
}

test('default scenario calculations match exact audited baseline', () => {
  const result = calculateScenarioResult(DEFAULT_STATE.scenarios[0], DEFAULT_STATE);

  assert.equal(result.totalTrees, 6092);
  approxEqual(result.totalDunums, 408.6, 1e-6);
  assert.equal(result.activeROOutputCap, 125);
  assert.equal(result.activeROInputCap, 167);
  assert.equal(result.wellCapacity, 200);

  approxEqual(result.desalRatio, 0.75, 1e-6);
  approxEqual(result.achievedSalinity, 1200, 1e-6);
  assert.equal(result.isTargetUnreachable, false);

  approxEqual(result.dailyPeakDemand, 103564 / 31, 1e-6);
  approxEqual(result.storageRequired, (103564 / 31) * 7, 1e-4);
  approxEqual(result.desalVolNeeded, result.storageRequired * 0.75, 1e-4);
  approxEqual(result.wellVolForMixing, result.storageRequired * 0.25, 1e-4);

  approxEqual(result.roRecoveryRate, 125 / 167, 1e-6);
  approxEqual(result.rawWaterForRO, result.desalVolNeeded / (125 / 167), 1e-4);
  approxEqual(result.brineVol, result.rawWaterForRO - result.desalVolNeeded, 1e-4);
  approxEqual(result.totalWellWaterNeeded, result.wellVolForMixing + result.rawWaterForRO, 1e-4);

  approxEqual(result.dailyOpHours, 20.0446, 1e-3);
  approxEqual(result.dailyWellOpHours, 20.9132, 1e-3);
  assert.equal(result.isRoOverload, false);
  assert.equal(result.isWellOverload, false);

  approxEqual(result.instantaneousMixingDemand, 41.6667, 1e-3);
  approxEqual(result.instantaneousTotalDemand, 208.6667, 1e-3);
  approxEqual(result.flowBalance, -8.6667, 1e-3);
  assert.equal(result.isFlowDeficit, true);
  assert.equal(result.systemStatus, 'FLOW_DEFICIT');

  approxEqual(result.supplyPondVolume, 2004, 1e-6);
  approxEqual(result.supplyPondFillTime, 10.02, 1e-4);
});

test('fixed existingTrees overrides dunums * palmsPerDunum and handles auto plots', () => {
  assert.equal(calculateTrees({ dunums: 51, existingTrees: 734 }, 15), 734);
  assert.equal(calculateTrees({ dunums: 51, existingTrees: 0 }, 15), 0);
  assert.equal(calculateTrees({ dunums: 200 }, 15), 3000);
  assert.equal(calculateTrees({ dunums: 30.6 }, 15), 459);
});

test('salinity edge cases never produce NaN or Infinity', () => {
  const equalSalinity = calculateSalinityMix(1500, 1500, 1200);
  assert.equal(equalSalinity.desalRatio, 0);
  assert.equal(equalSalinity.isTargetUnreachable, true);
  assert.ok(Number.isFinite(equalSalinity.achievedSalinity));

  const belowDesal = calculateSalinityMix(4500, 300, 100);
  assert.equal(belowDesal.desalRatio, 1);
  assert.equal(belowDesal.isTargetUnreachable, true);
  assert.equal(belowDesal.achievedSalinity, 300);

  const wellAlreadyGood = calculateSalinityMix(1000, 100, 1200);
  assert.equal(wellAlreadyGood.desalRatio, 0);
  assert.equal(wellAlreadyGood.isTargetUnreachable, false);
  assert.equal(wellAlreadyGood.achievedSalinity, 1000);
});

test('zero desalRatio yields zero instantaneous RO & mixing demand', () => {
  const scenario = { ...DEFAULT_STATE.scenarios[0] };
  const state = {
    ...DEFAULT_STATE,
    config: { ...DEFAULT_STATE.config, targetSalinity: 5000 },
  };
  const result = calculateScenarioResult(scenario, state);
  assert.equal(result.desalRatio, 0);
  assert.equal(result.instantaneousROFeed, 0);
  assert.equal(result.instantaneousMixingDemand, 0);
  assert.equal(result.instantaneousTotalDemand, 0);
  assert.equal(result.flowBalance, 200);
  assert.equal(result.isFlowDeficit, false);
});

test('missing RO units or missing wells flags CONFIG_ERROR instead of Infinity or 100% fake recovery', () => {
  const noRoScenario = { ...DEFAULT_STATE.scenarios[0], roIds: [] };
  const noRoResult = calculateScenarioResult(noRoScenario, DEFAULT_STATE);
  assert.equal(noRoResult.missingRO, true);
  assert.equal(noRoResult.rawWaterForRO, 0);
  assert.equal(noRoResult.systemStatus, 'CONFIG_ERROR');

  const noWellScenario = { ...DEFAULT_STATE.scenarios[0], wellIds: [] };
  const noWellResult = calculateScenarioResult(noWellScenario, DEFAULT_STATE);
  assert.equal(noWellResult.missingWells, true);
  assert.equal(noWellResult.supplyPondFillTime, null);
  assert.equal(noWellResult.systemStatus, 'CONFIG_ERROR');
});

test('well overload triggers OVERLOAD even when RO op hours <= 24', () => {
  const scenario = { ...DEFAULT_STATE.scenarios[0], wellIds: [1, 2, 3] }; // 120 m3/h wells, 125 m3/h RO
  const result = calculateScenarioResult(scenario, DEFAULT_STATE);
  assert.equal(result.isRoOverload, false);
  assert.equal(result.isWellOverload, true);
  assert.equal(result.systemStatus, 'OVERLOAD');
});

test('neededWells counts minimum wells required when surplus wells are active', () => {
  const scenario = {
    ...DEFAULT_STATE.scenarios[0],
    roIds: [2], // 35 out / 47 in -> mixing 11.67 -> total ~58.67 m3/h -> needs 2 of 5 wells (80 >= 58.67)
    wellIds: [1, 2, 3, 4, 5],
  };
  const result = calculateScenarioResult(scenario, DEFAULT_STATE);
  assert.equal(result.isFlowDeficit, false);
  assert.equal(result.activeWellsCount, 5);
  assert.equal(result.neededWellsCount, 2);
});

test('zero or negative depths and run days do not produce NaN or Infinity', () => {
  const badScenario = { ...DEFAULT_STATE.scenarios[0], roRunDays: 0, numPonds: 0 };
  const badState = {
    ...DEFAULT_STATE,
    config: { ...DEFAULT_STATE.config, pondDepth: 0, supplyPondDepth: -2 },
  };
  const result = calculateScenarioResult(badScenario, badState);
  assert.ok(Number.isFinite(result.sidePerPond));
  assert.ok(Number.isFinite(result.supplyPondSide));
  assert.ok(Number.isFinite(result.dailyOpHours));
  assert.ok(Number.isFinite(result.dailyWellOpHours));
});

test('monthly demand August daily average matches scenario dailyPeakDemand exactly', () => {
  const result = calculateScenarioResult(DEFAULT_STATE.scenarios[0], DEFAULT_STATE);
  const monthly = calculateMonthlyDemand(
    result.totalTrees,
    'Y7',
    result.desalRatio,
    result.roRecoveryRate
  );
  const augRow = monthly.rows.find((r) => r.key === 'Aug');
  assert.ok(augRow);
  assert.equal(augRow.days, 31);
  assert.equal(augRow.isPeak, true);
  assert.ok(Math.abs(augRow.dailyAvg - result.dailyPeakDemand) < 1e-9);
});
