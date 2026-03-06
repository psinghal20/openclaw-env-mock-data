"use client";

import {
  AreaChart,
  Area,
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
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { HealthcareServerIndex } from "@/types";

interface AppleHealthDashboardProps {
  data: HealthcareServerIndex;
}

interface Workout {
  date: string;
  activity_type: string;
  duration_min: number;
  calories: number;
  distance_km: number;
}

interface HeartRate {
  date: string;
  min_bpm: number;
  max_bpm: number;
  avg_bpm: number;
  reading_count: number;
}

interface Sleep {
  date: string;
  total_hours: number;
  record_count: number;
}

interface Steps {
  date: string;
  steps: number;
}

interface VO2Max {
  date: string;
  value: number;
  unit: string;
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

export default function AppleHealthDashboard({ data }: AppleHealthDashboardProps) {
  // Extract data from categories
  const workouts = (data.categories.find((c) => c.id === "workouts")?.items || []) as unknown as Workout[];
  const heartRateData = (data.categories.find((c) => c.id === "heart_rate")?.items || []) as unknown as HeartRate[];
  const sleepData = (data.categories.find((c) => c.id === "sleep")?.items || []) as unknown as Sleep[];
  const stepsData = (data.categories.find((c) => c.id === "steps")?.items || []) as unknown as Steps[];
  const vo2MaxData = (data.categories.find((c) => c.id === "vo2_max")?.items || []) as unknown as VO2Max[];

  // Sort by date (oldest first for charts)
  const sortedSteps = [...stepsData].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const sortedSleep = [...sleepData].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const sortedHeartRate = [...heartRateData].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const sortedVO2Max = [...vo2MaxData].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Calculate summary metrics
  const avgSteps = stepsData.length > 0
    ? Math.round(stepsData.reduce((sum, d) => sum + d.steps, 0) / stepsData.length)
    : 0;
  const avgSleep = sleepData.length > 0
    ? (sleepData.reduce((sum, d) => sum + d.total_hours, 0) / sleepData.length).toFixed(1)
    : "0";
  const avgHR = heartRateData.length > 0
    ? Math.round(heartRateData.reduce((sum, d) => sum + d.avg_bpm, 0) / heartRateData.length)
    : 0;
  const totalWorkouts = workouts.length;
  const latestVO2Max = sortedVO2Max.length > 0
    ? sortedVO2Max[sortedVO2Max.length - 1]
    : null;

  // Prepare chart data
  const stepsChartData = sortedSteps.map((d) => ({
    date: formatDate(d.date),
    steps: d.steps,
    goal: 10000,
  }));

  const sleepChartData = sortedSleep.map((d) => ({
    date: formatDate(d.date),
    hours: d.total_hours,
  }));

  const hrChartData = sortedHeartRate.map((d) => ({
    date: formatDate(d.date),
    min: d.min_bpm,
    avg: d.avg_bpm,
    max: d.max_bpm,
  }));

  // Workout breakdown by activity_type
  const workoutCounts: Record<string, number> = {};
  workouts.forEach((w) => {
    workoutCounts[w.activity_type] = (workoutCounts[w.activity_type] || 0) + 1;
  });
  const workoutPieData = Object.entries(workoutCounts).map(([name, count]) => ({
    name,
    value: count,
  }));
  const PIE_COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#06b6d4"];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <SummaryCard title="Avg Steps/Day" value={avgSteps} icon="👟" />
        <SummaryCard title="Avg Sleep" value={avgSleep} unit="hrs" icon="😴" />
        <SummaryCard title="Avg HR" value={avgHR} unit="bpm" icon="❤️" />
        <SummaryCard title="Total Workouts" value={totalWorkouts} icon="💪" />
        <SummaryCard
          title="Latest VO2 Max"
          value={latestVO2Max ? latestVO2Max.value : "N/A"}
          unit={latestVO2Max ? latestVO2Max.unit : undefined}
          icon="🫁"
        />
      </div>

      {/* Steps Chart */}
      <div className="card-static p-4">
        <h3 className="text-lg font-semibold mb-4">Daily Steps (90 Days)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stepsChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fill: "var(--muted)", fontSize: 12 }} />
              <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />
              <Area
                type="monotone"
                dataKey="steps"
                stroke={COLORS.primary}
                fill={COLORS.primary}
                fillOpacity={0.3}
                name="Steps"
              />
              <Line
                type="monotone"
                dataKey="goal"
                stroke={COLORS.success}
                strokeDasharray="5 5"
                name="Goal"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sleep Duration Chart */}
        <div className="card-static p-4">
          <h3 className="text-lg font-semibold mb-4">Sleep Duration (90 Days)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sleepChartData}>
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
                <Bar dataKey="hours" fill={COLORS.deep} name="Sleep" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Heart Rate Chart */}
        <div className="card-static p-4">
          <h3 className="text-lg font-semibold mb-4">Heart Rate (90 Days)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hrChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fill: "var(--muted)", fontSize: 12 }} />
                <YAxis domain={["dataMin - 5", "dataMax + 5"]} tick={{ fill: "var(--muted)", fontSize: 12 }} unit=" bpm" />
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
                  dataKey="max"
                  stroke={COLORS.danger}
                  strokeWidth={2}
                  dot={{ fill: COLORS.danger, strokeWidth: 2 }}
                  name="Max BPM"
                />
                <Line
                  type="monotone"
                  dataKey="avg"
                  stroke={COLORS.warning}
                  strokeWidth={2}
                  dot={{ fill: COLORS.warning, strokeWidth: 2 }}
                  name="Avg BPM"
                />
                <Line
                  type="monotone"
                  dataKey="min"
                  stroke={COLORS.primary}
                  strokeWidth={2}
                  dot={{ fill: COLORS.primary, strokeWidth: 2 }}
                  name="Min BPM"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Workout Breakdown */}
      {workoutPieData.length > 0 && (
        <div className="card-static p-4">
          <h3 className="text-lg font-semibold mb-4">Workout Breakdown</h3>
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="h-64 w-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={workoutPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {workoutPieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-2">
              {workoutPieData.map((workout, index) => (
                <div key={workout.name} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                  />
                  <span className="text-sm">
                    {workout.name}: {workout.value} sessions
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Activities List */}
      {workouts.length > 0 && (
        <div className="card-static p-4">
          <h3 className="text-lg font-semibold mb-4">All Workouts</h3>
          <div className="space-y-2">
            {workouts.map((workout, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-xl">
                    {workout.activity_type.toLowerCase().includes("run") ? "🏃" :
                     workout.activity_type.toLowerCase().includes("walk") ? "🚶" :
                     workout.activity_type.toLowerCase().includes("yoga") ? "🧘" :
                     workout.activity_type.toLowerCase().includes("cycling") || workout.activity_type.toLowerCase().includes("bike") ? "🚴" :
                     workout.activity_type.toLowerCase().includes("swim") ? "🏊" :
                     workout.activity_type.toLowerCase().includes("weight") || workout.activity_type.toLowerCase().includes("strength") ? "🏋️" :
                     workout.activity_type.toLowerCase().includes("hik") ? "🥾" :
                     "💪"}
                  </span>
                  <div>
                    <div className="font-medium">{workout.activity_type}</div>
                    <div className="text-sm text-[var(--muted)]">{formatDate(workout.date)}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{workout.duration_min} min</div>
                  <div className="text-sm text-[var(--muted)]">{workout.calories} cal</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
