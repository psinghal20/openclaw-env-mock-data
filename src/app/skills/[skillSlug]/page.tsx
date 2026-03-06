import Link from "next/link";
import { SkillDetail, SkillsIndex, SkillFile } from "@/types";
import { parseCSV } from "@/lib/csv";
import ServerDataBrowser from "@/components/ServerDataBrowser";

interface PageProps {
  params: Promise<{ skillSlug: string }>;
}

// Mapping from skill directory name to mock-data directory
const SKILL_DATA_MAP: Record<string, string> = {
  "amazon": "amazon-shop",
  "amazon-fresh": "amazon-fresh-shop",
  "freshdirect": "fresh-direct-shop",
  "instacart": "grocery-shop",
  "walmart": "walmart",
  "ticketmaster": "ticketmaster",
  "strava": "strava",
  "zillow": "zillow",
  "target": "target",
};

async function getSkill(slug: string): Promise<SkillDetail> {
  const fs = await import("fs/promises");
  const path = await import("path");
  const filePath = path.join(process.cwd(), "public", "skills", `${slug}.json`);
  const data = await fs.readFile(filePath, "utf-8");
  return JSON.parse(data);
}

async function getMockData(slug: string): Promise<{ name: string; headers: string[]; rows: string[][] }[]> {
  const dataDirName = SKILL_DATA_MAP[slug];
  if (!dataDirName) return [];

  const fs = await import("fs/promises");
  const path = await import("path");
  const mockDataDir = path.join(process.cwd(), "public", "data", "mock-data", dataDirName);

  const csvFiles: { name: string; headers: string[]; rows: string[][] }[] = [];

  try {
    const files = await fs.readdir(mockDataDir);
    const csvFileNames = files.filter((f) => f.endsWith(".csv")).sort();

    for (const fileName of csvFileNames) {
      try {
        const filePath = path.join(mockDataDir, fileName);
        const text = await fs.readFile(filePath, "utf-8");
        const parsed = parseCSV(text);
        if (parsed.rows.length > 0) {
          csvFiles.push({
            name: fileName,
            headers: parsed.headers,
            rows: parsed.rows,
          });
        }
      } catch {
        // Skip unreadable files
      }
    }
  } catch {
    // No mock data directory
  }

  return csvFiles;
}

export async function generateStaticParams() {
  const fs = await import("fs/promises");
  const path = await import("path");
  const filePath = path.join(process.cwd(), "public", "skills", "index.json");
  const data = await fs.readFile(filePath, "utf-8");
  const index: SkillsIndex = JSON.parse(data);
  return index.skills.map((s) => ({ skillSlug: s.slug }));
}

function getLanguage(extension: string): string {
  const map: Record<string, string> = {
    ".py": "python",
    ".md": "markdown",
    ".json": "json",
    ".yaml": "yaml",
    ".yml": "yaml",
    ".sh": "bash",
    ".ts": "typescript",
    ".js": "javascript",
  };
  return map[extension] || "text";
}

function FileCard({ file, section }: { file: SkillFile; section?: string }) {
  const lang = getLanguage(file.extension);
  const isMarkdown = file.extension === ".md";
  const lineCount = file.content.split("\n").length;

  return (
    <details className="card-static overflow-hidden group">
      <summary className="flex items-center justify-between px-4 py-3 bg-[var(--card-hover)] cursor-pointer select-none hover:bg-[var(--border)] transition-colors">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-[var(--muted)] transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-sm font-mono">
            {section ? `${section}/` : ""}{file.name}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-[var(--muted)]">{lineCount} lines</span>
          <span className="text-xs text-[var(--muted)]">{lang}</span>
        </div>
      </summary>
      <div className="overflow-x-auto border-t border-[var(--border)]">
        <pre className={`p-4 text-sm leading-relaxed ${isMarkdown ? "whitespace-pre-wrap" : ""}`}>
          <code>{file.content}</code>
        </pre>
      </div>
    </details>
  );
}

export default async function SkillDetailPage({ params }: PageProps) {
  const { skillSlug } = await params;
  const [skill, csvFiles] = await Promise.all([
    getSkill(skillSlug),
    getMockData(skillSlug),
  ]);

  const totalRecords = csvFiles.reduce((sum, f) => sum + f.rows.length, 0);

  return (
    <div className="space-y-8">
      <nav className="breadcrumb">
        <Link href="/">Home</Link>
        <span className="breadcrumb-separator">/</span>
        <Link href="/skills">Skills</Link>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">{skill.displayName}</span>
      </nav>

      {/* Header */}
      <div className="card-static p-6">
        <div className="flex items-center gap-4">
          <div className="text-4xl">🧩</div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{skill.displayName}</h1>
            <p className="text-[var(--muted)] mt-1">{skill.description}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-4">
              {skill.version && (
                <div>
                  <div className="text-lg font-bold text-[var(--accent)]">v{skill.version}</div>
                  <div className="text-xs text-[var(--muted)]">version</div>
                </div>
              )}
              <div>
                <div className="text-lg font-bold text-[var(--accent)]">{skill.files.length}</div>
                <div className="text-xs text-[var(--muted)]">file{skill.files.length !== 1 ? "s" : ""}</div>
              </div>
              {csvFiles.length > 0 && (
                <div>
                  <div className="text-lg font-bold text-[var(--accent)]">{totalRecords.toLocaleString()}</div>
                  <div className="text-xs text-[var(--muted)]">records</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mock Data Browser */}
      {csvFiles.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Mock Data</h2>
          <div className="card-static p-4">
            <ServerDataBrowser csvFiles={csvFiles} />
          </div>
        </div>
      )}

      {/* Files */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Files</h2>
        <div className="space-y-4">
          {skill.files.map((file) => (
            <FileCard key={file.name} file={file} />
          ))}
        </div>
      </div>

      {/* References */}
      {skill.references.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">References</h2>
          <div className="space-y-4">
            {skill.references.map((file) => (
              <FileCard key={file.name} file={file} section="references" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
