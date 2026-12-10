import {
  QUICK_REFERENCE_ROWS,
  SL_TP_EXAMPLE_ROWS,
} from "@/app/lib/calculator";

export function ReferenceGuide() {
  return (
    <div className="space-y-5">
      {/* 1. Formula */}
      <section
        id="formula"
        aria-labelledby="formula-heading"
        className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <p className="text-xs font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-400">
          Formula
        </p>
        <h2
          id="formula-heading"
          className="mt-0.5 text-lg font-bold tracking-tight text-zinc-900 sm:text-xl dark:text-zinc-50"
        >
          How Pips &amp; P/L Work
        </h2>

        <div className="mt-3 space-y-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm dark:border-zinc-800 dark:bg-zinc-950/70">
          <p className="font-semibold text-zinc-900 dark:text-zinc-100">
            • Pips = Price Difference × 10
          </p>
          <p className="font-semibold text-zinc-900 dark:text-zinc-100">
            • Profit/Loss = Lot Size × 10 × Number of Pips
          </p>
        </div>

        <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3.5 text-sm">
          <p className="font-semibold text-zinc-900 dark:text-zinc-100">
            Example: Gold moves from 3663 to 3665.
          </p>
          <ul className="mt-1.5 space-y-1 text-zinc-700 dark:text-zinc-300">
            <li>• Price movement = 2 points</li>
            <li>• Pips = 20</li>
            <li>
              • At 0.01 lot:{" "}
              <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                0.01 × 10 × 20 = $2
              </span>{" "}
              profit or loss.
            </li>
          </ul>
        </div>
      </section>

      {/* 2. Quick reference table */}
      <section
        id="quick-reference"
        aria-labelledby="quick-ref-heading"
        className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <p className="text-xs font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-400">
          Quick reference table
        </p>
        <h2
          id="quick-ref-heading"
          className="mt-0.5 text-lg font-bold tracking-tight text-zinc-900 sm:text-xl dark:text-zinc-50"
        >
          Value Per Pip by Lot Size
        </h2>

        <div className="mt-3 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-100 text-xs font-semibold tracking-wider text-zinc-600 uppercase dark:bg-zinc-800/80 dark:text-zinc-300">
              <tr>
                <th className="px-4 py-3">Lot size</th>
                <th className="px-4 py-3 text-right">Value per pip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 bg-white tabular-nums dark:divide-zinc-800 dark:bg-zinc-950/60">
              {QUICK_REFERENCE_ROWS.map((row) => (
                <tr key={row.lot}>
                  <td className="px-4 py-3 font-semibold text-zinc-900 dark:text-zinc-100">
                    {row.lot}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-amber-700 dark:text-amber-300">
                    {row.pipValue}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Stop Loss and Take Profit examples */}
      <section
        id="sl-tp-examples"
        aria-labelledby="sl-tp-heading"
        className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <p className="text-xs font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-400">
          Stop Loss and Take Profit examples
        </p>
        <h2
          id="sl-tp-heading"
          className="mt-0.5 text-lg font-bold tracking-tight text-zinc-900 sm:text-xl dark:text-zinc-50"
        >
          40-pip SL &amp; 80-pip TP Reference
        </h2>

        <div className="mt-3 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-100 text-xs font-semibold tracking-wider text-zinc-600 uppercase dark:bg-zinc-800/80 dark:text-zinc-300">
              <tr>
                <th className="px-4 py-3">Lot</th>
                <th className="px-4 py-3 text-right">40-pip SL</th>
                <th className="px-4 py-3 text-right">80-pip TP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 bg-white tabular-nums dark:divide-zinc-800 dark:bg-zinc-950/60">
              {SL_TP_EXAMPLE_ROWS.map((row) => (
                <tr key={row.lot}>
                  <td className="px-4 py-3 font-semibold text-zinc-900 dark:text-zinc-100">
                    {row.lot}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-rose-600 dark:text-rose-400">
                    {row.sl40}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                    {row.tp80}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Important Disclaimer */}
      <aside
        aria-label="Important disclaimer"
        className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-950 sm:text-sm dark:text-amber-100"
      >
        <span className="font-bold">Important:</span> This calculator follows
        your teacher&apos;s convention: 1 price point = 10 pips and 1.00 lot =
        $10 per pip. Actual Exness MT5 results can differ depending on XAUUSD
        contract specifications, tick value, spread and commission. Verify these
        before using real money.
      </aside>
    </div>
  );
}
