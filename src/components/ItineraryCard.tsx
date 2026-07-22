import type { ReactNode } from 'react';
import type { Itinerary } from '../lib/types';
import { formatDuration, formatTime } from '../lib/format';
import { ChanceBadge } from './ChanceBadge';
import { getAirport } from '../data/airports';

export function ItineraryCard({ itinerary }: { itinerary: Itinerary }) {
  const stops = itinerary.legs.length - 1;
  const stopLabel = stops === 0 ? 'Nonstop' : stops === 1 ? '1 stop' : `${stops} stops`;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <RouteHeader itinerary={itinerary} />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <ChanceBadge chance={itinerary.chance} />
        <Pill>{stopLabel}</Pill>
        <Pill>{formatDuration(itinerary.totalDurationMinutes)} total</Pill>
        <Pill>{itinerary.minOpenSeats} seats open on tightest leg</Pill>
      </div>

      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-medium text-[#0b2545] select-none">
          Flight details
        </summary>
        <div className="mt-3 space-y-3 border-t border-slate-100 pt-3">
          {itinerary.legs.map((leg, i) => (
            <div key={leg.flight.id}>
              {i > 0 && (
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
                  Layover in {getAirport(leg.flight.origin).city} · {formatDuration(itinerary.layoverMinutes[i - 1])}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {leg.flight.flightNumber} · {leg.flight.origin} → {leg.flight.destination}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatTime(leg.flight.departureTime)} – {formatTime(leg.flight.arrivalTime)} ·{' '}
                    {leg.flight.aircraftType} · {formatDuration(leg.flight.durationMinutes)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <ChanceBadge chance={leg.chance} />
                  <span className="text-xs text-slate-500">
                    {leg.chance.openSeatsEstimate} open · {leg.chance.listAhead} ahead of you
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </details>
    </article>
  );
}

function RouteHeader({ itinerary }: { itinerary: Itinerary }) {
  const layoverAirports = itinerary.legs.slice(0, -1).map((leg) => leg.flight.destination);
  return (
    <div className="flex flex-wrap items-center gap-2 text-slate-700">
      <EndpointBadge code={itinerary.origin} />
      {layoverAirports.map((code, i) => (
        <span key={`${code}-${i}`} className="flex items-center gap-2">
          <Arrow />
          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-500">{code}</span>
        </span>
      ))}
      <Arrow />
      <EndpointBadge code={itinerary.destination} />
    </div>
  );
}

function EndpointBadge({ code }: { code: string }) {
  const airport = getAirport(code);
  return (
    <span className="flex flex-col">
      <span className="text-lg font-bold leading-tight text-[#0b2545]">{code}</span>
      <span className="text-[11px] leading-tight text-slate-400">{airport.city}</span>
    </span>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 text-slate-300" aria-hidden="true">
      <path d="M12.293 4.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" />
    </svg>
  );
}

function Pill({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{children}</span>;
}
