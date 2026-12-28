/**
 * ============================================================================
 * SCANIACHI CENTRAL ICON REGISTRY (Single-File Swappable & 100% Bundled SVG)
 * ============================================================================
 * Every page & component imports ONLY `<AppIcon name="..." />` or authentic
 * brand icons (`BrandWhatsAppIcon`, `BrandInstagramIcon`, `BrandTelegramIcon`)
 * from here.
 * - ZERO external icon font CDNs (works 100% under National Internet / offline).
 * - To swap the entire site's icon library, edit ONLY this single file!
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
  LogOut,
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
  logout: LogOut,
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

/** Authentic WhatsApp Brand Mark SVG (100% bundled, zero external CDN) */
export function BrandWhatsAppIcon({ size = 22, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.353.615 4.651 1.783 6.676L2.56 29.44l6.942-1.82a13.28 13.28 0 0 0 6.502 1.716h.005c7.363 0 13.324-5.973 13.324-13.332 0-3.562-1.387-6.912-3.904-9.431a13.255 13.255 0 0 0-9.425-3.906zm7.756 18.882c-.328.922-1.912 1.762-2.648 1.872-.683.102-1.547.145-2.495-.157-.576-.183-1.315-.427-2.26-.835-3.977-1.718-6.574-5.736-6.773-6-.198-.266-1.617-2.152-1.617-4.104 0-1.953 1.023-2.912 1.386-3.31.363-.397.793-.497 1.057-.497.265 0 .529.003.76.014.244.012.571-.093.893.681.329.793 1.123 2.743 1.222 2.942.099.198.165.43.033.694-.132.265-.198.43-.397.661-.198.232-.417.518-.595.695-.199.198-.406.413-.174.81.231.397 1.029 1.698 2.21 2.75 1.519 1.354 2.799 1.774 3.196 1.973.397.198.628.165.86-.099.231-.265.992-1.158 1.257-1.555.264-.397.529-.331.892-.199.364.133 2.315 1.092 2.712 1.29.397.199.661.298.76.463.1.166.1.96-.228 1.882z" />
    </svg>
  );
}

/** Authentic Instagram Brand Mark SVG (100% bundled, zero external CDN) */
export function BrandInstagramIcon({ size = 22, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" strokeWidth="2.4" />
    </svg>
  );
}

/** Authentic Telegram Paper-Plane Brand Mark SVG (100% bundled, zero external CDN) */
export function BrandTelegramIcon({ size = 22, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M21.944 4.11a1.5 1.5 0 0 0-1.608-.232L2.88 11.094a1.45 1.45 0 0 0 .11 2.716l4.28 1.38 1.61 5.027a1.15 1.15 0 0 0 1.91.452l2.444-2.404 4.244 3.11a1.5 1.5 0 0 0 2.357-.89l2.638-14.95a1.5 1.5 0 0 0-.53-1.425zM9.47 14.71l-.79 3.208-.996-3.112 9.48-6.418-7.694 6.322z" />
    </svg>
  );
}

/** Authentic Neshan Map & Navigation Emblem SVG (100% bundled, zero external CDN) */
export function BrandNeshanIcon({ size = 22, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#1C69FF" />
      <path
        d="M16 5.5C11.305 5.5 7.5 9.305 7.5 14c0 5.65 6.84 11.53 8.03 12.5a.75.75 0 0 0 .94 0C17.66 25.53 24.5 19.65 24.5 14c0-4.695-3.805-8.5-8.5-8.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M16 9.3 19.7 17.5 16 15.85 12.3 17.5 16 9.3Z"
        fill="#1C69FF"
      />
    </svg>
  );
}
