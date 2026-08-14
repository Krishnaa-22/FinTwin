import { Bike, Plane, GraduationCap, Home, ShieldCheck, type LucideIcon } from 'lucide-react';

const iconMap: Record<string, LucideIcon> = {
  Bike,
  Plane,
  GraduationCap,
  Home,
  ShieldCheck,
};

export function getGoalIcon(name: string): LucideIcon {
  return iconMap[name] ?? ShieldCheck;
}
