export type TradeSide = "BUY" | "SELL";
export type CalcMode = "price" | "move";
export type MoveUnit = "pips" | "points";
export type MoveDirection = "profit" | "loss";

export interface CalculatorResult {
  isValid: boolean;
  hasLot: boolean;
  priceMovement: number;
  pips: number;
  signedPips: number;
  estimatedPnl: number;
  outcome: "Profit" | "Loss" | "Break-even" | "Pending";
}

export interface LotMetrics {
  isValid: boolean;
  lot: number;
  pipValue: number;
  sl40: number;
  tp80: number;
}

export const QUICK_REFERENCE_ROWS = [
  { lot: "0.01", pipValue: "$0.10" },
  { lot: "0.05", pipValue: "$0.50" },
  { lot: "0.10", pipValue: "$1.00" },
  { lot: "0.50", pipValue: "$5.00" },
  { lot: "1.00", pipValue: "$10.00" },
] as const;

export const SL_TP_EXAMPLE_ROWS = [
  { lot: "0.01", sl40: "-$4", tp80: "+$8" },
  { lot: "0.05", sl40: "-$20", tp80: "+$40" },
  { lot: "0.10", sl40: "-$40", tp80: "+$80" },
  { lot: "0.50", sl40: "-$200", tp80: "+$400" },
  { lot: "1.00", sl40: "-$400", tp80: "+$800" },
] as const;

/**
 * Normalizes floating-point noise near zero so -$0.00 never appears.
 */
function normalizeZero(value: number): number {
  return Math.abs(value) < 1e-9 ? 0 : value;
}

function buildPnlResult(
  priceMovement: number,
  pips: number,
  signedPips: number,
  lotInput: string
): CalculatorResult {
  const lot = Number.parseFloat(lotInput);
  const hasValidLot =
    lotInput.trim() !== "" && Number.isFinite(lot) && lot >= 0;

  if (!hasValidLot) {
    return {
      isValid: true,
      hasLot: false,
      priceMovement,
      pips,
      signedPips,
      estimatedPnl: 0,
      outcome: "Pending",
    };
  }

  const estimatedPnl = normalizeZero(lot * 10 * signedPips);

  let outcome: CalculatorResult["outcome"] = "Break-even";
  if (estimatedPnl > 0) {
    outcome = "Profit";
  } else if (estimatedPnl < 0) {
    outcome = "Loss";
  }

  return {
    isValid: true,
    hasLot: true,
    priceMovement,
    pips,
    signedPips,
    estimatedPnl,
    outcome,
  };
}

function emptyResult(lotInput: string): CalculatorResult {
  const lot = Number.parseFloat(lotInput);
  const hasValidLot =
    lotInput.trim() !== "" && Number.isFinite(lot) && lot >= 0;

  return {
    isValid: false,
    hasLot: hasValidLot,
    priceMovement: 0,
    pips: 0,
    signedPips: 0,
    estimatedPnl: 0,
    outcome: "Pending",
  };
}

/**
 * Calculates XAUUSD pips and estimated P/L from Entry and Exit prices:
 * - Pips = Price Difference * 10
 * - Profit/Loss = Lot Size * 10 * Number of Pips
 */
export function calculateXauPnl(
  side: TradeSide,
  entryInput: string,
  exitInput: string,
  lotInput: string
): CalculatorResult {
  const entry = Number.parseFloat(entryInput);
  const exit = Number.parseFloat(exitInput);

  const hasValidPrices =
    entryInput.trim() !== "" &&
    exitInput.trim() !== "" &&
    Number.isFinite(entry) &&
    Number.isFinite(exit) &&
    entry >= 0 &&
    exit >= 0;

  if (!hasValidPrices) {
    return emptyResult(lotInput);
  }

  const rawDiff = side === "BUY" ? exit - entry : entry - exit;
  const priceMovement = normalizeZero(Math.abs(exit - entry));
  const pips = normalizeZero(priceMovement * 10);
  const signedPips = normalizeZero(rawDiff * 10);

  return buildPnlResult(priceMovement, pips, signedPips, lotInput);
}

/**
 * Calculates XAUUSD points, pips, and estimated P/L directly from a pip or point move
 * using the convention 1 point = 10 pips.
 */
export function calculateXauByMove(
  unit: MoveUnit,
  direction: MoveDirection,
  amountInput: string,
  lotInput: string
): CalculatorResult {
  const raw = Number.parseFloat(amountInput);
  const hasValidAmount =
    amountInput.trim() !== "" && Number.isFinite(raw) && raw >= 0;

  if (!hasValidAmount) {
    return emptyResult(lotInput);
  }

  const pips = normalizeZero(unit === "points" ? raw * 10 : raw);
  const priceMovement = normalizeZero(unit === "points" ? raw : raw / 10);
  const signedPips = normalizeZero(direction === "loss" ? -pips : pips);

  return buildPnlResult(priceMovement, pips, signedPips, lotInput);
}

export function formatCurrency(amount: number, showPlus = true): string {
  const clean = normalizeZero(amount);
  const absFormatted = Math.abs(clean).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (clean < 0) return `-$${absFormatted}`;
  if (clean > 0 && showPlus) return `+$${absFormatted}`;
  return `$${absFormatted}`;
}

export function formatPoints(points: number): string {
  return normalizeZero(points).toFixed(2);
}

export function formatPips(pips: number): string {
  const clean = normalizeZero(pips);
  // Keep 1 decimal for standard .0/.5 pips, 2 decimals if finer precision exists
  const roundedOne = Math.round(clean * 10) / 10;
  if (Math.abs(clean - roundedOne) < 1e-6) {
    return clean.toFixed(1);
  }
  return clean.toFixed(2);
}

/**
 * Computes per-pip value and 40-pip SL / 80-pip TP estimates for any lot size.
 */
export function calculateLotMetrics(lotInput: string): LotMetrics {
  const lot = Number.parseFloat(lotInput);
  if (lotInput.trim() === "" || !Number.isFinite(lot) || lot < 0) {
    return { isValid: false, lot: 0, pipValue: 0, sl40: 0, tp80: 0 };
  }

  const pipValue = normalizeZero(lot * 10);
  return {
    isValid: true,
    lot,
    pipValue,
    sl40: normalizeZero(-pipValue * 40),
    tp80: normalizeZero(pipValue * 80),
  };
}
