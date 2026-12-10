"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { formatTimestamp } from "@/app/lib/format";
import { ModalDialog } from "@/app/components/ModalDialog";

export interface TradeNote {
  id: string;
  text: string;
  createdAt: string;
}

interface TradeNotesProps {
  draftText: string;
  onDraftChange: (value: string) => void;
  isAddModalOpen: boolean;
  onOpenAddModal: () => void;
  onCloseAddModal: () => void;
}

export function TradeNotes({
  draftText,
  onDraftChange,
  isAddModalOpen,
  onOpenAddModal,
  onCloseAddModal,
}: TradeNotesProps) {
  const [notes, setNotes] = useState<TradeNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const loadNotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/notes", { cache: "no-store" });
      const data = (await res.json().catch(() => ({}))) as {
        notes?: TradeNote[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to load notes.");
      }
      setNotes(Array.isArray(data.notes) ? data.notes : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load notes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/notes", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          notes?: TradeNote[];
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || "Failed to load notes.");
        }
        return Array.isArray(data.notes) ? data.notes : [];
      })
      .then((loadedNotes) => {
        if (active) {
          setNotes(loadedNotes);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load notes."
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  function handleOpenModal() {
    setModalError(null);
    onOpenAddModal();
  }

  function handleCloseModal() {
    if (submitting) return;
    setModalError(null);
    onCloseAddModal();
  }

  async function handleAddNote(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = draftText.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setModalError(null);

    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        note?: TradeNote;
        error?: string;
      };

      if (!res.ok || !data.note) {
        throw new Error(data.error || "Failed to save note.");
      }

      setNotes((prev) => [data.note as TradeNote, ...prev]);
      onDraftChange("");
      onCloseAddModal();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "Failed to save note.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteNote(id: string) {
    if (deletingId) return;

    setDeletingId(id);
    setError(null);

    try {
      const res = await fetch(`/api/notes/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        throw new Error(data.error || "Failed to delete note.");
      }

      setNotes((prev) => prev.filter((note) => note.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete note.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section
      id="notes"
      aria-labelledby="notes-heading"
      className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-400">
            Trade journal · MongoDB
          </p>
          <div className="flex items-center gap-2">
            <h2
              id="notes-heading"
              className="text-lg font-bold tracking-tight text-zinc-900 sm:text-xl dark:text-zinc-50"
            >
              Notes
            </h2>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              {notes.length}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenModal}
          className="min-h-9 shrink-0 rounded-xl bg-zinc-900 px-3.5 text-xs font-bold text-white transition hover:bg-zinc-800 active:scale-[0.98] dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400"
        >
          + Add Note
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
        >
          <span className="leading-relaxed">{error}</span>
          <button
            type="button"
            onClick={loadNotes}
            className="h-7 shrink-0 rounded-md border border-rose-300 bg-white px-2.5 font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-zinc-900 dark:text-rose-300"
          >
            Retry
          </button>
        </div>
      )}

      {/* Saved Notes List */}
      {loading ? (
        <p className="rounded-xl border border-dashed border-zinc-200 p-4 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          Loading notes from MongoDB...
        </p>
      ) : notes.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-200 p-4 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          No notes yet. Tap <strong>+ Add Note</strong> or &ldquo;Copy result to Note&rdquo; in the calculator.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {notes.map((note) => {
            const isDeleting = deletingId === note.id;
            const isConfirming = confirmDeleteId === note.id;
            return (
              <li
                key={note.id}
                className="flex items-start justify-between gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/70"
              >
                <div className="min-w-0 flex-1">
                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-800 dark:text-zinc-100">
                    {note.text}
                  </p>
                  {note.createdAt && (
                    <p className="mt-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      {formatTimestamp(note.createdAt)}
                    </p>
                  )}
                </div>

                {isConfirming ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDeleteNote(note.id)}
                      className="h-7 rounded-md bg-rose-600 px-2 text-[11px] font-semibold text-white transition hover:bg-rose-500 disabled:opacity-50"
                    >
                      {isDeleting ? "..." : "Confirm"}
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => setConfirmDeleteId(null)}
                      className="h-7 rounded-md border border-zinc-300 bg-white px-2 text-[11px] font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={deletingId !== null}
                    onClick={() => setConfirmDeleteId(note.id)}
                    aria-label="Delete note"
                    className="h-7 shrink-0 rounded-md border border-rose-200 bg-rose-50 px-2 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                  >
                    Delete
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* Add Note Popup Modal */}
      <ModalDialog
        open={isAddModalOpen}
        title="Add Note"
        subtitle="Trade journal"
        onClose={handleCloseModal}
        disableClose={submitting}
      >
        <form onSubmit={handleAddNote} className="space-y-3">
          <div>
            <label htmlFor="trade-note-input" className="sr-only">
              Note text
            </label>
            <textarea
              id="trade-note-input"
              rows={4}
              autoFocus
              placeholder="Write a trade note, SL/TP plan, or lesson reminder..."
              value={draftText}
              onChange={(e) => onDraftChange(e.target.value)}
              disabled={submitting}
              className="w-full resize-y rounded-xl border border-zinc-300 bg-zinc-50 p-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
            />
          </div>

          {modalError && (
            <p
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
            >
              {modalError}
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={handleCloseModal}
              className="min-h-11 flex-1 rounded-xl border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={draftText.trim().length === 0 || submitting}
              className="min-h-11 flex-1 rounded-xl bg-zinc-900 px-4 text-sm font-bold text-white transition hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400"
            >
              {submitting ? "Saving..." : "Save Note"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </section>
  );
}
