import Link from "next/link";
import { SkillsIndex } from "@/types";

async function getSkills(): Promise<SkillsIndex> {
  const fs = await import("fs/promises");
  const path = await import("path");
  const filePath = path.join(process.cwd(), "public", "skills", "index.json");
  const data = await fs.readFile(filePath, "utf-8");
  return JSON.parse(data);
}

export default async function SkillsPage() {
  const { skills, total } = await getSkills();

  return (
    <div className="space-y-8">
      <nav className="breadcrumb">
        <Link href="/">Home</Link>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">Skills</span>
      </nav>

      <div className="card-static p-6">
        <div className="flex items-center gap-4">
          <div className="text-4xl">🧩</div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Agent Skills</h1>
            <p className="text-[var(--muted)] mt-1">
              Skills available to the OpenClaw agent
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-[var(--accent)]">{total}</div>
            <div className="text-sm text-[var(--muted)]">skill{total !== 1 ? "s" : ""}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map((skill) => (
          <Link
            key={skill.slug}
            href={`/skills/${skill.slug}`}
            className="card p-4"
          >
            <div className="font-semibold">{skill.displayName}</div>
            <p className="text-sm text-[var(--muted)] mt-1 line-clamp-2">
              {skill.description}
            </p>
            <div className="flex items-center gap-3 mt-3 text-xs text-[var(--muted)] flex-wrap">
              <span>{skill.fileCount} file{skill.fileCount !== 1 ? "s" : ""}</span>
              {skill.referenceCount > 0 && (
                <>
                  <span>·</span>
                  <span>{skill.referenceCount} ref{skill.referenceCount !== 1 ? "s" : ""}</span>
                </>
              )}
              {skill.catalogRowCount > 0 && (
                <>
                  <span>·</span>
                  <span>{skill.catalogRowCount.toLocaleString()} catalog rows</span>
                </>
              )}
              {skill.version && (
                <>
                  <span>·</span>
                  <span>v{skill.version}</span>
                </>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
