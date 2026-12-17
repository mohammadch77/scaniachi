'use client';

import React from 'react';
import { AppIcon, type IconName } from '@/components/icons';
import { useStore } from '@/context/store-context';

interface BrandedProductImageProps {
  src?: string | null;
  alt: string;
  partNumber: string;
  fallbackIcon?: IconName;
  size?: 'card' | 'detail';
}

/**
 * Unified ScaniaChi Studio Photo Template:
 * Wraps any user-uploaded raw photo (vertical, square, or horizontal)
 * inside a consistent Blue & White branded studio frame.
 */
export function BrandedProductImage({
  src,
  alt,
  partNumber,
  fallbackIcon = 'package',
  size = 'card',
}: BrandedProductImageProps) {
  const { isEn } = useStore();
  const heightCls = size === 'detail' ? 'h-72 p-3 sm:h-80 sm:p-4' : 'h-32 p-1.5 sm:h-48 sm:p-2.5';

  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden rounded-xl border border-blue-200/80 bg-gradient-to-b from-white via-scania-ice/55 to-blue-50/70 ${heightCls}`}
    >
      {/* Subtle Studio Corner Accents */}
      <span className="pointer-events-none absolute left-0 top-0 h-5 w-5 rounded-br-xl border-b border-r border-blue-200/80 bg-white/80" />
      <span className="pointer-events-none absolute right-0 top-0 h-5 w-5 rounded-bl-xl border-b border-l border-blue-200/80 bg-white/80" />

      {src ? (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-lg bg-white/90 p-1.5 shadow-soft ring-1 ring-blue-100">
          <img
            src={src}
            alt={alt}
            loading="lazy"
            className="max-h-full max-w-full rounded-md object-contain transition duration-300 group-hover:scale-105"
          />
          {/* Branded ScaniaChi Studio Watermark */}
          <span className="pointer-events-none absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-md border border-blue-200/70 bg-white/90 px-1.5 py-0.5 text-[9px] font-black text-scania-navy shadow-sm backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-scania-blue" />
            {isEn ? 'ScaniaChi' : 'اسکانیاچی'}
          </span>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 text-scania-navy">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-line bg-white shadow-soft">
            <AppIcon name={fallbackIcon} size={30} className="text-scania-blue" />
          </div>
          <span className="rounded-md border border-line-strong bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-scania-navy">
            OEM {partNumber}
          </span>
        </div>
      )}
    </div>
  );
}
