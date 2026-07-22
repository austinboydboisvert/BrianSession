export function AppHeader() {
  return (
    <header className="border-b border-slate-200 bg-[#0b2545]">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2">
          <PlaneIcon className="h-6 w-6 text-amber-400" />
          <span className="text-lg font-semibold tracking-tight text-white">Jumpseat</span>
        </div>
        <span className="text-xs font-medium uppercase tracking-wide text-slate-300">
          Standby Flight Finder
        </span>
      </div>
    </header>
  );
}

function PlaneIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M21 16v-2l-8-5V4.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V18l-2.5 1.5V21l3.5-1 3.5 1v-1.5L12 18v-4.5z" />
    </svg>
  );
}
