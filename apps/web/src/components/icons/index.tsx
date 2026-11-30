/**
 * ============================================================================
 * SCANIACHI CENTRAL ICON REGISTRY (Single-File Swappable & 100% Bundled SVG)
 * ============================================================================
 * Every page & component imports ONLY `<AppIcon name="..." />` from here.
 * - ZERO external icon font CDNs (works 100% under National Internet / offline).
 * - To swap the entire site's icon library (e.g., to Tabler/Phosphor/Custom SVG),
 *   edit ONLY this single file!
 */
import React from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  ChevronLeft,
  Clock,
  Cog,
  Compass,
  Copy,
  Cpu,
  Flame,
  Globe,
  Heart,
  Home,
  LayoutGrid,
  Menu,
  MessageCircle,
  Package,
  Phone,
  Play,
  Plus,
  Search,
  Send,
  ShieldCheck,
  ShoppingCart,
  Sliders,
  Sparkles,
  Trash2,
  Truck,
  User,
  Video,
  Wallet,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react';

export const ICON_MAP = {
  search: Search,
  cart: ShoppingCart,
  user: User,
  wallet: Wallet,
  heart: Heart,
  phone: Phone,
  truck: Truck,
  shield: ShieldCheck,
  verified: BadgeCheck,
  video: Video,
  play: Play,
  cpu: Cpu,
  sliders: Sliders,
  compass: Compass,
  cog: Cog,
  wrench: Wrench,
  package: Package,
  flame: Flame,
  clock: Clock,
  globe: Globe,
  send: Send,
  whatsapp: MessageCircle,
  arrowLeft: ArrowLeft,
  chevronLeft: ChevronLeft,
  plus: Plus,
  copy: Copy,
  check: Check,
  home: Home,
  grid: LayoutGrid,
  menu: Menu,
  close: X,
  trash: Trash2,
  sparkles: Sparkles,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICON_MAP;

interface AppIconProps {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function AppIcon({ name, size = 18, strokeWidth = 2, className }: AppIconProps) {
  const Component = ICON_MAP[name] ?? Package;
  return <Component size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}
