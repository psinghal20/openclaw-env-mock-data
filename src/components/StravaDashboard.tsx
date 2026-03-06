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

interface StravaDashboardProps {
  data: HealthcareServerIndex;
}

interface StravaActivity {
  id: string;
  name: string;
  type: string;
  date: string;
  start_date: string;
  distance_km: number;
  moving_time_min: number;
  calories: number;
  average_heartrate: number;
  max_heartrate: number;
  total_elevation_gain: number;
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

function getActivityEmoji(type: string): string {
  switch (type) {
    case "Run": return "🏃";
    case "Ride":
    case "Cycling": return "🚴";
    case "Swim": return "🏊";
    case "Hike": return "🥾";
    case "Walk": return "🚶";
    case "WeightTraining": return "🏋️";
    case "Yoga": return "🧘";
    case "Climbing": return "🧗";
    default: return "🎯";
  }
}

const TYPE_COLORS: Record<string, string> = {
  Run: "#3b82f6",
  Ride: "#10b981",
  Swim: "#06b6d4",
  Hike: "#f59e0b",
  Walk: "#8b5cf6",
  WeightTraining: "#ef4444",
  Yoga: "#ec4899",
  Climbing: "#f97316",
};

function getTypeColor(type: string): string {
  return TYPE_COLORS[type] || "#6b7280";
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

export default function StravaDashboard({ data }: StravaDashboardProps) {
  // Extract activities from categories
  const activities = (data.categories.find((c) => c.id === "activities")?.items || []) as unknown as StravaActivity[];

  // Sort by date (oldest first for charts)
  const sortedActivities = [...activities].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Calculate summary metrics
  const totalActivities = activities.length;
  const totalDistance = activities.reduce((sum, a) => sum + (a.distance_km || 0), 0);
  const totalCalories = activities.reduce((sum, a) => sum + (a.calories || 0), 0);
  const avgDuration = activities.length > 0
    ? Math.round(activities.reduce((sum, a) => sum + (a.moving_time_min || 0), 0) / activities.length)
    : 0;
  const activitiesWithHR = activities.filter((a) => a.average_heartrate > 0);
  const avgHeartRate = activitiesWithHR.length > 0
    ? Math.round(activitiesWithHR.reduce((sum, a) => sum + a.average_heartrate, 0) / activitiesWithHR.length)
    : 0;

  // Activity timeline chart data (last 20, calories per activity colored by type)
  const timelineData = sortedActivities.map((a) => ({
    date: formatDate(a.date),
    calories: a.calories || 0,
    type: a.type,
    name: a.name,
    fill: getTypeColor(a.type),
  }));

  // Distance over time (last 20 activities with distance > 0)
  const distanceData = sortedActivities
    .filter((a) => a.distance_km > 0)
    
    .map((a) => ({
      date: formatDate(a.date),
      distance: Math.round(a.distance_km * 10) / 10,
    }));

  // Heart rate over time (last 20 activities with HR data)
  const hrData = sortedActivities
    .filter((a) => a.average_heartrate > 0)
    
    .map((a) => ({
      date: formatDate(a.date),
      avg: Math.round(a.average_heartrate),
      max: Math.round(a.max_heartrate),
    }));

  // Activity type breakdown for pie chart
  const typeCounts: Record<string, number> = {};
  activities.forEach((a) => {
    typeCounts[a.type] = (typeCounts[a.type] || 0) + 1;
  });
  const activityPieData = Object.entries(typeCounts).map(([name, count]) => ({
    name,
    value: count,
  }));
  const PIE_COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#06b6d4"];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <SummaryCard title="Total Activities" value={totalActivities} icon="🏅" />
        <SummaryCard title="Total Distance" value={Math.round(totalDistance)} unit="km" icon="📏" />
        <SummaryCard title="Total Calories" value={Math.round(totalCalories)} icon="🔥" />
        <SummaryCard title="Avg Duration" value={avgDuration} unit="min" icon="⏱️" />
        <SummaryCard title="Avg Heart Rate" value={avgHeartRate} unit="bpm" icon="❤️" />
      </div>

      {/* Activity Timeline Chart */}
      <div className="card-static p-4">
        <h3 className="text-lg font-semibold mb-4">Activity Timeline (All Activities)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fill: "var(--muted)", fontSize: 12 }} />
              <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} unit=" cal" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                }}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter={(value: any, _name: any, props: any) => [
                  `${value} cal — ${props.payload.name} (${props.payload.type})`,
                  "Calories",
                ]}
              />
              <Bar dataKey="calories" name="Calories">
                {timelineData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distance Over Time */}
        <div className="card-static p-4">
          <h3 className="text-lg font-semibold mb-4">Distance Over Time</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={distanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fill: "var(--muted)", fontSize: 12 }} />
                <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} unit=" km" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="distance"
                  stroke={COLORS.success}
                  fill={COLORS.success}
                  fillOpacity={0.3}
                  name="Distance (km)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Heart Rate Over Time */}
        <div className="card-static p-4">
          <h3 className="text-lg font-semibold mb-4">Heart Rate Over Time</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hrData}>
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
                  dataKey="avg"
                  stroke={COLORS.warning}
                  strokeWidth={2}
                  dot={{ fill: COLORS.warning, strokeWidth: 2 }}
                  name="Avg HR"
                />
                <Line
                  type="monotone"
                  dataKey="max"
                  stroke={COLORS.danger}
                  strokeWidth={2}
                  dot={{ fill: COLORS.danger, strokeWidth: 2 }}
                  name="Max HR"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Activity Type Breakdown */}
      {activityPieData.length > 0 && (
        <div className="card-static p-4">
          <h3 className="text-lg font-semibold mb-4">Activity Type Breakdown</h3>
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="h-64 w-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={activityPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {activityPieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-2">
              {activityPieData.map((activity, index) => (
                <div key={activity.name} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                  />
                  <span className="text-sm">
                    {activity.name}: {activity.value} sessions
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Activities List */}
      {activities.length > 0 && (
        <div className="card-static p-4">
          <h3 className="text-lg font-semibold mb-4">All Activities</h3>
          <div className="space-y-2">
            {activities.map((activity, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{getActivityEmoji(activity.type)}</span>
                  <div>
                    <div className="font-medium">{activity.name}</div>
                    <div className="text-sm text-[var(--muted)]">{formatDate(activity.date)}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{activity.moving_time_min} min</div>
                  <div className="text-sm text-[var(--muted)]">
                    {activity.distance_km > 0 && `${Math.round(activity.distance_km * 10) / 10} km · `}
                    {activity.calories > 0 && `${activity.calories} cal`}
                    {activity.total_elevation_gain > 0 && ` · ${activity.total_elevation_gain}m ↑`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
