"use client";

import { useState } from "react";
import {
  CalcMode,
  MoveDirection,
  MoveUnit,
  TradeSide,
  calculateXauByMove,
  calculateXauPnl,
  formatCurrency,
  formatPips,
  formatPoints,
} from "@/app/lib/calculator";
import { XauCalculator } from "@/app/components/XauCalculator";
import { TradeNotes } from "@/app/components/TradeNotes";
import { VideoLibrary } from "@/app/components/VideoLibrary";

export function TradingWorkspace() {
  const [calcMode, setCalcMode] = useState<CalcMode>("price");
  const [side, setSide] = useState<TradeSide>("BUY");
  const [entryPrice, setEntryPrice] = useState("3665");
  const [exitPrice, setExitPrice] = useState("3664");
  const [moveUnit, setMoveUnit] = useState<MoveUnit>("pips");
  const [moveDirection, setMoveDirection] = useState<MoveDirection>("profit");
  const [moveAmount, setMoveAmount] = useState("20");
  const [lotSize, setLotSize] = useState("0.05");
  const [noteDraft, setNoteDraft] = useState("");
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);

  const result =
    calcMode === "price"
      ? calculateXauPnl(side, entryPrice, exitPrice, lotSize)
      : calculateXauByMove(moveUnit, moveDirection, moveAmount, lotSize);

  function handleReset() {
    setSide("BUY");
    setEntryPrice("");
    setExitPrice("");
    setMoveAmount("");
    setMoveDirection("profit");
    setLotSize("");
  }

  function handleSaveSnapshotToNote() {
    if (!result.isValid || !result.hasLot) return;

    const summary =
      calcMode === "price"
        ? `${side} XAUUSD | Entry ${entryPrice} → Exit ${exitPrice} | Lot ${lotSize} | ${formatPoints(result.priceMovement)} pts (${formatPips(result.pips)} pips) | ${formatCurrency(result.estimatedPnl)} (${result.outcome})`
        : `XAUUSD ${result.outcome} | ${formatPips(result.pips)} pips (${formatPoints(result.priceMovement)} pts) | Lot ${lotSize} | ${formatCurrency(result.estimatedPnl)}`;

    setNoteDraft((prev) => (prev.trim() ? `${prev.trim()}\n${summary}` : summary));
    setIsNoteModalOpen(true);
  }

  return (
    <div className="space-y-5">
      <XauCalculator
        calcMode={calcMode}
        side={side}
        entryPrice={entryPrice}
        exitPrice={exitPrice}
        moveUnit={moveUnit}
        moveDirection={moveDirection}
        moveAmount={moveAmount}
        lotSize={lotSize}
        result={result}
        onCalcModeChange={setCalcMode}
        onSideChange={setSide}
        onEntryChange={setEntryPrice}
        onExitChange={setExitPrice}
        onMoveUnitChange={setMoveUnit}
        onMoveDirectionChange={setMoveDirection}
        onMoveAmountChange={setMoveAmount}
        onLotChange={setLotSize}
        onReset={handleReset}
        onSaveSnapshotToNote={handleSaveSnapshotToNote}
      />

      <TradeNotes
        draftText={noteDraft}
        onDraftChange={setNoteDraft}
        isAddModalOpen={isNoteModalOpen}
        onOpenAddModal={() => setIsNoteModalOpen(true)}
        onCloseAddModal={() => setIsNoteModalOpen(false)}
      />

      <VideoLibrary />
    </div>
  );
}
