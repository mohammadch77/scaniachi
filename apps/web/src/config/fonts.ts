/**
 * ============================================================================
 * SCANIACHI CENTRAL FONT CONFIGURATION (Single-File Swappable & 100% Offline)
 * ============================================================================
 * ZERO external CDN calls (100% resilient to National Internet / نت ملی).
 *
 * Primary Font: YekanBakh (یکان بخ) — drop licensed .woff2 files into:
 *   apps/web/public/fonts/yekanbakh/
 *     - YekanBakh-Regular.woff2   (400)
 *     - YekanBakh-Medium.woff2    (500)
 *     - YekanBakh-SemiBold.woff2  (600)
 *     - YekanBakh-Bold.woff2      (700)
 *     - YekanBakh-ExtraBold.woff2 (800)
 *     - YekanBakh-Black.woff2     (900)
 *
 * To swap the entire website's font family later, ONLY edit this file + fonts.css!
 */
export const FONT_CONFIG = {
  primaryFamily: "'YekanBakh', 'VazirmatnLocal', Tahoma, sans-serif",
  monoFamily: "ui-monospace, 'Cascadia Mono', 'Segoe UI Mono', monospace",
  weights: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900,
  },
} as const;
