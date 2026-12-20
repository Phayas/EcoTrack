// Illustrative default factors only. Replace these with location-specific,
// current factors before using EcoTrack for formal reporting.
export const EMISSION_FACTORS = {
  transport: {
    car: 0.192,
    bus: 0.105,
    train: 0.041,
    flight: 0.255,
    bicycle: 0,
    walk: 0,
  },
  electricity: 0.42,
};

export const CATEGORY_META = {
  transport: { label: 'Transport', unit: 'km' },
  energy: { label: 'Energy', unit: 'kWh' },
  water: { label: 'Water', unit: 'L' },
  waste: { label: 'Waste', unit: 'kg' },
};

export const MODE_LABELS = {
  car: 'Car',
  bus: 'Bus',
  train: 'Train',
  flight: 'Flight',
  bicycle: 'Bicycle',
  walk: 'Walking',
};

export const DISPOSAL_LABELS = {
  recycled: 'Recycled',
  composted: 'Composted',
  landfill: 'Landfill',
};

export function calculateEmissions(entry) {
  const amount = Number(entry.amount) || 0;
  if (entry.category === 'transport') {
    return amount * (EMISSION_FACTORS.transport[entry.subtype] ?? 0);
  }
  if (entry.category === 'energy') {
    return amount * EMISSION_FACTORS.electricity;
  }
  return 0;
}

export function getTotals(entries) {
  return entries.reduce((totals, entry) => {
    const amount = Number(entry.amount) || 0;
    totals.co2 += calculateEmissions(entry);
    totals.activities += 1;

    if (entry.category === 'water') totals.water += amount;
    if (entry.category === 'waste') {
      totals.waste += amount;
      if (entry.subtype === 'recycled' || entry.subtype === 'composted') {
        totals.diverted += amount;
      }
    }
    return totals;
  }, { co2: 0, water: 0, waste: 0, diverted: 0, activities: 0 });
}

export function getMonthlyEmissions(entries, numberOfMonths = 6) {
  const now = new Date();
  const months = [];

  for (let offset = numberOfMonths - 1; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    months.push({
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
      label: date.toLocaleDateString(undefined, { month: 'short' }),
      value: 0,
    });
  }

  const byKey = new Map(months.map((month) => [month.key, month]));
  entries.forEach((entry) => {
    const key = String(entry.date || '').slice(0, 7);
    const month = byKey.get(key);
    if (month) month.value += calculateEmissions(entry);
  });
  return months;
}

export function formatNumber(value, maximumFractionDigits = 1) {
  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(`${dateString}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getEntryDescription(entry) {
  if (entry.category === 'transport') return MODE_LABELS[entry.subtype] || 'Transport';
  if (entry.category === 'energy') return 'Electricity use';
  if (entry.category === 'water') return 'Water use';
  if (entry.category === 'waste') return DISPOSAL_LABELS[entry.subtype] || 'Waste';
  return 'Activity';
}
