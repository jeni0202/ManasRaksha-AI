import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { AlertLevel, MoodOption } from "@/types";

/**
 * Merges Tailwind CSS classes cleanly without conflicting utilities.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

let demoIdCounter = 1000;

/**
 * Generates a unique synthetic ID for local demo records without calling impure Date.now inside render scopes.
 */
export function nextDemoId(prefix: string): string {
  demoIdCounter += 1;
  return `${prefix}-${demoIdCounter}`;
}

export interface MoodMetadata {
  value: MoodOption;
  label: string;
  gentleDescription: string;
  defaultScore: number;
  badgeClass: string;
}

/**
 * Non-judgmental mood metadata designed for trauma-informed daily check-ins.
 */
export const MOOD_OPTIONS: MoodMetadata[] = [
  {
    value: "calm",
    label: "Steady & Calm",
    gentleDescription: "Feeling grounded and relatively at ease today.",
    defaultScore: 8.5,
    badgeClass: "bg-[#E5F0E7] text-[#174B35] border-[#C6DEC9]",
  },
  {
    value: "hopeful",
    label: "Quietly Hopeful",
    gentleDescription: "Taking things one step at a time with some relief.",
    defaultScore: 7.5,
    badgeClass: "bg-[#EEF5F0] text-[#1F5C41] border-[#D0E3D4]",
  },
  {
    value: "tired",
    label: "Low Energy / Tired",
    gentleDescription: "Fatigued or needing gentle rest without pressure.",
    defaultScore: 6.0,
    badgeClass: "bg-[#F3F5F2] text-[#45564C] border-[#D8E0DA]",
  },
  {
    value: "anxious",
    label: "Uneasy / Tense",
    gentleDescription: "Carrying worry, restlessness, or difficulty relaxing.",
    defaultScore: 4.5,
    badgeClass: "bg-[#FDF6E9] text-[#7D5315] border-[#EFE0BC]",
  },
  {
    value: "overwhelmed",
    label: "Overwhelmed",
    gentleDescription: "Everything feels heavy or hard to manage right now.",
    defaultScore: 3.5,
    badgeClass: "bg-[#FCEFE8] text-[#8B3E1E] border-[#F0D0BF]",
  },
  {
    value: "distressed",
    label: "Needing Support",
    gentleDescription: "Having a very hard moment and may benefit from outreach.",
    defaultScore: 2.5,
    badgeClass: "bg-[#FBEBEC] text-[#8E2A32] border-[#ECC8CA]",
  },
];

export function getMoodMeta(mood: MoodOption): MoodMetadata {
  return MOOD_OPTIONS.find((item) => item.value === mood) ?? MOOD_OPTIONS[2];
}

export function getAlertMeta(level: AlertLevel): {
  label: string;
  badgeClass: string;
  dotClass: string;
} {
  switch (level) {
    case "priority":
      return {
        label: "Priority Follow-up",
        badgeClass: "bg-[#FBEBEC] text-[#8E2A32] border-[#ECC8CA]",
        dotClass: "bg-[#A9343E]",
      };
    case "elevated":
      return {
        label: "Elevated Attention",
        badgeClass: "bg-[#FCEFE8] text-[#8B3E1E] border-[#F0D0BF]",
        dotClass: "bg-[#B8572A]",
      };
    case "watch":
      return {
        label: "Gentle Check-in",
        badgeClass: "bg-[#FDF6E9] text-[#7D5315] border-[#EFE0BC]",
        dotClass: "bg-[#A6741D]",
      };
    case "stable":
    default:
      return {
        label: "Steady Progress",
        badgeClass: "bg-[#E5F0E7] text-[#174B35] border-[#C6DEC9]",
        dotClass: "bg-[#174B35]",
      };
  }
}
