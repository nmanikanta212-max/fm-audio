import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AddStoryView } from "./components/AddStoryView";
import { AIGuideView } from "./components/AIGuideView";
import {
  AppHeader,
  BottomDock,
  DesktopSidebar,
  NowPlayingSheet,
  ToastBanner,
} from "./components/AppShellChrome";
import { CoinsAdsView } from "./components/CoinsAdsView";
import { HomeView } from "./components/HomeView";
import { MenuProfileView } from "./components/MenuProfileView";
import { StoryDetailSheet } from "./components/StoryDetailSheet";
import {
  GLOBAL_LANGUAGES,
  INITIAL_CHAT_MESSAGES,
  INITIAL_COIN_ACTIVITY,
  INITIAL_COIN_BALANCE,
  INITIAL_HISTORY,
  INITIAL_STORIES,
  PRESET_PROFILES,
  formatEpisodeTag,
} from "./data/stories";
import { audioEngine } from "./lib/audioEngine";
import type {
  ChatMessage,
  CoinActivityItem,
  Episode,
  ListeningHistoryEntry,
  Story,
  TabId,
  UserProfile,
} from "./types";

const STORAGE_KEY = "fm-audio-global-state-v3";

interface PersistedState {
  coinBalance: number;
  coinActivity: CoinActivityItem[];
  customStories: Story[];
  customEpisodesByStory: Record<string, Episode[]>;
  unlockedEpisodeIds: string[];
  bookmarkedIds: string[];
  history: ListeningHistoryEntry[];
  activeLanguageCode: string;
  profileId: string;
  signedIn: boolean;
}

function loadState(): Partial<PersistedState> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

export default function App() {
  const saved = useMemo(() => loadState(), []);

  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [creatorMode, setCreatorMode] = useState<"new-series" | "add-episode">("new-series");
  const [preselectedStoryId, setPreselectedStoryId] = useState<string | null>(null);
  const [openSeriesId, setOpenSeriesId] = useState<string | null>(null);

  const [coinBalance, setCoinBalance] = useState<number>(
    typeof saved.coinBalance === "number" ? saved.coinBalance : INITIAL_COIN_BALANCE
  );
  const [coinActivity, setCoinActivity] = useState<CoinActivityItem[]>(
    Array.isArray(saved.coinActivity) && saved.coinActivity.length > 0
      ? saved.coinActivity
      : INITIAL_COIN_ACTIVITY
  );
  const [customStories, setCustomStories] = useState<Story[]>(
    Array.isArray(saved.customStories) ? saved.customStories : []
  );
  const [customEpisodesByStory, setCustomEpisodesByStory] = useState<Record<string, Episode[]>>(
    saved.customEpisodesByStory && typeof saved.customEpisodesByStory === "object"
      ? saved.customEpisodesByStory
      : {}
  );
  const [unlockedEpisodeIds, setUnlockedEpisodeIds] = useState<string[]>(
    Array.isArray(saved.unlockedEpisodeIds) ? saved.unlockedEpisodeIds : []
  );
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(
    Array.isArray(saved.bookmarkedIds) ? saved.bookmarkedIds : []
  );
  const [history, setHistory] = useState<ListeningHistoryEntry[]>(
    Array.isArray(saved.history) && saved.history.length > 0 ? saved.history : INITIAL_HISTORY
  );
  const [activeLanguageCode, setActiveLanguageCode] = useState<string>(
    typeof saved.activeLanguageCode === "string" ? saved.activeLanguageCode : "TE"
  );
  const [profile, setProfile] = useState<UserProfile>(() => {
    const found = PRESET_PROFILES.find((p) => p.id === saved.profileId);
    return found ?? PRESET_PROFILES[0];
  });
  const [signedIn, setSignedIn] = useState<boolean>(
    typeof saved.signedIn === "boolean" ? saved.signedIn : true
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);

  // Combine built-in + custom stories and attach limitless appended episodes
  const stories = useMemo(() => {
    const mergedBase = [...customStories, ...INITIAL_STORIES];
    return mergedBase.map((story) => {
      const rawExtras = customEpisodesByStory[story.id];
      const extras = Array.isArray(rawExtras) ? rawExtras : [];
      if (extras.length === 0) return story;
      return {
        ...story,
        episodes: [...story.episodes, ...extras].sort((a, b) => a.number - b.number),
      };
    });
  }, [customStories, customEpisodesByStory]);

  const [currentStoryId, setCurrentStoryId] = useState<string>(INITIAL_STORIES[0].id);
  const [currentEpisodeId, setCurrentEpisodeId] = useState<string>("cr-ep03");
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [positionSec, setPositionSec] = useState<number>(342); // 05:42 resume on Ep 03
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playerSheetOpen, setPlayerSheetOpen] = useState<boolean>(false);

  const [toast, setToast] = useState<{ message: string; tone: "info" | "success" | "amber" } | null>(
    null
  );
  const toastTimerRef = useRef<number | null>(null);
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const positionRef = useRef<number>(positionSec);

  useEffect(() => {
    positionRef.current = positionSec;
  }, [positionSec]);

  const currentStory = useMemo(
    () => stories.find((s) => s.id === currentStoryId) ?? INITIAL_STORIES[0],
    [stories, currentStoryId]
  );

  const currentEpisode = useMemo(() => {
    return (
      currentStory.episodes.find((ep) => ep.id === currentEpisodeId) ??
      currentStory.episodes[0]
    );
  }, [currentStory, currentEpisodeId]);

  const currentEpIndex = useMemo(
    () => currentStory.episodes.findIndex((ep) => ep.id === currentEpisode.id),
    [currentStory, currentEpisode]
  );

  const hasPrevEpisode = currentEpIndex > 0;
  const hasNextEpisode = currentEpIndex >= 0 && currentEpIndex < currentStory.episodes.length - 1;

  const openSeries = useMemo(
    () => (openSeriesId ? stories.find((s) => s.id === openSeriesId) ?? null : null),
    [stories, openSeriesId]
  );

  const durationSec = currentEpisode.durationMin * 60;

  const activeLanguageName = useMemo(() => {
    return (
      GLOBAL_LANGUAGES.find((l) => l.code === activeLanguageCode)?.englishName ?? "English"
    );
  }, [activeLanguageCode]);

  const notify = useCallback((message: string, tone: "info" | "success" | "amber" = "info") => {
    setToast({ message, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Persist user data (strip ephemeral blob URLs)
  useEffect(() => {
    const cleanStories = customStories.map((story) => ({
      ...story,
      episodes: story.episodes.map(({ audioObjectUrl: _omit, ...epRest }) => epRest),
    }));
    const cleanExtras: Record<string, Episode[]> = {};
    Object.entries(customEpisodesByStory).forEach(([storyId, eps]) => {
      cleanExtras[storyId] = eps.map(({ audioObjectUrl: _omit, ...epRest }) => epRest);
    });

    const payload: PersistedState = {
      coinBalance,
      coinActivity: coinActivity.slice(0, 30),
      customStories: cleanStories,
      customEpisodesByStory: cleanExtras,
      unlockedEpisodeIds,
      bookmarkedIds,
      history: history.slice(0, 20),
      activeLanguageCode,
      profileId: profile.id,
      signedIn,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // storage quota unavailable
    }
  }, [
    coinBalance,
    coinActivity,
    customStories,
    customEpisodesByStory,
    unlockedEpisodeIds,
    bookmarkedIds,
    history,
    activeLanguageCode,
    profile.id,
    signedIn,
  ]);

  useEffect(() => {
    audioEngine.setMuted(isMuted);
    if (htmlAudioRef.current) {
      htmlAudioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  useEffect(() => {
    const audioEl = htmlAudioRef.current;

    if (!isPlaying) {
      audioEngine.stop();
      if (audioEl) audioEl.pause();
      return;
    }

    if (currentEpisode.audioObjectUrl && audioEl) {
      audioEngine.stop();
      if (audioEl.src !== currentEpisode.audioObjectUrl) {
        audioEl.src = currentEpisode.audioObjectUrl;
      }
      if (Math.abs(audioEl.currentTime - positionRef.current) > 1) {
        try {
          audioEl.currentTime = positionRef.current;
        } catch {
          // wait until metadata loads
        }
      }
      audioEl.muted = isMuted;
      audioEl.playbackRate = playbackRate;
      void audioEl.play().catch(() => {});
    } else {
      if (audioEl) audioEl.pause();
      audioEngine.start(currentStory.soundscape);
    }
  }, [isPlaying, currentStory.soundscape, currentEpisode, playbackRate, isMuted]);

  useEffect(() => {
    return () => {
      audioEngine.stop();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const upsertHistory = useCallback(
    (storyId: string, episodeId: string, posSec: number, durSec: number) => {
      setHistory((prev) => {
        const completed = posSec >= durSec - 2;
        const entry: ListeningHistoryEntry = {
          storyId,
          episodeId,
          positionSec: Math.min(posSec, durSec),
          durationSec: durSec,
          completed,
          updatedAt: Date.now(),
        };
        const rest = prev.filter((item) => item.episodeId !== episodeId);
        return [entry, ...rest].slice(0, 15);
      });
    },
    []
  );

  const handlePlayEpisode = useCallback(
    (story: Story, episode: Episode, resumeAtSec?: number) => {
      if (episode.locked && !unlockedEpisodeIds.includes(episode.id)) {
        setPlayerSheetOpen(false);
        setOpenSeriesId(story.id);
        notify(
          `Unlock ${formatEpisodeTag(episode.number)} (${episode.unlockCost ?? 40} coins) in the episodes list.`,
          "amber"
        );
        return;
      }

      if (
        story.id === currentStoryId &&
        episode.id === currentEpisodeId &&
        resumeAtSec === undefined
      ) {
        setIsPlaying((prev) => !prev);
        return;
      }

      const existing = history.find((h) => h.episodeId === episode.id);
      const startPos =
        resumeAtSec !== undefined
          ? resumeAtSec
          : existing && !existing.completed
          ? existing.positionSec
          : 0;

      setCurrentStoryId(story.id);
      setCurrentEpisodeId(episode.id);
      setPositionSec(startPos);
      setIsPlaying(true);
      upsertHistory(story.id, episode.id, startPos, episode.durationMin * 60);
    },
    [currentStoryId, currentEpisodeId, history, unlockedEpisodeIds, notify, upsertHistory]
  );

  const handleStepEpisode = useCallback(
    (delta: number) => {
      const nextIndex = currentEpIndex + delta;
      if (nextIndex < 0 || nextIndex >= currentStory.episodes.length) return;
      const targetEp = currentStory.episodes[nextIndex];
      handlePlayEpisode(currentStory, targetEp, 0);
    },
    [currentEpIndex, currentStory, handlePlayEpisode]
  );

  // Advance simulated clock for ambient synthesized episodes + auto-advance
  useEffect(() => {
    if (!isPlaying || currentEpisode.audioObjectUrl) return;
    const id = window.setInterval(() => {
      const next = positionRef.current + playbackRate;
      if (next >= durationSec) {
        upsertHistory(currentStory.id, currentEpisode.id, durationSec, durationSec);
        const nextEp = currentStory.episodes[currentEpIndex + 1];
        if (nextEp && (!nextEp.locked || unlockedEpisodeIds.includes(nextEp.id))) {
          positionRef.current = 0;
          setPositionSec(0);
          setCurrentEpisodeId(nextEp.id);
          notify(`Auto-playing ${formatEpisodeTag(nextEp.number)}: ${nextEp.title}`);
        } else {
          positionRef.current = durationSec;
          setPositionSec(durationSec);
          setIsPlaying(false);
        }
        return;
      }
      positionRef.current = next;
      setPositionSec(next);
    }, 1000);
    return () => window.clearInterval(id);
  }, [
    isPlaying,
    playbackRate,
    durationSec,
    currentStory,
    currentEpisode,
    currentEpIndex,
    unlockedEpisodeIds,
    upsertHistory,
    notify,
  ]);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      upsertHistory(currentStory.id, currentEpisode.id, positionRef.current, durationSec);
    }
    setIsPlaying((prev) => !prev);
  }, [isPlaying, currentStory.id, currentEpisode.id, durationSec, upsertHistory]);

  const handleSeek = useCallback(
    (sec: number) => {
      const clamped = Math.max(0, Math.min(durationSec, sec));
      setPositionSec(clamped);
      if (htmlAudioRef.current && currentEpisode.audioObjectUrl) {
        htmlAudioRef.current.currentTime = clamped;
      }
      upsertHistory(currentStory.id, currentEpisode.id, clamped, durationSec);
    },
    [durationSec, currentStory.id, currentEpisode.id, currentEpisode.audioObjectUrl, upsertHistory]
  );

  const handleCycleSpeed = useCallback(() => {
    const speeds = [1, 1.25, 1.5, 2];
    setPlaybackRate((prev) => {
      const idx = speeds.indexOf(prev);
      return speeds[(idx + 1) % speeds.length];
    });
  }, []);

  const handleToggleBookmark = useCallback(
    (storyId: string) => {
      const exists = bookmarkedIds.includes(storyId);
      setBookmarkedIds((prev) =>
        exists ? prev.filter((id) => id !== storyId) : prev.includes(storyId) ? prev : [storyId, ...prev]
      );
      notify(exists ? "Removed from saved series" : "Saved series to library", "success");
    },
    [bookmarkedIds, notify]
  );

  const handleEarnCoins = useCallback(
    (amount: number, sourceTitle: string) => {
      setCoinBalance((prev) => prev + amount);
      setCoinActivity((prev) => [
        {
          id: `coin-${Date.now()}`,
          title: sourceTitle,
          subtitle: "Just now · Unlimited",
          amount,
          timestamp: Date.now(),
        },
        ...prev,
      ]);
      notify(`+${amount} coins added to your wallet!`, "amber");
    },
    [notify]
  );

  const handleUnlockEpisode = useCallback(
    (story: Story, episode: Episode) => {
      const cost = episode.unlockCost ?? 40;
      if (coinBalance < cost) {
        notify("Earn more coins in the Coins tab to unlock this episode.", "amber");
        return;
      }
      setCoinBalance((prev) => prev - cost);
      setUnlockedEpisodeIds((prev) => [...prev, episode.id]);
      setCoinActivity((prev) => [
        {
          id: `unlock-${Date.now()}`,
          title: `Unlocked ${story.title} ${formatEpisodeTag(episode.number)}`,
          subtitle: "Just now · Early Access",
          amount: -cost,
          timestamp: Date.now(),
        },
        ...prev,
      ]);
      notify(`Unlocked ${formatEpisodeTag(episode.number)}: ${episode.title}!`, "success");
      setCurrentStoryId(story.id);
      setCurrentEpisodeId(episode.id);
      setPositionSec(0);
      setIsPlaying(true);
    },
    [coinBalance, notify]
  );

  const handleUnlockBatch = useCallback(
    (story: Story, episodes: Episode[], bundleCost: number) => {
      if (episodes.length === 0) return;
      if (coinBalance < bundleCost) {
        notify("Earn more coins in the Coins tab to unlock this bundle.", "amber");
        return;
      }
      setCoinBalance((prev) => prev - bundleCost);
      setUnlockedEpisodeIds((prev) => {
        const set = new Set([...prev, ...episodes.map((e) => e.id)]);
        return Array.from(set);
      });
      setCoinActivity((prev) => [
        {
          id: `bundle-${Date.now()}`,
          title: `Unlocked ${story.title} (${episodes.length} Eps Bundle)`,
          subtitle: "Just now · Bundle Discount",
          amount: -bundleCost,
          timestamp: Date.now(),
        },
        ...prev,
      ]);
      notify(
        `Unlocked ${episodes.length} episodes of ${story.title}!`,
        "success"
      );
      setCurrentStoryId(story.id);
      setCurrentEpisodeId(episodes[0].id);
      setPositionSec(0);
      setIsPlaying(true);
    },
    [coinBalance, notify]
  );

  const handlePublishNewSeries = useCallback(
    (story: Story) => {
      setCustomStories((prev) => [story, ...prev]);
      notify(`Published series "${story.title}" with Ep 01`, "success");
    },
    [notify]
  );

  const handlePublishEpisode = useCallback(
    (storyId: string, episode: Episode) => {
      setCustomEpisodesByStory((prev) => ({
        ...prev,
        [storyId]: [...(prev[storyId] ?? []), episode],
      }));
      notify(`Added ${formatEpisodeTag(episode.number)}: ${episode.title}`, "success");
    },
    [notify]
  );

  const handleOpenAddEpisodeForStory = useCallback((storyId: string) => {
    setPreselectedStoryId(storyId);
    setCreatorMode("add-episode");
    setActiveTab("add-story");
  }, []);

  const handleNavigate = useCallback((tab: TabId) => {
    if (tab !== "add-story") {
      setCreatorMode("new-series");
      setPreselectedStoryId(null);
    }
    setActiveTab(tab);
  }, []);

  return (
    <div className="min-h-dvh flex flex-col bg-surface text-on-surface">
      <audio
        ref={htmlAudioRef}
        onTimeUpdate={(e) => {
          if (currentEpisode.audioObjectUrl) {
            setPositionSec(e.currentTarget.currentTime);
          }
        }}
        onEnded={() => {
          upsertHistory(currentStory.id, currentEpisode.id, durationSec, durationSec);
          const nextEp = currentStory.episodes[currentEpIndex + 1];
          if (nextEp && (!nextEp.locked || unlockedEpisodeIds.includes(nextEp.id))) {
            setCurrentEpisodeId(nextEp.id);
            setPositionSec(0);
            notify(`Auto-playing ${formatEpisodeTag(nextEp.number)}: ${nextEp.title}`);
          } else {
            setIsPlaying(false);
          }
        }}
        className="hidden"
      />

      <AppHeader
        coinBalance={coinBalance}
        activeLanguageCode={activeLanguageCode}
        onNavigate={handleNavigate}
      />

      <ToastBanner message={toast?.message ?? null} tone={toast?.tone} />

      <div className="flex-1 flex w-full">
        <DesktopSidebar
          activeTab={activeTab}
          onNavigate={handleNavigate}
          coinBalance={coinBalance}
        />

        <main className="flex-1 min-w-0 px-4 lg:px-8 pt-5 pb-36 lg:pb-28 max-w-5xl mx-auto w-full">
          {activeTab === "home" ? (
            <HomeView
              stories={stories}
              history={history}
              currentStoryId={currentStoryId}
              currentEpisodeId={currentEpisodeId}
              isPlaying={isPlaying}
              bookmarkedIds={bookmarkedIds}
              activeLanguageName={activeLanguageName}
              onPlayEpisode={handlePlayEpisode}
              onOpenSeries={setOpenSeriesId}
              onToggleBookmark={handleToggleBookmark}
              onNavigate={handleNavigate}
              onNotify={notify}
            />
          ) : null}

          {activeTab === "ai-guide" ? (
            <AIGuideView
              messages={chatMessages}
              stories={stories}
              coinBalance={coinBalance}
              activeLanguageName={activeLanguageName}
              onAddMessage={(msg) => setChatMessages((prev) => [...prev, msg])}
              onOpenSeries={setOpenSeriesId}
            />
          ) : null}

          {activeTab === "coins" ? (
            <CoinsAdsView
              coinBalance={coinBalance}
              activity={coinActivity}
              onEarnCoins={handleEarnCoins}
            />
          ) : null}

          {activeTab === "add-story" ? (
            <AddStoryView
              stories={stories}
              initialMode={creatorMode}
              preselectedStoryId={preselectedStoryId}
              creatorName={signedIn ? profile.name : "Guest Creator"}
              onPublishNewSeries={handlePublishNewSeries}
              onPublishEpisode={handlePublishEpisode}
              onPlayEpisode={handlePlayEpisode}
              onOpenSeries={setOpenSeriesId}
              onNotify={notify}
            />
          ) : null}

          {activeTab === "menu" ? (
            <MenuProfileView
              profile={profile}
              signedIn={signedIn}
              activeLanguageCode={activeLanguageCode}
              history={history}
              stories={stories}
              bookmarkedIds={bookmarkedIds}
              onChangeLanguage={(code) => {
                setActiveLanguageCode(code);
                const found = GLOBAL_LANGUAGES.find((l) => l.code === code);
                notify(`Language switched to ${found?.englishName ?? code}`);
              }}
              onSwitchProfile={(next) => {
                setProfile(next);
                setSignedIn(true);
                notify(`Signed in as ${next.name}`, "success");
              }}
              onToggleSignIn={() => {
                const next = !signedIn;
                setSignedIn(next);
                notify(next ? `Signed in as ${profile.name}` : "Signed out");
              }}
              onPlayEpisode={handlePlayEpisode}
              onOpenSeries={setOpenSeriesId}
              onNavigate={handleNavigate}
            />
          ) : null}
        </main>
      </div>

      <BottomDock
        activeTab={activeTab}
        onNavigate={handleNavigate}
        currentStory={currentStory}
        currentEpisode={currentEpisode}
        isPlaying={isPlaying}
        positionSec={positionSec}
        durationSec={durationSec}
        onTogglePlay={handleTogglePlay}
        onOpenPlayer={() => setPlayerSheetOpen(true)}
        onSeek={handleSeek}
        isMuted={isMuted}
        onToggleMute={() => setIsMuted((prev) => !prev)}
      />

      <NowPlayingSheet
        open={playerSheetOpen}
        onClose={() => setPlayerSheetOpen(false)}
        story={currentStory}
        episode={currentEpisode}
        hasPrevEpisode={hasPrevEpisode}
        hasNextEpisode={hasNextEpisode}
        isPlaying={isPlaying}
        isBookmarked={bookmarkedIds.includes(currentStory.id)}
        positionSec={positionSec}
        durationSec={durationSec}
        playbackRate={playbackRate}
        isMuted={isMuted}
        onTogglePlay={handleTogglePlay}
        onSeek={handleSeek}
        onSkip={(delta) => handleSeek(positionSec + delta)}
        onPrevEpisode={() => handleStepEpisode(-1)}
        onNextEpisode={() => handleStepEpisode(1)}
        onOpenSeries={setOpenSeriesId}
        onCycleSpeed={handleCycleSpeed}
        onToggleBookmark={handleToggleBookmark}
        onToggleMute={() => setIsMuted((prev) => !prev)}
      />

      <StoryDetailSheet
        story={openSeries}
        currentEpisodeId={currentEpisodeId}
        isPlaying={isPlaying}
        isBookmarked={openSeries ? bookmarkedIds.includes(openSeries.id) : false}
        unlockedEpisodeIds={unlockedEpisodeIds}
        history={history}
        coinBalance={coinBalance}
        onClose={() => setOpenSeriesId(null)}
        onPlayEpisode={handlePlayEpisode}
        onUnlockEpisode={handleUnlockEpisode}
        onUnlockBatch={handleUnlockBatch}
        onToggleBookmark={handleToggleBookmark}
        onAddEpisodeToStory={handleOpenAddEpisodeForStory}
      />
    </div>
  );
}
