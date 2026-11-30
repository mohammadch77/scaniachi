/**
 * SEO-optimized Finglish slug generator for ScaniaChi URLs.
 * Converts Persian/Arabic truck-part titles + OEM part numbers into clean
 * lowercase ASCII hyphenated slugs: e.g. "فلت فرمان اسکانیا" + "1859661"
 * -> "felt-farman-scania-1859661"
 */
const DOMAIN_DICTIONARY: Array<[RegExp, string]> = [
  [/اسکانیا/g, 'scania'],
  [/استوک/g, 'stock'],
  [/اروپایی/g, 'european'],
  [/اصلی/g, 'asli'],
  [/فلت/g, 'felt'],
  [/فرمان/g, 'farman'],
  [/کلیدهای|کلید/g, 'kelid'],
  [/اتاق/g, 'otagh'],
  [/داشبورد/g, 'dashboard'],
  [/بردهای|برد/g, 'board'],
  [/موتور/g, 'motor'],
  [/گیربکس/g, 'gearbox'],
  [/دیفرانسیل/g, 'differential'],
  [/سنسورهای|سنسور/g, 'sensor'],
  [/فشار/g, 'feshar'],
  [/ریل/g, 'rail'],
  [/سوخت/g, 'sookht'],
  [/انژکتور/g, 'injector'],
  [/توربوشارژر|توربو/g, 'turbo'],
  [/ترمز/g, 'tormoz'],
  [/چراغ/g, 'cheragh'],
  [/آینه/g, 'ayeneh'],
  [/بدنه/g, 'badaneh'],
  [/کابین/g, 'cabin'],
  [/شیشه‌بالابر|شیشه بالابر/g, 'shisheh-balabar'],
  [/جعبه فیوز/g, 'fuse-box'],
  [/تست‌شده|تست شده/g, 'tested'],
  [/پک کامل|پک/g, 'pack'],
  [/سری/g, 'series'],
  [/قطعات/g, 'parts'],
  [/قطعه/g, 'part'],
];

const CHAR_MAP: Record<string, string> = {
  'آ': 'a', 'ا': 'a', 'أ': 'a', 'إ': 'e', 'ب': 'b', 'پ': 'p', 'ت': 't', 'ث': 's',
  'ج': 'j', 'چ': 'ch', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z',
  'ژ': 'zh', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'z', 'ط': 't', 'ظ': 'z', 'ع': 'a',
  'غ': 'gh', 'ف': 'f', 'ق': 'gh', 'ک': 'k', 'ك': 'k', 'گ': 'g', 'ل': 'l', 'م': 'm',
  'ن': 'n', 'و': 'o', 'ه': 'h', 'ة': 'h', 'ی': 'i', 'ي': 'i', 'ئ': 'y',
  '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
};

export function toFinglishSlug(input: string, partNumber?: string): string {
  let text = input.trim().toLowerCase();
  for (const [pattern, replacement] of DOMAIN_DICTIONARY) {
    text = text.replace(pattern, ` ${replacement} `);
  }
  let out = '';
  for (const ch of text) {
    if (CHAR_MAP[ch] !== undefined) {
      out += CHAR_MAP[ch];
    } else if (/[a-z0-9]/.test(ch)) {
      out += ch;
    } else if (/[\s\-_\/.]/.test(ch)) {
      out += '-';
    }
  }
  if (partNumber) {
    const cleanPart = partNumber.toLowerCase().replace(/[^a-z0-9]+/g, '');
    if (cleanPart && !out.includes(cleanPart)) {
      out = `${out}-${cleanPart}`;
    }
  }
  return out
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}

export const FINGLISH_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
