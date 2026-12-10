"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { formatTimestamp } from "@/app/lib/format";
import { VideoPlayerMode, resolveVideoSource } from "@/app/lib/video";
import { ModalDialog } from "@/app/components/ModalDialog";

export interface SavedVideo {
  id: string;
  title: string;
  url: string;
  createdAt: string;
}

export function VideoLibrary() {
  const [videos, setVideos] = useState<SavedVideo[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [modeOverride, setModeOverride] = useState<VideoPlayerMode | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const loadVideos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/videos", { cache: "no-store" });
      const data = (await res.json().catch(() => ({}))) as {
        videos?: SavedVideo[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to load videos.");
      }
      setVideos(Array.isArray(data.videos) ? data.videos : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load videos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/videos", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          videos?: SavedVideo[];
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || "Failed to load videos.");
        }
        return Array.isArray(data.videos) ? data.videos : [];
      })
      .then((loadedVideos) => {
        if (active) {
          setVideos(loadedVideos);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load videos."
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
    setIsAddModalOpen(true);
  }

  function handleCloseModal() {
    if (submitting) return;
    setModalError(null);
    setIsAddModalOpen(false);
  }

  async function handleAddVideo(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedUrl = url.trim();
    if (!trimmedUrl || submitting) return;

    setSubmitting(true);
    setModalError(null);

    try {
      const res = await fetch("/api/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          url: trimmedUrl,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        video?: SavedVideo;
        error?: string;
      };

      if (!res.ok || !data.video) {
        throw new Error(data.error || "Failed to save video.");
      }

      const saved = data.video;
      setVideos((prev) => [saved, ...prev]);
      setTitle("");
      setUrl("");
      setActiveVideoId(saved.id);
      setModeOverride(null);
      setIsAddModalOpen(false);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "Failed to save video.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteVideo(id: string) {
    if (deletingId) return;

    setDeletingId(id);
    setError(null);

    try {
      const res = await fetch(`/api/videos/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        throw new Error(data.error || "Failed to delete video.");
      }

      setVideos((prev) => prev.filter((video) => video.id !== id));
      if (activeVideoId === id) {
        setActiveVideoId(null);
        setModeOverride(null);
      }
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete video.");
    } finally {
      setDeletingId(null);
    }
  }

  function handleSelectVideo(id: string) {
    setActiveVideoId(id);
    setModeOverride(null);
  }

  const activeVideo =
    videos.find((video) => video.id === activeVideoId) ?? null;
  const resolvedSource = activeVideo
    ? resolveVideoSource(activeVideo.url)
    : null;
  const effectiveMode: VideoPlayerMode | null = resolvedSource
    ? modeOverride ?? resolvedSource.mode
    : null;

  return (
    <section
      id="videos"
      aria-labelledby="videos-heading"
      className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-400">
            Video lessons · MongoDB
          </p>
          <div className="flex items-center gap-2">
            <h2
              id="videos-heading"
              className="text-lg font-bold tracking-tight text-zinc-900 sm:text-xl dark:text-zinc-50"
            >
              Video Library
            </h2>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              {videos.length}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenModal}
          className="min-h-9 shrink-0 rounded-xl bg-zinc-900 px-3.5 text-xs font-bold text-white transition hover:bg-zinc-800 active:scale-[0.98] dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400"
        >
          + Add Video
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
            onClick={loadVideos}
            className="h-7 shrink-0 rounded-md border border-rose-300 bg-white px-2.5 font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-zinc-900 dark:text-rose-300"
          >
            Retry
          </button>
        </div>
      )}

      {/* Embedded Player */}
      {activeVideo && resolvedSource && effectiveMode && (
        <div className="mb-4 rounded-xl border border-amber-500/30 bg-zinc-950 p-3 text-zinc-100">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">
                {activeVideo.title}
              </p>
              <p className="text-[11px] text-zinc-400">
                {resolvedSource.provider} ·{" "}
                {effectiveMode === "iframe" ? "Embed player" : "Video player"}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setModeOverride(effectiveMode === "video" ? "iframe" : "video")
                }
                className="h-7 rounded-md border border-zinc-700 bg-zinc-900 px-2 text-[11px] font-medium text-zinc-200 hover:bg-zinc-800"
                title="Switch between HTML5 video and embed iframe if a host blocks one"
              >
                {effectiveMode === "video" ? "Try Embed" : "Try Video"}
              </button>
              <a
                href={activeVideo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-7 items-center rounded-md border border-zinc-700 bg-zinc-900 px-2 text-[11px] font-medium text-amber-300 hover:bg-zinc-800"
              >
                Open
              </a>
              <button
                type="button"
                onClick={() => {
                  setActiveVideoId(null);
                  setModeOverride(null);
                }}
                className="h-7 rounded-md border border-zinc-700 bg-zinc-900 px-2 text-[11px] font-medium text-zinc-300 hover:bg-zinc-800"
              >
                Close
              </button>
            </div>
          </div>

          <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
            {effectiveMode === "video" ? (
              <video
                key={resolvedSource.directUrl}
                src={resolvedSource.directUrl}
                controls
                playsInline
                preload="metadata"
                className="h-full w-full"
              >
                Your browser cannot play this video directly. Try &ldquo;Try Embed&rdquo; or &ldquo;Open&rdquo;.
              </video>
            ) : (
              <iframe
                key={resolvedSource.embedUrl}
                src={resolvedSource.embedUrl}
                title={activeVideo.title}
                className="h-full w-full border-0"
                allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
          </div>
        </div>
      )}

      {/* Saved Videos List */}
      {loading ? (
        <p className="rounded-xl border border-dashed border-zinc-200 p-4 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          Loading videos from MongoDB...
        </p>
      ) : videos.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-200 p-4 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          No saved videos yet. Tap <strong>+ Add Video</strong> to paste a Google Drive, Dropbox, YouTube, or MP4 link.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {videos.map((video) => {
            const source = resolveVideoSource(video.url);
            const isPlaying = activeVideoId === video.id;
            const isDeleting = deletingId === video.id;
            const isConfirming = confirmDeleteId === video.id;

            return (
              <li
                key={video.id}
                className={`rounded-xl border p-3.5 transition ${
                  isPlaying
                    ? "border-amber-500/50 bg-amber-500/5"
                    : "border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/70"
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {video.title}
                      </p>
                      <span className="rounded bg-zinc-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {source.provider}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-zinc-500 dark:text-zinc-400">
                      {video.url}
                    </p>
                    {video.createdAt && (
                      <p className="mt-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        {formatTimestamp(video.createdAt)}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleSelectVideo(video.id)}
                      className={`h-7 rounded-md px-2.5 text-[11px] font-semibold transition ${
                        isPlaying
                          ? "bg-amber-500 text-zinc-950"
                          : "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
                      }`}
                    >
                      {isPlaying ? "Playing" : "Play"}
                    </button>

                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleDeleteVideo(video.id)}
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
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={deletingId !== null}
                        onClick={() => setConfirmDeleteId(video.id)}
                        aria-label="Delete video"
                        className="h-7 rounded-md border border-rose-200 bg-rose-50 px-2 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Add Video Popup Modal */}
      <ModalDialog
        open={isAddModalOpen}
        title="Add Video"
        subtitle="Video lessons"
        onClose={handleCloseModal}
        disableClose={submitting}
      >
        <form onSubmit={handleAddVideo} className="space-y-3">
          <div>
            <label
              htmlFor="video-title-input"
              className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Title (optional)
            </label>
            <input
              id="video-title-input"
              type="text"
              placeholder="e.g. Gold NY session breakdown"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={submitting}
              className="min-h-11 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
            />
          </div>

          <div>
            <label
              htmlFor="video-url-input"
              className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Video link
            </label>
            <input
              id="video-url-input"
              type="url"
              inputMode="url"
              autoFocus
              placeholder="Paste Google Drive, Dropbox, YouTube, or MP4 link..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={submitting}
              className="min-h-11 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-amber-400 dark:focus:bg-zinc-950"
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
              disabled={url.trim().length === 0 || submitting}
              className="min-h-11 flex-1 rounded-xl bg-zinc-900 px-4 text-sm font-bold text-white transition hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400"
            >
              {submitting ? "Saving..." : "Save Video"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </section>
  );
}
