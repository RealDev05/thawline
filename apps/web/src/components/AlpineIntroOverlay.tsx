'use client';

import { useEffect, useRef, useState } from 'react';

interface AlpineIntroOverlayProps {
  /** True once initial active corridor payload is loaded (or errored out safely) */
  dataReady: boolean;
  /** True once MapLibre GL map fires its first load */
  mapReady: boolean;
  /** Called once dissolve finishes so parent can unmount */
  onDone: () => void;
}

const ROWS = [
  { label: '30m Terrarium DEM Tiles', doneStatus: 'READY', key: 'map' as const, color: '#38D4FF' },
  { label: 'CloudFront & Corridor Payload', doneStatus: 'LOADED', key: 'data' as const, color: '#22E58B' },
  { label: '3D Terrain & Road Geometry', doneStatus: 'MOUNTED', key: 'both' as const, color: '#FFB020' },
] as const;

/**
 * Fast, honest, once-per-session alpine boot intro (~1.6–2.4 s when ready, hard cap 3.5 s).
 * Every checklist row reflects REAL `dataReady` / `mapReady` state — never fake timed "VERIFIED".
 * Skip Intro / Esc dismisses immediately (200 ms fade).
 */
export function AlpineIntroOverlay({ dataReady, mapReady, onDone }: AlpineIntroOverlayProps) {
  const [exiting, setExiting] = useState(false);
  const [minElapsed, setMinElapsed] = useState(false);
  const hasCompletedRef = useRef(false);
  const exitingRef = useRef(false);
  const onDoneRef = useRef(onDone);
  const finishTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  onDoneRef.current = onDone;

  const dismissNow = useRef(() => {
    if (exitingRef.current || hasCompletedRef.current) return;
    exitingRef.current = true;
    setExiting(true);
    finishTimerRef.current = setTimeout(() => {
      if (hasCompletedRef.current) return;
      hasCompletedRef.current = true;
      onDoneRef.current();
    }, 200);
  });

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      dismissNow.current();
      return;
    }

    const minTimer = setTimeout(() => setMinElapsed(true), 1400);
    const hardCap = setTimeout(() => dismissNow.current(), 3500);

    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        dismissNow.current();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(minTimer);
      clearTimeout(hardCap);
      if (finishTimerRef.current) clearTimeout(finishTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (minElapsed && dataReady && mapReady) {
      dismissNow.current();
    }
  }, [minElapsed, dataReady, mapReady]);

  const progressPct =
    (mapReady ? 50 : 12) + (dataReady ? 50 : 8);

  return (
    <div
      data-testid="alpine-intro-overlay"
      role="presentation"
      aria-label="Loading ThawLine terrain engine"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#05080F] transition-all duration-200 ease-out ${
        exiting ? 'pointer-events-none scale-[1.01] opacity-0' : 'scale-100 opacity-100'
      }`}
    >
      {/* Slow-drifting glacier-blue + sunrise-amber atmosphere */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 55% at 18% 18%, rgba(30, 64, 110, 0.28) 0%, rgba(30, 64, 110, 0) 70%), radial-gradient(ellipse 58% 52% at 84% 84%, rgba(217, 119, 6, 0.14) 0%, rgba(217, 119, 6, 0) 68%)',
        }}
      />

      {/* Ultra-faint hairline perimeter frame */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-4 rounded-xl border border-white/[0.06]"
      />

      {/* Strictly horizontally centered choreography stack */}
      <div className="relative z-10 flex w-full max-w-[460px] flex-col items-center px-6 text-center">
        {/* Beat 1 (0.0s - 1.0s): Crisp 56x56 Double-Diamond Mountain + Rising Solar Arc */}
        <svg
          data-testid="intro-emblem"
          width="56"
          height="56"
          viewBox="0 0 56 56"
          fill="none"
          aria-hidden
          className="drop-shadow-[0_0_18px_rgba(56,212,255,0.28)]"
        >
          <path
            d="M 10 34 A 18 18 0 0 1 46 34"
            stroke="#FFB020"
            strokeWidth="1.75"
            strokeLinecap="round"
            className="intro-draw-arc"
          />
          <path
            d="M 14 40 L 24 20 L 34 40 Z"
            stroke="#38D4FF"
            strokeWidth="1.75"
            strokeLinejoin="round"
            className="intro-draw-peak"
          />
          <path
            d="M 24 40 L 33 25 L 42 40 Z"
            stroke="#F8FAFC"
            strokeWidth="1.75"
            strokeLinejoin="round"
            className="intro-draw-peak-2"
          />
          <line
            x1="8"
            y1="40"
            x2="48"
            y2="40"
            stroke="rgba(248,250,252,0.45)"
            strokeWidth="1.25"
            strokeLinecap="round"
            className="intro-draw-base"
          />
        </svg>

        {/* Beat 2 (1.0s - 1.6s): Editorial Wordmark stays opaque until final exit */}
        <div
          data-testid="intro-wordmark"
          className="mt-5 transition-all duration-300 ease-out"
        >
          <h1 className="font-display text-[40px] font-semibold leading-none tracking-tight text-white">
            ThawLine
          </h1>
          <p className="mt-2.5 text-[14px] font-normal text-slate-300">
            Deterministic Himalayan Solar-Shadow Engine
          </p>
        </div>

        {/* Beat 3 (1.6s - 5.2s): 4-Row Monotonic Calibration Checklist Card */}
        <div
          data-testid="intro-checklist"
          className="mt-7 w-[400px] max-w-[90vw] overflow-hidden rounded-xl border border-white/[0.09] bg-white/[0.03] px-5 pt-2 backdrop-blur-md"
        >
          <ul className="divide-y divide-white/[0.06] text-left">
            {ROWS.map((row, idx) => {
              const reached =
                row.key === 'map'
                  ? mapReady
                  : row.key === 'data'
                    ? dataReady
                    : mapReady && dataReady;
              return (
                <li
                  key={row.label}
                  data-testid={`intro-row-${idx}`}
                  data-status={reached ? row.doneStatus : 'LOADING'}
                  className={`flex items-center justify-between py-3 transition-opacity duration-200 ${
                    reached ? 'opacity-100' : 'opacity-60'
                  }`}
                >
                  <span className="text-[13px] font-medium text-slate-100">{row.label}</span>
                  <span
                    className="tabular font-mono text-[12px] font-semibold tracking-wider transition-colors duration-200"
                    style={{ color: reached ? row.color : '#94A3B8' }}
                  >
                    {reached ? row.doneStatus : 'LOADING'}
                  </span>
                </li>
              );
            })}
          </ul>

          {/* Bottom 2px hairline progress bar: Ice-Blue -> Emerald -> Solar-Gold */}
          <div className="-mx-5 mt-1 h-[2px] w-[calc(100%+2.5rem)] bg-white/[0.06]">
            <div
              className="h-full transition-[width] duration-300 ease-out"
              style={{
                width: `${progressPct}%`,
                background: 'linear-gradient(90deg, #38D4FF 0%, #22E58B 52%, #FFB020 100%)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Escape control */}
      <button
        type="button"
        data-testid="intro-skip"
        onClick={() => dismissNow.current()}
        className="alpine-pill fixed bottom-6 right-6 z-20 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-medium text-slate-200 transition hover:bg-white/[0.14] hover:text-white"
      >
        Skip Intro · Esc
      </button>
    </div>
  );
}
