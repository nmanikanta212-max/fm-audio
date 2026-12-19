import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  Mic,
  Pause,
  Play,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { CATEGORY_FILTERS, formatEpisodeTag } from "../data/stories";
import type { Episode, ListeningHistoryEntry, Story, StoryCategoryKey, TabId } from "../types";
import { StoryArtwork } from "./StoryArtwork";

interface HomeViewProps {
  stories: Story[];
  history: ListeningHistoryEntry[];
  currentStoryId: string;
  currentEpisodeId: string;
  isPlaying: boolean;
  bookmarkedIds: string[];
  activeLanguageName: string;
  onPlayEpisode: (story: Story, episode: Episode, resumeAtSec?: number) => void;
  onOpenSeries: (storyId: string) => void;
  onToggleBookmark: (storyId: string) => void;
  onNavigate: (tab: TabId) => void;
  onNotify: (msg: string, tone?: "info" | "success" | "amber") => void;
}

export function HomeView({
  stories,
  history,
  currentStoryId,
  currentEpisodeId,
  isPlaying,
  bookmarkedIds,
  activeLanguageName,
  onPlayEpisode,
  onOpenSeries,
  onToggleBookmark,
  onNavigate,
  onNotify,
}: HomeViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<StoryCategoryKey>("all");
  const [heroIndex, setHeroIndex] = useState(0);
  const [listeningVoice, setListeningVoice] = useState(false);

  const heroStories = useMemo(() => {
    const featured = stories.filter((s) => s.featured);
    return featured.length > 0 ? featured : stories.slice(0, 3);
  }, [stories]);

  useEffect(() => {
    if (heroStories.length <= 1) return;
    const id = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroStories.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [heroStories.length]);

  const activeHero = heroStories[heroIndex % heroStories.length] ?? stories[0];

  const getPrimaryEpisode = (story: Story): Episode => {
    const firstUnlocked = story.episodes.find((e) => !e.locked);
    return firstUnlocked ?? story.episodes[0];
  };

  const continueListeningItems = useMemo(() => {
    return history
      .filter((h) => !h.completed)
      .slice(0, 6)
      .map((entry) => {
        const story = stories.find((s) => s.id === entry.storyId);
        const episode = story?.episodes.find((ep) => ep.id === entry.episodeId);
        if (!story || !episode) return null;
        return { story, episode, entry };
      })
      .filter((item): item is { story: Story; episode: Episode; entry: ListeningHistoryEntry } =>
        Boolean(item)
      );
  }, [history, stories]);

  const topTeluguSeries = useMemo(() => {
    return stories
      .filter((s) => s.language === "Telugu")
      .sort((a, b) => (a.topRank ?? 99) - (b.topRank ?? 99))
      .slice(0, 8);
  }, [stories]);

  const thrillerSeries = useMemo(
    () =>
      stories.filter(
        (s) => s.categoryKey === "thriller" || s.categoryKey === "crime"
      ),
    [stories]
  );

  const romanceSeries = useMemo(
    () => stories.filter((s) => s.categoryKey === "romance"),
    [stories]
  );

  const fantasySeries = useMemo(
    () =>
      stories.filter(
        (s) =>
          s.categoryKey === "fantasy" ||
          s.categoryKey === "scifi" ||
          s.categoryKey === "history"
      ),
    [stories]
  );

  const globalSeries = useMemo(
    () => stories.filter((s) => s.language !== "Telugu"),
    [stories]
  );

  const isFiltering = selectedCategory !== "all" || searchQuery.trim().length > 0;

  const filteredGrid = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stories.filter((story) => {
      if (selectedCategory === "telugu" && story.language !== "Telugu") return false;
      if (selectedCategory === "global" && story.language === "Telugu") return false;
      if (
        selectedCategory !== "all" &&
        selectedCategory !== "telugu" &&
        selectedCategory !== "global"
      ) {
        if (selectedCategory === "fantasy") {
          if (
            story.categoryKey !== "fantasy" &&
            story.categoryKey !== "scifi" &&
            story.categoryKey !== "history"
          )
            return false;
        } else if (story.categoryKey !== selectedCategory) {
          return false;
        }
      }
      if (!q) return true;
      return (
        story.title.toLowerCase().includes(q) ||
        (story.nativeTitle?.toLowerCase().includes(q) ?? false) ||
        story.categoryLabel.toLowerCase().includes(q) ||
        story.language.toLowerCase().includes(q) ||
        story.synopsis.toLowerCase().includes(q) ||
        story.creator.toLowerCase().includes(q) ||
        story.episodes.some((ep) => ep.title.toLowerCase().includes(q))
      );
    });
  }, [stories, selectedCategory, searchQuery]);

  const handleVoiceSearch = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance })
        .webkitSpeechRecognition;

    if (!SpeechRec) {
      onNotify("Voice search isn't supported in this browser — type to filter series.");
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = activeLanguageName === "Telugu" ? "te-IN" : "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      setListeningVoice(true);

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? "";
        if (transcript) {
          setSearchQuery(transcript);
          onNotify(`Searching for "${transcript}"`);
        }
        setListeningVoice(false);
      };
      recognition.onerror = () => {
        setListeningVoice(false);
        onNotify("Couldn't capture voice input. Try typing your search.");
      };
      recognition.onend = () => {
        setListeningVoice(false);
      };
      recognition.start();
    } catch {
      setListeningVoice(false);
      onNotify("Voice search unavailable right now.");
    }
  };

  const heroPrimaryEp = activeHero ? getPrimaryEpisode(activeHero) : undefined;
  const heroActivePlaying =
    activeHero &&
    heroPrimaryEp &&
    currentStoryId === activeHero.id &&
    currentEpisodeId === heroPrimaryEp.id &&
    isPlaying;
  const heroBookmarked = activeHero ? bookmarkedIds.includes(activeHero.id) : false;

  return (
    <div className="flex flex-col gap-6">
      {/* Search Bar */}
      <section aria-label="Search stories">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (!searchQuery.trim()) handleVoiceSearch();
          }}
          className="relative flex items-center w-full rounded-full bg-surface-container-low border border-outline-variant focus-within:border-secondary focus-within:ring-1 focus-within:ring-secondary transition-colors"
        >
          <Search
            className="w-5 h-5 text-on-surface-variant ml-4 shrink-0 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search Telugu series, episodes, or genres"
            placeholder="Search Telugu series, episodes, or genres..."
            className="w-full bg-transparent border-0 px-3 py-2.5 min-h-[44px] text-[14px] text-on-surface placeholder:text-outline focus:ring-0 focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleVoiceSearch}
            aria-label={listeningVoice ? "Listening" : "Voice search"}
            className={`inline-flex items-center justify-center w-10 h-10 mr-1 rounded-full transition-colors cursor-pointer shrink-0 ${
              listeningVoice
                ? "bg-secondary-container text-on-secondary-container"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
            }`}
          >
            <Mic className="w-5 h-5" aria-hidden="true" />
          </button>
        </form>
      </section>

      {/* Pocket FM Category Pill Bar */}
      <nav aria-label="Show categories" className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar -mt-2">
        {CATEGORY_FILTERS.map((cat) => {
          const active = selectedCategory === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedCategory(cat.key)}
              className={`shrink-0 inline-flex items-center px-4 py-1.5 min-h-[36px] rounded-full font-label text-[14px] transition-colors duration-100 whitespace-nowrap cursor-pointer ${
                active
                  ? "bg-primary-container text-on-primary-container"
                  : "bg-surface-container-high text-on-surface-variant border border-outline-variant hover:bg-surface-bright hover:text-on-surface"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </nav>

      {/* Filtered Search / Category Grid */}
      {isFiltering ? (
        <section aria-label="Filtered series" className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-headline text-[22px] font-bold text-on-surface">
              {searchQuery.trim()
                ? `Results for "${searchQuery.trim()}"`
                : `${CATEGORY_FILTERS.find((c) => c.key === selectedCategory)?.label ?? "All"} Series`}
            </h1>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSearchQuery("");
              }}
              className="font-label text-[13px] text-secondary hover:underline cursor-pointer whitespace-nowrap"
            >
              Show All
            </button>
          </div>

          {filteredGrid.length === 0 ? (
            <div className="p-8 rounded-xl bg-surface-container border border-outline-variant text-center flex flex-col items-center gap-3">
              <p className="font-title text-[16px] text-on-surface">No matching series found</p>
              <p className="font-body text-[14px] text-on-surface-variant max-w-sm">
                Try another search term or start your own Telugu audio series in Creator Studio.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("add-story")}
                className="px-5 py-2.5 min-h-[42px] rounded-full bg-primary-container text-on-primary-container font-label text-[14px] cursor-pointer"
              >
                + Add Telugu Series
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredGrid.map((story) => (
                <SeriesPosterCard
                  key={story.id}
                  story={story}
                  onOpenSeries={onOpenSeries}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Pocket FM Full-Width Spotlight Hero Banner */}
          {activeHero && heroPrimaryEp ? (
            <section aria-label="Featured Telugu series" className="relative">
              <div className="relative rounded-2xl overflow-hidden border border-outline-variant bg-surface-container min-h-[260px] sm:min-h-[310px] flex items-end">
                <StoryArtwork
                  src={activeHero.coverUrl}
                  alt={`${activeHero.title} poster banner`}
                  title={activeHero.title}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D1C] via-[#0A0D1C]/65 to-[#0A0D1C]/20" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0A0D1C]/90 via-[#0A0D1C]/45 to-transparent" />

                <div className="relative z-10 w-full p-5 sm:p-7 flex flex-col gap-3 max-w-2xl">
                  <div className="flex items-center gap-2 text-[12px] font-mono text-secondary">
                    <span>{activeHero.language}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeHero.episodes.length} Episodes</span>
                    <span aria-hidden="true">·</span>
                    <span>10–14 min/ep</span>
                  </div>

                  <div>
                    <h1 className="font-headline text-[28px] sm:text-[34px] font-bold text-white leading-tight tracking-tight text-balance">
                      {activeHero.title}
                    </h1>
                    {activeHero.nativeTitle ? (
                      <p className="font-body text-[15px] text-secondary mt-0.5">
                        {activeHero.nativeTitle} · {activeHero.categoryLabel}
                      </p>
                    ) : null}
                  </div>

                  <p className="font-body text-[14px] text-on-surface-variant line-clamp-2 leading-relaxed">
                    {activeHero.synopsis}
                  </p>

                  <div className="flex items-center gap-2.5 pt-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => onPlayEpisode(activeHero, heroPrimaryEp)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {heroActivePlaying ? (
                        <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                      ) : (
                        <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      )}
                      <span className="font-label text-[14px]">
                        {heroActivePlaying ? "Pause" : `Play ${formatEpisodeTag(heroPrimaryEp.number)}`}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenSeries(activeHero.id)}
                      className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-full bg-surface-container-highest/90 text-white border border-outline-variant hover:bg-surface-bright font-label text-[14px] cursor-pointer whitespace-nowrap"
                    >
                      All {activeHero.episodes.length} Eps
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(activeHero.id)}
                      aria-label={heroBookmarked ? "Saved to library" : "Save series"}
                      className={`inline-flex items-center justify-center w-11 h-11 rounded-full border transition-colors cursor-pointer shrink-0 ${
                        heroBookmarked
                          ? "bg-secondary-container text-on-secondary-container border-transparent"
                          : "bg-surface-container-highest/80 text-white border-outline-variant hover:bg-surface-bright"
                      }`}
                    >
                      {heroBookmarked ? (
                        <BookmarkCheck className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <Bookmark className="w-5 h-5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Hero Carousel Indicator Dots */}
              {heroStories.length > 1 ? (
                <div className="flex items-center justify-center gap-2 mt-3" role="tablist" aria-label="Featured shows">
                  {heroStories.map((show, idx) => {
                    const active = idx === heroIndex % heroStories.length;
                    return (
                      <button
                        key={show.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`Show ${show.title}`}
                        onClick={() => setHeroIndex(idx)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          active ? "w-6 bg-secondary-container" : "w-1.5 bg-surface-bright hover:bg-outline"
                        }`}
                      />
                    );
                  })}
                </div>
              ) : null}
            </section>
          ) : null}

          {/* Continue Listening Rail */}
          {continueListeningItems.length > 0 ? (
            <section aria-label="Continue listening" className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-[20px] sm:text-[22px] font-semibold text-on-surface">
                  Continue Listening
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate("menu")}
                  className="font-label text-[13px] text-secondary hover:underline cursor-pointer"
                >
                  History
                </button>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
                {continueListeningItems.map(({ story, episode, entry }) => {
                  const pct =
                    entry.durationSec > 0
                      ? Math.min(100, Math.round((entry.positionSec / entry.durationSec) * 100))
                      : 0;
                  const playingThis =
                    currentStoryId === story.id && currentEpisodeId === episode.id && isPlaying;

                  return (
                    <div
                      key={`${story.id}-${episode.id}`}
                      className="shrink-0 w-[256px] sm:w-[280px] flex items-center gap-3 p-2.5 rounded-xl bg-surface-container border border-outline-variant hover:bg-surface-container-high/70 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenSeries(story.id)}
                        className="relative w-14 h-[72px] rounded-md overflow-hidden shrink-0 cursor-pointer"
                      >
                        <StoryArtwork
                          src={story.coverUrl}
                          alt={story.title}
                          title={story.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-1 bg-black/60">
                          <div className="h-full bg-secondary-container" style={{ width: `${pct}%` }} />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenSeries(story.id)}
                        className="flex-1 min-w-0 text-left flex flex-col gap-0.5 cursor-pointer"
                      >
                        <span className="font-title text-[15px] font-semibold text-on-surface truncate">
                          {story.title}
                        </span>
                        <span className="font-mono text-[12px] text-secondary truncate">
                          {formatEpisodeTag(episode.number)} · {pct}%
                        </span>
                        <span className="font-body text-[12px] text-on-surface-variant truncate">
                          {episode.title}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onPlayEpisode(story, episode, entry.positionSec)}
                        aria-label={playingThis ? `Pause ${story.title}` : `Resume ${story.title}`}
                        className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary cursor-pointer"
                      >
                        {playingThis ? (
                          <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                        ) : (
                          <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}

          {/* Numbered Top Telugu Series Shelf (Pocket FM Signature Row) */}
          <section aria-label="Top Telugu series" className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-[20px] sm:text-[22px] font-semibold text-on-surface">
                  Top Telugu Series
                </h2>
                <p className="font-body text-[13px] text-on-surface-variant">
                  Trending ongoing shows · 10–14 min per episode
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategory("telugu")}
                className="inline-flex items-center gap-0.5 font-label text-[13px] text-secondary hover:underline cursor-pointer shrink-0 whitespace-nowrap"
              >
                <span>See all</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
              {topTeluguSeries.map((story, idx) => (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => onOpenSeries(story.id)}
                  className="shrink-0 w-[150px] sm:w-[164px] flex flex-col gap-2 text-left group cursor-pointer"
                >
                  <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden border border-outline-variant bg-surface-container">
                    <StoryArtwork
                      src={story.coverUrl}
                      alt={`${story.title} cover`}
                      title={story.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex items-end justify-between px-2.5 pb-2">
                      <span
                        className="font-headline text-[34px] font-bold leading-none text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
                        aria-hidden="true"
                      >
                        {idx + 1}
                      </span>
                      <span className="font-mono text-[11px] text-secondary tabular-nums">
                        {story.episodes.length} Eps
                      </span>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-title text-[14px] font-semibold text-on-surface truncate group-hover:text-secondary transition-colors">
                      {story.title}
                    </h3>
                    <p className="font-body text-[12px] text-on-surface-variant truncate">
                      {story.nativeTitle || story.categoryLabel}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Compact AI Guide Banner */}
          <section aria-label="AI Story Guide">
            <button
              type="button"
              onClick={() => onNavigate("ai-guide")}
              className="w-full flex items-center justify-between gap-4 p-4 rounded-xl bg-surface-container border border-outline-variant hover:bg-surface-container-high transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-[15px] text-on-surface">
                    Ask AI Story Guide
                  </span>
                  <span className="font-body text-[13px] text-on-surface-variant truncate">
                    Find your next Telugu thriller, romance, or fantasy series
                  </span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-secondary shrink-0" aria-hidden="true" />
            </button>
          </section>

          {/* Genre Shelves */}
          <SeriesShelf
            title="Telugu Thriller & Suspense"
            stories={thrillerSeries.filter((s) => s.language === "Telugu")}
            onOpenSeries={onOpenSeries}
            onSeeAll={() => setSelectedCategory("thriller")}
          />

          <SeriesShelf
            title="Telugu Romance & Drama"
            stories={romanceSeries.filter((s) => s.language === "Telugu")}
            onOpenSeries={onOpenSeries}
            onSeeAll={() => setSelectedCategory("romance")}
          />

          <SeriesShelf
            title="Telugu Fantasy & Heritage"
            stories={fantasySeries.filter((s) => s.language === "Telugu")}
            onOpenSeries={onOpenSeries}
            onSeeAll={() => setSelectedCategory("fantasy")}
          />

          <SeriesShelf
            title="Global Originals"
            stories={globalSeries}
            onOpenSeries={onOpenSeries}
            onSeeAll={() => setSelectedCategory("global")}
          />

          {/* Unlimited Coin Ads Banner */}
          <section aria-label="Earn unlimited coins">
            <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-surface-container-low border border-outline-variant">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-title text-[16px] font-semibold text-amber-coin">
                  Unlimited Coin Ads
                </span>
                <span className="font-body text-[13px] text-on-surface-variant">
                  Watch short ads anytime to unlock early-access episodes · No daily cap
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("coins")}
                className="shrink-0 px-4 py-2.5 min-h-[40px] rounded-full bg-amber-coin text-on-amber-coin font-label text-[14px] hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                Earn +25
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function SeriesShelf({
  title,
  stories,
  onOpenSeries,
  onSeeAll,
}: {
  title: string;
  stories: Story[];
  onOpenSeries: (storyId: string) => void;
  onSeeAll: () => void;
}) {
  if (stories.length === 0) return null;

  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-headline text-[20px] sm:text-[22px] font-semibold text-on-surface">
          {title}
        </h2>
        <button
          type="button"
          onClick={onSeeAll}
          className="inline-flex items-center gap-0.5 font-label text-[13px] text-secondary hover:underline cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span>See all</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
        {stories.map((story) => (
          <SeriesPosterCard
            key={story.id}
            story={story}
            onOpenSeries={onOpenSeries}
          />
        ))}
      </div>
    </section>
  );
}

function SeriesPosterCard({
  story,
  onOpenSeries,
}: {
  story: Story;
  onOpenSeries: (storyId: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpenSeries(story.id)}
      className="flex flex-col gap-2 text-left group cursor-pointer"
    >
      <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden border border-outline-variant bg-surface-container">
        <StoryArtwork
          src={story.coverUrl}
          alt={`${story.title} cover art`}
          title={story.title}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex items-end justify-between px-2.5 pb-2">
          <span className="font-mono text-[11px] text-white/90">
            {story.language}
          </span>
          <span className="font-mono text-[11px] text-secondary tabular-nums">
            {story.episodes.length} Eps
          </span>
        </div>
      </div>

      <div className="min-w-0">
        <h3 className="font-title text-[14px] font-semibold text-on-surface truncate group-hover:text-secondary transition-colors">
          {story.title}
        </h3>
        <p className="font-body text-[12px] text-on-surface-variant truncate">
          {story.nativeTitle ? `${story.nativeTitle} · ` : ""}
          {story.categoryLabel}
        </p>
      </div>
    </button>
  );
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results?: ArrayLike<ArrayLike<{ transcript?: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}
