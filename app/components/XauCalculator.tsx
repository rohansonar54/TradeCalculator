"use client";

import { useRef, useState } from "react";
import {
  CalculatorResult,
  QUICK_LOT_SIZES,
  TradeSide,
  calculateLotMetrics,
  formatCurrency,
  formatPips,
  formatPoints,
} from "@/app/lib/calculator";

interface XauCalculatorProps {
  side: TradeSide;
  entryPrice: string;
  exitPrice: string;
  lotSize: string;
  result: CalculatorResult;
  onSideChange: (side: TradeSide) => void;
  onEntryChange: (value: string) => void;
  onExitChange: (value: string) => void;
  onLotChange: (value: string) => void;
  onReset: () => void;
  onSaveSnapshotToNote: () => void;
}

export function XauCalculator({
  side,
  entryPrice,
  exitPrice,
  lotSize,
  result,
  onSideChange,
  onEntryChange,
  onExitChange,
  onLotChange,
  onReset,
  onSaveSnapshotToNote,
}: XauCalculatorProps) {
  const lotInputRef = useRef<HTMLInputElement>(null);
  const [customActive, setCustomActive] = useState(false);

  const isReady = result.isValid && result.hasLot;
  const lotMetrics = calculateLotMetrics(lotSize);
  const isPresetLot = QUICK_LOT_SIZES.some((preset) => preset === lotSize);
  const showCustomActive = customActive || (lotSize.trim() !== "" && !isPresetLot);

  function handleSelectPreset(preset: string) {
    setCustomActive(false);
    onLotChange(preset);
  }

  function handleSelectCustom() {
    setCustomActive(true);
    requestAnimationFrame(() => {
      lotInputRef.current?.focus();
      lotInputRef.current?.select();
    });
  }

  function handleStepLot(delta: number) {
    const current = Number.parseFloat(lotSize);
    const base = Number.isFinite(current) && current >= 0 ? current : 0;
    const next = Math.max(0.01, Math.round((base + delta) * 100) / 100);
    const formatted = next.toFixed(2);
    setCustomActive(!QUICK_LOT_SIZES.some((preset) => preset === formatted));
    onLotChange(formatted);
  }

  const outcomeStyles =
    result.outcome === "Profit"
      ? {
          card: "border-emerald-500/30 bg-emerald-500/10",
          value: "text-emerald-600 dark:text-emerald-400",
          badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
        }
      : result.outcome === "Loss"
        ? {
            card: "border-rose-500/30 bg-rose-500/10",
            value: "text-rose-600 dark:text-rose-400",
            badge: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
          }
        : {
            card: "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60",
            value: "text-zinc-900 dark:text-zinc-100",
            badge: "bg-zinc-200/80 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
          };

  return (
    <section
      id="calculator"
      aria-labelledby="calculator-heading"
      className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-400">
            Try the calculator
          </p>
          <h2
            id="calculator-heading"
            className="text-lg font-bold tracking-tight text-zinc-900 sm:text-xl dark:text-zinc-50"
          >
            XAUUSD P/L Calculator
          </h2>
        </div>
        <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
          Gold · 1pt = 10 pips
        </span>
      </div>

      {/* BUY / SELL Segmented Control */}
      <div
        role="group"
        aria-label="Trade direction"
        className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800/90"
      >
        <button
          type="button"
          onClick={() => onSideChange("BUY")}
          aria-pressed={side === "BUY"}
          className={`min-h-11 rounded-lg text-sm font-bold tracking-wide transition ${
            side === "BUY"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
          }`}
        >
          BUY
        </button>
        <button
          type="button"
          onClick={() => onSideChange("SELL")}
          aria-pressed={side === "SELL"}
          className={`min-h-11 rounded-lg text-sm font-bold tracking-wide transition ${
            side === "SELL"
              ? "bg-rose-600 text-white shadow-sm"
              : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
          }`}
        >
          SELL
        </button>
      </div>

      {/* Price and Lot Inputs */}
      <div className="space-y-3.5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="entry-price"
              className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Entry price
            </label>
            <input
              id="entry-price"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              placeholder="3663.00"
              value={entryPrice}
              onChange={(e) => onEntryChange(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 text-base font-semibold tabular-nums text-zinc-900 outline-none transition focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
            />
          </div>

          <div>
            <label
              htmlFor="exit-price"
              className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Exit price
            </label>
            <input
              id="exit-price"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              placeholder="3665.00"
              value={exitPrice}
              onChange={(e) => onExitChange(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 text-base font-semibold tabular-nums text-zinc-900 outline-none transition focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="lot-size"
              className="text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Lot size
            </label>
            <span className="text-[11px] font-medium tabular-nums text-amber-700 dark:text-amber-300">
              {lotMetrics.isValid
                ? `${formatCurrency(lotMetrics.pipValue, false)} / pip`
                : "Preset or custom lot"}
            </span>
          </div>

          <div className="flex items-stretch gap-1.5">
            <button
              type="button"
              onClick={() => handleStepLot(-0.01)}
              aria-label="Decrease lot size by 0.01"
              className="min-h-12 shrink-0 rounded-xl border border-zinc-300 bg-zinc-50 px-3 text-sm font-bold tabular-nums text-zinc-700 transition hover:bg-zinc-100 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              -0.01
            </button>

            <input
              ref={lotInputRef}
              id="lot-size"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              placeholder="e.g. 0.03 or 0.25"
              value={lotSize}
              onChange={(e) => {
                const next = e.target.value;
                setCustomActive(
                  !QUICK_LOT_SIZES.some((preset) => preset === next)
                );
                onLotChange(next);
              }}
              className="min-h-12 min-w-0 flex-1 rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 text-center text-base font-semibold tabular-nums text-zinc-900 outline-none transition focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
            />

            <button
              type="button"
              onClick={() => handleStepLot(0.01)}
              aria-label="Increase lot size by 0.01"
              className="min-h-12 shrink-0 rounded-xl border border-zinc-300 bg-zinc-50 px-3 text-sm font-bold tabular-nums text-zinc-700 transition hover:bg-zinc-100 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              +0.01
            </button>
          </div>

          <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
            {QUICK_LOT_SIZES.map((preset) => {
              const active = !showCustomActive && lotSize === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`min-h-9 rounded-lg border px-2 text-xs font-semibold tabular-nums transition ${
                    active
                      ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:border-amber-400 dark:text-amber-300"
                      : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  }`}
                >
                  {preset}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleSelectCustom}
              className={`min-h-9 rounded-lg border px-2 text-xs font-semibold transition ${
                showCustomActive
                  ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:border-amber-400 dark:text-amber-300"
                  : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300 dark:hover:bg-zinc-800"
              }`}
            >
              Custom
            </button>
          </div>

          {lotMetrics.isValid && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200/80 bg-zinc-50/80 px-3 py-1.5 text-[11px] tabular-nums dark:border-zinc-800 dark:bg-zinc-950/50">
              <span className="text-zinc-500 dark:text-zinc-400">
                Lot <strong className="text-zinc-800 dark:text-zinc-200">{lotSize}</strong>
              </span>
              <div className="flex items-center gap-3">
                <span className="font-semibold text-rose-600 dark:text-rose-400">
                  40p SL: {formatCurrency(lotMetrics.sl40)}
                </span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  80p TP: {formatCurrency(lotMetrics.tp80)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results Panel */}
      <div className="mt-5 space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/70">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Price movement
            </p>
            <p className="mt-1 text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
              {result.isValid ? formatPoints(result.priceMovement) : "--"}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/70">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Pips (teacher&apos;s method)
            </p>
            <p className="mt-1 text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
              {result.isValid ? formatPips(result.pips) : "--"}
            </p>
          </div>
        </div>

        <div
          className={`flex items-center justify-between rounded-xl border p-4 transition ${outcomeStyles.card}`}
        >
          <div>
            <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Estimated result
            </p>
            <p
              className={`mt-0.5 text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl ${outcomeStyles.value}`}
            >
              {isReady ? formatCurrency(result.estimatedPnl) : "--"}
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-bold tracking-wide uppercase ${outcomeStyles.badge}`}
          >
            {isReady ? result.outcome : "Enter values"}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => {
            setCustomActive(false);
            onReset();
          }}
          className="min-h-11 flex-1 rounded-xl border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50 active:scale-[0.99] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
        >
          Reset calculator
        </button>
        <button
          type="button"
          disabled={!isReady}
          onClick={onSaveSnapshotToNote}
          className="min-h-11 flex-1 rounded-xl bg-amber-500 px-4 text-sm font-bold text-zinc-950 transition hover:bg-amber-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Copy result to Note
        </button>
      </div>
    </section>
  );
}
