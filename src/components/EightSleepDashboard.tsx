"use client";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { HealthcareServerIndex } from "@/types";

interface EightSleepDashboardProps {
  data: HealthcareServerIndex;
}

interface SleepSession {
  id: string;
  date: string;
  bedtime: string;
  wake_time: string;
  total_hours: number;
  deep_duration_s: number;
  rem_duration_s: number;
  light_duration_s: number;
  awake_duration_s: number;
  sleep_fitness_score: number;
  quality_score: number;
  avg_heart_rate: number;
  hrv_ms: number;
  respiratory_rate: number;
  temp_left: number;
  temp_right: number;
}

interface TemperatureSchedule {
  id: string;
  label: string;
  time_of_night: string;
  temp_level: number;
  side: string;
  active: boolean;
}

interface Alarm {
  id: string;
  time: string;
  days_of_week: string;
  enabled: boolean;
  vibration: boolean;
  vibration_intensity: number;
  thermal_alarm: boolean;
  sound: string;
}

const COLORS = {
  primary: "#3b82f6",
  secondary: "#8b5cf6",
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#ef4444",
  deep: "#6366f1",
  light: "#a5b4fc",
  rem: "#c084fc",
  awake: "#f87171",
};

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function SummaryCard({
  title,
  value,
  unit,
  trend,
  icon,
}: {
  title: string;
  value: string | number;
  unit?: string;
  trend?: { value: number; isPositive: boolean };
  icon: string;
}) {
  return (
    <div className="card-static p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[var(--muted)]">{title}</p>
          <p className="text-2xl font-bold mt-1">
            {typeof value === "number" ? value.toLocaleString() : value}
            {unit && <span className="text-sm font-normal text-[var(--muted)] ml-1">{unit}</span>}
          </p>
          {trend && (
            <p className={`text-xs mt-1 ${trend.isPositive ? "text-green-500" : "text-red-500"}`}>
              {trend.isPositive ? "+" : ""}{trend.value}% vs last week
            </p>
          )}
        </div>
        <span className="text-2xl">{icon}</span>
      </div>
    </div>
  );
}

export default function EightSleepDashboard({ data }: EightSleepDashboardProps) {
  // Extract data from categories
  const sleepSessions = (data.categories.find((c) => c.id === "sleep_sessions")?.items || []) as unknown as SleepSession[];
  const temperatureSchedules = (data.categories.find((c) => c.id === "temperature_schedules")?.items || []) as unknown as TemperatureSchedule[];
  const alarms = (data.categories.find((c) => c.id === "alarms")?.items || []) as unknown as Alarm[];

  // Sort by date (oldest first for charts)
  const sortedSessions = [...sleepSessions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Calculate summary metrics
  const avgSleepDuration = sleepSessions.length > 0
    ? (sleepSessions.reduce((sum, d) => sum + d.total_hours, 0) / sleepSessions.length).toFixed(1)
    : "0";
  const avgSleepScore = sleepSessions.length > 0
    ? Math.round(sleepSessions.reduce((sum, d) => sum + d.sleep_fitness_score, 0) / sleepSessions.length)
    : 0;
  const avgQualityScore = sleepSessions.length > 0
    ? Math.round(sleepSessions.reduce((sum, d) => sum + d.quality_score, 0) / sleepSessions.length)
    : 0;
  const avgHRV = sleepSessions.length > 0
    ? Math.round(sleepSessions.reduce((sum, d) => sum + d.hrv_ms, 0) / sleepSessions.length)
    : 0;
  const avgHR = sleepSessions.length > 0
    ? Math.round(sleepSessions.reduce((sum, d) => sum + d.avg_heart_rate, 0) / sleepSessions.length)
    : 0;

  // Prepare chart data (last 14 days)
  const sleepStagesChartData = sortedSessions.map((d) => ({
    date: formatDate(d.date),
    deep: Math.round((d.deep_duration_s / 3600) * 10) / 10,
    rem: Math.round((d.rem_duration_s / 3600) * 10) / 10,
    light: Math.round((d.light_duration_s / 3600) * 10) / 10,
    awake: Math.round((d.awake_duration_s / 3600) * 10) / 10,
  }));

  const scoresChartData = sortedSessions.map((d) => ({
    date: formatDate(d.date),
    sleep_fitness: d.sleep_fitness_score,
    quality: d.quality_score,
  }));

  const hrvHrChartData = sortedSessions.map((d) => ({
    date: formatDate(d.date),
    hrv: d.hrv_ms,
    hr: d.avg_heart_rate,
  }));

  const alarm = alarms.length > 0 ? alarms[0] : null;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <SummaryCard title="Avg Sleep Duration" value={avgSleepDuration} unit="hrs" icon="🛏️" />
        <SummaryCard title="Avg Sleep Score" value={avgSleepScore} icon="💤" />
        <SummaryCard title="Avg Quality Score" value={avgQualityScore} icon="⭐" />
        <SummaryCard title="Avg HRV" value={avgHRV} unit="ms" icon="📈" />
        <SummaryCard title="Avg Resting HR" value={avgHR} unit="bpm" icon="❤️" />
      </div>

      {/* Sleep Duration Stacked Bar Chart */}
      <div className="card-static p-4">
        <h3 className="text-lg font-semibold mb-4">Sleep Stages (90 Days)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sleepStagesChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fill: "var(--muted)", fontSize: 12 }} />
              <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} unit="h" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Bar dataKey="deep" stackId="a" fill={COLORS.deep} name="Deep" />
              <Bar dataKey="rem" stackId="a" fill={COLORS.rem} name="REM" />
              <Bar dataKey="light" stackId="a" fill={COLORS.light} name="Light" />
              <Bar dataKey="awake" stackId="a" fill={COLORS.awake} name="Awake" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Two-column grid: Scores + HRV/HR */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sleep Scores Chart */}
        <div className="card-static p-4">
          <h3 className="text-lg font-semibold mb-4">Sleep Scores (90 Days)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={scoresChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fill: "var(--muted)", fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fill: "var(--muted)", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="sleep_fitness"
                  stroke={COLORS.primary}
                  strokeWidth={2}
                  dot={{ fill: COLORS.primary, strokeWidth: 2 }}
                  name="Sleep Fitness"
                />
                <Line
                  type="monotone"
                  dataKey="quality"
                  stroke={COLORS.secondary}
                  strokeWidth={2}
                  dot={{ fill: COLORS.secondary, strokeWidth: 2 }}
                  name="Quality"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* HRV & Heart Rate Chart */}
        <div className="card-static p-4">
          <h3 className="text-lg font-semibold mb-4">HRV & Heart Rate (90 Days)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hrvHrChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fill: "var(--muted)", fontSize: 12 }} />
                <YAxis yAxisId="left" tick={{ fill: "var(--muted)", fontSize: 12 }} unit=" ms" />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: "var(--muted)", fontSize: 12 }} unit=" bpm" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="hrv"
                  stroke={COLORS.success}
                  strokeWidth={2}
                  dot={{ fill: COLORS.success, strokeWidth: 2 }}
                  name="HRV (ms)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="hr"
                  stroke={COLORS.danger}
                  strokeWidth={2}
                  dot={{ fill: COLORS.danger, strokeWidth: 2 }}
                  name="Heart Rate (bpm)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Temperature Schedules */}
      {temperatureSchedules.length > 0 && (
        <div className="card-static p-4">
          <h3 className="text-lg font-semibold mb-4">Temperature Schedules</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {temperatureSchedules.map((schedule) => (
              <div key={schedule.id} className="card-static p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold">{schedule.label}</p>
                    <p className="text-sm text-[var(--muted)] mt-1">{schedule.time_of_night}</p>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      schedule.active
                        ? "bg-green-500/20 text-green-400"
                        : "bg-gray-500/20 text-gray-400"
                    }`}
                  >
                    {schedule.active ? "Active" : "Inactive"}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-4">
                  <div>
                    <p className="text-sm text-[var(--muted)]">Temp Level</p>
                    <p className="text-lg font-bold">{schedule.temp_level}</p>
                  </div>
                  <div>
                    <p className="text-sm text-[var(--muted)]">Side</p>
                    <p className="text-lg font-bold capitalize">{schedule.side}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Alarm Info */}
      {alarm && (
        <div className="card-static p-4">
          <h3 className="text-lg font-semibold mb-4">Alarm</h3>
          <div className="card-static p-4 max-w-md">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-2xl font-bold">{alarm.time}</p>
                <p className="text-sm text-[var(--muted)] mt-1">{alarm.days_of_week}</p>
              </div>
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  alarm.enabled
                    ? "bg-green-500/20 text-green-400"
                    : "bg-gray-500/20 text-gray-400"
                }`}
              >
                {alarm.enabled ? "Enabled" : "Disabled"}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <p className="text-sm text-[var(--muted)]">Vibration</p>
                <p className="font-medium">{alarm.vibration ? `On (${alarm.vibration_intensity}%)` : "Off"}</p>
              </div>
              <div>
                <p className="text-sm text-[var(--muted)]">Thermal Alarm</p>
                <p className="font-medium">{alarm.thermal_alarm ? "On" : "Off"}</p>
              </div>
              <div>
                <p className="text-sm text-[var(--muted)]">Sound</p>
                <p className="font-medium">{alarm.sound}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
