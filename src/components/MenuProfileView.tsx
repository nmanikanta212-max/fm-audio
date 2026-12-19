import { useEffect, useState } from "react";
import {
  ChevronRight,
  CircleDollarSign,
  Mic,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import {
  GLOBAL_LANGUAGES,
  PRESET_PROFILES,
  formatEpisodeTag,
  formatTime,
} from "../data/stories";
import type { Episode, ListeningHistoryEntry, Story, TabId, UserProfile } from "../types";

interface MenuProfileViewProps {
  profile: UserProfile;
  signedIn: boolean;
  activeLanguageCode: string;
  history: ListeningHistoryEntry[];
  stories: Story[];
  bookmarkedIds: string[];
  onChangeLanguage: (code: string) => void;
  onSwitchProfile: (profile: UserProfile) => void;
  onToggleSignIn: () => void;
  onPlayEpisode: (story: Story, episode: Episode, resumeAtSec?: number) => void;
  onOpenSeries: (storyId: string) => void;
  onNavigate: (tab: TabId) => void;
}

export function MenuProfileView({
  profile,
  signedIn,
  activeLanguageCode,
  history,
  stories,
  bookmarkedIds,
  onChangeLanguage,
  onSwitchProfile,
  onToggleSignIn,
  onPlayEpisode,
  onOpenSeries,
  onNavigate,
}: MenuProfileViewProps) {
  const [showAllLanguages, setShowAllLanguages] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  useEffect(() => {
    if (!switcherOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setSwitcherOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [switcherOpen]);

  const visibleLanguages = showAllLanguages
    ? GLOBAL_LANGUAGES
    : GLOBAL_LANGUAGES.filter((l) => l.featured);

  const bookmarkedStories = stories.filter((s) => bookmarkedIds.includes(s.id));

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      {/* User Login Details Card */}
      <section
        aria-label="User login details"
        className="p-4 sm:p-5 rounded-lg bg-surface-container border border-outline-variant flex flex-col gap-4"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-[18px] font-semibold shrink-0">
              {signedIn ? profile.initials : "G"}
            </div>
            <div className="min-w-0">
              <h1 className="font-title text-[18px] font-semibold text-on-surface truncate">
                {signedIn ? profile.name : "Guest Listener"}
              </h1>
              <p className="font-body text-[12px] text-on-surface-variant truncate">
                {signedIn ? profile.email : "Sign in to sync across devices"}
              </p>
            </div>
          </div>

          <span
            className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full font-label text-[12px] leading-none ${
              signedIn
                ? "bg-success text-on-success"
                : "bg-surface-container-high text-on-surface-variant border border-outline-variant"
            }`}
          >
            {signedIn ? "Signed In" : "Guest"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-md bg-surface-container-low">
            <span className="font-label text-[12px] text-on-surface-variant">Sync Device</span>
            <p className="font-title text-[16px] font-semibold text-on-surface mt-0.5">
              {signedIn ? profile.syncDevice : "This Device"}
            </p>
          </div>
          <div className="p-3 rounded-md bg-surface-container-low">
            <span className="font-label text-[12px] text-on-surface-variant">Member ID</span>
            <p className="font-mono text-[13px] font-medium text-secondary tabular-nums mt-0.5">
              {signedIn ? profile.memberId : "—"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSwitcherOpen(true)}
            className="flex-1 py-2.5 px-4 min-h-[42px] rounded-full bg-surface-container-high text-on-surface border border-outline-variant font-label text-[14px] hover:bg-surface-bright transition-colors cursor-pointer"
          >
            Switch Account
          </button>
          <button
            type="button"
            onClick={onToggleSignIn}
            className={`py-2.5 px-5 min-h-[42px] rounded-full font-label text-[14px] transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap ${
              signedIn
                ? "bg-error-container text-on-error-container"
                : "bg-primary-container text-on-primary-container"
            }`}
          >
            {signedIn ? "Sign Out" : "Sign In"}
          </button>
        </div>
      </section>

      {/* Global Languages Selector */}
      <section aria-label="Global languages" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-headline text-[22px] font-semibold text-on-surface">
            Languages
          </h2>
          <button
            type="button"
            onClick={() => setShowAllLanguages((prev) => !prev)}
            className="font-label text-[12px] text-secondary hover:underline cursor-pointer whitespace-nowrap"
          >
            {showAllLanguages ? "Show featured" : "24 Global Languages"}
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6 gap-2">
          {visibleLanguages.map((lang) => {
            const active = activeLanguageCode === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeLanguage(lang.code)}
                className={`px-3 py-2 min-h-[38px] rounded-full font-label text-[12px] transition-colors duration-100 truncate cursor-pointer ${
                  active
                    ? "bg-primary-container text-on-primary-container"
                    : "bg-surface-container-high text-on-surface border border-outline-variant hover:bg-surface-bright"
                }`}
              >
                {lang.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Listening History */}
      <section aria-label="Listening history" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-[22px] font-semibold text-on-surface">
            Listening History
          </h2>
          <span className="font-label text-[12px] text-secondary">Resume</span>
        </div>

        <div className="flex flex-col gap-2">
          {history.map((entry) => {
            const story = stories.find((s) => s.id === entry.storyId);
            const episode = story?.episodes.find((e) => e.id === entry.episodeId) ?? story?.episodes[0];
            if (!story || !episode) return null;

            return (
              <div
                key={`${entry.storyId}-${entry.episodeId}`}
                className="flex items-center justify-between gap-3 p-3 rounded-md bg-surface-container border border-outline-variant"
              >
                <button
                  type="button"
                  onClick={() => onOpenSeries(story.id)}
                  className="min-w-0 text-left cursor-pointer"
                >
                  <p className="font-title text-[16px] font-semibold text-on-surface truncate hover:text-secondary transition-colors">
                    {story.title} · {formatEpisodeTag(episode.number)}
                  </p>
                  <p
                    className={`font-mono text-[13px] font-medium tabular-nums ${
                      entry.completed ? "text-on-surface-variant" : "text-secondary"
                    }`}
                  >
                    {entry.completed
                      ? `Completed · ${formatTime(entry.durationSec)}`
                      : `${formatTime(entry.positionSec)} / ${formatTime(entry.durationSec)}`}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onPlayEpisode(story, episode, entry.completed ? 0 : entry.positionSec)
                  }
                  aria-label={
                    entry.completed
                      ? `Replay ${story.title} ${formatEpisodeTag(episode.number)}`
                      : `Resume ${story.title} ${formatEpisodeTag(episode.number)}`
                  }
                  className={`shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full cursor-pointer transition-colors ${
                    entry.completed
                      ? "bg-surface-container-high text-on-surface hover:bg-surface-bright"
                      : "bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary"
                  }`}
                >
                  {entry.completed ? (
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {bookmarkedStories.length > 0 ? (
        <section aria-label="Saved stories" className="flex flex-col gap-3">
          <h2 className="font-headline text-[22px] font-semibold text-on-surface">
            Saved Series
          </h2>
          <div className="flex flex-col gap-2">
            {bookmarkedStories.map((story) => (
              <button
                key={story.id}
                type="button"
                onClick={() => onOpenSeries(story.id)}
                className="flex items-center justify-between gap-3 p-3 rounded-md bg-surface-container border border-outline-variant hover:bg-surface-container-high text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="font-title text-[16px] font-semibold text-on-surface truncate">
                    {story.title}
                  </p>
                  <p className="font-body text-[12px] text-on-surface-variant">
                    {story.categoryLabel} · {story.episodes.length} Eps · {story.language}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-on-surface-variant shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {/* App Menu Links */}
      <section aria-label="App menu" className="flex flex-col gap-2">
        <h2 className="font-headline text-[22px] font-semibold text-on-surface mb-0.5">
          Menu
        </h2>

        <button
          type="button"
          onClick={() => onNavigate("coins")}
          className="w-full flex items-center justify-between p-3.5 rounded-md bg-surface-container-low border border-outline-variant hover:bg-surface-container-high transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <CircleDollarSign className="w-5 h-5 text-amber-coin shrink-0" aria-hidden="true" />
            <span className="font-label text-[14px] text-on-surface">
              Coins &amp; Unlimited Ads
            </span>
          </div>
          <ChevronRight className="w-5 h-5 text-on-surface-variant shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate("add-story")}
          className="w-full flex items-center justify-between p-3.5 rounded-md bg-surface-container-low border border-outline-variant hover:bg-surface-container-high transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Mic className="w-5 h-5 text-secondary shrink-0" aria-hidden="true" />
            <span className="font-label text-[14px] text-on-surface">
              Creator Studio · Add Story / Ep
            </span>
          </div>
          <ChevronRight className="w-5 h-5 text-on-surface-variant shrink-0" aria-hidden="true" />
        </button>
      </section>

      {/* Switch Account Modal */}
      {switcherOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Switch Account"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSwitcherOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-surface-container border border-outline-variant p-5 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-[18px] font-semibold text-on-surface">
                Switch Account
              </h3>
              <button
                type="button"
                onClick={() => setSwitcherOpen(false)}
                aria-label="Close account switcher"
                className="w-9 h-9 rounded-full inline-flex items-center justify-center bg-surface-container-high text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {PRESET_PROFILES.map((item) => {
                const selected = signedIn && item.id === profile.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSwitchProfile(item);
                      setSwitcherOpen(false);
                    }}
                    className={`flex items-center justify-between gap-3 p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      selected
                        ? "bg-primary-container/25 border-primary"
                        : "bg-surface-container-low border-outline-variant hover:bg-surface-container-high"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-[14px] shrink-0">
                        {item.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="font-title text-[14px] text-on-surface truncate">
                          {item.name}
                        </p>
                        <p className="font-body text-[12px] text-on-surface-variant truncate">
                          {item.memberId}
                        </p>
                      </div>
                    </div>
                    {selected ? (
                      <span className="text-[12px] font-label text-secondary shrink-0">
                        Active
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
