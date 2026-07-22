import { useState, type FormEvent, type ReactNode } from 'react';
import { AIRPORTS } from '../data/airports';
import { SAMPLE_EMPLOYEES, getTier } from '../data/employees';
import { getAvailableDates } from '../data/mockData';
import { formatDateLabel } from '../lib/format';
import type { CabinClass, MaxLayovers, SearchParams } from '../lib/types';

interface SearchFormProps {
  onSearch: (params: SearchParams) => void;
}

const sortedAirports = [...AIRPORTS].sort((a, b) => a.city.localeCompare(b.city));
const availableDates = getAvailableDates();

const selectClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b2545]/20';

export function SearchForm({ onSearch }: SearchFormProps) {
  const [origin, setOrigin] = useState('ATL');
  const [destination, setDestination] = useState('SEA');
  const [date, setDate] = useState(availableDates[0]);
  const [cabinClass, setCabinClass] = useState<CabinClass>('economy');
  const [maxLayovers, setMaxLayovers] = useState<MaxLayovers>(2);
  const [employeeId, setEmployeeId] = useState(SAMPLE_EMPLOYEES[0].id);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (origin === destination) {
      setError('Choose two different airports.');
      return;
    }
    setError(null);
    const employee = SAMPLE_EMPLOYEES.find((emp) => emp.id === employeeId)!;
    onSearch({ origin, destination, date, cabinClass, maxLayovers, employee });
  }

  function swapAirports() {
    setOrigin(destination);
    setDestination(origin);
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr]">
        <Field label="From">
          <select value={origin} onChange={(e) => setOrigin(e.target.value)} className={selectClass}>
            {sortedAirports.map((a) => (
              <option key={a.code} value={a.code}>
                {a.city} ({a.code})
              </option>
            ))}
          </select>
        </Field>

        <div className="flex items-end justify-center pb-1 lg:pt-6">
          <button
            type="button"
            onClick={swapAirports}
            aria-label="Swap origin and destination"
            className="rounded-full border border-slate-300 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
          >
            ⇄
          </button>
        </div>

        <Field label="To">
          <select value={destination} onChange={(e) => setDestination(e.target.value)} className={selectClass}>
            {sortedAirports.map((a) => (
              <option key={a.code} value={a.code}>
                {a.city} ({a.code})
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Date">
          <select value={date} onChange={(e) => setDate(e.target.value)} className={selectClass}>
            {availableDates.map((d) => (
              <option key={d} value={d}>
                {formatDateLabel(d)}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Cabin">
          <select
            value={cabinClass}
            onChange={(e) => setCabinClass(e.target.value as CabinClass)}
            className={selectClass}
          >
            <option value="economy">Economy</option>
            <option value="first">First</option>
          </select>
        </Field>

        <Field label="Max layovers">
          <select
            value={maxLayovers}
            onChange={(e) => setMaxLayovers(Number(e.target.value) as MaxLayovers)}
            className={selectClass}
          >
            <option value={0}>Nonstop only</option>
            <option value={1}>1 layover</option>
            <option value={2}>2 layovers</option>
          </select>
        </Field>

        <Field label="Flying as">
          <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className={selectClass}>
            {SAMPLE_EMPLOYEES.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name} — {getTier(emp.tier).label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {error && <p className="mt-3 text-sm font-medium text-rose-600">{error}</p>}

      <button
        type="submit"
        className="mt-5 w-full rounded-xl bg-[#0b2545] px-4 py-3 font-semibold text-white transition hover:bg-[#123a6b] sm:w-auto"
      >
        Find standby flights
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-slate-600">{label}</span>
      {children}
    </label>
  );
}
