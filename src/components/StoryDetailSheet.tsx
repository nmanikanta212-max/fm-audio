import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownUp,
  Bookmark,
  BookmarkCheck,
  Check,
  Lock,
  Pause,
  Play,
  Plus,
  X,
} from "lucide-react";
import { formatEpisodeTag } from "../data/stories";
import type { Episode, ListeningHistoryEntry, Story } from "../types";
import { StoryArtwork } from "./StoryArtwork";

interface StoryDetailSheetProps {
  story: Story | null;
  currentEpisodeId: string;
  isPlaying: boolean;
  isBookmarked: boolean;
  unlockedEpisodeIds: string[];
  history: ListeningHistoryEntry[];
  coinBalance: number;
  onClose: () => void;
  onPlayEpisode: (story: Story, episode: Episode) => void;
  onUnlockEpisode: (story: Story, episode: Episode) => void;
  onUnlockBatch: (story: Story, episodes: Episode[], bundleCost: number) => void;
  onToggleBookmark: (storyId: string) => void;
  onAddEpisodeToStory: (storyId: string) => void;
}

export function StoryDetailSheet({
  story,
  currentEpisodeId,
  isPlaying,
  isBookmarked,
  unlockedEpisodeIds,
  history,
  coinBalance,
  onClose,
  onPlayEpisode,
  onUnlockEpisode,
  onUnlockBatch,
  onToggleBookmark,
  onAddEpisodeToStory,
}: StoryDetailSheetProps) {
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  useEffect(() => {
    if (!story) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [story, onClose]);

  const sortedEpisodes = useMemo(() => {
    if (!story) return [];
    const list = [...story.episodes];
    list.sort((a, b) => (sortOrder === "asc" ? a.number - b.number : b.number - a.number));
    return list;
  }, [story, sortOrder]);

  const lockedEpisodes = useMemo(() => {
    if (!story) return [];
    return [...story.episodes]
      .sort((a, b) => a.number - b.number)
      .filter((ep) => ep.locked && !unlockedEpisodeIds.includes(ep.id));
  }, [story, unlockedEpisodeIds]);

  const resumeEpisode = useMemo(() => {
    if (!story) return undefined;
    const latestHistory = history
      .filter((h) => h.storyId === story.id)
      .sort((a, b) => b.updatedAt - a.updatedAt)[0];
    if (latestHistory) {
      const matched = story.episodes.find((ep) => ep.id === latestHistory.episodeId);
      if (matched && (!matched.locked || unlockedEpisodeIds.includes(matched.id))) {
        return { episode: matched, isResume: !latestHistory.completed };
      }
    }
    const firstUnlocked = story.episodes.find(
      (ep) => !ep.locked || unlockedEpisodeIds.includes(ep.id)
    );
    return firstUnlocked ? { episode: firstUnlocked, isResume: false } : undefined;
  }, [story, history, unlockedEpisodeIds]);

  if (!story) return null;

  const nextBatch = lockedEpisodes.slice(0, 3);
  const fullBatchPrice = nextBatch.reduce((sum, ep) => sum + (ep.unlockCost ?? 40), 0);
  const bundlePrice = nextBatch.length >= 3 ? Math.max(80, fullBatchPrice - 20) : fullBatchPrice;
  const canAffordBundle = coinBalance >= bundlePrice;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${story.title} episodes`}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end lg:items-center justify-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-surface border border-outline-variant rounded-t-3xl lg:rounded-2xl max-h-[92dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pocket FM Style Show Header */}
        <div className="relative shrink-0 p-4 sm:p-5 bg-gradient-to-b from-surface-container-high to-surface border-b border-outline-variant">
          <div className="flex items-start gap-4">
            <StoryArtwork
              src={story.coverUrl}
              alt={`${story.title} poster`}
              title={story.title}
              className="w-24 sm:w-28 aspect-[3/4] rounded-lg object-cover shrink-0 border border-outline-variant"
            />

            <div className="flex-1 min-w-0 flex flex-col gap-1.5 pt-0.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="font-headline text-[20px] sm:text-[24px] font-bold text-on-surface leading-tight">
                    {story.title}
                  </h2>
                  {story.nativeTitle ? (
                    <p className="font-body text-[14px] text-secondary mt-0.5">
                      {story.nativeTitle}
                    </p>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close episodes"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-highest text-on-surface-variant hover:text-on-surface cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <p className="font-body text-[13px] text-on-surface-variant">
                {story.language} · {story.categoryLabel} · {story.episodes.length} Episodes
              </p>
              <p className="font-mono text-[12px] text-outline">
                10–14 min/ep · By {story.creator}
              </p>

              <p className="font-body text-[13px] text-on-surface-variant/90 line-clamp-2 leading-relaxed mt-0.5">
                {story.synopsis}
              </p>
            </div>
          </div>

          {/* Primary Show Action Bar */}
          <div className="flex items-center gap-2 mt-4 flex-wrap">
            {resumeEpisode ? (
              <button
                type="button"
                onClick={() => onPlayEpisode(story, resumeEpisode.episode)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span className="font-label text-[14px]">
                  {resumeEpisode.isResume ? "Resume" : "Play"}{" "}
                  {formatEpisodeTag(resumeEpisode.episode.number)}
                </span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => onToggleBookmark(story.id)}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full border font-label text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                isBookmarked
                  ? "bg-secondary-container text-on-secondary-container border-transparent"
                  : "bg-surface-container-high text-on-surface border-outline-variant hover:bg-surface-bright"
              }`}
            >
              {isBookmarked ? (
                <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Bookmark className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{isBookmarked ? "Saved" : "Save"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onAddEpisodeToStory(story.id);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full bg-surface-container-high text-secondary border border-outline-variant hover:bg-surface-bright font-label text-[13px] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Ep</span>
            </button>
          </div>
        </div>

        {/* Scrollable Episodes Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex flex-col gap-4">
          {/* Batch Coin Unlock Banner (Pocket FM binge pattern) */}
          {nextBatch.length >= 2 ? (
            <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant flex items-center justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <p className="font-title text-[14px] text-amber-coin">
                  Unlock Next {nextBatch.length} Episodes
                </p>
                <p className="font-body text-[12px] text-on-surface-variant">
                  {nextBatch.map((e) => formatEpisodeTag(e.number)).join(", ")} ·{" "}
                  {nextBatch.length >= 3 ? "Save 20 coins" : "Instant access"}
                </p>
              </div>
              <button
                type="button"
                disabled={!canAffordBundle}
                onClick={() => onUnlockBatch(story, nextBatch, bundlePrice)}
                className={`shrink-0 px-4 py-2 min-h-[40px] rounded-full font-mono text-[12px] cursor-pointer transition-opacity whitespace-nowrap ${
                  canAffordBundle
                    ? "bg-amber-coin text-on-amber-coin hover:opacity-90"
                    : "bg-surface-container-high text-on-surface-variant opacity-60 cursor-not-allowed"
                }`}
              >
                Unlock · {bundlePrice}
              </button>
            </div>
          ) : null}

          {/* Sort Header */}
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-title text-[16px] font-semibold text-on-surface">
              Episodes ({story.episodes.length})
            </h3>
            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-[12px] cursor-pointer whitespace-nowrap"
            >
              <ArrowDownUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{sortOrder === "asc" ? "Oldest first" : "Newest first"}</span>
            </button>
          </div>

          {/* Episode List */}
          <div className="flex flex-col gap-2">
            {sortedEpisodes.map((ep) => {
              const isLocked = Boolean(ep.locked && !unlockedEpisodeIds.includes(ep.id));
              const isThisActive = currentEpisodeId === ep.id;
              const isThisPlaying = isThisActive && isPlaying;
              const epHistory = history.find((h) => h.episodeId === ep.id);
              const isCompleted = Boolean(epHistory?.completed);
              const unlockCost = ep.unlockCost ?? 40;
              const canAfford = coinBalance >= unlockCost;

              return (
                <div
                  key={ep.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                    isThisActive
                      ? "bg-surface-container-high border-secondary/60"
                      : "bg-surface-container border-outline-variant hover:bg-surface-container-high/60"
                  }`}
                >
                  <span
                    className={`w-11 text-center font-mono text-[12px] font-medium tabular-nums shrink-0 ${
                      isThisActive ? "text-secondary" : "text-outline"
                    }`}
                  >
                    {formatEpisodeTag(ep.number)}
                  </span>

                  <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-title text-[15px] font-semibold text-on-surface truncate">
                        {ep.title}
                      </span>
                      <span className="shrink-0 font-mono text-[12px] text-secondary tabular-nums">
                        {ep.durationMin}m
                      </span>
                    </div>
                    <p className="font-body text-[12px] text-on-surface-variant truncate">
                      {ep.synopsis}
                    </p>
                    <p className="font-label text-[11px] text-outline flex items-center gap-1.5">
                      {isCompleted ? (
                        <span className="text-success inline-flex items-center gap-1">
                          <Check className="w-3 h-3" aria-hidden="true" />
                          Played
                        </span>
                      ) : isLocked ? (
                        <span className="text-amber-coin">Locked · {unlockCost} coins</span>
                      ) : (
                        <span>Free</span>
                      )}
                      {ep.isNew ? <span>· New</span> : null}
                    </p>
                  </div>

                  {isLocked ? (
                    <button
                      type="button"
                      onClick={() => onUnlockEpisode(story, ep)}
                      disabled={!canAfford}
                      aria-label={`Unlock ${formatEpisodeTag(ep.number)} for ${unlockCost} coins`}
                      className={`shrink-0 inline-flex items-center gap-1 px-3 h-10 rounded-full font-mono text-[12px] cursor-pointer transition-colors whitespace-nowrap ${
                        canAfford
                          ? "bg-amber-coin text-on-amber-coin hover:opacity-90"
                          : "bg-surface-container-high text-on-surface-variant opacity-60 cursor-not-allowed"
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{unlockCost}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onPlayEpisode(story, ep)}
                      aria-label={
                        isThisPlaying
                          ? `Pause ${formatEpisodeTag(ep.number)}`
                          : `Play ${formatEpisodeTag(ep.number)}`
                      }
                      className={`shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors cursor-pointer ${
                        isThisPlaying
                          ? "bg-primary-container text-on-primary-container"
                          : "bg-surface-container-high text-on-surface hover:bg-primary-container hover:text-on-primary-container"
                      }`}
                    >
                      {isThisPlaying ? (
                        <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                      ) : (
                        <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
