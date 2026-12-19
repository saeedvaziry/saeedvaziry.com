import snapshot from "./project-activity.json";

export const PROJECT_GROUP_META = {
  public: "GitHub",
  maintained: "Support only",
  commercial: "Commercial",
  archived: "Archived",
  fun: "For fun",
} as const;

export type ProjectGroup = keyof typeof PROJECT_GROUP_META;
type ProjectEntry = {
  name: string;
  tagline: string;
  image: string;
  group: ProjectGroup;
} & (
  | { repo: keyof typeof snapshot.repositories; url?: string }
  | { repo?: never; url: string }
);

const catalog: ProjectEntry[] = [
  {
    image: "vitodeploy",
    name: "VitoDeploy",
    tagline: "Server management and deployment",
    group: "public",
    repo: "vitodeploy/vito",
    url: "https://vitodeploy.com",
  },
  {
    image: "muxy",
    name: "Muxy",
    tagline: "Cross-platform terminal multiplexer",
    group: "public",
    repo: "muxy-app/muxy",
    url: "https://muxy.app",
  },
  {
    image: "capty",
    name: "Capty",
    tagline: "Screen capture for macOS",
    group: "commercial",
    url: "https://capty.app",
  },
  {
    image: "freeipapi",
    name: "FreeIPAPI",
    tagline: "IP geolocation API",
    group: "commercial",
    url: "https://freeipapi.com",
  },
  {
    image: "vtt",
    name: "VTT",
    tagline: "Local voice-to-text for macOS",
    group: "public",
    repo: "saeedvaziry/vtt",
  },
  {
    image: "swiftvm",
    name: "SwiftVM",
    tagline: "Virtual machines for macOS",
    group: "public",
    repo: "swiftvm-app/swiftvm",
    url: "https://swiftvm.app",
  },
  {
    image: "faro",
    name: "Faro",
    tagline: "AI usage limits in your Mac menu bar",
    group: "public",
    repo: "saeedvaziry/faro",
    url: "https://withfaro.app",
  },
  {
    image: "skills",
    name: "Skills",
    tagline: "A collection of coding agent skills",
    group: "public",
    repo: "saeedvaziry/skills",
  },
  {
    image: "skillsdash",
    name: "skillsdash",
    tagline: "Manage agent skills in the terminal",
    group: "public",
    repo: "saeedvaziry/skillsdash",
  },
  {
    image: "tweakphp",
    name: "TweakPHP",
    tagline: "Desktop playground for PHP",
    group: "public",
    repo: "tweakphp/tweakphp",
    url: "https://tweakphp.com",
  },
  {
    image: "draftila",
    name: "Draftila",
    tagline: "Self-hosted collaborative design tool",
    group: "public",
    repo: "draftila/draftila",
    url: "https://draftila.com",
  },
  {
    image: "xal",
    name: "Xal",
    tagline: "Extensible coding agent for the terminal",
    group: "public",
    repo: "xal-sh/xal",
    url: "https://xal.sh",
  },
  {
    image: "cleanlogi",
    name: "CleanLogi",
    tagline: "Mac controls for Logitech MX mice",
    group: "public",
    repo: "saeedvaziry/cleanlogi",
  },
  {
    image: "orbit-icons",
    name: "Orbit Icons",
    tagline: "Open-source icon library",
    group: "public",
    repo: "saeedvaziry/orbit-icons",
    url: "https://saeedvaziry.github.io/orbit-icons/",
  },
  {
    image: "waitlio",
    name: "Waitlio",
    tagline: "Waitlists and product launch emails",
    group: "commercial",
    url: "https://waitlio.com",
  },
  {
    image: "chilluzzle",
    name: "Chilluzzle",
    tagline: "Block puzzle game for iPhone and iPad",
    group: "fun",
    url: "https://apps.apple.com/app/chilluzzle/id6758531244",
  },
  {
    image: "agenticket",
    name: "agenticket",
    tagline: "Issue tracking for AI agents and people",
    group: "public",
    repo: "saeedvaziry/agenticket",
  },
  {
    image: "laravel-async",
    name: "Laravel Async",
    tagline: "Asynchronous tasks for Laravel",
    group: "maintained",
    repo: "saeedvaziry/laravel-async",
  },
  {
    image: "storyboard",
    name: "Storyboard",
    tagline: "Motion design with coding agents",
    group: "public",
    repo: "saeedvaziry/storyboard",
  },
  {
    image: "freedraw",
    name: "FreeDraw",
    tagline: "Private diagrams and charts in the browser",
    group: "public",
    repo: "saeedvaziry/freedraw",
    url: "https://freedraw.dev",
  },
  {
    image: "php-saas",
    name: "PHP-SaaS",
    tagline: "Laravel starter kit for SaaS products",
    group: "maintained",
    repo: "php-saas/php-saas",
    url: "https://php-saas.com",
  },
  {
    image: "laravel-monitoring",
    name: "Laravel Monitoring",
    tagline: "Server monitoring for Laravel apps",
    group: "maintained",
    repo: "saeedvaziry/laravel-monitoring",
  },
  {
    image: "ibio",
    name: "iBio",
    tagline: "Personal pages for sharing links",
    group: "archived",
    repo: "saeedvaziry/ibio",
  },
];

export const ACTIVITY_AS_OF = snapshot.asOf;
const daysSince = (date: string) =>
  (Date.parse(snapshot.asOf) - Date.parse(date)) / 86400000;

const directory = catalog.map(project => {
  const activity = project.repo ? snapshot.repositories[project.repo] : null;
  const group = activity?.archived ? "archived" : project.group;
  // Give each release a month of extra visibility, tapering by one day daily.
  const launchBoost = activity
    ? Math.max(0, 30 - daysSince(activity.created))
    : 0;
  const score = (activity?.activeDays ?? 0) + launchBoost;
  // Products without an app repository follow recent work, before dormant tools.
  const tier =
    group === "archived"
      ? 4
      : group === "maintained"
        ? 3
        : !activity
          ? 1
          : score > 0
            ? 0
            : 2;
  return {
    ...project,
    group,
    url: project.url ?? `https://github.com/${project.repo}`,
    stars: activity?.stars ?? null,
    isNew: tier === 0 && launchBoost > 0,
    lastCommit: activity?.lastCommit ?? "",
    tier,
    score,
  };
});

// export const PROJECTS = directory.sort(
//   (a, b) =>
//     a.tier - b.tier ||
//     b.score - a.score ||
//     b.lastCommit.localeCompare(a.lastCommit) ||
//     a.name.localeCompare(b.name, "en")
// );
export const PROJECTS = directory;
export type Project = (typeof PROJECTS)[number];
export const SELECTED = PROJECTS.slice(0, 4);
