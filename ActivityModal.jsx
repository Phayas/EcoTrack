import { useEffect, useState } from 'react';
import { X, Car, Zap, Droplets, Recycle } from 'lucide-react';

const TODAY = (() => {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
})();

const CATEGORY_OPTIONS = [
  { value: 'transport', label: 'Transport', icon: Car },
  { value: 'energy', label: 'Energy', icon: Zap },
  { value: 'water', label: 'Water', icon: Droplets },
  { value: 'waste', label: 'Waste', icon: Recycle },
];

export default function ActivityModal({ onClose, onSave }) {
  const [category, setCategory] = useState('transport');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(TODAY);
  const [amount, setAmount] = useState('');
  const [subtype, setSubtype] = useState('car');
  const [error, setError] = useState('');

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  function handleCategoryChange(value) {
    setCategory(value);
    const defaults = { transport: 'car', energy: 'electricity', water: 'general', waste: 'recycled' };
    setSubtype(defaults[value]);
    setError('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!date) return setError('Choose a date for this activity.');
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return setError('Enter an amount greater than zero.');
    }
    onSave({
      id: `activity-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      category,
      description: description.trim() || defaultDescription(),
      date,
      amount: numericAmount,
      subtype,
    });
    return undefined;
  }

  function defaultDescription() {
    const defaults = {
      transport: 'Transport activity',
      energy: 'Electricity use',
      water: 'Water use',
      waste: 'Waste activity',
    };
    return defaults[category];
  }

  const amountLabels = {
    transport: ['Distance travelled', 'km'],
    energy: ['Electricity consumed', 'kWh'],
    water: ['Water used', 'L'],
    waste: ['Waste weight', 'kg'],
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="activity-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">MAKE IT COUNT</span>
            <h2 id="modal-title">Log an activity</h2>
            <p>Add an everyday action to your environmental journal.</p>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        </div>

        <form onSubmit={handleSubmit} className="activity-form">
          <label className="field-label">Activity type</label>
          <div className="category-picker">
            {CATEGORY_OPTIONS.map(({ value, label, icon: Icon }) => (
              <button
                type="button"
                key={value}
                className={`category-option ${category === value ? 'selected' : ''}`}
                onClick={() => handleCategoryChange(value)}
                aria-pressed={category === value}
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="form-grid">
            <label className="field">
              <span className="field-label">Date</span>
              <input type="date" value={date} max={TODAY} onChange={(event) => setDate(event.target.value)} required />
            </label>
            <label className="field">
              <span className="field-label">{amountLabels[category][0]}</span>
              <div className="input-with-unit">
                <input type="number" min="0.01" step="any" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0" required />
                <span>{amountLabels[category][1]}</span>
              </div>
            </label>
          </div>

          {category === 'transport' && (
            <label className="field">
              <span className="field-label">Transport mode</span>
              <select value={subtype} onChange={(event) => setSubtype(event.target.value)}>
                <option value="car">Car</option>
                <option value="bus">Bus</option>
                <option value="train">Train</option>
                <option value="flight">Flight</option>
                <option value="bicycle">Bicycle</option>
                <option value="walk">Walking</option>
              </select>
            </label>
          )}
          {category === 'energy' && (
            <div className="field-hint"><Zap size={15} /> Electricity is currently estimated using the app's default grid factor.</div>
          )}
          {category === 'waste' && (
            <label className="field">
              <span className="field-label">How was it handled?</span>
              <select value={subtype} onChange={(event) => setSubtype(event.target.value)}>
                <option value="recycled">Recycled</option>
                <option value="composted">Composted</option>
                <option value="landfill">Sent to landfill</option>
              </select>
            </label>
          )}

          <label className="field">
            <span className="field-label">Note <span className="optional">(optional)</span></span>
            <input type="text" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="e.g. Work commute, weekly recycling..." maxLength={70} />
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions">
            <button className="button button-quiet" type="button" onClick={onClose}>Cancel</button>
            <button className="button button-primary" type="submit">Save activity <span aria-hidden="true">→</span></button>
          </div>
        </form>
      </section>
    </div>
  );
}
