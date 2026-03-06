import Link from "next/link";
import { IndexData, SkillsIndex } from "@/types";

async function getPersonaStats(): Promise<{ personas: number; orders: number }> {
  try {
    const fs = await import("fs/promises");
    const path = await import("path");
    const filePath = path.join(process.cwd(), "public", "data", "index.json");
    const data = await fs.readFile(filePath, "utf-8");
    const indexData: IndexData = JSON.parse(data);
    return {
      personas: indexData.stats.total_personas,
      orders: indexData.stats.total_orders,
    };
  } catch {
    return { personas: 0, orders: 0 };
  }
}

async function getSkillsCount(): Promise<number> {
  try {
    const fs = await import("fs/promises");
    const path = await import("path");
    const filePath = path.join(process.cwd(), "public", "skills", "index.json");
    const data = await fs.readFile(filePath, "utf-8");
    const index: SkillsIndex = JSON.parse(data);
    return index.total;
  } catch {
    return 0;
  }
}

export default async function Home() {
  const [personaStats, skillsCount] = await Promise.all([
    getPersonaStats(),
    getSkillsCount(),
  ]);

  return (
    <div className="home-container">
      <div className="space-y-8 w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">OpenClaw Data Visualiser</h1>
          <p className="text-[var(--muted)]">Browse persona data and agent skills</p>
        </div>

        <div className="category-cards">
          {/* Personas Card */}
          <Link href="/personas" className="category-card personas">
            <div className="card-icon">👤</div>
            <h2>Personas</h2>
            <p className="category-stats">
              <span>{personaStats.personas} Persona{personaStats.personas !== 1 ? "s" : ""}</span>
              <span>•</span>
              <span>{personaStats.orders} Order{personaStats.orders !== 1 ? "s" : ""}</span>
            </p>
          </Link>

          {/* Skills Card */}
          <Link href="/skills" className="category-card shopping">
            <div className="card-icon">🧩</div>
            <h2>Skills</h2>
            <p className="category-stats">
              <span>{skillsCount} Skill{skillsCount !== 1 ? "s" : ""}</span>
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
