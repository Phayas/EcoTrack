const STORAGE_KEY = 'ecotrack.activities.v1';

function dateDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export const DEMO_ENTRIES = [
  { id: 'demo-1', category: 'transport', description: 'Commute by bus', date: dateDaysAgo(0), amount: 8, subtype: 'bus' },
  { id: 'demo-2', category: 'energy', description: 'Home electricity', date: dateDaysAgo(1), amount: 6.5, subtype: 'electricity' },
  { id: 'demo-3', category: 'waste', description: 'Weekly recycling', date: dateDaysAgo(2), amount: 3.2, subtype: 'recycled' },
  { id: 'demo-4', category: 'water', description: 'Household water use', date: dateDaysAgo(3), amount: 145, subtype: 'general' },
  { id: 'demo-5', category: 'transport', description: 'Cycling to the shop', date: dateDaysAgo(4), amount: 4, subtype: 'bicycle' },
  { id: 'demo-6', category: 'energy', description: 'Home electricity', date: dateDaysAgo(8), amount: 8.2, subtype: 'electricity' },
  { id: 'demo-7', category: 'waste', description: 'Food scraps', date: dateDaysAgo(10), amount: 1.4, subtype: 'composted' },
  { id: 'demo-8', category: 'transport', description: 'Car journey', date: dateDaysAgo(16), amount: 12, subtype: 'car' },
  { id: 'demo-9', category: 'water', description: 'Household water use', date: dateDaysAgo(18), amount: 128, subtype: 'general' },
  { id: 'demo-10', category: 'energy', description: 'Home electricity', date: dateDaysAgo(25), amount: 5.8, subtype: 'electricity' },
];

export function loadEntries() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_ENTRIES));
    return DEMO_ENTRIES;
  } catch (error) {
    console.warn('EcoTrack could not read local storage:', error);
    return DEMO_ENTRIES;
  }
}

export function saveEntries(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    return true;
  } catch (error) {
    console.error('EcoTrack could not save your activities:', error);
    return false;
  }
}
