import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { CheckCircle2, Mic, Play, Square, Upload } from "lucide-react";
import {
  CATEGORY_OPTIONS,
  GLOBAL_LANGUAGES,
  STORY_ART,
  formatEpisodeTag,
  formatTime,
} from "../data/stories";
import type { Episode, Story, StoryCategoryKey } from "../types";

const DURATION_CHOICES = [10, 11, 12, 13, 14];

type PublishMode = "new-series" | "add-episode";

interface AddStoryViewProps {
  stories: Story[];
  initialMode: PublishMode;
  preselectedStoryId: string | null;
  creatorName: string;
  onPublishNewSeries: (story: Story) => void;
  onPublishEpisode: (storyId: string, episode: Episode) => void;
  onPlayEpisode: (story: Story, episode: Episode) => void;
  onOpenSeries: (storyId: string) => void;
  onNotify: (msg: string, tone?: "info" | "success" | "amber") => void;
}

export function AddStoryView({
  stories,
  initialMode,
  preselectedStoryId,
  creatorName,
  onPublishNewSeries,
  onPublishEpisode,
  onPlayEpisode,
  onOpenSeries,
  onNotify,
}: AddStoryViewProps) {
  const [mode, setMode] = useState<PublishMode>(initialMode);
  const [targetStoryId, setTargetStoryId] = useState<string>(
    preselectedStoryId || stories[0]?.id || ""
  );

  // Sync when user clicks "+ Add Episode" from a series drawer
  useEffect(() => {
    setMode(initialMode);
    if (preselectedStoryId) {
      setTargetStoryId(preselectedStoryId);
    }
  }, [initialMode, preselectedStoryId]);

  const [seriesTitle, setSeriesTitle] = useState("");
  const [episodeTitle, setEpisodeTitle] = useState("");
  const [categoryKey, setCategoryKey] = useState<
    Exclude<StoryCategoryKey, "all" | "telugu" | "global">
  >("thriller");
  const [language, setLanguage] = useState("Telugu");
  const [durationMin, setDurationMin] = useState(12);
  const [synopsis, setSynopsis] = useState("");
  const [earlyAccess, setEarlyAccess] = useState(false);

  const [audioFileName, setAudioFileName] = useState<string | null>(null);
  const [audioObjectUrl, setAudioObjectUrl] = useState<string | undefined>(undefined);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const [publishedInfo, setPublishedInfo] = useState<{
    story: Story;
    episode: Episode;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordStreamRef = useRef<MediaStream | null>(null);
  const recordStartRef = useRef<number>(0);
  const chunksRef = useRef<Blob[]>([]);
  const previewUrlRef = useRef<string | undefined>(undefined);
  const publishedUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    previewUrlRef.current = audioObjectUrl;
  }, [audioObjectUrl]);

  useEffect(() => {
    const publishedSet = publishedUrlsRef.current;
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      }
      recordStreamRef.current?.getTracks().forEach((track) => track.stop());
      recordStreamRef.current = null;
      const pendingUrl = previewUrlRef.current;
      if (pendingUrl && !publishedSet.has(pendingUrl)) {
        URL.revokeObjectURL(pendingUrl);
      }
    };
  }, []);

  const selectedSeries = useMemo(
    () => stories.find((s) => s.id === targetStoryId) ?? stories[0],
    [stories, targetStoryId]
  );

  const nextEpisodeNumber = useMemo(() => {
    if (!selectedSeries || selectedSeries.episodes.length === 0) return 1;
    return Math.max(...selectedSeries.episodes.map((e) => e.number)) + 1;
  }, [selectedSeries]);

  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => {
      setRecordSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (audioObjectUrl && !publishedUrlsRef.current.has(audioObjectUrl)) {
      URL.revokeObjectURL(audioObjectUrl);
    }
    const url = URL.createObjectURL(file);
    setAudioFileName(file.name);
    setAudioObjectUrl(url);
    setPublishedInfo(null);
    onNotify(`Attached "${file.name}"`);
  };

  const toggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      onNotify("Microphone recording isn't available here. Upload an audio file instead.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordStreamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const elapsedSec = Math.max(
          1,
          Math.round((Date.now() - recordStartRef.current) / 1000)
        );
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAudioObjectUrl((prev) => {
          if (prev && !publishedUrlsRef.current.has(prev)) {
            URL.revokeObjectURL(prev);
          }
          return url;
        });
        setAudioFileName(`Voice recording (${formatTime(elapsedSec)})`);
        stream.getTracks().forEach((track) => track.stop());
        recordStreamRef.current = null;
      };

      recordStartRef.current = Date.now();
      setRecordSeconds(0);
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      onNotify("Microphone permission denied. You can still upload an audio file or publish a draft.");
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (mode === "add-episode") {
      if (!selectedSeries) return;
      const cleanEpTitle = episodeTitle.trim() || `Episode ${nextEpisodeNumber}`;
      const ep: Episode = {
        id: `${selectedSeries.id}-ep-${Date.now()}`,
        storyId: selectedSeries.id,
        number: nextEpisodeNumber,
        title: cleanEpTitle,
        durationMin,
        synopsis:
          synopsis.trim() ||
          `Part ${nextEpisodeNumber} of ${selectedSeries.title} (${durationMin} min).`,
        locked: earlyAccess,
        unlockCost: earlyAccess ? 40 : undefined,
        audioObjectUrl,
        audioFileName: audioFileName ?? undefined,
        isNew: true,
        chapterNotes: [
          `00:00 — Opening of ${formatEpisodeTag(nextEpisodeNumber)}`,
          `04:00 — Key scene · ${selectedSeries.categoryLabel}`,
          `08:30 — Closing cliffhanger`,
        ],
        createdAt: Date.now(),
      };

      onPublishEpisode(selectedSeries.id, ep);
      setPublishedInfo({
        story: { ...selectedSeries, episodes: [...selectedSeries.episodes, ep] },
        episode: ep,
      });
      setEpisodeTitle("");
      setSynopsis("");
      setEarlyAccess(false);
    } else {
      const cleanTitle = seriesTitle.trim();
      if (!cleanTitle) return;
      const cleanEpTitle = episodeTitle.trim() || "Opening Episode";
      const categoryMeta =
        CATEGORY_OPTIONS.find((c) => c.key === categoryKey) ?? CATEGORY_OPTIONS[0];

      const coverByCategory: Record<
        Exclude<StoryCategoryKey, "all" | "telugu" | "global">,
        string
      > = {
        thriller: STORY_ART.charminar,
        romance: STORY_ART.godavari,
        fantasy: STORY_ART.rudraVamsam,
        scifi: STORY_ART.kalaChakra,
        slice: STORY_ART.tokyoRain,
        history: STORY_ART.cairoClock,
        crime: STORY_ART.araku,
        growth: STORY_ART.hitecLove,
      };

      const storyId = `user-story-${Date.now()}`;
      const firstEpisode: Episode = {
        id: `${storyId}-ep01`,
        storyId,
        number: 1,
        title: cleanEpTitle,
        durationMin,
        synopsis:
          synopsis.trim() ||
          `Opening ${durationMin}-minute episode of ${cleanTitle}.`,
        audioObjectUrl,
        audioFileName: audioFileName ?? undefined,
        isNew: true,
        chapterNotes: [
          `00:00 — Opening narration in ${language}`,
          `04:00 — Rising scene · ${categoryMeta.label}`,
          `08:30 — Setup for Episode 02`,
        ],
        createdAt: Date.now(),
      };

      const newStory: Story = {
        id: storyId,
        title: cleanTitle,
        categoryKey: categoryMeta.key,
        categoryLabel: categoryMeta.label,
        language,
        synopsis:
          synopsis.trim() ||
          `An ongoing ${categoryMeta.label.toLowerCase()} series by ${creatorName} with limitless 10–14 minute episodes.`,
        coverUrl: coverByCategory[categoryMeta.key],
        isNew: true,
        ongoing: true,
        soundscape: "custom",
        creator: creatorName,
        episodes: [firstEpisode],
        createdAt: Date.now(),
      };

      onPublishNewSeries(newStory);
      setPublishedInfo({ story: newStory, episode: firstEpisode });
      setSeriesTitle("");
      setEpisodeTitle("");
      setSynopsis("");
    }

    if (audioObjectUrl) {
      publishedUrlsRef.current.add(audioObjectUrl);
    }
    setAudioFileName(null);
    setAudioObjectUrl(undefined);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <section className="flex flex-col gap-1.5">
        <h1 className="font-headline text-[28px] lg:text-[32px] font-bold text-on-surface leading-tight tracking-tight">
          {mode === "add-episode" ? "Add Episode" : "Add Your Story"}
        </h1>
        <p className="font-body text-[14px] text-on-surface-variant leading-relaxed">
          Start a new ongoing series or add limitless episodes to an existing story — each episode runs 10–14 minutes.
        </p>
      </section>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Creator mode"
        className="grid grid-cols-2 gap-1 p-1 rounded-full bg-surface-container-low border border-outline-variant"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "new-series"}
          onClick={() => {
            setMode("new-series");
            setPublishedInfo(null);
          }}
          className={`py-2 min-h-[40px] rounded-full font-label text-[14px] transition-colors cursor-pointer whitespace-nowrap ${
            mode === "new-series"
              ? "bg-primary-container text-on-primary-container"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          New Story Series
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === "add-episode"}
          onClick={() => {
            setMode("add-episode");
            setPublishedInfo(null);
          }}
          className={`py-2 min-h-[40px] rounded-full font-label text-[14px] transition-colors cursor-pointer whitespace-nowrap ${
            mode === "add-episode"
              ? "bg-primary-container text-on-primary-container"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          Add Episode (Limitless)
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Audio Upload Box */}
        <div className="p-6 rounded-lg bg-surface-container border border-dashed border-outline flex flex-col items-center justify-center text-center gap-3">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center ${
              isRecording
                ? "bg-tertiary-container text-on-tertiary-container"
                : "bg-surface-container-high text-secondary"
            }`}
          >
            <Mic className="w-6 h-6" aria-hidden="true" />
          </div>

          <div>
            <p className="font-title text-[16px] font-semibold text-on-surface">
              {isRecording
                ? `Recording ${formatTime(recordSeconds)}`
                : audioFileName
                ? audioFileName
                : "Upload or Record Episode Audio"}
            </p>
            <p className="font-body text-[12px] text-on-surface-variant mt-0.5">
              MP3, WAV, or M4A · 10–14 min per episode
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,.mp3,.wav,.m4a"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 min-h-[40px] rounded-full bg-surface-container-high text-on-surface border border-outline-variant font-label text-[14px] hover:bg-surface-bright transition-colors cursor-pointer"
            >
              Select Audio File
            </button>

            <button
              type="button"
              onClick={() => void toggleRecording()}
              className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full font-label text-[14px] transition-colors cursor-pointer ${
                isRecording
                  ? "bg-tertiary-container text-on-tertiary-container hover:opacity-90"
                  : "bg-surface-container-low text-secondary border border-outline-variant hover:bg-surface-container-high"
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" aria-hidden="true" />
                  <span>Record</span>
                </>
              )}
            </button>
          </div>

          {audioObjectUrl && !isRecording ? (
            <audio
              controls
              src={audioObjectUrl}
              className="w-full max-w-sm mt-1 h-9"
              aria-label="Preview attached audio"
            />
          ) : null}
        </div>

        {mode === "add-episode" ? (
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[14px] text-on-surface">
              Select story series (publishing {formatEpisodeTag(nextEpisodeNumber)})
            </span>
            <select
              value={targetStoryId}
              onChange={(e) => {
                setTargetStoryId(e.target.value);
                if (publishedInfo) setPublishedInfo(null);
              }}
              className="w-full px-3 py-2.5 min-h-[44px] rounded-md bg-surface-container-lowest text-on-surface border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-[14px]"
            >
              {stories.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title} ({s.episodes.length} eps · {s.language})
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[14px] text-on-surface">Story series title</span>
            <input
              type="text"
              value={seriesTitle}
              onChange={(e) => {
                setSeriesTitle(e.target.value);
                if (publishedInfo) setPublishedInfo(null);
              }}
              placeholder="e.g., Echoes of Lisbon"
              required
              className="w-full px-4 py-2.5 min-h-[44px] rounded-md bg-surface-container-lowest text-on-surface placeholder:text-outline border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-[14px]"
            />
          </label>
        )}

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-[14px] text-on-surface">
            {mode === "add-episode"
              ? `${formatEpisodeTag(nextEpisodeNumber)} title`
              : "Ep 01 title"}
          </span>
          <input
            type="text"
            value={episodeTitle}
            onChange={(e) => {
              setEpisodeTitle(e.target.value);
              if (publishedInfo) setPublishedInfo(null);
            }}
            placeholder={
              mode === "add-episode"
                ? "e.g., Voices From the North Pier"
                : "e.g., First Signal at Dusk"
            }
            required={mode === "add-episode"}
            className="w-full px-4 py-2.5 min-h-[44px] rounded-md bg-surface-container-lowest text-on-surface placeholder:text-outline border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-[14px]"
          />
        </label>

        {mode === "new-series" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[14px] text-on-surface">Category</span>
              <select
                value={categoryKey}
                onChange={(e) =>
                  setCategoryKey(
                    e.target.value as Exclude<StoryCategoryKey, "all" | "telugu" | "global">
                  )
                }
                className="w-full px-3 py-2.5 min-h-[44px] rounded-md bg-surface-container-lowest text-on-surface border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-[14px]"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat.key} value={cat.key}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[14px] text-on-surface">Language</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[44px] rounded-md bg-surface-container-lowest text-on-surface border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-[14px]"
              >
                {GLOBAL_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.englishName}>
                    {lang.englishName} ({lang.label})
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : null}

        {/* Episode Running Time Duration (10-14 min) */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-[14px] text-on-surface">
            Episode duration (10–14 min per episode)
          </span>
          <div className="grid grid-cols-5 gap-2">
            {DURATION_CHOICES.map((min) => {
              const active = durationMin === min;
              return (
                <button
                  key={min}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDurationMin(min)}
                  className={`px-2 py-2 min-h-[40px] rounded-full font-mono text-[13px] font-medium tabular-nums transition-colors duration-100 cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-primary-container text-on-primary-container"
                      : "bg-surface-container-high text-on-surface-variant border border-outline-variant hover:bg-surface-bright hover:text-on-surface"
                  }`}
                >
                  {min}m
                </button>
              );
            })}
          </div>
        </div>

        {mode === "add-episode" ? (
          <label className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-surface-container border border-outline-variant cursor-pointer">
            <div>
              <span className="font-title text-[14px] text-on-surface block">
                Early-access episode (40 coins)
              </span>
              <span className="font-body text-[12px] text-on-surface-variant">
                Listeners can unlock immediately with coins earned from ads.
              </span>
            </div>
            <input
              type="checkbox"
              checked={earlyAccess}
              onChange={(e) => setEarlyAccess(e.target.checked)}
              className="w-5 h-5 accent-[#5B4BFF] rounded cursor-pointer shrink-0"
            />
          </label>
        ) : null}

        {/* Synopsis */}
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-[14px] text-on-surface">
            {mode === "add-episode" ? "Episode synopsis" : "Series synopsis"}
          </span>
          <textarea
            rows={3}
            value={synopsis}
            onChange={(e) => setSynopsis(e.target.value)}
            placeholder={
              mode === "add-episode"
                ? "What happens in this episode?"
                : "Introduce your ongoing story series..."
            }
            className="w-full px-4 py-2.5 rounded-md bg-surface-container-lowest text-on-surface placeholder:text-outline border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none text-[14px] resize-y"
          />
        </label>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-full bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary transition-colors duration-100 cursor-pointer"
        >
          <Upload className="w-5 h-5" aria-hidden="true" />
          <span className="font-label text-[14px]">
            {mode === "add-episode"
              ? `Publish ${formatEpisodeTag(nextEpisodeNumber)}`
              : "Publish Story & Ep 01"}
          </span>
        </button>

        {publishedInfo ? (
          <div className="p-4 rounded-lg bg-success/15 border border-success/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-title text-[14px] text-success">
                  {formatEpisodeTag(publishedInfo.episode.number)} published!
                </p>
                <p className="font-body text-[13px] text-on-surface-variant">
                  "{publishedInfo.episode.title}" ({publishedInfo.episode.durationMin} min) is now inside{" "}
                  {publishedInfo.story.title}.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenSeries(publishedInfo.story.id)}
                className="px-3.5 py-2 min-h-[38px] rounded-full bg-surface-container-high text-on-surface border border-outline-variant font-label text-[13px] cursor-pointer"
              >
                Series
              </button>
              <button
                type="button"
                onClick={() => onPlayEpisode(publishedInfo.story, publishedInfo.episode)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[38px] rounded-full bg-success text-on-success font-label text-[13px] cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>Play</span>
              </button>
            </div>
          </div>
        ) : null}
      </form>
    </div>
  );
}
