import rawData from "./expositions.json";

export type RealityStatus = "existing" | "in_development" | "future_scenario";
export type StatusFilterValue = "all" | RealityStatus;
export type StatusSearch = { statut?: RealityStatus };

export interface Museum {
  name: string;
  recit: string;
  perspective_year: number;
  start_year: number;
  end_year: number;
  description: string;
  disclaimer: string;
}

export interface Domain {
  id: string;
  name: string;
}

export interface Room {
  id: string;
  name: string;
  description: string;
  order: number;
  couleur: string;
}

export interface Achievement {
  id: string;
  title: string;
  year: number;
  domain: string;
  room_id: string;
  problem: string;
  description: string;
  solution: string;
  impact: string;
  real_world_inspiration: string;
  reality_status: RealityStatus;
  historical_perspective: string;
  tags: string[];
  sources: string[];
  image: string;
  image_alt: string;
}

export const REALITY_STATUSES: Record<RealityStatus, { label: string; className: string }> = {
  existing: { label: "Réalité 2026", className: "status-existing" },
  in_development: { label: "En développement", className: "status-development" },
  future_scenario: { label: "Scénario imaginé", className: "status-future" },
};

const DEFAULT_ROOM_COLOR = "#82b7ff";

const ROOM_COLORS: Record<string, string> = {
  "room-health": "#ff8fa3",
  "room-minds": "#c7a0ff",
  "room-daily": "#f2a65a",
  "room-planet": "#80d8a4",
  "room-power": "#ffd166",
  "room-cities": "#82b7ff",
  "room-cosmos": "#a9b7ff",
  "room-ocean": "#62d6e8",
};

export function getRoomColor(roomId: string): string {
  return ROOM_COLORS[roomId] ?? DEFAULT_ROOM_COLOR;
}

// Les illustrations sont hébergées à part : chaque fichier « ach-XXX.webp.asset.json » donne son adresse.
const imagePointers = import.meta.glob<{ url: string }>("../assets/achievements/*.asset.json", {
  eager: true,
  import: "default",
});

const IMAGE_BY_ID: Record<string, string> = {};
for (const [path, pointer] of Object.entries(imagePointers)) {
  const id = /(ach-\d+)\.webp\.asset\.json$/.exec(path)?.[1];
  if (id) IMAGE_BY_ID[id] = pointer.url;
}

type RawAchievement = Omit<Achievement, "image" | "reality_status" | "sources" | "tags"> & {
  reality_status: string;
  sources?: string[];
  tags?: string[];
};

function toStatus(value: string): RealityStatus {
  return value in REALITY_STATUSES ? (value as RealityStatus) : "future_scenario";
}

const raw = rawData as unknown as {
  museum: Museum;
  domains: Domain[];
  rooms: Omit<Room, "couleur">[];
  achievements: RawAchievement[];
};

export const museum: Museum = raw.museum;
export const domains: Domain[] = raw.domains;

export const rooms: Room[] = [...raw.rooms]
  .sort((a, b) => a.order - b.order)
  .map((room) => ({ ...room, couleur: getRoomColor(room.id) }));

export const achievements: Achievement[] = [...raw.achievements]
  .sort((a, b) => a.year - b.year || a.id.localeCompare(b.id))
  .map((item) => ({
    id: item.id,
    title: item.title,
    year: item.year,
    domain: item.domain,
    room_id: item.room_id,
    problem: item.problem,
    description: item.description,
    solution: item.solution,
    impact: item.impact,
    real_world_inspiration: item.real_world_inspiration,
    reality_status: toStatus(item.reality_status),
    historical_perspective: item.historical_perspective,
    tags: item.tags ?? [],
    sources: item.sources ?? [],
    image: IMAGE_BY_ID[item.id] ?? "",
    image_alt: item.image_alt,
  }));

export function getRoom(id: string): Room | undefined {
  return rooms.find((room) => room.id === id);
}

export function getAchievement(id: string): Achievement | undefined {
  return achievements.find((item) => item.id === id);
}

export function getDomainName(id: string): string {
  return domains.find((domain) => domain.id === id)?.name ?? id;
}

export function parseStatus(value: unknown): RealityStatus | undefined {
  return typeof value === "string" && value in REALITY_STATUSES
    ? (value as RealityStatus)
    : undefined;
}

export function validateStatusSearch(search: Record<string, unknown>): StatusSearch {
  const statut = parseStatus(search["statut"]);
  return statut ? { statut } : {};
}

export function toStatusSearch(value: StatusFilterValue): StatusSearch {
  return value === "all" ? {} : { statut: value };
}

export function filterByStatus(list: Achievement[], filter: StatusFilterValue): Achievement[] {
  return filter === "all" ? list : list.filter((item) => item.reality_status === filter);
}

export function achievementsOfRoom(roomId: string): Achievement[] {
  return achievements.filter((item) => item.room_id === roomId);
}
