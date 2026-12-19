export type TabId = "home" | "ai-guide" | "coins" | "add-story" | "menu";

export type StoryCategoryKey =
  | "all"
  | "telugu"
  | "thriller"
  | "romance"
  | "fantasy"
  | "scifi"
  | "slice"
  | "history"
  | "crime"
  | "growth"
  | "global";

export type SoundscapeId = "reykjavik" | "tokyo" | "cairo" | "orbital" | "custom";

export interface Episode {
  id: string;
  storyId: string;
  number: number;
  title: string;
  durationMin: number; // Always 10–14 min per episode
  synopsis: string;
  chapterNotes?: string[];
  locked?: boolean;
  unlockCost?: number;
  audioObjectUrl?: string;
  audioFileName?: string;
  isNew?: boolean;
  createdAt?: number;
}

export interface Story {
  id: string;
  title: string;
  nativeTitle?: string;
  categoryKey: Exclude<StoryCategoryKey, "all" | "telugu" | "global">;
  categoryLabel: string;
  language: string;
  synopsis: string;
  coverUrl: string;
  featured?: boolean;
  topRank?: number;
  isNew?: boolean;
  ongoing?: boolean;
  soundscape: SoundscapeId;
  creator: string;
  episodes: Episode[];
  createdAt?: number;
}

export interface CoinActivityItem {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  timestamp: number;
}

export interface ListeningHistoryEntry {
  storyId: string;
  episodeId: string;
  positionSec: number;
  durationSec: number;
  completed: boolean;
  updatedAt: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  recommendedStoryIds?: string[];
  isError?: boolean;
  createdAt: number;
}

export interface UserProfile {
  id: string;
  name: string;
  initials: string;
  email: string;
  memberId: string;
  syncDevice: string;
}

export interface LanguageOption {
  code: string;
  label: string;
  englishName: string;
  featured?: boolean;
}
