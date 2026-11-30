export type CurrencyCode = 'IRT' | 'USD' | 'IQD';
export type LocaleCode = 'fa' | 'ar';

export interface FxRatesSnapshot {
  USD: number; // Toman per 1 USD
  IQD: number; // Toman per 1 IQD
}

export function normalizeDigits(input: string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return input.replace(/[۰-۹٠-٩]/g, (d) => {
    const pIdx = persian.indexOf(d);
    if (pIdx >= 0) return String(pIdx);
    const aIdx = arabic.indexOf(d);
    return aIdx >= 0 ? String(aIdx) : d;
  });
}

export function normalizeIranPhone(raw: string): string {
  const digits = normalizeDigits(raw).replace(/\D/g, '');
  if (digits.startsWith('98') && digits.length === 12) return '0' + digits.slice(2);
  if (digits.startsWith('9') && digits.length === 10) return '0' + digits;
  return digits;
}

export function formatMoney(
  amountToman: number | string,
  currency: CurrencyCode,
  rates: FxRatesSnapshot,
  locale: LocaleCode = 'fa',
): string {
  const numeric = typeof amountToman === 'string' ? Number(amountToman) : amountToman;
  if (!Number.isFinite(numeric)) return '—';

  if (currency === 'USD') {
    const usd = rates.USD > 0 ? Math.round((numeric / rates.USD) * 100) / 100 : 0;
    return `$${usd.toLocaleString('en-US')}`;
  }
  if (currency === 'IQD') {
    const iqd = rates.IQD > 0 ? Math.round(numeric / rates.IQD) : 0;
    return `${iqd.toLocaleString('en-US')} ${locale === 'ar' ? 'د.ع' : 'دینار'}`;
  }
  const formatted = Math.round(numeric).toLocaleString(locale === 'ar' ? 'ar-IQ' : 'fa-IR');
  return `${formatted} ${locale === 'ar' ? 'تومان' : 'تومان'}`;
}

export const SITE_BRAND = {
  nameFa: 'اسکانیاچی',
  nameAr: 'سكانيا تشي',
  nameEn: 'ScaniaChi',
  taglineFa: 'فروشگاه تخصصی قطعات استوک اصلی اسکانیا',
  taglineAr: 'المتجر المتخصص لقطع غيار سكانيا الأصلية المستعملة',
  phones: [
    { labelFa: 'جوادزاده', labelAr: 'جوادزاده', number: '09153441442' },
    { labelFa: 'همایونفر', labelAr: 'همايونفر', number: '09153528042' },
  ],
  telegramUrl: 'https://t.me/scaniachi',
  telegramHandle: 't.me/scaniachi',
  instagramUrl: 'https://instagram.com/scania.chi',
  instagramHandle: '@scania.chi',
  developerCredit: 'سن استدیو (scenestudio.ir)',
} as const;
