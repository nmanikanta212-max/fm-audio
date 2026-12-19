import type {
  ChatMessage,
  CoinActivityItem,
  Episode,
  LanguageOption,
  ListeningHistoryEntry,
  Story,
  StoryCategoryKey,
  UserProfile,
} from "../types";

export const APP_LOGO_URL = "/src/assets/images/fm_audio_logo_1797659612947.jpg";

export const STORY_ART = {
  midnightSignals: "/src/assets/images/story_midnight_signals_1797659612276.jpg",
  tokyoRain: "/src/assets/images/story_tokyo_rain_1797659611980.jpg",
  cairoClock: "/src/assets/images/story_cairo_clock_1797659611950.jpg",
  orbitalStation: "/src/assets/images/story_orbital_station_1797659613765.jpg",
  charminar: "/src/assets/images/telugu_charminar_shadows_1797660283287.jpg",
  godavari: "/src/assets/images/telugu_godavari_kathalu_1797660283245.jpg",
  araku: "/src/assets/images/telugu_araku_malli_1797660284177.jpg",
  rudraVamsam: "/src/assets/images/telugu_rudra_vamsam_1797660285006.jpg",
  hitecLove: "/src/assets/images/telugu_hitec_love_1797660284505.jpg",
  kalaChakra: "/src/assets/images/telugu_kala_chakra_1797660285294.jpg",
} as const;

function buildEpisodes(
  storyId: string,
  prefix: string,
  defs: Array<{ title: string; min: number; synopsis: string; notes?: string[]; isNew?: boolean }>,
  freeCount: number,
  unlockCost = 40
): Episode[] {
  return defs.map((def, idx) => {
    const number = idx + 1;
    const locked = number > freeCount;
    return {
      id: `${prefix}-ep${String(number).padStart(2, "0")}`,
      storyId,
      number,
      title: def.title,
      durationMin: def.min,
      synopsis: def.synopsis,
      locked,
      unlockCost: locked ? unlockCost : undefined,
      isNew: def.isNew ?? number === defs.length,
      chapterNotes: def.notes ?? [
        `00:00 — Opening scene`,
        `04:20 — Key turning point`,
        `08:50 — Closing suspense`,
      ],
    };
  });
}

export const INITIAL_STORIES: Story[] = [
  // ── Flagship Telugu Series ──
  {
    id: "charminar-rahasyam",
    title: "Charminar Rahasyam",
    nativeTitle: "చార్మినార్ రహస్యం",
    categoryKey: "thriller",
    categoryLabel: "Thriller & Mystery",
    language: "Telugu",
    synopsis:
      "When an antique brass key vanishes from Laad Bazaar at midnight, Inspector Karthik uncovers a century-old secret linking four hidden chambers beneath Old Hyderabad.",
    coverUrl: STORY_ART.charminar,
    featured: true,
    topRank: 1,
    isNew: true,
    ongoing: true,
    soundscape: "reykjavik",
    creator: "Vamsi Krishna",
    episodes: buildEpisodes(
      "charminar-rahasyam",
      "cr",
      [
        {
          title: "Rain at Laad Bazaar",
          min: 11,
          synopsis: "A midnight call near the eastern minaret leads Karthik to an empty watch shop.",
          notes: ["00:00 — Midnight rain across Old City", "04:15 — Broken glass and missing ledger", "08:40 — The brass key imprint"],
        },
        {
          title: "The Unfinished Map",
          min: 12,
          synopsis: "Hidden ink lines on a 1912 parchment point directly beneath the stone courtyard.",
        },
        {
          title: "Midnight Bells",
          min: 13,
          synopsis: "An anonymous caller warns Karthik to stop searching before dawn breaks over Moosi.",
          isNew: true,
        },
        {
          title: "Shadow at Pathergatti",
          min: 12,
          synopsis: "A foot chase through shuttered arcades reveals someone else holds the second key.",
        },
        {
          title: "The Forgotten Archway",
          min: 14,
          synopsis: "Early access: beneath the perfume lane lies an untouched limestone stairwell.",
        },
        {
          title: "Echoes in the Vault",
          min: 11,
          synopsis: "Early access: lantern light uncovers seven sealed trunks stamped with royal seals.",
        },
        {
          title: "Whisper of the Nizam",
          min: 13,
          synopsis: "Early access: an archivist decodes the Urdu cipher left inside trunk three.",
        },
        {
          title: "Betrayal at Dawn",
          min: 12,
          synopsis: "Early access: someone inside the task force leaks the underground coordinates.",
        },
        {
          title: "The Fourth Key",
          min: 14,
          synopsis: "Early access: a museum curator hands over an heirloom necklace hiding a tiny blade.",
        },
        {
          title: "Monsoon Conspiracy",
          min: 12,
          synopsis: "Early access: heavy floods threaten to submerge the lower corridor forever.",
        },
        {
          title: "City of Mirrors",
          min: 11,
          synopsis: "Early access: clues lead from Old City to a quiet bungalow in Jubilee Hills.",
        },
        {
          title: "Final Chime",
          min: 14,
          synopsis: "Early access: the midnight clock strikes and the final vault door swings open.",
          isNew: true,
        },
      ],
      4
    ),
  },
  {
    id: "rudra-vamsam",
    title: "Rudra Vamsam",
    nativeTitle: "రుద్ర వంశం",
    categoryKey: "fantasy",
    categoryLabel: "Fantasy & Epic",
    language: "Telugu",
    synopsis:
      "An ancient stone seal awakens during a fierce storm in Warangal, drawing a reluctant historian into a battle between guardian bloodlines and forgotten gods.",
    coverUrl: STORY_ART.rudraVamsam,
    featured: true,
    topRank: 2,
    isNew: true,
    ongoing: true,
    soundscape: "cairo",
    creator: "Anirudh Varma",
    episodes: buildEpisodes(
      "rudra-vamsam",
      "rv",
      [
        {
          title: "Storm Over the Gate",
          min: 12,
          synopsis: "Lightning strikes an unexcavated pillar, igniting glowing Sanskrit runes across the fort.",
        },
        {
          title: "Bloodline of Ash",
          min: 13,
          synopsis: "Historian Arjun realizes the family amulet he wore since childhood matches the gate.",
        },
        {
          title: "The Hidden Sabha",
          min: 11,
          synopsis: "Elders gather beneath the banyan shrine to pronounce the awakening prophecy.",
          isNew: true,
        },
        {
          title: "Sword of Lightning",
          min: 14,
          synopsis: "Early access: crossing the subterranean river awakens the bronze sentinel.",
        },
        {
          title: "Oath of the Kakatiya",
          min: 12,
          synopsis: "Early access: visions reveal the true pact forged eight centuries ago.",
        },
        {
          title: "Shadow Ascendant",
          min: 13,
          synopsis: "Early access: a rival seeker claims the eastern seal inside the ruined citadel.",
        },
        {
          title: "Ashes & Thunder",
          min: 14,
          synopsis: "Early access: the temple drums sound at midnight without a single hand touching them.",
        },
        {
          title: "Gate of Three Realms",
          min: 12,
          synopsis: "Early access: Arjun faces the mirror guardian guarding the cosmic threshold.",
        },
        {
          title: "Crown of Fire",
          min: 13,
          synopsis: "Early access: ancient cavalry echoes thunder across the rain-swept plateau.",
        },
        {
          title: "Rise of Rudra",
          min: 14,
          synopsis: "Early access: the eclipse peaks as the first guardian seal breaks wide open.",
          isNew: true,
        },
      ],
      3
    ),
  },
  {
    id: "godavari-ala",
    title: "Godavari Ala",
    nativeTitle: "గోదావరి అల",
    categoryKey: "romance",
    categoryLabel: "Romance & Drama",
    language: "Telugu",
    synopsis:
      "Along the tranquil riverbanks of Rajahmundry, a radio singer and a boat builder reunite after seven monsoons to finish the melody they left behind.",
    coverUrl: STORY_ART.godavari,
    featured: true,
    topRank: 3,
    isNew: true,
    ongoing: true,
    soundscape: "tokyo",
    creator: "Sravani Reddy",
    episodes: buildEpisodes(
      "godavari-ala",
      "ga",
      [
        {
          title: "Lamps on the Water",
          min: 11,
          synopsis: "During Kartika twilight, hundreds of floating diyas drift past the wooden dock.",
        },
        {
          title: "Letters From Konaseema",
          min: 12,
          synopsis: "An unopened postcard returns to Meera's studio carrying familiar handwriting.",
        },
        {
          title: "Song of the Ferry",
          min: 13,
          synopsis: "A chance storm strands both travelers on an island grove of swaying palms.",
        },
        {
          title: "Old Coconut Grove",
          min: 10,
          synopsis: "Family memories resurface as they shelter under the lantern-lit veranda.",
        },
        {
          title: "Unspoken Promise",
          min: 14,
          synopsis: "Early access: Siddharth reveals why he left for Chennai without saying goodbye.",
        },
        {
          title: "Rains of August",
          min: 12,
          synopsis: "Early access: a village festival brings both families face to face again.",
        },
        {
          title: "The Cassette Tape",
          min: 11,
          synopsis: "Early access: Meera finds the original duet recorded under the old bridge.",
        },
        {
          title: "Golden Horizon",
          min: 13,
          synopsis: "Early access: dawn breaks over Papikondalu as old misunderstandings dissolve.",
        },
        {
          title: "Always by the River",
          min: 14,
          synopsis: "Early access: the final broadcast goes live across every town along the Godavari.",
        },
      ],
      4
    ),
  },
  {
    id: "araku-vennela",
    title: "Araku Vennela",
    nativeTitle: "అరకు వెన్నెల",
    categoryKey: "thriller",
    categoryLabel: "Suspense & Mystery",
    language: "Telugu",
    synopsis:
      "Every full moon in the misty coffee hills of Araku, the lights flicker on inside a locked hillside bungalow whose owner vanished twelve years ago.",
    coverUrl: STORY_ART.araku,
    topRank: 4,
    isNew: true,
    ongoing: true,
    soundscape: "reykjavik",
    creator: "Praneeth Rao",
    episodes: buildEpisodes(
      "araku-vennela",
      "av",
      [
        {
          title: "The Winding Fog Road",
          min: 11,
          synopsis: "Travel journalist Divya's car stalls on hairpin bend seven under thick silver mist.",
        },
        {
          title: "Estate No. 14",
          min: 12,
          synopsis: "Warm amber light beckons from a wooden cottage locals refuse to approach after dusk.",
        },
        {
          title: "The Caretaker's Diary",
          min: 13,
          synopsis: "A tea-stained ledger lists visitor names dated for next weekend.",
        },
        {
          title: "Whispers in the Pines",
          min: 12,
          synopsis: "Early access: footsteps circle the wooden porch while wind chimes stay frozen still.",
        },
        {
          title: "Borra Caves Secret",
          min: 14,
          synopsis: "Early access: a railway ticket stub leads deeper into the limestone cavern.",
        },
        {
          title: "The Missing Train",
          min: 11,
          synopsis: "Early access: an old stationmaster recalls the midnight whistle no map records.",
        },
        {
          title: "Moonlight Witness",
          min: 13,
          synopsis: "Early access: a faded photograph exposes the estate's hidden third heir.",
        },
        {
          title: "First Light in Valley",
          min: 14,
          synopsis: "Early access: dawn mist parts to reveal who actually kept the lantern burning.",
        },
      ],
      3
    ),
  },
  {
    id: "hitec-city-love",
    title: "Hitec City Love",
    nativeTitle: "హైటెక్ సిటీ లవ్",
    categoryKey: "romance",
    categoryLabel: "Modern Romance",
    language: "Telugu",
    synopsis:
      "Two ambitious product engineers trapped on a rainy rooftop café overlooking Hyderabad's glowing skyline turn one delayed cab ride into an unforgettable love story.",
    coverUrl: STORY_ART.hitecLove,
    topRank: 5,
    isNew: true,
    ongoing: true,
    soundscape: "tokyo",
    creator: "Nikhila Chowdary",
    episodes: buildEpisodes(
      "hitec-city-love",
      "hcl",
      [
        {
          title: "Two Umbrellas & Chai",
          min: 10,
          synopsis: "A sudden Madhapur downpour forces two strangers to share the last balcony table.",
        },
        {
          title: "Midnight Code Sprint",
          min: 12,
          synopsis: "They discover on Monday morning they're pitching against each other for the same grant.",
        },
        {
          title: "Necklace Road Drive",
          min: 11,
          synopsis: "A late-night drive around Hussain Sagar softens their rivalry into laughter.",
        },
        {
          title: "Coffee at Jubilee",
          min: 13,
          synopsis: "Rohan's surprise birthday plan hits an unexpected family phone call.",
        },
        {
          title: "Airport Departure Gate",
          min: 12,
          synopsis: "Early access: Ananya receives an offer in Bangalore the very week things get serious.",
        },
        {
          title: "Distance Calls",
          min: 11,
          synopsis: "Early access: Sunday voice notes keep the spark alive between two cities.",
        },
        {
          title: "Rainy Reunion",
          min: 14,
          synopsis: "Early access: returning to the exact rooftop table one year later.",
        },
        {
          title: "Skyline Promise",
          min: 12,
          synopsis: "Early access: fireworks brighten HITEC City as they choose the same future.",
        },
      ],
      4
    ),
  },
  {
    id: "kala-chakra",
    title: "Kala Chakra",
    nativeTitle: "కాల చక్రం",
    categoryKey: "fantasy",
    categoryLabel: "Fantasy & Sci-Fi",
    language: "Telugu",
    synopsis:
      "An astrophysicist discovers a floating brass astrolabe above an ancient temple tank that lets him relive any twelve-minute window from history—with dangerous consequences.",
    coverUrl: STORY_ART.kalaChakra,
    topRank: 6,
    isNew: true,
    ongoing: true,
    soundscape: "orbital",
    creator: "Siddharth Narayana",
    episodes: buildEpisodes(
      "kala-chakra",
      "kc",
      [
        {
          title: "The Celestial Dial",
          min: 12,
          synopsis: "During a lunar alignment, the water reflection stops moving and spins backward.",
        },
        {
          title: "Twelve Minutes Back",
          min: 13,
          synopsis: "Teja steps onto the stone steps and finds himself standing in 1968.",
        },
        {
          title: "The Butterfly Ripple",
          min: 11,
          synopsis: "Saving one stranger alters the skyline of present-day Amaravati overnight.",
        },
        {
          title: "Keeper of the Tank",
          min: 14,
          synopsis: "Early access: a blind temple musician reveals the three rules of the dial.",
        },
        {
          title: "Fractured Dawn",
          min: 12,
          synopsis: "Early access: two overlapping timelines collide inside the observatory.",
        },
        {
          title: "Starlight Archive",
          min: 13,
          synopsis: "Early access: tracing the brass markings to an astronomical treatise from Vijayanagara.",
        },
        {
          title: "Echoing Steps",
          min: 11,
          synopsis: "Early access: Teja meets an older version of himself warning him to stop.",
        },
        {
          title: "Paradox Storm",
          min: 14,
          synopsis: "Early access: electric cyan lightning seals the courtyard doors.",
        },
        {
          title: "Zero Hour",
          min: 12,
          synopsis: "Early access: choosing between restoring his past or saving the future.",
        },
        {
          title: "Beyond the Dial",
          min: 14,
          synopsis: "Early access: the final rotation opens an uncharted horizon.",
        },
      ],
      3
    ),
  },
  {
    id: "vizag-harbour",
    title: "Vizag Harbour",
    nativeTitle: "వైజాగ్ హార్బర్",
    categoryKey: "thriller",
    categoryLabel: "Crime Thriller",
    language: "Telugu",
    synopsis:
      "At Visakhapatnam's fogbound coast, a harbor pilot logs an unmarked container drifting silently past Dolphin's Nose with no crew aboard.",
    coverUrl: STORY_ART.midnightSignals,
    topRank: 7,
    ongoing: true,
    soundscape: "reykjavik",
    creator: "Ravi Kiran",
    episodes: buildEpisodes(
      "vizag-harbour",
      "vh",
      [
        {
          title: "Ghost Ship off RK Beach",
          min: 11,
          synopsis: "Radar goes blank at 02:14 as a rusted hull glides past the outer beacon.",
        },
        {
          title: "Container 09",
          min: 13,
          synopsis: "Inside the locked steel box sits a single ringing satellite phone.",
        },
        {
          title: "Rushikonda Witness",
          min: 12,
          synopsis: "A night fisherman captured something unexpected on his old phone camera.",
        },
        {
          title: "Saltwater Trail",
          min: 14,
          synopsis: "Early access: shipping manifests lead straight to an abandoned dock warehouse.",
        },
        {
          title: "Harbor Blackout",
          min: 11,
          synopsis: "Early access: power cuts across berth four just before the inspection team arrives.",
        },
        {
          title: "Deep Water Signal",
          min: 13,
          synopsis: "Early access: sonar picks up a second beacon echoing beneath the bay.",
        },
        {
          title: "Tide of Truth",
          min: 14,
          synopsis: "Early access: a dawn standoff reveals who really financed the voyage.",
        },
      ],
      3
    ),
  },
  {
    id: "deccan-diaries",
    title: "Deccan Diaries",
    nativeTitle: "డెక్కన్ డైరీస్",
    categoryKey: "history",
    categoryLabel: "History & Culture",
    language: "Telugu",
    synopsis:
      "Timeless Telugu stories inspired by Golconda poets, classic artisan workshops, and forgotten journeys across the historic Deccan plateau.",
    coverUrl: STORY_ART.cairoClock,
    ongoing: true,
    soundscape: "cairo",
    creator: "Lakshmi Prasad",
    episodes: buildEpisodes(
      "deccan-diaries",
      "dd",
      [
        {
          title: "The Golconda Jewel Maker",
          min: 11,
          synopsis: "An apprentice polishes a rare stone carrying stories from five kingdoms.",
        },
        {
          title: "Evening at Tank Bund",
          min: 12,
          synopsis: "Vintage cinema musicians reminisce about golden-era Telugu orchestras.",
        },
        {
          title: "Weavers of Pochampally",
          min: 10,
          synopsis: "Rhythmic handlooms weave coded patterns passed down for nine generations.",
        },
        {
          title: "The Brass Lamp Guild",
          min: 13,
          synopsis: "Early access: tracing temple lanterns forged during monsoon festivals.",
        },
        {
          title: "Court of Poets",
          min: 12,
          synopsis: "Early access: midnight verse battles that shaped classic Telugu literature.",
        },
        {
          title: "Echoes of Warangal",
          min: 14,
          synopsis: "Early access: stone carvers leave secret signatures on gateway arches.",
        },
      ],
      3
    ),
  },

  // ── Global Originals ──
  {
    id: "midnight-signals",
    title: "Midnight Signals",
    categoryKey: "scifi",
    categoryLabel: "Sci-Fi & Mystery",
    language: "English",
    synopsis:
      "A lone shortwave operator in Reykjavik intercepts a 1974 broadcast predicting tomorrow's storm—unfolding across limitless 10–14 minute episodes.",
    coverUrl: STORY_ART.midnightSignals,
    ongoing: true,
    soundscape: "reykjavik",
    creator: "Soren Halvorsen",
    episodes: buildEpisodes(
      "midnight-signals",
      "ms",
      [
        { title: "Carrier Wave on 7.145", min: 11, synopsis: "A routine midnight log catches a crystal-clear report from fifty years ago." },
        { title: "The Harbor Ledger", min: 12, synopsis: "Shipping archives reveal the callsign vanished during the 1974 equinox gale." },
        { title: "Echoes Below the Pier", min: 10, synopsis: "A retired telegraph clerk recognizes the announcer's cadence from her youth." },
        { title: "Tomorrow's Storm", min: 12, synopsis: "The broadcast names tonight's exact trawler hours before the gale arrives." },
        { title: "The Drift Buoy", min: 13, synopsis: "Early access: a rusted brass receiver buoy washes ashore at low tide." },
        { title: "Northern Repeaters", min: 14, synopsis: "Early access: tracing the relay leads north toward an unmanned lighthouse." },
      ],
      4
    ),
  },
  {
    id: "tokyo-rain-cafe",
    title: "Tokyo Rain Café",
    categoryKey: "slice",
    categoryLabel: "Slice of Life",
    language: "Japanese",
    synopsis:
      "Nightly vignettes inside a four-seat Jinbocho coffee bar where rain, vinyl records, and quiet conversations connect strangers.",
    coverUrl: STORY_ART.tokyoRain,
    ongoing: true,
    soundscape: "tokyo",
    creator: "Haruka Sato",
    episodes: buildEpisodes(
      "tokyo-rain-cafe",
      "trc",
      [
        { title: "First Pour After Midnight", min: 14, synopsis: "Two commuters duck out of the monsoon and discover a shared favorite pressing." },
        { title: "The Bookbinder's Cup", min: 11, synopsis: "A veteran bookbinder repairs a soaked diary while waiting for rain to lift." },
        { title: "Side B in October", min: 12, synopsis: "A departing chef leaves a secret vinyl track queued for next Friday." },
        { title: "Paper Lanterns at 2 AM", min: 13, synopsis: "Early access: during a power flicker, guests trade stories by candlelight." },
      ],
      3
    ),
  },
  {
    id: "cairo-clockmaker",
    title: "The Cairo Clockmaker",
    categoryKey: "history",
    categoryLabel: "History & Culture",
    language: "Arabic",
    synopsis:
      "Inside an heirloom workshop near Khan el-Khalili, every timepiece unlocks a forgotten chapter of Cairo's past.",
    coverUrl: STORY_ART.cairoClock,
    ongoing: true,
    soundscape: "cairo",
    creator: "Tariq Mansour",
    episodes: buildEpisodes(
      "cairo-clockmaker",
      "cc",
      [
        { title: "The Brass Astrolabe", min: 11, synopsis: "An apprentice restores a family pocket watch engraved with 1958 coordinates." },
        { title: "Ferryman's Chronometer", min: 13, synopsis: "A Nile captain's weathered deck watch reveals an old docking timetable." },
        { title: "Letters in the Pendulum", min: 12, synopsis: "Folded correspondence tucked behind a grandfather clock tells a quiet love story." },
      ],
      3
    ),
  },
  {
    id: "orbital-station-9",
    title: "Orbital Station 9",
    categoryKey: "scifi",
    categoryLabel: "Sci-Fi & Mystery",
    language: "Spanish",
    synopsis:
      "Dispatches from a quiet orbital relay above Earth exploring deep-space acoustics, crew memory, and distant signals.",
    coverUrl: STORY_ART.orbitalStation,
    ongoing: true,
    soundscape: "orbital",
    creator: "Mateo Delgado",
    episodes: buildEpisodes(
      "orbital-station-9",
      "os9",
      [
        { title: "Terminator Pass", min: 10, synopsis: "Her first solo watch begins with an unexpected hum inside the cupola." },
        { title: "Lunar Relay Lullaby", min: 14, synopsis: "A familiar childhood melody bounces faintly off backup transponder B." },
        { title: "Dust on the Solar Wing", min: 12, synopsis: "During an EVA repair, helmet radio picks up archived voices from Station 4." },
        { title: "Sunrise Log 402", min: 13, synopsis: "Early access: ground control receives the unscheduled tape before splashdown." },
      ],
      3
    ),
  },
];

export const CATEGORY_FILTERS: { key: StoryCategoryKey; label: string }[] = [
  { key: "all", label: "For You" },
  { key: "telugu", label: "Telugu" },
  { key: "thriller", label: "Thriller" },
  { key: "romance", label: "Romance" },
  { key: "fantasy", label: "Fantasy" },
  { key: "global", label: "Global" },
];

export const CATEGORY_OPTIONS: {
  key: Exclude<StoryCategoryKey, "all" | "telugu" | "global">;
  label: string;
}[] = [
  { key: "thriller", label: "Thriller & Mystery" },
  { key: "romance", label: "Romance & Drama" },
  { key: "fantasy", label: "Fantasy & Epic" },
  { key: "scifi", label: "Sci-Fi & Mystery" },
  { key: "slice", label: "Slice of Life" },
  { key: "history", label: "History & Culture" },
  { key: "crime", label: "True Crime" },
  { key: "growth", label: "Self-Growth" },
];

export const GLOBAL_LANGUAGES: LanguageOption[] = [
  { code: "TE", label: "తెలుగు", englishName: "Telugu", featured: true },
  { code: "EN", label: "English", englishName: "English", featured: true },
  { code: "HI", label: "हिन्दी", englishName: "Hindi", featured: true },
  { code: "TA", label: "தமிழ்", englishName: "Tamil", featured: true },
  { code: "ES", label: "Español", englishName: "Spanish", featured: true },
  { code: "JA", label: "日本語", englishName: "Japanese", featured: true },
  { code: "AR", label: "العربية", englishName: "Arabic" },
  { code: "FR", label: "Français", englishName: "French" },
  { code: "PT", label: "Português", englishName: "Portuguese" },
  { code: "DE", label: "Deutsch", englishName: "German" },
  { code: "KO", label: "한국어", englishName: "Korean" },
  { code: "ZH", label: "中文", englishName: "Mandarin" },
  { code: "IT", label: "Italiano", englishName: "Italian" },
  { code: "TR", label: "Türkçe", englishName: "Turkish" },
  { code: "BN", label: "বাংলা", englishName: "Bengali" },
  { code: "RU", label: "Русский", englishName: "Russian" },
  { code: "ID", label: "Bahasa", englishName: "Indonesian" },
  { code: "SW", label: "Kiswahili", englishName: "Swahili" },
  { code: "VI", label: "Tiếng Việt", englishName: "Vietnamese" },
  { code: "TH", label: "ไทย", englishName: "Thai" },
  { code: "NL", label: "Nederlands", englishName: "Dutch" },
  { code: "PL", label: "Polski", englishName: "Polish" },
  { code: "FA", label: "فارسی", englishName: "Persian" },
  { code: "EL", label: "Ελληνικά", englishName: "Greek" },
];

export const INITIAL_COIN_BALANCE = 1450;

export const INITIAL_COIN_ACTIVITY: CoinActivityItem[] = [
  {
    id: "act-1",
    title: "Sponsor Audio Spot",
    subtitle: "Today · 14:22",
    amount: 50,
    timestamp: Date.now() - 1000 * 60 * 90,
  },
  {
    id: "act-2",
    title: "Unlocked Charminar Rahasyam Ep 05",
    subtitle: "Yesterday · 21:05",
    amount: -40,
    timestamp: Date.now() - 1000 * 60 * 60 * 24,
  },
];

export const INITIAL_HISTORY: ListeningHistoryEntry[] = [
  {
    storyId: "charminar-rahasyam",
    episodeId: "cr-ep03",
    positionSec: 342, // 05:42
    durationSec: 780, // 13:00
    completed: false,
    updatedAt: Date.now() - 1000 * 60 * 12,
  },
  {
    storyId: "rudra-vamsam",
    episodeId: "rv-ep02",
    positionSec: 465, // 07:45
    durationSec: 780, // 13:00
    completed: false,
    updatedAt: Date.now() - 1000 * 60 * 55,
  },
  {
    storyId: "godavari-ala",
    episodeId: "ga-ep01",
    positionSec: 660,
    durationSec: 660,
    completed: true,
    updatedAt: Date.now() - 1000 * 60 * 60 * 18,
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: "msg-user-init",
    role: "user",
    text: "Suggest the best ongoing Telugu audio series right now.",
    createdAt: Date.now() - 1000 * 60 * 5,
  },
  {
    id: "msg-ai-init",
    role: "assistant",
    text: "Here are the top trending Telugu series — each with limitless ongoing episodes running 10–14 minutes per episode:",
    recommendedStoryIds: [
      "charminar-rahasyam",
      "rudra-vamsam",
      "godavari-ala",
    ],
    createdAt: Date.now() - 1000 * 60 * 4,
  },
];

export const PRESET_PROFILES: UserProfile[] = [
  {
    id: "profile-aarav",
    name: "Aarav Mehta",
    initials: "AM",
    email: "aarav.mehta@fmaudio.global",
    memberId: "#FM-84920",
    syncDevice: "All Devices",
  },
  {
    id: "profile-sravani",
    name: "Sravani Reddy",
    initials: "SR",
    email: "sravani.reddy@fmaudio.global",
    memberId: "#FM-51304",
    syncDevice: "Mobile + Web",
  },
  {
    id: "profile-karthik",
    name: "Karthik Varma",
    initials: "KV",
    email: "karthik.v@fmaudio.global",
    memberId: "#FM-72911",
    syncDevice: "All Devices",
  },
];

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatEpisodeTag(num: number): string {
  return `Ep ${String(num).padStart(2, "0")}`;
}
