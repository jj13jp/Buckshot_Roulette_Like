import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Tailwindクラスを安全に結合する（shadcn/ui流儀）。 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
