import { useEffect } from "react";
import type { ReactNode } from "react";
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  CircleDollarSign,
  Globe,
  Home,
  Menu,
  Pause,
  Play,
  PlusCircle,
  RotateCcw,
  RotateCw,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { APP_LOGO_URL, formatEpisodeTag, formatTime } from "../data/stories";
import type { Episode, Story, TabId } from "../types";
import { StoryArtwork } from "./StoryArtwork";

interface AppHeaderProps {
  coinBalance: number;
  activeLanguageCode: string;
  onNavigate: (tab: TabId) => void;
}

export function AppHeader({ coinBalance, activeLanguageCode, onNavigate }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant px-4 lg:px-8 py-2.5 flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => onNavigate("home")}
        className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-md shrink-0 cursor-pointer"
      >
        <StoryArtwork
          src={APP_LOGO_URL}
          alt="FM Audio Logo"
          className="w-9 h-9 rounded-md object-cover shrink-0 border border-outline-variant/60"
        />
        <div className="flex flex-col">
          <span className="font-headline text-[16px] leading-none font-bold text-on-surface tracking-tight whitespace-nowrap">
            FM AUDIO
          </span>
          <span className="font-label text-[12px] leading-[16px] text-secondary mt-0.5 whitespace-nowrap">
            Global FM
          </span>
        </div>
      </button>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onNavigate("coins")}
          aria-label={`Coin balance ${coinBalance.toLocaleString()}. Open Coins and Ads`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-surface-container-high border border-outline-variant text-amber-coin hover:bg-surface-bright transition-colors duration-100 cursor-pointer whitespace-nowrap"
        >
          <CircleDollarSign className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="font-mono text-[13px] font-medium tabular-nums">
            {coinBalance.toLocaleString()}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("menu")}
          aria-label={`Active language ${activeLanguageCode}. Open languages menu`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-bright transition-colors duration-100 cursor-pointer whitespace-nowrap"
        >
          <Globe className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
          <span className="font-label text-[12px] leading-none">{activeLanguageCode}</span>
        </button>
      </div>
    </header>
  );
}

const NAV_ITEMS: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "ai-guide", label: "AI Guide", icon: Sparkles },
  { id: "coins", label: "Coins", icon: CircleDollarSign },
  { id: "add-story", label: "Add Story", icon: PlusCircle },
  { id: "menu", label: "Menu", icon: Menu },
];

interface SidebarNavProps {
  activeTab: TabId;
  onNavigate: (tab: TabId) => void;
  coinBalance: number;
}

export function DesktopSidebar({ activeTab, onNavigate, coinBalance }: SidebarNavProps) {
  return (
    <aside
      aria-label="Desktop navigation"
      className="hidden lg:flex flex-col w-60 shrink-0 bg-surface-container-lowest border-r border-outline-variant p-4 justify-between sticky top-[57px] h-[calc(100dvh-57px-76px)]"
    >
      <nav className="flex flex-col gap-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 px-3.5 py-2.5 min-h-[44px] rounded-lg text-left transition-colors duration-100 cursor-pointer ${
                active
                  ? "bg-primary-container text-on-primary-container"
                  : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="font-label text-[14px] whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3.5 rounded-lg bg-surface-container border border-outline-variant flex flex-col gap-2">
        <span className="font-label text-[12px] text-secondary">Unlimited Coin Ads</span>
        <p className="font-body text-[13px] text-on-surface-variant leading-snug">
          Watch short ads anytime with zero daily cap.
        </p>
        <div className="flex items-center justify-between pt-1">
          <span className="font-mono text-[13px] text-amber-coin tabular-nums">
            {coinBalance.toLocaleString()} coins
          </span>
          <button
            type="button"
            onClick={() => onNavigate("coins")}
            className="text-[12px] font-label text-secondary hover:underline cursor-pointer"
          >
            Earn +25
          </button>
        </div>
      </div>
    </aside>
  );
}

interface BottomDockProps {
  activeTab: TabId;
  onNavigate: (tab: TabId) => void;
  currentStory: Story;
  currentEpisode: Episode;
  isPlaying: boolean;
  positionSec: number;
  durationSec: number;
  onTogglePlay: () => void;
  onOpenPlayer: () => void;
  onSeek: (sec: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export function BottomDock({
  activeTab,
  onNavigate,
  currentStory,
  currentEpisode,
  isPlaying,
  positionSec,
  durationSec,
  onTogglePlay,
  onOpenPlayer,
  onSeek,
  isMuted,
  onToggleMute,
}: BottomDockProps) {
  const progressPct = durationSec > 0 ? Math.min(100, (positionSec / durationSec) * 100) : 0;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 bg-surface-container-highest/95 backdrop-blur-md border-t border-outline-variant">
      {/* Subtle progress line at very top of player bar */}
      <div className="w-full h-0.5 bg-surface-container-lowest">
        <div
          className="h-full bg-secondary-container transition-[width] duration-150"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Mini Player */}
      <div className="px-4 lg:px-8 py-2 flex items-center justify-between gap-3 border-b border-outline-variant lg:border-b-0 lg:h-[74px]">
        <button
          type="button"
          onClick={onOpenPlayer}
          className="flex items-center gap-3 min-w-0 flex-1 lg:flex-none lg:max-w-xs text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-md"
        >
          <StoryArtwork
            src={currentStory.coverUrl}
            alt={`Now playing ${currentStory.title}`}
            title={currentStory.title}
            className="w-10 h-10 rounded-sm object-cover shrink-0 border border-outline-variant/50"
          />
          <div className="min-w-0 flex flex-col">
            <span className="font-title text-[15px] leading-tight text-on-surface truncate">
              {currentStory.title} · {formatEpisodeTag(currentEpisode.number)}
            </span>
            <span className="font-mono text-[12px] text-secondary tabular-nums mt-0.5 truncate">
              {formatTime(positionSec)} / {formatTime(durationSec)}
            </span>
          </div>
          {isPlaying ? (
            <div className="hidden sm:flex items-end gap-0.5 h-3.5 ml-1" aria-hidden="true">
              <span className="w-0.5 h-full bg-secondary origin-bottom eq-bar-1 rounded-full" />
              <span className="w-0.5 h-full bg-secondary origin-bottom eq-bar-2 rounded-full" />
              <span className="w-0.5 h-full bg-secondary origin-bottom eq-bar-3 rounded-full" />
            </div>
          ) : null}
        </button>

        {/* Desktop inline scrub bar */}
        <div className="hidden lg:flex items-center gap-3 flex-1 max-w-xl mx-6">
          <span className="font-mono text-[12px] text-on-surface-variant tabular-nums w-11 text-right">
            {formatTime(positionSec)}
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(1, durationSec)}
            value={Math.min(positionSec, durationSec)}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Seek audio position"
            className="flex-1 accent-[#00D2FD] h-1.5 bg-surface-container-low rounded-full cursor-pointer"
          />
          <span className="font-mono text-[12px] text-on-surface-variant tabular-nums w-11">
            {formatTime(durationSec)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? "Unmute audio" : "Mute audio"}
            className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-on-surface-variant hover:text-on-surface hover:bg-surface-bright transition-colors cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? `Pause ${currentStory.title}` : `Play ${currentStory.title}`}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary transition-colors duration-100 shrink-0 cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* 5-Tab Bottom Navigation (Mobile & Tablet) */}
      <nav
        aria-label="Primary navigation"
        className="lg:hidden grid grid-cols-5 px-1 py-1 bg-surface-container-lowest"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[48px] transition-colors duration-100 cursor-pointer ${
                active ? "text-secondary" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <Icon
                className={`w-5 h-5 ${active ? "stroke-[2.4]" : "stroke-[1.9]"}`}
                aria-hidden="true"
              />
              <span className="font-label text-[11px] leading-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

interface NowPlayingSheetProps {
  open: boolean;
  onClose: () => void;
  story: Story;
  episode: Episode;
  hasPrevEpisode: boolean;
  hasNextEpisode: boolean;
  isPlaying: boolean;
  isBookmarked: boolean;
  positionSec: number;
  durationSec: number;
  playbackRate: number;
  isMuted: boolean;
  onTogglePlay: () => void;
  onSeek: (sec: number) => void;
  onSkip: (delta: number) => void;
  onPrevEpisode: () => void;
  onNextEpisode: () => void;
  onOpenSeries: (storyId: string) => void;
  onCycleSpeed: () => void;
  onToggleBookmark: (storyId: string) => void;
  onToggleMute: () => void;
}

export function NowPlayingSheet({
  open,
  onClose,
  story,
  episode,
  hasPrevEpisode,
  hasNextEpisode,
  isPlaying,
  isBookmarked,
  positionSec,
  durationSec,
  playbackRate,
  isMuted,
  onTogglePlay,
  onSeek,
  onSkip,
  onPrevEpisode,
  onNextEpisode,
  onOpenSeries,
  onCycleSpeed,
  onToggleBookmark,
  onToggleMute,
}: NowPlayingSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Now playing ${story.title} ${formatEpisodeTag(episode.number)}`}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end lg:items-center justify-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-surface border border-outline-variant rounded-t-3xl lg:rounded-2xl p-5 pb-7 max-h-[92dvh] overflow-y-auto flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="Minimize player"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-on-surface hover:bg-surface-bright cursor-pointer"
          >
            <ChevronDown className="w-5 h-5" aria-hidden="true" />
          </button>
          <div className="text-center">
            <p className="font-label text-[12px] text-secondary">
              {story.title} · {story.episodes.length} Episodes
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSeries(story.id);
              }}
              className="font-body text-[12px] text-on-surface-variant hover:text-secondary hover:underline cursor-pointer"
            >
              Browse all episodes
            </button>
          </div>
          <button
            type="button"
            onClick={() => onToggleBookmark(story.id)}
            aria-label={isBookmarked ? "Remove bookmark" : "Bookmark series"}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-on-surface hover:bg-surface-bright cursor-pointer"
          >
            {isBookmarked ? (
              <BookmarkCheck className="w-5 h-5 text-secondary" aria-hidden="true" />
            ) : (
              <Bookmark className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="relative rounded-xl overflow-hidden border border-outline-variant bg-surface-container-lowest">
          <StoryArtwork
            src={story.coverUrl}
            alt={`${story.title} cover artwork`}
            title={story.title}
            className="w-full h-52 object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end justify-between px-4 pb-3">
            <span className="font-mono text-[12px] text-secondary">
              {formatEpisodeTag(episode.number)} · {story.language} · {episode.durationMin} min
            </span>
            <div className="flex items-end gap-1 h-5" aria-hidden="true">
              <span
                className={`w-1 bg-secondary rounded-full origin-bottom h-full ${isPlaying ? "eq-bar-1" : "scale-y-[0.28]"}`}
              />
              <span
                className={`w-1 bg-primary rounded-full origin-bottom h-full ${isPlaying ? "eq-bar-2" : "scale-y-[0.42]"}`}
              />
              <span
                className={`w-1 bg-secondary-container rounded-full origin-bottom h-full ${isPlaying ? "eq-bar-3" : "scale-y-[0.3]"}`}
              />
              <span
                className={`w-1 bg-amber-coin rounded-full origin-bottom h-full ${isPlaying ? "eq-bar-4" : "scale-y-[0.5]"}`}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-[22px] font-semibold text-on-surface leading-tight">
            {formatEpisodeTag(episode.number)} · {episode.title}
          </h2>
          <p className="font-body text-[14px] text-on-surface-variant">
            {story.title} · By {story.creator}
          </p>
          <p className="font-body text-[14px] text-on-surface-variant/90 mt-1 leading-relaxed">
            {episode.synopsis}
          </p>
        </div>

        {/* Scrubber */}
        <div className="flex flex-col gap-2">
          <input
            type="range"
            min={0}
            max={Math.max(1, durationSec)}
            value={Math.min(positionSec, durationSec)}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Episode progress"
            className="w-full accent-[#00D2FD] h-2 bg-surface-container-high rounded-full cursor-pointer"
          />
          <div className="flex items-center justify-between font-mono text-[12px] text-secondary tabular-nums">
            <span>{formatTime(positionSec)}</span>
            <span>{formatTime(durationSec)}</span>
          </div>
        </div>

        {/* Transport Controls */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onCycleSpeed}
            className="px-3 py-2 min-h-[40px] rounded-full bg-surface-container-high text-on-surface border border-outline-variant font-mono text-[13px] tabular-nums hover:bg-surface-bright cursor-pointer"
          >
            {playbackRate}x
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onPrevEpisode}
              disabled={!hasPrevEpisode}
              aria-label="Previous episode"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-on-surface hover:bg-surface-bright disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span className="font-mono text-[11px]">Prev</span>
            </button>

            <button
              type="button"
              onClick={() => onSkip(-15)}
              aria-label="Back 15 seconds"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-on-surface hover:bg-surface-bright cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "Pause episode" : "Play episode"}
              className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 fill-current" aria-hidden="true" />
              ) : (
                <Play className="w-6 h-6 fill-current ml-0.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onSkip(15)}
              aria-label="Forward 15 seconds"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-on-surface hover:bg-surface-bright cursor-pointer"
            >
              <RotateCw className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onNextEpisode}
              disabled={!hasNextEpisode}
              aria-label="Next episode"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-on-surface hover:bg-surface-bright disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span className="font-mono text-[11px]">Next</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? "Unmute" : "Mute"}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-on-surface border border-outline-variant hover:bg-surface-bright cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {episode.chapterNotes && episode.chapterNotes.length > 0 ? (
          <div className="p-3.5 rounded-lg bg-surface-container border border-outline-variant flex flex-col gap-2">
            <span className="font-title text-[14px] text-on-surface">
              {formatEpisodeTag(episode.number)} Chapters
            </span>
            <ul className="flex flex-col gap-1.5">
              {episode.chapterNotes.map((note) => (
                <li key={note} className="font-body text-[13px] text-on-surface-variant">
                  {note}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {episode.audioObjectUrl ? (
          <p className="font-label text-[12px] text-success text-center">
            Playing uploaded studio audio: {episode.audioFileName || "Custom recording"}
          </p>
        ) : (
          <p className="font-label text-[12px] text-on-surface-variant text-center">
            Ambient FM soundscape synthesized live in browser
          </p>
        )}
      </div>
    </div>
  );
}

export function ToastBanner({
  message,
  tone = "info",
}: {
  message: string | null;
  tone?: "info" | "success" | "amber";
}): ReactNode {
  if (!message) return null;
  const toneClass =
    tone === "success"
      ? "bg-success text-on-success"
      : tone === "amber"
      ? "bg-amber-coin text-on-amber-coin"
      : "bg-surface-container-highest text-on-surface border border-outline-variant";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full font-label text-[13px] max-w-[90vw] truncate ${toneClass}`}
    >
      {message}
    </div>
  );
}
