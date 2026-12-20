import { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowDownToLine, ArrowUpRight, BarChart3, CalendarDays, Car,
  Check, ChevronDown, Droplets, Info, Leaf, LayoutDashboard, Plus,
  Recycle, Search, Sprout, Trash2, TrendingUp, X, Zap,
} from 'lucide-react';
import ActivityModal from './components/ActivityModal.jsx';
import { loadEntries, saveEntries } from './lib/storage.js';
import {
  calculateEmissions, CATEGORY_META, DISPOSAL_LABELS, formatDate,
  formatNumber, getEntryDescription, getMonthlyEmissions, getTotals, MODE_LABELS,
} from './lib/impact.js';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'activities', label: 'Activity log', icon: Activity },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
];

const CATEGORY_ICONS = {
  transport: Car,
  energy: Zap,
  water: Droplets,
  waste: Recycle,
};

const CATEGORY_COLORS = {
  transport: 'mint',
  energy: 'amber',
  water: 'blue',
  waste: 'violet',
};

function StatCard({ label, value, unit, note, icon: Icon, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={19} strokeWidth={2} /></div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}<span>{unit}</span></div>
      <div className="stat-note">{note}</div>
    </article>
  );
}

function ActivityRow({ entry, onDelete }) {
  const Icon = CATEGORY_ICONS[entry.category] || Activity;
  const color = CATEGORY_COLORS[entry.category] || 'mint';
  const details = entry.category === 'transport'
    ? MODE_LABELS[entry.subtype]
    : entry.category === 'waste'
      ? DISPOSAL_LABELS[entry.subtype]
      : CATEGORY_META[entry.category]?.label;
  const amountUnit = CATEGORY_META[entry.category]?.unit || '';
  const emissions = calculateEmissions(entry);

  return (
    <div className="activity-row">
      <div className={`activity-type-icon ${color}`}><Icon size={18} /></div>
      <div className="activity-main">
        <strong>{entry.description || getEntryDescription(entry)}</strong>
        <span>{details} <i>·</i> {formatDate(entry.date)}</span>
      </div>
      <div className="activity-amount">
        <strong>{formatNumber(entry.amount)} <small>{amountUnit}</small></strong>
        <span>{emissions > 0 ? `${formatNumber(emissions, 2)} kg CO₂e` : entry.category === 'water' ? 'Water tracked' : entry.category === 'waste' ? 'Waste tracked' : 'No direct emissions'}</span>
      </div>
      <button className="delete-button" type="button" onClick={() => onDelete(entry.id)} aria-label={`Delete ${entry.description || 'activity'}`} title="Delete activity"><Trash2 size={16} /></button>
    </div>
  );
}

function MonthlyChart({ data }) {
  const maximum = Math.max(...data.map((item) => item.value), 1);
  return (
    <div className="chart-wrap" role="img" aria-label="Estimated carbon emissions by month, in kilograms of carbon dioxide equivalent">
      <div className="chart-y-labels"><span>{formatNumber(maximum, 0)}</span><span>{formatNumber(maximum / 2, 0)}</span><span>0</span></div>
      <div className="chart-area">
        <div className="chart-gridline line-top" /><div className="chart-gridline line-middle" /><div className="chart-gridline line-bottom" />
        <div className="chart-bars">
          {data.map((item) => (
            <div className="chart-column" key={item.key}>
              <div className="bar-track">
                <div className={`chart-bar ${item.value > 0 ? 'has-value' : ''}`} style={{ height: `${Math.max(item.value > 0 ? 4 : 0, (item.value / maximum) * 100)}%` }} title={`${item.label}: ${formatNumber(item.value, 2)} kg CO₂e`} />
              </div>
              <span className="chart-month">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ onAdd, title = 'Your activity journal is ready', text = 'Log your first activity to start building a picture of your environmental impact.' }) {
  return (
    <div className="empty-state">
      <div className="empty-illustration"><Sprout size={28} /></div>
      <h3>{title}</h3>
      <p>{text}</p>
      <button type="button" className="button button-primary" onClick={onAdd}><Plus size={16} /> Log an activity</button>
    </div>
  );
}

function exportCsv(entries) {
  const headers = ['Date', 'Category', 'Description', 'Amount', 'Unit', 'Type', 'Estimated CO2e (kg)'];
  const rows = entries.map((entry) => [
    entry.date,
    entry.category,
    entry.description,
    entry.amount,
    CATEGORY_META[entry.category]?.unit || '',
    entry.subtype,
    calculateEmissions(entry).toFixed(3),
  ]);
  const escapeCell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const csv = [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'ecotrack-activities.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [entries, setEntries] = useState(() => loadEntries());
  const [activeTab, setActiveTab] = useState('overview');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [toast, setToast] = useState('');
  const [showMobileNav, setShowMobileNav] = useState(false);

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const totals = useMemo(() => getTotals(entries), [entries]);
  const monthly = useMemo(() => getMonthlyEmissions(entries), [entries]);
  const recentEntries = useMemo(() => [...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5), [entries]);
  const isDemoData = entries.length > 0 && entries.every((entry) => entry.id.startsWith('demo-'));
  const todayLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  const filteredEntries = useMemo(() => {
    const term = search.trim().toLowerCase();
    return [...entries]
      .filter((entry) => filter === 'all' || entry.category === filter)
      .filter((entry) => !term || `${entry.description} ${entry.category} ${entry.subtype}`.toLowerCase().includes(term))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [entries, filter, search]);

  const categoryEmissions = useMemo(() => {
    const result = { transport: 0, energy: 0 };
    entries.forEach((entry) => {
      if (entry.category in result) result[entry.category] += calculateEmissions(entry);
    });
    return result;
  }, [entries]);

  const maxCategoryEmission = Math.max(categoryEmissions.transport, categoryEmissions.energy, 1);

  function addEntry(entry) {
    setEntries((current) => [entry, ...current]);
    setIsModalOpen(false);
    setToast('Activity added to your journal');
  }

  function deleteEntry(id) {
    setEntries((current) => current.filter((entry) => entry.id !== id));
    setToast('Activity removed');
  }

  function clearDemoData() {
    setEntries([]);
    setToast('Sample activities cleared');
  }

  function navigate(tab) {
    setActiveTab(tab);
    setShowMobileNav(false);
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${showMobileNav ? 'mobile-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><Leaf size={21} fill="currentColor" /></div>
          <div><span className="brand-name">eco<span>track</span></span><span className="brand-caption">YOUR IMPACT JOURNAL</span></div>
          <button className="icon-button mobile-close" type="button" onClick={() => setShowMobileNav(false)} aria-label="Close menu"><X size={18} /></button>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className={`nav-item ${activeTab === id ? 'active' : ''}`} onClick={() => navigate(id)}>
              <Icon size={18} /><span>{label}</span>{id === 'activities' && <span className="nav-count">{entries.length}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-spark"><Sprout size={17} /></div>
            <strong>Small steps add up.</strong>
            <p>Progress, not perfection. Every action is worth tracking.</p>
          </div>
          <div className="privacy-note"><span className="privacy-dot" /> Your data stays on this device</div>
          <div className="sidebar-version">ECOTRACK <span>·</span> OPEN SOURCE</div>
        </div>
      </aside>

      {showMobileNav && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setShowMobileNav(false)} />}

      <main className="main-content">
        <header className="topbar">
          <button className="icon-button mobile-menu" type="button" onClick={() => setShowMobileNav(true)} aria-label="Open menu"><ChevronDown size={19} /></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{NAV_ITEMS.find((item) => item.id === activeTab)?.label}</strong></div>
          <div className="topbar-right"><span className="date-indicator"><CalendarDays size={15} /> {todayLabel}</span><button className="button button-primary top-add" onClick={() => setIsModalOpen(true)}><Plus size={17} /> Log activity</button></div>
        </header>

        <div className="page-content">
          {activeTab === 'overview' && (
            <>
              <section className="welcome-section">
                <div>
                  <div className="eyebrow">YOUR PERSONAL IMPACT DASHBOARD</div>
                  <h1>Make every day <span>count.</span></h1>
                  <p>A clearer view of the little choices that shape a healthier planet.</p>
                </div>
                <div className="welcome-decoration" aria-hidden="true"><div className="decor-circle circle-one" /><div className="decor-circle circle-two" /><Leaf className="decor-leaf" size={69} /></div>
              </section>

              {isDemoData && (
                <div className="demo-banner"><Info size={16} /><span>You're viewing sample activities. Add your own or clear the examples to start fresh.</span><button type="button" onClick={clearDemoData}>Clear sample data</button></div>
              )}

              <section className="stats-grid" aria-label="Impact summary">
                <StatCard label="Estimated footprint" value={formatNumber(totals.co2, 1)} unit=" kg" note="CO₂ equivalent recorded" icon={Leaf} tone="green" />
                <StatCard label="Water tracked" value={formatNumber(totals.water, 0)} unit=" L" note="Total water use logged" icon={Droplets} tone="blue" />
                <StatCard label="Waste diverted" value={formatNumber(totals.diverted, 1)} unit=" kg" note="Recycled or composted" icon={Recycle} tone="purple" />
                <StatCard label="Activities logged" value={formatNumber(totals.activities, 0)} unit="" note="Every entry moves you forward" icon={Activity} tone="orange" />
              </section>

              <section className="dashboard-grid">
                <article className="panel emissions-panel">
                  <div className="panel-heading"><div><span className="eyebrow">THE BIG PICTURE</span><h2>Emissions over time</h2><p>Estimated CO₂e from transport and electricity</p></div><span className="panel-period">Last 6 months <ChevronDown size={14} /></span></div>
                  {entries.length ? <MonthlyChart data={monthly} /> : <div className="chart-empty">Your monthly trend will appear here once you log activities.</div>}
                  <div className="chart-legend"><span><i className="legend-dot" /> Estimated CO₂e <b>{formatNumber(totals.co2, 2)} kg total</b></span><span className="chart-caption">Values are estimates</span></div>
                </article>

                <article className="panel snapshot-panel">
                  <div className="panel-heading"><div><span className="eyebrow">QUICK SNAPSHOT</span><h2>Where emissions come from</h2><p>Based on activities with an estimated CO₂e value</p></div></div>
                  {totals.co2 > 0 ? (
                    <div className="source-breakdown">
                      <div className="source-item"><div className="source-copy"><span className="source-symbol mint"><Car size={16} /></span><div><strong>Transport</strong><small>{formatNumber(categoryEmissions.transport, 2)} kg CO₂e</small></div><b>{Math.round((categoryEmissions.transport / totals.co2) * 100)}%</b></div><div className="source-track"><span className="source-fill transport-fill" style={{ width: `${(categoryEmissions.transport / maxCategoryEmission) * 100}%` }} /></div></div>
                      <div className="source-item"><div className="source-copy"><span className="source-symbol amber"><Zap size={16} /></span><div><strong>Energy</strong><small>{formatNumber(categoryEmissions.energy, 2)} kg CO₂e</small></div><b>{Math.round((categoryEmissions.energy / totals.co2) * 100)}%</b></div><div className="source-track"><span className="source-fill energy-fill" style={{ width: `${(categoryEmissions.energy / maxCategoryEmission) * 100}%` }} /></div></div>
                    </div>
                  ) : <div className="mini-empty">Log a transport or electricity activity to see your estimated emissions breakdown.</div>}
                  <div className="snapshot-footnote"><Info size={14} /> Water and waste are tracked separately, not converted to CO₂e.</div>
                </article>
              </section>

              <section className="panel recent-panel">
                <div className="panel-heading recent-heading"><div><span className="eyebrow">YOUR JOURNAL</span><h2>Recent activities</h2></div><button className="text-button" onClick={() => navigate('activities')}>View activity log <ArrowUpRight size={15} /></button></div>
                {recentEntries.length ? <div className="activity-list">{recentEntries.map((entry) => <ActivityRow key={entry.id} entry={entry} onDelete={deleteEntry} />)}</div> : <EmptyState onAdd={() => setIsModalOpen(true)} />}
              </section>
            </>
          )}

          {activeTab === 'activities' && (
            <>
              <section className="page-title-row"><div><div className="eyebrow">YOUR JOURNAL</div><h1>Activity log</h1><p>All your everyday environmental actions, in one place.</p></div><button className="button button-outline" type="button" onClick={() => exportCsv(filteredEntries)} disabled={!filteredEntries.length}><ArrowDownToLine size={16} /> Export CSV</button></section>
              <section className="panel activity-log-panel">
                <div className="list-toolbar"><div className="search-field"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search activities..." aria-label="Search activities" />{search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search"><X size={14} /></button>}</div><label className="filter-select"><span>Category</span><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All activities</option><option value="transport">Transport</option><option value="energy">Energy</option><option value="water">Water</option><option value="waste">Waste</option></select></label></div>
                <div className="list-summary"><span>{filteredEntries.length} {filteredEntries.length === 1 ? 'activity' : 'activities'}</span><span>Sorted by most recent</span></div>
                {filteredEntries.length ? <div className="activity-list">{filteredEntries.map((entry) => <ActivityRow key={entry.id} entry={entry} onDelete={deleteEntry} />)}</div> : <EmptyState onAdd={() => setIsModalOpen(true)} title="No matching activities" text={entries.length ? 'Try another search or category filter.' : 'Your activity journal is empty. Add your first entry to get started.'} />}
              </section>
            </>
          )}

          {activeTab === 'insights' && (
            <>
              <section className="page-title-row"><div><div className="eyebrow">UNDERSTAND YOUR NUMBERS</div><h1>Impact insights</h1><p>Explore your tracked footprint and resource use.</p></div><div className="insight-date"><CalendarDays size={16} /> All time</div></section>
              <section className="stats-grid insight-stats">
                <StatCard label="Estimated CO₂e" value={formatNumber(totals.co2, 2)} unit=" kg" note="Transport + electricity" icon={Leaf} tone="green" />
                <StatCard label="Water use" value={formatNumber(totals.water, 0)} unit=" L" note="Total litres recorded" icon={Droplets} tone="blue" />
                <StatCard label="Total waste" value={formatNumber(totals.waste, 1)} unit=" kg" note="All disposal routes" icon={Recycle} tone="purple" />
                <StatCard label="Diverted from landfill" value={formatNumber(totals.diverted, 1)} unit=" kg" note="Recycled + composted" icon={Check} tone="orange" />
              </section>
              <section className="insights-columns">
                <article className="panel insight-panel"><div className="panel-heading"><div><span className="eyebrow">CARBON ESTIMATE</span><h2>Emissions by source</h2><p>Only categories with a configured factor are included.</p></div></div>
                  <div className="insight-source-list">
                    {['transport', 'energy'].map((category) => {
                      const value = categoryEmissions[category];
                      const share = totals.co2 ? (value / totals.co2) * 100 : 0;
                      const Icon = CATEGORY_ICONS[category];
                      return <div className="insight-source" key={category}><div className="insight-source-head"><div className={`activity-type-icon ${CATEGORY_COLORS[category]}`}><Icon size={17} /></div><strong>{CATEGORY_META[category].label}</strong><span>{formatNumber(value, 2)} kg CO₂e</span></div><div className="source-track"><span className={`source-fill ${category === 'transport' ? 'transport-fill' : 'energy-fill'}`} style={{ width: `${share}%` }} /></div><small>{formatNumber(share, 0)}% of estimated emissions</small></div>;
                    })}
                  </div>
                  {!entries.length && <p className="insight-empty-note">No activities yet. Add transport or energy entries to build this breakdown.</p>}
                </article>
                <article className="panel methodology-panel"><div className="panel-heading"><div><span className="eyebrow">TRANSPARENCY FIRST</span><h2>How estimates work</h2><p>EcoTrack keeps its calculations visible.</p></div></div>
                  <div className="method-row"><span className="method-icon mint"><Car size={17} /></span><div><strong>Transport</strong><p>Distance × a default factor for the selected travel mode.</p></div></div>
                  <div className="method-row"><span className="method-icon amber"><Zap size={17} /></span><div><strong>Electricity</strong><p>Energy used × the default grid factor of 0.42 kg CO₂e/kWh.</p></div></div>
                  <div className="method-row"><span className="method-icon blue"><Droplets size={17} /></span><div><strong>Water</strong><p>Litres are counted as a resource metric, not converted to carbon.</p></div></div>
                  <div className="method-row"><span className="method-icon violet"><Recycle size={17} /></span><div><strong>Waste</strong><p>Weight is tracked; recycled and composted amounts count as diverted.</p></div></div>
                  <div className="method-warning"><Info size={16} /><p>These are illustrative defaults, not audited emissions data. Actual factors vary by location, energy mix, vehicle, occupancy and methodology.</p></div>
                </article>
              </section>
            </>
          )}

          <footer className="page-footer"><span>Made for a lighter footprint <Leaf size={13} /></span><span>EcoTrack is open source <i>·</i> Your data stays on this device</span></footer>
        </div>
      </main>

      {isModalOpen && <ActivityModal onClose={() => setIsModalOpen(false)} onSave={addEntry} />}
      {toast && <div className="toast" role="status"><Check size={16} /> {toast}</div>}
    </div>
  );
}
