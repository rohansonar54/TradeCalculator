"use client";

import { useState } from "react";
import {
  TradeSide,
  calculateXauPnl,
  formatCurrency,
  formatPips,
  formatPoints,
} from "@/app/lib/calculator";
import { XauCalculator } from "@/app/components/XauCalculator";
import { TradeNotes } from "@/app/components/TradeNotes";
import { VideoLibrary } from "@/app/components/VideoLibrary";

export function TradingWorkspace() {
  const [side, setSide] = useState<TradeSide>("BUY");
  const [entryPrice, setEntryPrice] = useState("3665");
  const [exitPrice, setExitPrice] = useState("3664");
  const [lotSize, setLotSize] = useState("0.05");
  const [noteDraft, setNoteDraft] = useState("");
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);

  const result = calculateXauPnl(side, entryPrice, exitPrice, lotSize);

  function handleReset() {
    setSide("BUY");
    setEntryPrice("");
    setExitPrice("");
    setLotSize("");
  }

  function handleSaveSnapshotToNote() {
    if (!result.isValid || !result.hasLot) return;

    const summary = `${side} XAUUSD | Entry ${entryPrice} → Exit ${exitPrice} | Lot ${lotSize} | ${formatPoints(result.priceMovement)} pts (${formatPips(result.pips)} pips) | ${formatCurrency(result.estimatedPnl)} (${result.outcome})`;

    setNoteDraft((prev) => (prev.trim() ? `${prev.trim()}\n${summary}` : summary));
    setIsNoteModalOpen(true);
  }

  return (
    <div className="space-y-5">
      <XauCalculator
        side={side}
        entryPrice={entryPrice}
        exitPrice={exitPrice}
        lotSize={lotSize}
        result={result}
        onSideChange={setSide}
        onEntryChange={setEntryPrice}
        onExitChange={setExitPrice}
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
