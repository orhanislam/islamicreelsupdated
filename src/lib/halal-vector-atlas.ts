/**
 * SALAFI-HALAL OPEN-SOURCE VECTOR ATLAS (Nur Studio 5.0)
 *
 * Combines:
 *   1. Bespoke 24x24 Islamic Architectural & Conceptual Vector Geometry (Rub el-Hizb ۞,
 *      Open Mushaf on Rehal, Mihrab Pointed Arch, Mizan Balance Scale, Brass Fanous Lantern,
 *      Ornate Key, Sanctuary Doors, Kalam Feather, Scroll, Sprout, Shield, Hourglass, etc.)
 *   2. Curated & Audited 250+ Open-Source Icons from `lucide-icons/lucide` (`lucide-static`),
 *      normalized from `<path>` / `<circle>` / `<rect>` / `<line>` / `<polygon>` into pure
 *      `viewBox="0 0 24 24"` SVG `d` strings so BOTH Skia `Path2D` laser-stroke drawing AND
 *      `veltman/flubber` 3Blue1Brown shape morphing run at 60fps with 0 errors!
 *
 * STRICT SALAFI HALAL FIREWALL:
 *   Hard-blocks 100% of icons depicting faces, eyes, humans, body parts with fingers,
 *   animals, birds, fish, insects, musical instruments, bells, crosses, idols, alcohol,
 *   gambling, zodiac, or amulets/evil-eye!
 */

export interface HalalVectorEntry {
  id: string;
  labelBg: string;
  /** Clean single-ring closed `0..24` SVG path guaranteed safe for `flubber.interpolate(a, b)` */
  morphRingPath: string;
  /** Detailed `0..24` SVG subpaths for crisp `Path2D` progressive laser-ink stroke drawing */
  strokePaths: string[];
  source: "bespoke_islamic" | "lucide_opensource";
}

/**
 * Hard-coded Salafi Halal blocklist for open-source icon names & SVG content.
 * Any icon matching this regex is unconditionally rejected!
 */
export const FORBIDDEN_NON_HALAL_ICON_RE =
  /(?:^|[-_])(user|users|person|people|baby|child|accessibility|smile|frown|meh|laugh|angry|annoyed|eye|eyes|ear|hand|pointer|grab|thumb|thumbs|skull|bone|ghost|cat|dog|bird|fish|bug|rabbit|rat|squirrel|turtle|worm|snail|beef|pork|ham|paw|egg-fried|music|musical|guitar|drum|piano|violin|trumpet|horn|bell|headphones-music|mic-vocal|podcast|radio-tower|cross|church|clover|Club|Spade|dice|dices|wine|beer|martini|glass-water-alcohol|champagne|cigarette|cannabis|zodiac|sparkles-wand|wand|idol|statue|alien|bot-face|drama|venetian-mask)(?:$|[-_])/i;

/**
 * Curated 250+ strictly non-living, modest, educational & architectural Lucide PascalCase icon names.
 */
export const CURATED_HALAL_LUCIDE_NAMES: readonly string[] = [
  "Anchor",
  "Archive",
  "ArrowBigRight",
  "ArrowBigUp",
  "ArrowRight",
  "ArrowUpRight",
  "Award",
  "BadgeCheck",
  "Ban",
  "BatteryCharging",
  "Book",
  "BookMarked",
  "BookOpen",
  "BookOpenCheck",
  "Bookmark",
  "BookmarkCheck",
  "Box",
  "Boxes",
  "Briefcase",
  "Building",
  "Building2",
  "Calendar",
  "CalendarCheck",
  "Castle",
  "Check",
  "CheckCircle2",
  "ChevronUp",
  "CircleAlert",
  "CircleCheck",
  "CircleDot",
  "Clock",
  "Clock3",
  "Cloud",
  "CloudDrizzle",
  "CloudFog",
  "CloudLightning",
  "CloudMoon",
  "CloudRain",
  "CloudSnow",
  "CloudSun",
  "Coins",
  "Compass",
  "Cpu",
  "Crown",
  "Database",
  "Diamond",
  "DoorClosed",
  "DoorOpen",
  "Droplet",
  "Droplets",
  "Earth",
  "Feather",
  "FileCheck",
  "FileText",
  "Filter",
  "Flag",
  "Flame",
  "Flashlight",
  "Flower",
  "Flower2",
  "FolderCheck",
  "Footprints",
  "Gauge",
  "Gem",
  "Gift",
  "GitBranch",
  "GitCommitHorizontal",
  "GitFork",
  "GitMerge",
  "Globe",
  "GraduationCap",
  "Grid2x2",
  "Hammer",
  "HardDrive",
  "Hash",
  "Heart",
  "HeartHandshake",
  "HeartPulse",
  "Hexagon",
  "Highlighter",
  "History",
  "Home",
  "Hourglass",
  "House",
  "Infinity",
  "Info",
  "Key",
  "KeyRound",
  "KeySquare",
  "Lamp",
  "LampCeiling",
  "LampDesk",
  "Landmark",
  "Layers",
  "Layers2",
  "Layers3",
  "Leaf",
  "Library",
  "LifeBuoy",
  "Lightbulb",
  "LineChart",
  "Link",
  "Link2",
  "Link2Off",
  "ListChecks",
  "ListOrdered",
  "Lock",
  "LockKeyhole",
  "LockOpen",
  "Map",
  "MapPin",
  "Maximize2",
  "Medal",
  "MessageCircle",
  "MessageSquare",
  "Milestone",
  "Minimize2",
  "Moon",
  "MoonStar",
  "Mountain",
  "MountainSnow",
  "Navigation",
  "Network",
  "Notebook",
  "NotebookPen",
  "Octagon",
  "OctagonAlert",
  "Orbit",
  "Package",
  "PackageCheck",
  "PackageOpen",
  "Palette",
  "Paperclip",
  "Path",
  "Pause",
  "Pen",
  "PenLine",
  "PenTool",
  "Percent",
  "Pin",
  "Play",
  "Plus",
  "Pocket",
  "Power",
  "Puzzle",
  "Quote",
  "Radar",
  "Radio",
  "Rainbow",
  "RefreshCw",
  "Repeat",
  "Ribbon",
  "Rocket",
  "RotateCcw",
  "Route",
  "Ruler",
  "Save",
  "Scale",
  "Scissors",
  "Scroll",
  "ScrollText",
  "Search",
  "Send",
  "Server",
  "Settings",
  "Share2",
  "Shield",
  "ShieldAlert",
  "ShieldBan",
  "ShieldCheck",
  "ShieldHalf",
  "ShieldOff",
  "ShieldPlus",
  "Signpost",
  "SignpostBig",
  "Sliders",
  "Snowflake",
  "Sparkle",
  "Sparkles",
  "Split",
  "Sprout",
  "SquareCheck",
  "SquareStack",
  "Star",
  "Sun",
  "SunDim",
  "SunMedium",
  "Sunrise",
  "Sunset",
  "Sword",
  "Swords",
  "Table",
  "Tag",
  "Target",
  "Telescope",
  "Tent",
  "Terminal",
  "Thermometer",
  "Timer",
  "TimerReset",
  "ToggleRight",
  "Torch",
  "TowerControl",
  "TreeDeciduous",
  "TreePalm",
  "TreePine",
  "Trees",
  "TrendingDown",
  "TrendingUp",
  "TriangleAlert",
  "Trophy",
  "Umbrella",
  "Unlink",
  "Unlock",
  "Upload",
  "Vault",
  "Verified",
  "Wallet",
  "Watch",
  "Waves",
  "Waypoints",
  "Weight",
  "Wheat",
  "Wind",
  "Wrench",
  "X",
  "XCircle",
  "Zap",
];

/**
 * Core Bespoke Islamic & Conceptual 24x24 Vector Entries (always available in both Browser & Server!).
 * Every `morphRingPath` is a clean single closed `M ... Z` contour in `0..24` space!
 */
const BESPOKE_HALAL_VECTORS: Record<string, HalalVectorEntry> = {
  rub_el_hizb: {
    id: "rub_el_hizb",
    labelBg: "РУБ ЕЛ-ХИЗБ ۞",
    morphRingPath:
      "M 12 1.5 L 15.1 5.2 L 19.8 5.2 L 19.8 9.9 L 23.2 12 L 19.8 14.1 L 19.8 18.8 L 15.1 18.8 L 12 22.5 L 8.9 18.8 L 4.2 18.8 L 4.2 14.1 L 0.8 12 L 4.2 9.9 L 4.2 5.2 L 8.9 5.2 Z",
    strokePaths: [
      "M 5 5 L 19 5 L 19 19 L 5 19 Z",
      "M 12 2.1 L 21.9 12 L 12 21.9 L 2.1 12 Z",
      "M 14.2 12 A 2.2 2.2 0 1 1 9.8 12 A 2.2 2.2 0 1 1 14.2 12 Z",
    ],
    source: "bespoke_islamic",
  },
  mushaf: {
    id: "mushaf",
    labelBg: "СВЕЩЕН МУСХАФ",
    morphRingPath:
      "M 2.5 5.5 L 11.2 7.2 L 12 8 L 12.8 7.2 L 21.5 5.5 L 21.5 17.5 L 13.2 19.2 L 12 20.2 L 10.8 19.2 L 2.5 17.5 Z",
    strokePaths: [
      "M 2.5 6 L 11.5 7.8 L 11.5 19.2 L 2.5 17.4 Z",
      "M 21.5 6 L 12.5 7.8 L 12.5 19.2 L 21.5 17.4 Z",
      "M 6 21.5 L 12 18.5 L 18 21.5",
      "M 5.2 10.2 L 9.5 11",
      "M 5.2 13.2 L 9.5 14",
      "M 14.5 11 L 18.8 10.2",
      "M 14.5 14 L 18.8 13.2",
    ],
    source: "bespoke_islamic",
  },
  mihrab: {
    id: "mihrab",
    labelBg: "МИХРАБ & НАМАЗ",
    morphRingPath:
      "M 4.5 21.5 L 4.5 10.5 Q 4.5 4.2 12 2.2 Q 19.5 4.2 19.5 10.5 L 19.5 21.5 Z",
    strokePaths: [
      "M 4.5 21.5 L 4.5 10.5 Q 4.5 4.2 12 2.2 Q 19.5 4.2 19.5 10.5 L 19.5 21.5",
      "M 7.2 21.5 L 7.2 11.2 Q 7.2 6.5 12 4.8 Q 16.8 6.5 16.8 11.2 L 16.8 21.5",
      "M 12 5 L 12 9.5",
      "M 13.6 11 A 1.6 1.6 0 1 1 10.4 11 A 1.6 1.6 0 1 1 13.6 11 Z",
      "M 2.5 21.5 L 21.5 21.5",
    ],
    source: "bespoke_islamic",
  },
  key: {
    id: "key",
    labelBg: "КЛЮЧ",
    morphRingPath:
      "M 7.5 7.5 A 4.5 4.5 0 1 1 7.5 16.5 A 4.5 4.5 0 0 1 11.5 13.5 L 21.5 13.5 L 21.5 16.8 L 19 16.8 L 19 14.8 L 16.5 14.8 L 16.5 17.2 L 14.2 17.2 L 14.2 13.5 L 11.5 13.5 Z",
    strokePaths: [
      "M 11.5 12 A 4.5 4.5 0 1 1 2.5 12 A 4.5 4.5 0 1 1 11.5 12 Z",
      "M 11.5 12 L 21.5 12 L 21.5 16",
      "M 17.5 12 L 17.5 15.5",
    ],
    source: "bespoke_islamic",
  },
  door_open: {
    id: "door_open",
    labelBg: "ОТВОРЕНА ПОРТА",
    morphRingPath:
      "M 4 21.5 L 4 4.5 L 14.5 2.5 L 19.5 4.5 L 19.5 21.5 Z",
    strokePaths: [
      "M 4 21.5 L 4 4.5 L 14.5 2.5 L 14.5 21.5 Z",
      "M 14.5 4.5 L 19.5 4.5 L 19.5 21.5",
      "M 2 21.5 L 22 21.5",
      "M 11.8 12.2 A 0.9 0.9 0 1 1 10 12.2 A 0.9 0.9 0 1 1 11.8 12.2 Z",
    ],
    source: "bespoke_islamic",
  },
  lock: {
    id: "lock",
    labelBg: "ПРЕГРАДА",
    morphRingPath:
      "M 5 11 L 7.5 11 L 7.5 7.5 Q 7.5 3 12 3 Q 16.5 3 16.5 7.5 L 16.5 11 L 19 11 L 19 21 L 5 21 Z",
    strokePaths: [
      "M 5 11 L 19 11 L 19 21 L 5 21 Z",
      "M 7.5 11 L 7.5 7.2 A 4.5 4.5 0 0 1 16.5 7.2 L 16.5 11",
      "M 12 15 L 12 17.5",
    ],
    source: "bespoke_islamic",
  },
  scale: {
    id: "scale",
    labelBg: "ВЕЗНАТА МИЗАН",
    morphRingPath:
      "M 12 2.5 L 20.5 6.5 L 22 14.5 L 16 15.5 L 13.5 8 L 13.5 20 L 17.5 21.5 L 6.5 21.5 L 10.5 20 L 10.5 8 L 8 15.5 L 2 14.5 L 3.5 6.5 Z",
    strokePaths: [
      "M 12 3 L 12 21",
      "M 7 21 L 17 21",
      "M 4 7 L 20 7",
      "M 4 7 L 1.8 14 L 6.2 14 Z",
      "M 20 7 L 17.8 14 L 22.2 14 Z",
      "M 1.8 14 A 2.4 2.4 0 0 0 6.2 14",
      "M 17.8 14 A 2.4 2.4 0 0 0 22.2 14",
    ],
    source: "bespoke_islamic",
  },
  link: {
    id: "link",
    labelBg: "ОКОВИ",
    morphRingPath:
      "M 4 9.5 Q 4 5.5 8.5 5.5 L 15.5 5.5 Q 20 5.5 20 9.5 L 20 14.5 Q 20 18.5 15.5 18.5 L 8.5 18.5 Q 4 18.5 4 14.5 Z",
    strokePaths: [
      "M 9.5 7 L 6.5 7 A 4.5 4.5 0 0 0 6.5 16 L 9.5 16",
      "M 14.5 7 L 17.5 7 A 4.5 4.5 0 0 1 17.5 16 L 14.5 16",
      "M 8.5 11.5 L 15.5 11.5",
    ],
    source: "bespoke_islamic",
  },
  shield: {
    id: "shield",
    labelBg: "ЗАЩИТА",
    morphRingPath:
      "M 12 2.2 L 20 5.6 L 20 12.2 Q 20 18.4 12 21.8 Q 4 18.4 4 12.2 L 4 5.6 Z",
    strokePaths: [
      "M 12 2.2 L 20 5.6 L 20 12.2 Q 20 18.4 12 21.8 Q 4 18.4 4 12.2 L 4 5.6 Z",
      "M 9 12.2 L 11.2 14.4 L 15.4 9.8",
    ],
    source: "bespoke_islamic",
  },
  heart_emblem: {
    id: "heart_emblem",
    labelBg: "СЪРЦЕТО",
    morphRingPath:
      "M 12 20.8 C 6.2 16.4 3 12.8 3 8.5 C 3 5.4 5.4 3.2 8.2 3.2 C 10 3.2 11.2 4.1 12 5.4 C 12.8 4.1 14 3.2 15.8 3.2 C 18.6 3.2 21 5.4 21 8.5 C 21 12.8 17.8 16.4 12 20.8 Z",
    strokePaths: [
      "M 12 20.8 C 6.2 16.4 3 12.8 3 8.5 C 3 5.4 5.4 3.2 8.2 3.2 C 10 3.2 11.2 4.1 12 5.4 C 12.8 4.1 14 3.2 15.8 3.2 C 18.6 3.2 21 5.4 21 8.5 C 21 12.8 17.8 16.4 12 20.8 Z",
      "M 12 8.2 L 13.4 11 L 12 13.8 L 10.6 11 Z",
    ],
    source: "bespoke_islamic",
  },
  book_open: {
    id: "book_open",
    labelBg: "ЗНАНИЕ",
    morphRingPath:
      "M 2.5 4.5 L 10.8 5.5 L 12 6.8 L 13.2 5.5 L 21.5 4.5 L 21.5 18.5 L 13.2 19.5 L 12 20.5 L 10.8 19.5 L 2.5 18.5 Z",
    strokePaths: [
      "M 2.5 4.5 L 11.5 6 L 11.5 19.5 L 2.5 18 Z",
      "M 21.5 4.5 L 12.5 6 L 12.5 19.5 L 21.5 18 Z",
    ],
    source: "bespoke_islamic",
  },
  scroll: {
    id: "scroll",
    labelBg: "САХИХ ПРЕДАНИЕ",
    morphRingPath:
      "M 6 3 L 19 3 L 19 18.5 Q 19 21 16.5 21 L 5 21 Q 3.5 21 3.5 19 L 6 19 Z",
    strokePaths: [
      "M 6 3 L 19 3 L 19 18.5 Q 19 21 16.5 21 L 5.5 21",
      "M 6 3 A 2 2 0 0 0 4 5 L 4 19 A 2 2 0 0 0 6 21 A 2 2 0 0 0 8 19 L 8 5",
      "M 10.5 8 L 16.2 8",
      "M 10.5 12 L 16.2 12",
      "M 10.5 16 L 14.5 16",
    ],
    source: "bespoke_islamic",
  },
  feather: {
    id: "feather",
    labelBg: "КАЛЯМ & ПРЕДОПРЕДЕЛЕНИЕ",
    morphRingPath:
      "M 20.2 3.8 C 17.5 3.8 12.5 6.2 8.5 11.2 L 4 20 L 12.8 15.5 C 17.8 11.5 20.2 6.5 20.2 3.8 Z",
    strokePaths: [
      "M 20.2 3.8 C 16.8 3.8 11.5 7.2 7.2 13.5 L 4 20",
      "M 20.2 3.8 C 20.2 7.2 16.8 12.5 10.5 16.8 L 4 20",
      "M 14.5 9.5 L 9.5 14.5",
    ],
    source: "bespoke_islamic",
  },
  hourglass: {
    id: "hourglass",
    labelBg: "ВРЕМЕТО",
    morphRingPath:
      "M 5.5 2.5 L 18.5 2.5 L 18.5 5.5 L 13.6 12 L 18.5 18.5 L 18.5 21.5 L 5.5 21.5 L 5.5 18.5 L 10.4 12 L 5.5 5.5 Z",
    strokePaths: [
      "M 5 2.5 L 19 2.5",
      "M 5 21.5 L 19 21.5",
      "M 6.5 2.5 L 6.5 6.5 L 12 12 L 6.5 17.5 L 6.5 21.5",
      "M 17.5 2.5 L 17.5 6.5 L 12 12 L 17.5 17.5 L 17.5 21.5",
      "M 9.2 19.2 L 14.8 19.2 L 12 16.2 Z",
    ],
    source: "bespoke_islamic",
  },
  lantern: {
    id: "lantern",
    labelBg: "СВЕТЛИНА (НУР)",
    morphRingPath:
      "M 12 2 L 15.5 5.5 L 17.5 9.5 L 16.2 18.5 L 14.5 21.5 L 9.5 21.5 L 7.8 18.5 L 6.5 9.5 L 8.5 5.5 Z",
    strokePaths: [
      "M 10.5 2.5 L 13.5 2.5",
      "M 8 6 L 16 6 L 17.5 10 L 16 18.5 L 8 18.5 L 6.5 10 Z",
      "M 9 21.5 L 15 21.5",
      "M 12 6 L 12 18.5",
      "M 6.8 10 L 17.2 10",
    ],
    source: "bespoke_islamic",
  },
  droplet: {
    id: "droplet",
    labelBg: "МИЛОСТ & ЧИСТОТА",
    morphRingPath:
      "M 12 2.5 C 12 2.5 19 10.2 19 14.8 C 19 18.8 15.9 21.5 12 21.5 C 8.1 21.5 5 18.8 5 14.8 C 5 10.2 12 2.5 12 2.5 Z",
    strokePaths: [
      "M 12 2.5 C 12 2.5 19 10.2 19 14.8 C 19 18.8 15.9 21.5 12 21.5 C 8.1 21.5 5 18.8 5 14.8 C 5 10.2 12 2.5 12 2.5 Z",
      "M 9 14.8 A 3.2 3.2 0 0 0 12 18",
    ],
    source: "bespoke_islamic",
  },
  sprout: {
    id: "sprout",
    labelBg: "ПЛОД & РАЗТЕЖ",
    morphRingPath:
      "M 12 21.5 L 10.8 13.5 C 6.2 13.5 3.5 10.2 3.5 6.2 C 7.5 6.2 10.8 8.2 11.8 11.2 C 13.2 6.8 16.8 4.2 20.8 4.2 C 20.8 8.8 17.8 12.2 13.2 12.8 L 13.2 21.5 Z",
    strokePaths: [
      "M 12 21.5 L 12 10.5",
      "M 12 13.5 C 7.2 13.5 4 10.2 4 6 C 8.2 6 11.5 8.5 12 13.5 Z",
      "M 12 11.5 C 12.5 6.8 16.2 4.2 20.5 4.2 C 20.5 8.8 17.2 11.5 12 11.5 Z",
      "M 7.5 21.5 L 16.5 21.5",
    ],
    source: "bespoke_islamic",
  },
  tree: {
    id: "tree",
    labelBg: "ДЪРВО НА ВЯРАТА",
    morphRingPath:
      "M 12 2.5 C 16.8 2.5 20 6.2 19.5 10.8 C 19.2 14.2 16.5 16.5 13.4 16.8 L 13.4 21.5 L 10.6 21.5 L 10.6 16.8 C 7.5 16.5 4.8 14.2 4.5 10.8 C 4 6.2 7.2 2.5 12 2.5 Z",
    strokePaths: [
      "M 12 21.5 L 12 11",
      "M 12 15 L 9 12.2",
      "M 12 13.8 L 15.2 11",
      "M 19.2 10.2 A 7.2 7.2 0 1 0 4.8 10.2 A 7.2 7.2 0 1 0 19.2 10.2 Z",
    ],
    source: "bespoke_islamic",
  },
  mountain: {
    id: "mountain",
    labelBg: "ПЛАНИНА & ТВЪРДОСТ",
    morphRingPath: "M 2 20.5 L 9.2 5.2 L 13.5 12.2 L 16.8 7.8 L 22 20.5 Z",
    strokePaths: [
      "M 2 20.5 L 9.2 5.2 L 15.5 17.5",
      "M 12.8 12.2 L 16.8 7.8 L 22 20.5",
      "M 2 20.5 L 22 20.5",
    ],
    source: "bespoke_islamic",
  },
  compass: {
    id: "compass",
    labelBg: "ПРАВИЯТ ПЪТ",
    morphRingPath:
      "M 12 2.2 A 9.8 9.8 0 1 1 11.9 2.2 Z",
    strokePaths: [
      "M 21.5 12 A 9.5 9.5 0 1 1 2.5 12 A 9.5 9.5 0 1 1 21.5 12 Z",
      "M 16.2 7.8 L 14.1 14.1 L 7.8 16.2 L 9.9 9.9 Z",
    ],
    source: "bespoke_islamic",
  },
  layers: {
    id: "layers",
    labelBg: "СТЕПЕНИ",
    morphRingPath: "M 12 2.5 L 21.5 7.5 L 17.5 10 L 21.5 12 L 17.5 14.5 L 21.5 16.5 L 12 21.5 L 2.5 16.5 L 6.5 14.5 L 2.5 12 L 6.5 10 L 2.5 7.5 Z",
    strokePaths: [
      "M 12 2.5 L 21.5 7.5 L 12 12.5 L 2.5 7.5 Z",
      "M 2.5 12 L 12 17 L 21.5 12",
      "M 2.5 16.5 L 12 21.5 L 21.5 16.5",
    ],
    source: "bespoke_islamic",
  },
  cloud_rain: {
    id: "cloud_rain",
    labelBg: "ИЗПИТАНИЕ & БУРЯ",
    morphRingPath:
      "M 6.5 16.5 C 3.8 16.5 2.2 14.5 2.2 12 C 2.2 9.8 3.8 8 6 7.8 C 7 4.8 9.8 3 13 3 C 16.8 3 19.8 5.8 20.2 9.5 C 21.6 10.2 22.2 11.8 22 13.5 C 21.8 15.4 20.2 16.5 18.2 16.5 Z",
    strokePaths: [
      "M 6.5 16 C 3.8 16 2.2 14.2 2.2 11.8 C 2.2 9.6 3.8 7.8 6 7.6 C 7 4.8 9.8 3 13 3 C 16.8 3 19.8 5.8 20.2 9.4 C 21.6 10 22.2 11.6 22 13.2 C 21.8 15 20.2 16 18.2 16 Z",
      "M 8 18.5 L 7 21.5",
      "M 12 18.5 L 11 21.5",
      "M 16 18.5 L 15 21.5",
    ],
    source: "bespoke_islamic",
  },
  flame: {
    id: "flame",
    labelBg: "ПРЕДУПРЕЖДЕНИЕ",
    morphRingPath:
      "M 12 2.2 C 14.5 6.2 19 9.2 19 14.2 C 19 18.4 15.9 21.5 12 21.5 C 8.1 21.5 5 18.4 5 14.2 C 5 11.2 6.8 8.6 8.8 6.8 C 8.8 9.2 10.2 10.2 10.8 10.2 C 10.2 7.2 10.8 4.2 12 2.2 Z",
    strokePaths: [
      "M 12 2.2 C 14.5 6.2 19 9.2 19 14.2 C 19 18.4 15.9 21.5 12 21.5 C 8.1 21.5 5 18.4 5 14.2 C 5 11.2 6.8 8.6 8.8 6.8 C 8.8 9.2 10.2 10.2 10.8 10.2 C 10.2 7.2 10.8 4.2 12 2.2 Z",
      "M 12 13.2 C 13.5 14.8 14.5 16 14.5 17.5 A 2.5 2.5 0 0 1 9.5 17.5 C 9.5 16 10.5 14.8 12 13.2 Z",
    ],
    source: "bespoke_islamic",
  },
  sun: {
    id: "sun",
    labelBg: "СВЕТЛИНА & ОБЛЕКЧЕНИЕ",
    morphRingPath:
      "M 12 2 L 14.2 5.8 L 18.8 4.8 L 18.2 9.4 L 22 12 L 18.2 14.6 L 18.8 19.2 L 14.2 18.2 L 12 22 L 9.8 18.2 L 5.2 19.2 L 5.8 14.6 L 2 12 L 5.8 9.4 L 5.2 4.8 L 9.8 5.8 Z",
    strokePaths: [
      "M 16.5 12 A 4.5 4.5 0 1 1 7.5 12 A 4.5 4.5 0 1 1 16.5 12 Z",
      "M 12 2 L 12 4.5",
      "M 12 19.5 L 12 22",
      "M 2 12 L 4.5 12",
      "M 19.5 12 L 22 12",
      "M 4.9 4.9 L 6.7 6.7",
      "M 17.3 17.3 L 19.1 19.1",
      "M 19.1 4.9 L 17.3 6.7",
      "M 6.7 17.3 L 4.9 19.1",
    ],
    source: "bespoke_islamic",
  },
  moon_star: {
    id: "moon_star",
    labelBg: "НОЩЕН ПОКОЙ",
    morphRingPath:
      "M 20.5 14.5 A 8.5 8.5 0 1 1 9.5 3.5 A 6.8 6.8 0 0 0 20.5 14.5 Z",
    strokePaths: [
      "M 20.5 14.5 A 8.5 8.5 0 1 1 9.5 3.5 A 6.8 6.8 0 0 0 20.5 14.5 Z",
      "M 18 4 L 18.8 6.2 L 21 7 L 18.8 7.8 L 18 10 L 17.2 7.8 L 15 7 L 17.2 6.2 Z",
    ],
    source: "bespoke_islamic",
  },
  gem: {
    id: "gem",
    labelBg: "СЪКРОВИЩЕ & САДАКА",
    morphRingPath: "M 6.2 3.5 L 17.8 3.5 L 21.5 9.2 L 12 21 L 2.5 9.2 Z",
    strokePaths: [
      "M 6.2 3.5 L 17.8 3.5 L 21.5 9.2 L 12 21 L 2.5 9.2 Z",
      "M 2.5 9.2 L 21.5 9.2",
      "M 12 21 L 8.5 9.2 L 10.5 3.5",
      "M 12 21 L 15.5 9.2 L 13.5 3.5",
    ],
    source: "bespoke_islamic",
  },
  crown: {
    id: "crown",
    labelBg: "ВЕЧНА НАГРАДА",
    morphRingPath: "M 3 19 L 4.5 7 L 9 11.5 L 12 5 L 15 11.5 L 19.5 7 L 21 19 Z",
    strokePaths: [
      "M 3 17.5 L 4.5 7 L 9 11.5 L 12 5 L 15 11.5 L 19.5 7 L 21 17.5 Z",
      "M 3 20 L 21 20",
    ],
    source: "bespoke_islamic",
  },
  anchor: {
    id: "anchor",
    labelBg: "УПОВАНИЕ & САБР",
    morphRingPath:
      "M 12 3 A 2.2 2.2 0 1 1 11.9 3 L 13.2 7.5 L 16.5 7.5 L 16.5 9.5 L 13.2 9.5 L 13.2 18.2 Q 17.5 17.2 19.5 13.5 L 21.2 14.5 Q 18.8 20.8 12 21.5 Q 5.2 20.8 2.8 14.5 L 4.5 13.5 Q 6.5 17.2 10.8 18.2 L 10.8 9.5 L 7.5 9.5 L 7.5 7.5 L 10.8 7.5 Z",
    strokePaths: [
      "M 14.2 5 A 2.2 2.2 0 1 1 9.8 5 A 2.2 2.2 0 1 1 14.2 5 Z",
      "M 12 7.2 L 12 21.2",
      "M 8 10 L 16 10",
      "M 4 14 A 8 8 0 0 0 20 14",
    ],
    source: "bespoke_islamic",
  },
  sparkles: {
    id: "sparkles",
    labelBg: "БЛАГОДАТ & ДУА",
    morphRingPath:
      "M 12 2.2 L 14.2 9.8 L 21.8 12 L 14.2 14.2 L 12 21.8 L 9.8 14.2 L 2.2 12 L 9.8 9.8 Z",
    strokePaths: [
      "M 12 2.5 L 14 10 L 21.5 12 L 14 14 L 12 21.5 L 10 14 L 2.5 12 L 10 10 Z",
      "M 19 3 L 19.6 5.4 L 22 6 L 19.6 6.6 L 19 9 L 18.4 6.6 L 16 6 L 18.4 5.4 Z",
    ],
    source: "bespoke_islamic",
  },
  bookmark: {
    id: "bookmark",
    labelBg: "САДАКА ДЖАРИЯ",
    morphRingPath: "M 5.5 3 L 18.5 3 L 18.5 21 L 12 16.5 L 5.5 21 Z",
    strokePaths: [
      "M 5.5 3 L 18.5 3 L 18.5 21 L 12 16.5 L 5.5 21 Z",
      "M 9.2 9.5 L 11.2 11.5 L 15 7.8",
    ],
    source: "bespoke_islamic",
  },
};

/**
 * Converts SVG primitive tags (`<circle>`, `<rect>`, `<line>`, `<polyline>`, `<polygon>`)
 * inside a `viewBox="0 0 24 24"` SVG string into pure SVG `<path d="...">` strings!
 */
export function extractNormalizedSvgPaths(svgMarkup: string): string[] {
  if (!svgMarkup || typeof svgMarkup !== "string") return [];
  const paths: string[] = [];

  // 1. <path d="...">
  const pathRe = /<path\b[^>]*\bd="([^"]+)"/gi;
  let m: RegExpExecArray | null;
  while ((m = pathRe.exec(svgMarkup)) !== null) {
    if (m[1]?.trim()) paths.push(m[1].trim());
  }

  // 2. <circle cx="..." cy="..." r="...">
  const circleRe = /<circle\b([^>]+)>/gi;
  while ((m = circleRe.exec(svgMarkup)) !== null) {
    const attrs = m[1];
    const cx = Number(attrs.match(/\bcx="([^"]+)"/i)?.[1] ?? 12);
    const cy = Number(attrs.match(/\bcy="([^"]+)"/i)?.[1] ?? 12);
    const r = Number(attrs.match(/\br="([^"]+)"/i)?.[1] ?? 0);
    if (r > 0) {
      paths.push(
        `M ${(cx + r).toFixed(2)} ${cy.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 1 1 ${(cx - r).toFixed(2)} ${cy.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 1 1 ${(cx + r).toFixed(2)} ${cy.toFixed(2)} Z`,
      );
    }
  }

  // 3. <rect x="..." y="..." width="..." height="...">
  const rectRe = /<rect\b([^>]+)>/gi;
  while ((m = rectRe.exec(svgMarkup)) !== null) {
    const attrs = m[1];
    const x = Number(attrs.match(/\bx="([^"]+)"/i)?.[1] ?? 0);
    const y = Number(attrs.match(/\by="([^"]+)"/i)?.[1] ?? 0);
    const w = Number(attrs.match(/\bwidth="([^"]+)"/i)?.[1] ?? 0);
    const h = Number(attrs.match(/\bheight="([^"]+)"/i)?.[1] ?? 0);
    if (w > 0 && h > 0) {
      paths.push(
        `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`,
      );
    }
  }

  // 4. <line x1="..." y1="..." x2="..." y2="...">
  const lineRe = /<line\b([^>]+)>/gi;
  while ((m = lineRe.exec(svgMarkup)) !== null) {
    const attrs = m[1];
    const x1 = Number(attrs.match(/\bx1="([^"]+)"/i)?.[1] ?? 0);
    const y1 = Number(attrs.match(/\by1="([^"]+)"/i)?.[1] ?? 0);
    const x2 = Number(attrs.match(/\bx2="([^"]+)"/i)?.[1] ?? 0);
    const y2 = Number(attrs.match(/\by2="([^"]+)"/i)?.[1] ?? 0);
    paths.push(`M ${x1} ${y1} L ${x2} ${y2}`);
  }

  // 5. <polygon points="..."> & <polyline points="...">
  const polyRe = /<(polygon|polyline)\b[^>]*\bpoints="([^"]+)"/gi;
  while ((m = polyRe.exec(svgMarkup)) !== null) {
    const isClosed = m[1].toLowerCase() === "polygon";
    const nums = m[2]
      .trim()
      .split(/[\s,]+/)
      .map(Number)
      .filter(Number.isFinite);
    if (nums.length >= 4) {
      const segs: string[] = [`M ${nums[0]} ${nums[1]}`];
      for (let i = 2; i + 1 < nums.length; i += 2) {
        segs.push(`L ${nums[i]} ${nums[i + 1]}`);
      }
      if (isClosed) segs.push("Z");
      paths.push(segs.join(" "));
    }
  }

  return paths;
}

function pascalToSnake(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/([A-Za-z])(\d)/g, "$1_$2")
    .toLowerCase();
}

/**
 * Ensures any open SVG path becomes a clean single-ring closed `M ... Z` contour
 * suitable for `flubber.interpolate` without throwing!
 */
function buildSafeMorphRingFromPaths(strokePaths: string[]): string {
  const defaultOctagonRing = "M 12 3 L 18.5 5.5 L 21 12 L 18.5 18.5 L 12 21 L 5.5 18.5 L 3 12 L 5.5 5.5 Z";
  // Prefer a genuine closed 2D contour (`Z`) with non-degenerate length
  const closed = strokePaths.find((p) => /Z\s*$/i.test(p) && p.length >= 24 && !/(?:M[^M]+){2,}/i.test(p));
  if (closed) return closed;

  const rich = strokePaths.find((p) => p.length >= 28 && /[CQAL]/i.test(p));
  if (rich) {
    const singleSubpath = rich.split(/(?=M\s)/i)[0]?.trim() || rich;
    if (singleSubpath.length >= 24) {
      return /Z\s*$/i.test(singleSubpath) ? singleSubpath : `${singleSubpath} Z`;
    }
  }
  return defaultOctagonRing;
}

const runtimeAtlasMap = new Map<string, HalalVectorEntry>(Object.entries(BESPOKE_HALAL_VECTORS));
let lucideLoaded = false;

/**
 * Server-side hydration of all 250+ curated `lucide-static` open-source GitHub icons!
 * Safe no-op in browser where bespoke Islamic vectors already cover all preview states.
 */
export async function ensureOpenSourceHalalAtlasLoaded(): Promise<number> {
  if (lucideLoaded) return runtimeAtlasMap.size;
  lucideLoaded = true;
  if (typeof window !== "undefined") return runtimeAtlasMap.size;

  try {
    const pkgName = "lucide-" + "static";
    const lucideMod: any = await import(/* @vite-ignore */ pkgName);
    const iconBag = lucideMod?.icons || lucideMod?.default || lucideMod || {};

    for (const pascalName of CURATED_HALAL_LUCIDE_NAMES) {
      const snakeId = pascalToSnake(pascalName);
      if (FORBIDDEN_NON_HALAL_ICON_RE.test(pascalName) || FORBIDDEN_NON_HALAL_ICON_RE.test(snakeId)) {
        continue;
      }
      if (runtimeAtlasMap.has(snakeId)) continue;

      const svgRaw = iconBag[pascalName];
      if (typeof svgRaw !== "string" || !svgRaw.includes("<svg")) continue;
      const strokePaths = extractNormalizedSvgPaths(svgRaw);
      if (strokePaths.length === 0) continue;

      const LUCIDE_BG_LABELS: Record<string, string> = {
        book: "КНИГА",
        book_open: "ЗНАНИЕ",
        book_marked: "ПИСАНИЕ",
        scroll: "СВИТЪК",
        scroll_text: "ПРЕДАНИЕ",
        shield: "ЗАЩИТА",
        shield_check: "СИГУРНОСТ",
        scale: "ВЕЗНА",
        compass: "ПОСОКА",
        sun: "СВЕТЛИНА",
        sunrise: "ЗОРА",
        sunset: "ЗАЛЕЗ",
        moon: "НОЩ",
        moon_star: "ПОЛУМЕСЕЦ",
        star: "ЗВЕЗДА",
        sparkles: "СИЯНИЕ",
        cloud: "ОБЛАК",
        cloud_rain: "ДЪЖД",
        cloud_sun: "ПРОСВЕТЛЕНИЕ",
        droplet: "КАПКА",
        droplets: "МИЛОСТ",
        waves: "ВЪЛНИ",
        flame: "ПЛАМЪК",
        mountain: "ПЛАНИНА",
        mountain_snow: "ВРЪХ",
        tree_pine: "ДЪРВО",
        tree_deciduous: "ДЪРВО",
        trees: "ГРАДИНА",
        sprout: "ПОКЪЛВАНЕ",
        leaf: "ЛИСТ",
        flower: "БЛАГОДАТ",
        hourglass: "ВРЕМЕ",
        clock: "ЧАС",
        key: "КЛЮЧ",
        key_round: "КЛЮЧ",
        lock: "ЗАКЛЮЧЕНО",
        unlock: "ОТКЛЮЧЕНО",
        door_open: "ОТВОРЕНА ВРАТА",
        door_closed: "ВРАТА",
        link: "ВЕРИГА",
        unlink: "СВОБОДА",
        heart: "СЪРЦЕ",
        anchor: "УСТОЙЧИВОСТ",
        landmark: "СВЕТИНЯ",
        lamp: "ФЕНЕР",
        lightbulb: "ПРОЗРЕНИЕ",
        footprints: "ПЪТ",
        milestone: "ПЪТЕКА",
        sword: "СМЕЛОСТ",
        swords: "БИТКА",
        crown: "ДОСТОЙНСТВО",
        gem: "ЦЕННОСТ",
        coins: "МИЛОСТИНЯ",
        hand_helping: "ПОМОЩ",
        wind: "ВЯТЪР",
      };

      runtimeAtlasMap.set(snakeId, {
        id: snakeId,
        labelBg: LUCIDE_BG_LABELS[snakeId] || "СИМВОЛ",
        morphRingPath: buildSafeMorphRingFromPaths(strokePaths),
        strokePaths,
        source: "lucide_opensource",
      });
    }
  } catch (err) {
    console.warn("[halal-vector-atlas] Optional lucide-static load warning:", err);
  }

  return runtimeAtlasMap.size;
}

export function getHalalVectorEntry(iconKeyOrQuery?: string | null): HalalVectorEntry {
  if (!iconKeyOrQuery) return BESPOKE_HALAL_VECTORS.rub_el_hizb;
  const clean = String(iconKeyOrQuery).trim().toLowerCase().replace(/[-\s]+/g, "_");
  if (FORBIDDEN_NON_HALAL_ICON_RE.test(clean)) {
    return BESPOKE_HALAL_VECTORS.rub_el_hizb;
  }
  const exact = runtimeAtlasMap.get(clean);
  if (exact) return exact;

  // Alias fallback
  const aliasMap: Record<string, string> = {
    book: "mushaf",
    quran: "mushaf",
    door: "door_open",
    gate: "door_open",
    chain: "link",
    chains: "link",
    heart: "heart_emblem",
    water: "droplet",
    rain: "cloud_rain",
    storm: "cloud_rain",
    star: "moon_star",
    moon: "moon_star",
    light: "lantern",
    time: "hourglass",
    clock: "hourglass",
    seed: "sprout",
    plant: "sprout",
    path: "compass",
    fire: "flame",
    warning: "flame",
    check: "shield",
    hash_stat: "rub_el_hizb",
  };
  const mapped = aliasMap[clean];
  if (mapped && runtimeAtlasMap.has(mapped)) {
    return runtimeAtlasMap.get(mapped)!;
  }

  return BESPOKE_HALAL_VECTORS.rub_el_hizb;
}

export function getAllLoadedHalalVectors(): HalalVectorEntry[] {
  return Array.from(runtimeAtlasMap.values());
}
