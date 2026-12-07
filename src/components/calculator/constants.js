// --- CONSTANTS: Base Water Needs (m3 per tree) from Excel ---
export const BASE_DATA = {
  Jan: { Y1: 0.53, Y2: 0.66, Y3: 0.82, Y4: 1.02, Y5: 1.28, Y6: 1.60, Y7: 2.00 },
  Feb: { Y1: 0.78, Y2: 0.98, Y3: 1.23, Y4: 1.54, Y5: 1.92, Y6: 2.40, Y7: 3.00 },
  Mar: { Y1: 1.31, Y2: 1.64, Y3: 2.05, Y4: 2.56, Y5: 3.20, Y6: 4.00, Y7: 5.00 },
  Apr: { Y1: 1.83, Y2: 2.29, Y3: 2.86, Y4: 3.58, Y5: 4.48, Y6: 5.60, Y7: 7.00 },
  May: { Y1: 2.54, Y2: 3.18, Y3: 3.97, Y4: 4.96, Y5: 6.20, Y6: 8.00, Y7: 10.00 },
  Jun: { Y1: 2.74, Y2: 3.43, Y3: 4.29, Y4: 5.36, Y5: 6.70, Y6: 8.80, Y7: 11.00 },
  Jul: { Y1: 3.93, Y2: 4.91, Y3: 6.14, Y4: 7.68, Y5: 9.60, Y6: 12.00, Y7: 15.00 },
  Aug: { Y1: 4.46, Y2: 5.57, Y3: 6.96, Y4: 8.70, Y5: 10.88, Y6: 13.60, Y7: 17.00 },
  Sep: { Y1: 3.41, Y2: 4.26, Y3: 5.23, Y4: 6.66, Y5: 8.32, Y6: 10.40, Y7: 13.00 },
  Oct: { Y1: 2.54, Y2: 3.18, Y3: 3.97, Y4: 5.12, Y5: 6.40, Y6: 8.00, Y7: 10.00 },
  Nov: { Y1: 1.83, Y2: 2.29, Y3: 2.86, Y4: 3.58, Y5: 4.48, Y6: 5.60, Y7: 7.00 },
  Dec: { Y1: 0.53, Y2: 0.66, Y3: 0.82, Y4: 1.02, Y5: 1.28, Y6: 1.60, Y7: 2.00 },
};

export const MONTHS = [
  { key: 'Jan', label: 'January', days: 31 },
  { key: 'Feb', label: 'February', days: 28 },
  { key: 'Mar', label: 'March', days: 31 },
  { key: 'Apr', label: 'April', days: 30 },
  { key: 'May', label: 'May', days: 31 },
  { key: 'Jun', label: 'June', days: 30 },
  { key: 'Jul', label: 'July', days: 31 },
  { key: 'Aug', label: 'August', days: 31 },
  { key: 'Sep', label: 'September', days: 30 },
  { key: 'Oct', label: 'October', days: 31 },
  { key: 'Nov', label: 'November', days: 30 },
  { key: 'Dec', label: 'December', days: 31 },
];

export const YEAR_OPTIONS = ['Y1', 'Y2', 'Y3', 'Y4', 'Y5', 'Y6', 'Y7'];

export const DEFAULT_STATE = {
  config: {
    wellSalinity: 4500,
    desalSalinity: 100,
    targetSalinity: 1200,
    storageDays: 7,
    pondDepth: 4,
    supplyPondDepth: 4,
  },
  palmsPerDunum: 15,
  plots: [
    { id: 1, name: 'Plot 333', dunums: 51, existingTrees: 734 },
    { id: 2, name: 'Plot 384', dunums: 80, existingTrees: 1194 },
    { id: 3, name: 'Plot 352', dunums: 200 },
    { id: 4, name: 'Plot 302', dunums: 30.6 },
    { id: 5, name: 'Plot 304', dunums: 47 },
  ],
  roUnits: [
    { id: 1, name: 'RO Unit 1', capacity: 90, inputCapacity: 120 },
    { id: 2, name: 'RO Unit 2', capacity: 35, inputCapacity: 47 },
  ],
  wells: [
    { id: 1, name: 'Well 1', capacity: 40 },
    { id: 2, name: 'Well 2', capacity: 40 },
    { id: 3, name: 'Well 3', capacity: 40 },
    { id: 4, name: 'Well 4', capacity: 40 },
    { id: 5, name: 'Well 5', capacity: 40 },
  ],
  scenarios: [
    {
      id: 1,
      name: 'All Plots',
      plotIds: [1, 2, 3, 4, 5],
      roIds: [1, 2],
      wellIds: [1, 2, 3, 4, 5],
      numPonds: 1,
      roRunDays: 7,
      supplyBufferHours: 12,
      customPeakDemand: 0,
    },
  ],
};
