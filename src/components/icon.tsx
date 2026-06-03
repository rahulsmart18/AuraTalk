import {
  Smile,
  Leaf,
  Sparkles,
  Briefcase,
  Heart,
  Users,
  ShieldCheck,
  MessageCircle,
  Snowflake,
  Flame,
  Zap,
  BarChart3,
  Trophy,
  Star,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Smile,
  Leaf,
  Sparkles,
  Briefcase,
  Heart,
  Users,
  ShieldCheck,
  MessageCircle,
  Snowflake,
  Flame,
  Zap,
  BarChart3,
  Trophy,
  Star,
};

export function Icon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Cmp = ICONS[name] ?? Sparkles;
  return <Cmp className={className} />;
}
