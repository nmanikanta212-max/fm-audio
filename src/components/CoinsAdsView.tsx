import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Headphones,
  Megaphone,
  PlayCircle,
  Tv,
  X,
} from "lucide-react";
import { audioEngine } from "../lib/audioEngine";
import type { CoinActivityItem } from "../types";

interface AdOffer {
  id: "video" | "audio";
  title: string;
  reward: number;
  durationSec: number;
  sponsorLabel: string;
  blurb: string;
}

const AD_OFFERS: Record<"video" | "audio", AdOffer> = {
  video: {
    id: "video",
    title: "15s Video Ad",
    reward: 25,
    durationSec: 5,
    sponsorLabel: "Nordic Wave Audio Gear",
    blurb: "Studio-tuned open-back headphones crafted for late-night storytelling.",
  },
  audio: {
    id: "audio",
    title: "Audio Sponsor Spot",
    reward: 50,
    durationSec: 8,
    sponsorLabel: "Jinbocho Coffee Roasters",
    blurb: "Single-origin pour-over roasted weekly in Tokyo and delivered worldwide.",
  },
};

interface CoinsAdsViewProps {
  coinBalance: number;
  activity: CoinActivityItem[];
  onEarnCoins: (amount: number, sourceTitle: string) => void;
}

export function CoinsAdsView({ coinBalance, activity, onEarnCoins }: CoinsAdsViewProps) {
  const [activeAd, setActiveAd] = useState<AdOffer | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [adCompleted, setAdCompleted] = useState(false);

  const rewardedForRunRef = useRef(false);

  useEffect(() => {
    if (!activeAd || adCompleted) return;
    if (secondsLeft <= 0) {
      if (!rewardedForRunRef.current) {
        rewardedForRunRef.current = true;
        setAdCompleted(true);
        onEarnCoins(
          activeAd.reward,
          activeAd.id === "video" ? "Video Ad Reward" : "Sponsor Audio Spot"
        );
        audioEngine.playRewardChime();
      }
      return;
    }
    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [activeAd, secondsLeft, adCompleted, onEarnCoins]);

  useEffect(() => {
    if (!activeAd) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        setActiveAd(null);
        setAdCompleted(false);
        setSecondsLeft(0);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeAd]);

  const startAd = (offer: AdOffer) => {
    rewardedForRunRef.current = false;
    setActiveAd(offer);
    setSecondsLeft(offer.durationSec);
    setAdCompleted(false);
  };

  const closeAd = () => {
    setActiveAd(null);
    setAdCompleted(false);
    setSecondsLeft(0);
  };

  const progressPct = activeAd
    ? Math.min(100, ((activeAd.durationSec - secondsLeft) / activeAd.durationSec) * 100)
    : 0;

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      {/* Wallet Balance Hero */}
      <section
        aria-label="Coin balance"
        className="p-6 rounded-lg bg-surface-container border border-outline-variant flex flex-col gap-2.5"
      >
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span className="font-label text-[14px] text-on-surface-variant">
            Your Coin Wallet
          </span>
          <span className="px-3 py-1 rounded-full bg-success text-on-success font-label text-[12px] leading-none whitespace-nowrap">
            Unlimited Ads Active
          </span>
        </div>
        <div className="flex items-baseline gap-2.5">
          <span className="font-headline text-[36px] lg:text-[42px] font-bold text-amber-coin tabular-nums leading-none">
            {coinBalance.toLocaleString()}
          </span>
          <span className="font-title text-[16px] text-on-surface-variant">Coins</span>
        </div>
        <p className="font-body text-[14px] text-on-surface-variant leading-relaxed max-w-xl">
          Unlock early-access episodes or tip your favorite global storytellers. Earn anytime with zero daily limits.
        </p>
      </section>

      {/* Unlimited Ads System */}
      <section aria-label="Watch ads to earn coins" className="flex flex-col gap-3">
        <h2 className="font-headline text-[22px] font-semibold text-on-surface">
          Earn Unlimited Coins
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <article className="flex flex-col justify-between gap-4 p-4 rounded-lg bg-surface-container-low border border-outline-variant">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-surface-container-high text-amber-coin flex items-center justify-center shrink-0">
                  <Tv className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-title text-[16px] font-semibold text-on-surface truncate">
                    Watch 15s Video Ad
                  </h3>
                  <p className="font-body text-[12px] text-on-surface-variant">
                    No daily limit · Instant credit
                  </p>
                </div>
              </div>
              <span className="shrink-0 px-2.5 py-1 rounded-full bg-amber-coin text-on-amber-coin font-mono text-[13px] font-medium tabular-nums">
                +25
              </span>
            </div>
            <button
              type="button"
              onClick={() => startAd(AD_OFFERS.video)}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-full bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary transition-colors duration-100 cursor-pointer"
            >
              <PlayCircle className="w-5 h-5" aria-hidden="true" />
              <span className="font-label text-[14px]">Watch Ad (+25 Coins)</span>
            </button>
          </article>

          <article className="flex flex-col justify-between gap-4 p-4 rounded-lg bg-surface-container-low border border-outline-variant">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-surface-container-high text-secondary flex items-center justify-center shrink-0">
                  <Megaphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-title text-[16px] font-semibold text-on-surface truncate">
                    Audio Sponsor Spot
                  </h3>
                  <p className="font-body text-[12px] text-on-surface-variant">
                    Listen 30s · Unlimited repeats
                  </p>
                </div>
              </div>
              <span className="shrink-0 px-2.5 py-1 rounded-full bg-amber-coin text-on-amber-coin font-mono text-[13px] font-medium tabular-nums">
                +50
              </span>
            </div>
            <button
              type="button"
              onClick={() => startAd(AD_OFFERS.audio)}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-full bg-surface-container-high text-on-surface border border-outline-variant hover:bg-surface-bright transition-colors duration-100 cursor-pointer"
            >
              <Headphones className="w-5 h-5" aria-hidden="true" />
              <span className="font-label text-[14px]">Listen Spot (+50 Coins)</span>
            </button>
          </article>
        </div>
      </section>

      {/* Recent Coin Activity */}
      <section aria-label="Coin activity" className="flex flex-col gap-3">
        <h2 className="font-headline text-[22px] font-semibold text-on-surface">
          Recent Activity
        </h2>
        <div className="flex flex-col gap-2">
          {activity.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 p-3.5 rounded-md bg-surface-container border border-outline-variant"
            >
              <div className="min-w-0">
                <p className="font-title text-[16px] font-semibold text-on-surface truncate">
                  {item.title}
                </p>
                <p className="font-body text-[12px] text-on-surface-variant">
                  {item.subtitle}
                </p>
              </div>
              <span
                className={`shrink-0 font-mono text-[13px] font-medium tabular-nums ${
                  item.amount >= 0 ? "text-amber-coin" : "text-on-surface-variant"
                }`}
              >
                {item.amount >= 0 ? `+${item.amount}` : item.amount}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Ad Playback Reward Modal */}
      {activeAd ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeAd.title}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-surface-container border border-outline-variant p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <span className="font-label text-[12px] text-secondary">
                {activeAd.id === "video" ? "Sponsor Video Preview" : "Audio Sponsor Spot"}
              </span>
              <button
                type="button"
                onClick={closeAd}
                aria-label="Close ad preview"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-high text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 rounded-xl bg-surface-container-lowest border border-outline-variant flex flex-col items-center text-center gap-3">
              {adCompleted ? (
                <div className="w-12 h-12 rounded-full bg-success/20 text-success flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-full bg-amber-coin/15 text-amber-coin flex items-center justify-center">
                  {activeAd.id === "video" ? (
                    <Tv className="w-6 h-6" aria-hidden="true" />
                  ) : (
                    <Headphones className="w-6 h-6" aria-hidden="true" />
                  )}
                </div>
              )}

              <div>
                <h3 className="font-headline text-[20px] font-semibold text-on-surface">
                  {adCompleted ? `+${activeAd.reward} Coins Credited!` : activeAd.sponsorLabel}
                </h3>
                <p className="font-body text-[14px] text-on-surface-variant mt-1 leading-relaxed">
                  {adCompleted
                    ? "Reward added to your wallet. No daily cap — watch another anytime."
                    : activeAd.blurb}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                <div
                  className={`h-full transition-[width] duration-700 ${
                    adCompleted ? "bg-success" : "bg-amber-coin"
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between font-mono text-[12px] text-on-surface-variant tabular-nums">
                <span>{adCompleted ? "Complete" : `Reward in ${secondsLeft}s`}</span>
                <span className="text-amber-coin">+{activeAd.reward} coins</span>
              </div>
            </div>

            {adCompleted ? (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => startAd(activeAd)}
                  className="flex-1 py-2.5 min-h-[44px] rounded-full bg-amber-coin text-on-amber-coin font-label text-[14px] hover:opacity-90 cursor-pointer"
                >
                  Watch Another (+{activeAd.reward})
                </button>
                <button
                  type="button"
                  onClick={closeAd}
                  className="px-5 py-2.5 min-h-[44px] rounded-full bg-surface-container-high text-on-surface border border-outline-variant font-label text-[14px] hover:bg-surface-bright cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <p className="font-body text-[12px] text-on-surface-variant text-center">
                Wait for the countdown to finish to claim your reward.
              </p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
