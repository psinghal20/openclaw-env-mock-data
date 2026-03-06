import Link from "next/link";
import { PersonaProfile, IndexData, SonosData } from "@/types";

interface PageProps {
  params: Promise<{ personaId: string }>;
}

async function getProfile(personaId: string): Promise<PersonaProfile> {
  const fs = await import("fs/promises");
  const path = await import("path");
  const filePath = path.join(
    process.cwd(),
    "public",
    "data",
    personaId,
    "profile.json"
  );
  const data = await fs.readFile(filePath, "utf-8");
  return JSON.parse(data);
}

async function getSonosData(personaId: string): Promise<SonosData | null> {
  const fs = await import("fs/promises");
  const path = await import("path");
  const filePath = path.join(
    process.cwd(),
    "public",
    "data",
    personaId,
    "sonos",
    "index.json"
  );
  try {
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch {
    return null;
  }
}

async function getAllPersonaIds(): Promise<string[]> {
  const fs = await import("fs/promises");
  const path = await import("path");
  const filePath = path.join(process.cwd(), "public", "data", "index.json");
  const data = await fs.readFile(filePath, "utf-8");
  const index: IndexData = JSON.parse(data);
  return index.personas.map((p) => p.id);
}

export async function generateStaticParams() {
  const personaIds = await getAllPersonaIds();
  const params: { personaId: string }[] = [];

  for (const personaId of personaIds) {
    try {
      const fs = await import("fs/promises");
      const path = await import("path");
      const sonosPath = path.join(
        process.cwd(),
        "public",
        "data",
        personaId,
        "sonos",
        "index.json"
      );
      await fs.access(sonosPath);
      params.push({ personaId });
    } catch {
      // No sonos data for this persona
    }
  }

  return params;
}

function formatDuration(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${min}:${sec.toString().padStart(2, "0")}`;
}

export default async function SonosPage({ params }: PageProps) {
  const { personaId } = await params;
  const [profile, sonosData] = await Promise.all([
    getProfile(personaId),
    getSonosData(personaId),
  ]);

  if (!sonosData) {
    return (
      <div className="space-y-6">
        <nav className="breadcrumb">
          <Link href="/">Home</Link>
          <span className="breadcrumb-separator">/</span>
          <Link href="/personas">Personas</Link>
          <span className="breadcrumb-separator">/</span>
          <Link href={`/personas/${personaId}`}>{profile.name}</Link>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-current">Sonos</span>
        </nav>
        <div className="card-static p-8 text-center">
          <p className="text-[var(--muted)]">No Sonos data found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <Link href="/">Home</Link>
        <span className="breadcrumb-separator">/</span>
        <Link href="/personas">Personas</Link>
        <span className="breadcrumb-separator">/</span>
        <Link href={`/personas/${personaId}`}>{profile.name}</Link>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">Sonos</span>
      </nav>

      {/* Header */}
      <div className="card-static p-6">
        <div className="flex items-center gap-4">
          <div className="text-4xl">
            <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Sonos</h1>
            <p className="text-[var(--muted)] mt-1">
              Audio system for {profile.name}
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-[var(--accent)]">
              {sonosData.speakers.length}
            </div>
            <div className="text-sm text-[var(--muted)]">speaker{sonosData.speakers.length !== 1 ? "s" : ""}</div>
          </div>
          <div className="text-right ml-4">
            <div className="text-2xl font-bold text-[var(--accent)]">
              {sonosData.favorites.length}
            </div>
            <div className="text-sm text-[var(--muted)]">favorite{sonosData.favorites.length !== 1 ? "s" : ""}</div>
          </div>
        </div>
      </div>

      {/* Speakers */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Speakers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sonosData.speakers.map((speaker) => (
            <div key={speaker.room} className="card-static p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-semibold">{speaker.room}</div>
                  <div className="text-sm text-[var(--muted)]">{speaker.model}</div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  speaker.state === "PLAYING"
                    ? "bg-green-500/20 text-green-400"
                    : speaker.state === "PAUSED"
                    ? "bg-yellow-500/20 text-yellow-400"
                    : "bg-gray-500/20 text-gray-400"
                }`}>
                  {speaker.state}
                </span>
              </div>
              {speaker.now_playing && (
                <div className="mt-3 pt-3 border-t border-[var(--border)]">
                  <div className="text-sm font-medium">{speaker.now_playing.title}</div>
                  <div className="text-xs text-[var(--muted)]">
                    {speaker.now_playing.artist} · {speaker.now_playing.source}
                  </div>
                </div>
              )}
              <div className="mt-2 text-xs text-[var(--muted)]">
                Volume: {speaker.volume}%
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Favorites */}
      {sonosData.favorites.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Favorites</h2>
          <div className="space-y-4">
            {sonosData.favorites.map((fav) => (
              <div key={fav.index} className="card-static p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <span className="font-semibold">{fav.title}</span>
                    <span className="text-xs text-[var(--muted)] ml-2">
                      {fav.type} · {fav.source}
                    </span>
                  </div>
                  {fav.track_count > 0 && (
                    <span className="text-xs text-[var(--muted)]">
                      {fav.track_count} track{fav.track_count !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>
                {fav.tracks && fav.tracks.length > 0 && (
                  <div className="space-y-1">
                    {fav.tracks.map((track, i) => (
                      <div key={i} className="flex items-center justify-between text-sm py-1 border-t border-[var(--border)]">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-xs text-[var(--muted)] w-4 text-right flex-shrink-0">{i + 1}</span>
                          <div className="min-w-0">
                            <div className="truncate">{track.title}</div>
                            <div className="text-xs text-[var(--muted)] truncate">{track.artist}{track.album ? ` · ${track.album}` : ""}</div>
                          </div>
                        </div>
                        {track.duration_seconds && (
                          <span className="text-xs text-[var(--muted)] flex-shrink-0 ml-2">
                            {formatDuration(track.duration_seconds)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
