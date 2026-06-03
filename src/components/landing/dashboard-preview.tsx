import { MessageCircle, TrendingUp } from "lucide-react";
import { ProgressRing } from "@/components/ui/progress-ring";
import {
  StatCard,
  StreakChip,
  WeeklyChart,
  GrowthPill,
} from "@/components/gamification";
import type { WeeklyPoint } from "@/types/chat";

const week: WeeklyPoint[] = [
  { day: "2026-05-27", messages: 4, xp: 60 },
  { day: "2026-05-28", messages: 9, xp: 120 },
  { day: "2026-05-29", messages: 6, xp: 80 },
  { day: "2026-05-30", messages: 12, xp: 160 },
  { day: "2026-05-31", messages: 8, xp: 110 },
  { day: "2026-06-01", messages: 14, xp: 190 },
  { day: "2026-06-02", messages: 11, xp: 150 },
];

export function DashboardPreview() {
  return (
    <div className="glass-panel p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold">Your growth dashboard</p>
        <GrowthPill value={18} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-card flex flex-col items-center justify-center p-4">
          <ProgressRing value={78} label="78" sublabel="Confidence" />
          <p className="mt-2 text-xs font-medium text-success">↑ +12% this week</p>
        </div>
        <div className="glass-card flex flex-col items-center justify-center p-4">
          <ProgressRing
            value={84}
            label="84"
            sublabel="Communication"
            tone="accent"
          />
        </div>
        <div className="grid gap-4">
          <StreakChip current={7} longest={11} />
          <StatCard
            label="Conversations"
            value="32"
            hint="completed"
            icon={<MessageCircle className="h-4 w-4" />}
            tone="accent"
          />
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <WeeklyChart data={week} />
        </div>
        <StatCard
          label="Weekly growth"
          value="+18%"
          hint="practice momentum"
          icon={<TrendingUp className="h-4 w-4 text-success" />}
          tone="neutral"
        />
      </div>
    </div>
  );
}
