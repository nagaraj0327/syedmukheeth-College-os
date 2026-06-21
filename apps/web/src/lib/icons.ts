/**
 * Central icon map. Content modules reference icons by string name so they
 * stay serializable; components resolve them through this map.
 */
import {
  Cpu,
  CircuitBoard,
  Cog,
  BrainCircuit,
  Briefcase,
  FlaskConical,
  Award,
  Globe2,
  Users,
  type LucideIcon,
} from "lucide-react";

export const iconMap: Record<string, LucideIcon> = {
  Cpu,
  CircuitBoard,
  Cog,
  BrainCircuit,
  Briefcase,
  FlaskConical,
  Award,
  Globe2,
  Users,
};

export function getIcon(name: string): LucideIcon {
  return iconMap[name] ?? Cpu;
}
