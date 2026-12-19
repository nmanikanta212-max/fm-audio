import { useEffect, useRef, useState } from "react";
import { ChevronRight, Send, Sparkles } from "lucide-react";
import type { ChatMessage, Story } from "../types";

const QUICK_PROMPTS = [
  "Top Telugu thriller series",
  "Best Telugu romance audio dramas",
  "How do I unlock episodes with coins?",
];

interface AIGuideViewProps {
  messages: ChatMessage[];
  stories: Story[];
  coinBalance: number;
  activeLanguageName: string;
  onAddMessage: (msg: ChatMessage) => void;
  onOpenSeries: (storyId: string) => void;
}

export function AIGuideView({
  messages,
  stories,
  coinBalance,
  activeLanguageName,
  onAddMessage,
  onOpenSeries,
}: AIGuideViewProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, loading]);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
      createdAt: Date.now(),
    };

    const historyPayload = messages
      .filter((m) => !m.isError)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    onAddMessage(userMsg);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/ai-guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          coinBalance,
          activeLanguage: activeLanguageName,
          stories: stories.map((s) => {
            const lastEp = s.episodes[s.episodes.length - 1];
            return {
              id: s.id,
              title: s.title,
              category: s.categoryLabel,
              language: s.language,
              episodeCount: s.episodes.length,
              latestEpisode: lastEp
                ? `Ep ${lastEp.number}: ${lastEp.title} (${lastEp.durationMin} min)`
                : undefined,
              synopsis: s.synopsis,
            };
          }),
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        recommendedStoryIds?: string[];
        error?: string;
      };

      if (!response.ok) {
        onAddMessage({
          id: `err-${Date.now()}`,
          role: "assistant",
          text: data.error || "Unable to reach the AI Story Guide right now. Please try again.",
          isError: true,
          createdAt: Date.now(),
        });
        return;
      }

      onAddMessage({
        id: `ai-${Date.now()}`,
        role: "assistant",
        text: data.reply || "Here are ongoing series that match what you're looking for.",
        recommendedStoryIds: Array.isArray(data.recommendedStoryIds)
          ? data.recommendedStoryIds
          : [],
        createdAt: Date.now(),
      });
    } catch {
      onAddMessage({
        id: `err-${Date.now()}`,
        role: "assistant",
        text: "Network error while contacting the AI Story Guide. Please check your connection and try again.",
        isError: true,
        createdAt: Date.now(),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <section className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="font-headline text-[28px] lg:text-[32px] font-bold text-on-surface leading-tight tracking-tight">
            AI Story Guide
          </h1>
        </div>
        <p className="font-body text-[14px] text-on-surface-variant leading-relaxed">
          Discover ongoing stories with limitless episodes — each episode runs 10–14 minutes.
        </p>
      </section>

      {/* Quick Prompt Chips */}
      <section aria-label="Suggested questions" className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((prompt, idx) => (
          <button
            key={prompt}
            type="button"
            disabled={loading}
            onClick={() => void sendPrompt(prompt)}
            className={`px-4 py-2 min-h-[36px] rounded-full bg-surface-container-high border border-outline-variant font-label text-[13px] hover:bg-surface-bright transition-colors duration-100 cursor-pointer disabled:opacity-50 ${
              idx === 0 ? "text-secondary" : "text-on-surface"
            }`}
          >
            {prompt}
          </button>
        ))}
      </section>

      {/* Conversation Thread */}
      <section aria-label="AI conversation" className="flex flex-col gap-4">
        {messages.map((msg) => {
          if (msg.role === "user") {
            return (
              <div
                key={msg.id}
                className="self-end max-w-[85%] px-4 py-3 rounded-lg bg-primary-container text-on-primary-container"
              >
                <p className="font-body text-[14px] leading-relaxed whitespace-pre-wrap">
                  {msg.text}
                </p>
              </div>
            );
          }

          const recommended = (msg.recommendedStoryIds ?? [])
            .map((id) => stories.find((s) => s.id === id))
            .filter((s): s is Story => Boolean(s));

          return (
            <div
              key={msg.id}
              className={`self-start w-full flex flex-col gap-3 p-4 rounded-lg border ${
                msg.isError
                  ? "bg-error-container/30 border-error/50 text-error"
                  : "bg-surface-container border-outline-variant text-on-surface"
              }`}
            >
              <div
                className={`flex items-center gap-1.5 ${
                  msg.isError ? "text-error" : "text-secondary"
                }`}
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-[12px]">FM AI Guide</span>
              </div>

              <p className="font-body text-[14px] leading-relaxed whitespace-pre-wrap">
                {msg.text}
              </p>

              {recommended.length > 0 ? (
                <div className="flex flex-col gap-2 pt-0.5">
                  {recommended.map((story) => (
                    <button
                      key={story.id}
                      type="button"
                      onClick={() => onOpenSeries(story.id)}
                      className="w-full flex items-center justify-between gap-3 p-3 rounded-md bg-surface-container-high border border-outline-variant hover:bg-surface-bright transition-colors text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="font-title text-[16px] font-semibold text-on-surface truncate">
                          {story.title}
                        </p>
                        <p className="font-body text-[12px] text-on-surface-variant">
                          {story.categoryLabel} · {story.episodes.length} Eps · 10–14 min/ep ·{" "}
                          {story.language}
                        </p>
                      </div>
                      <span className="shrink-0 inline-flex items-center gap-1 text-secondary font-label text-[12px]">
                        <span>Episodes</span>
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}

        {loading ? (
          <div className="self-start w-full flex flex-col gap-2 p-4 rounded-lg bg-surface-container border border-outline-variant">
            <div className="flex items-center gap-1.5 text-secondary">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-[12px]">FM AI Guide</span>
            </div>
            <p className="font-body text-[14px] text-on-surface-variant">
              Searching the Global FM catalog...
            </p>
          </div>
        ) : null}

        <div ref={bottomRef} />
      </section>

      {/* Ask AI Input Bar */}
      <section aria-label="Ask AI" className="pt-1">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendPrompt(input);
          }}
          className="flex items-center gap-2 p-1.5 rounded-full bg-surface-container-low border border-outline-variant focus-within:border-secondary focus-within:ring-1 focus-within:ring-secondary transition-colors"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask AI for stories, episodes, or languages..."
            className="flex-1 bg-transparent border-0 px-4 py-2 min-h-[40px] text-[14px] text-on-surface placeholder:text-outline focus:ring-0 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send question"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container hover:opacity-90 disabled:opacity-50 shrink-0 transition-opacity cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </section>
    </div>
  );
}
