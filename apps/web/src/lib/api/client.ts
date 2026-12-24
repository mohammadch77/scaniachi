import type { BootstrapPayload, CategoryDto, ProductDto } from './types';
import { DEFAULT_SITE_SETTINGS } from '@/lib/site-settings';

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

const SERVER_API_BASE =
  typeof window === 'undefined'
    ? process.env.INTERNAL_API_URL ||
      (API_BASE.startsWith('http') ? API_BASE : 'http://127.0.0.1:4000/api/v1')
    : API_BASE;

// Seed-aligned SSR fallback catalog (guarantees clean SSR build & zero blank screens if API is restarting)
export const FALLBACK_CATEGORIES: CategoryDto[] = [
  { id: 'c1', slug: 'scania-ecu-board', nameFa: 'بردهای الکترونیکی و ECU', nameAr: 'لوحات ECU والإلكترونيات', descriptionFa: 'برد موتور S6 و S8، کوآردیناتور COO7 و جعبه فیوز استوک اصلی اسکانیا', iconKey: 'cpu', _count: { products: 2 } },
  { id: 'c2', slug: 'scania-cabin-dashboard-switches', nameFa: 'کلیدهای اتاق و داشبورد', nameAr: 'مفاتيح المقصورة ولوحة القيادة', descriptionFa: 'پک کامل کلیدهای شیشه‌بالابر، بخاری، کنترل فرمان و داشبورد اسکانیا', iconKey: 'sliders', _count: { products: 1 } },
  { id: 'c3', slug: 'scania-steering-sensors', nameFa: 'فرمان، برق و سنسورها', nameAr: 'المقود والكهرباء والحساسات', descriptionFa: 'فلت فرمان، سنسور فشار ریل، سنسور NOx و ABS اصلی اروپایی', iconKey: 'compass', _count: { products: 1 } },
  { id: 'c4', slug: 'scania-engine-fuel-system', nameFa: 'موتور و سیستم سوخت', nameAr: 'المحرك ونظام الوقود', descriptionFa: 'انژکتور، پمپ سوخت، توربوشارژر و قطعات اصلی موتور اسکانیا', iconKey: 'cog', _count: { products: 1 } },
  { id: 'c5', slug: 'scania-gearbox-differential', nameFa: 'گیربکس و دیفرانسیل', nameAr: 'ناقل الحركة والدفرنس', descriptionFa: 'اپتیکروز، ریتاردر، شیر برقی گیربکس و قطعات دیفرانسیل اسکانیا', iconKey: 'wrench', _count: { products: 0 } },
  { id: 'c6', slug: 'scania-body-lights', nameFa: 'کابین، چراغ و بدنه', nameAr: 'المقصورة والأضواء والهيكل', descriptionFa: 'چراغ جلو LED، آینه بغل و لوازم بدنه‌ی اسکانیا سری R و S', iconKey: 'truck', _count: { products: 1 } },
  { id: 'c7', slug: 'scania-sensors', nameFa: 'سنسورها و فشنگی‌های اسکانیا', nameAr: 'حساسات سكانيا الأصلية', descriptionFa: 'سنسور فشار روغن ریتاردر، سنسور فشار گاز کولر و اگزوز، سنسور شفت گیربکس استوک اصلی اروپایی', iconKey: 'compass', _count: { products: 4 } },
];

export const FALLBACK_PRODUCTS: ProductDto[] = [
  {
    id: 'p1', slug: 'felt-farman-scania-r-s-1859661', sku: 'SC-1859661', partNumber: '1859661',
    titleFa: 'فلت فرمان استوک اصلی اسکانیا سری R و S', titleAr: 'فلت مقود سكانيا أصلي مستعمل فئة R و S',
    shortDescFa: 'فلت فرمان اصلی وارداتی اروپا با لیبل OEM اسکانیا و تست کامل اهمی پین‌ها پیش از ارسال.',
    descriptionFa: 'فلت فرمان (ساعت فرمان) استوک اصلی اروپایی مخصوص کشنده‌های اسکانیا سری R، S و G. تمامی پین‌ها و اتصالات سوکت پیش از ثبت در انبار توسط کارشناسان فنی اسکانیاچی تست شده و با ۴۸ ساعت مهلت تست فنی ارسال می‌گردد.',
    condition: 'GENUINE_USED_EU', warrantyFa: '۴۸ ساعت مهلت تست فنی و تضمین اصالت',
    compatibleModels: ['R420', 'R440', 'R450', 'S500', 'G410'],
    specsJson: { 'شماره فنی OEM': '1859661', 'کشور مبدأ': 'سوئد (استوک اروپایی)', 'تست سلامت': 'تست اهمی و سوکت تاییدشده' },
    priceToman: 14000000, compareAtPriceToman: 16500000, partnerPriceToman: null, stockQty: 5, isFeatured: true, hasVideo: true,
    category: { slug: 'scania-steering-sensors', nameFa: 'فرمان، برق و سنسورها' },
  },
  {
    id: 'p2', slug: 'kelid-otagh-dashboard-scania-2145890', sku: 'SC-2145890', partNumber: '2145890',
    titleFa: 'پک کلیدهای اتاق و داشبورد استوک اصلی اسکانیا', titleAr: 'طقم مفاتيح المقصورة ولوحة القيادة سكانيا أصلي',
    shortDescFa: 'مجموعه‌ی کلیدهای اصلی داشبورد و شیشه‌بالابر اسکانیا بدون خط‌وخش با نور پس‌زمینه‌ی سالم.',
    descriptionFa: 'کلیدهای اصلی اتاق و داشبورد اسکانیا بازشده از کشنده‌های کم‌کارکرد اروپایی شامل تست کامل عملکرد کلیدها و LED پس‌زمینه.',
    condition: 'GENUINE_USED_EU', warrantyFa: '۴۸ ساعت مهلت تست فنی',
    compatibleModels: ['R440', 'R450', 'G410', 'G450'],
    specsJson: { 'شماره فنی OEM': '2145890', 'وضعیت ظاهری': 'درجه یک اروپایی', 'نور پس‌زمینه': 'تست‌شده سالم' },
    priceToman: 9500000, compareAtPriceToman: null, partnerPriceToman: null, stockQty: 8, isFeatured: true, hasVideo: true,
    category: { slug: 'scania-cabin-dashboard-switches', nameFa: 'کلیدهای اتاق و داشبورد' },
  },
  {
    id: 'p3', slug: 'board-ecu-motor-scania-s8-2398412', sku: 'SC-2398412', partNumber: '2398412',
    titleFa: 'برد ECU موتور اسکانیا S8 استوک اروپایی تست‌شده', titleAr: 'كمبيوتر محرك سكانيا ECU S8 أصلي مستعمل مفحوص',
    shortDescFa: 'برد اصلی موتور اسکانیا S8 پلمپ و بدون تعمیر با ضمانت سلامت روی دستگاه دیاگ SDP3.',
    descriptionFa: 'برد الکترونیکی ECU موتور اسکانیا مدل S8 استوک اصلی اروپایی، پلمپ کارخانه و بدون بازشدگی. پیش از ارسال روی دستگاه تست SDP3 بررسی می‌شود.',
    condition: 'GENUINE_USED_EU', warrantyFa: '۷۲ ساعت مهلت تست دیاگ و سلامت پلمپ',
    compatibleModels: ['R450', 'R500', 'S500', 'G450'],
    specsJson: { 'شماره فنی OEM': '2398412', 'نسل برد': 'EMS S8', 'وضعیت پلمپ': 'پلمپ فابریک بدون تعمیر' },
    priceToman: 46800000, compareAtPriceToman: 52000000, partnerPriceToman: null, stockQty: 3, isFeatured: true, hasVideo: true,
    category: { slug: 'scania-ecu-board', nameFa: 'بردهای الکترونیکی و ECU' },
  },
  {
    id: 'p4', slug: 'sensor-feshar-rail-sookht-scania-1924501', sku: 'SC-1924501', partNumber: '1924501',
    titleFa: 'سنسور فشار ریل سوخت اصلی اسکانیا OEM', titleAr: 'حساس ضغط سكة الوقود سكانيا أصلي OEM',
    shortDescFa: 'سنسور فشار ریل سوخت XPI اسکانیا با دقت قرائت فابریک و سلامت رزوه‌ها.',
    descriptionFa: 'سنسور فشار ریل سوخت اصلی اسکانیا مخصوص سیستم سوخت‌رسانی XPI با تست کامل نشتی و دقت سیگنال.',
    condition: 'GENUINE_USED_EU', warrantyFa: '۴۸ ساعت مهلت تست فنی',
    compatibleModels: ['R420', 'R440', 'R450', 'P380'],
    specsJson: { 'شماره فنی OEM': '1924501', 'سیستم سوخت': 'Scania XPI' },
    priceToman: 6800000, compareAtPriceToman: null, partnerPriceToman: null, stockQty: 6, isFeatured: true, hasVideo: false,
    category: { slug: 'scania-engine-fuel-system', nameFa: 'موتور و سیستم سوخت' },
  },
  {
    id: 'p5', slug: 'coordinator-scania-coo7-2254810', sku: 'SC-2254810', partNumber: '2254810',
    titleFa: 'کوآردیناتور COO7 استوک اصلی اسکانیا پلمپ', titleAr: 'كوردينيتور سكانيا COO7 أصلي مستعمل',
    shortDescFa: 'برد کوآردیناتور COO7 اصلی اروپایی پلمپ و بدون تعمیر با تست شبکه CAN.',
    descriptionFa: 'برد کوآردیناتور COO7 اصلی اسکانیا جهت مدیریت شبکه‌ی ارتباطی بردهای کامیون با تست کامل کانال‌های CAN.',
    condition: 'GENUINE_USED_EU', warrantyFa: '۷۲ ساعت مهلت تست فنی',
    compatibleModels: ['R420', 'R440', 'R450', 'G400'],
    specsJson: { 'شماره فنی OEM': '2254810', 'مدل': 'COO7', 'پلمپ': 'بله (بدون تعمیر)' },
    priceToman: 28770000, compareAtPriceToman: 31500000, partnerPriceToman: null, stockQty: 2, isFeatured: true, hasVideo: true,
    category: { slug: 'scania-ecu-board', nameFa: 'بردهای الکترونیکی و ECU' },
  },
  {
    id: 'p6', slug: 'cheragh-jelo-led-scania-r-s-2641905', sku: 'SC-2641905', partNumber: '2641905',
    titleFa: 'چراغ جلو LED استوک اصلی اسکانیا نسل جدید R و S', titleAr: 'مصباح أمامي LED سكانيا أصلي للجيل الجديد R و S',
    shortDescFa: 'چراغ جلو فول LED فابریک اسکانیا بدون خط‌وخش روی طلق و با ترانس سالم.',
    descriptionFa: 'چراغ جلو فابریک LED اسکانیا نسل جدید سری R و S با پایه‌های کاملاً سالم و دی‌لایت تست‌شده.',
    condition: 'GENUINE_USED_EU', warrantyFa: '۴۸ ساعت مهلت تست',
    compatibleModels: ['R450 NextGen', 'S500', 'S580'],
    specsJson: { 'شماره فنی OEM': '2641905', 'نوع نور': 'Full LED + DRL' },
    priceToman: 24660000, compareAtPriceToman: 27500000, partnerPriceToman: null, stockQty: 4, isFeatured: true, hasVideo: false,
    category: { slug: 'scania-body-lights', nameFa: 'کابین، چراغ و بدنه' },
  },
  {
    id: 'p7', slug: 'sensor-feshar-roghan-retarder-scania-3pin', sku: 'SC-RET-3PIN', partNumber: 'RET-3PIN-EU',
    titleFa: 'سنسور فشار روغن ریتاردر اسکانیا استوک اصلی اروپایی (خروجی ۳ پین سوراخ ریز)',
    shortDescFa: 'سنسور فشار روغن ریتاردر استوک اصلی اروپایی اسکانیا با خروجی ۳ پین سوراخ ریز و رزوه‌ی سالم.',
    descriptionFa: 'سنسور فشار روغن ریتاردر استوک اصلی اروپایی مخصوص کامیون‌ها و کشنده‌های اسکانیا.',
    condition: 'GENUINE_USED_EU', warrantyFa: '۴۸ ساعت مهلت تست فنی',
    compatibleModels: ['R420', 'R440', 'R450', 'S500'],
    tags: ['سنسور ریتاردر', 'استوک اصلی اروپایی', '۳ پین سوراخ ریز'],
    priceToman: 4800000, compareAtPriceToman: 5400000, partnerPriceToman: null, stockQty: 5, isFeatured: true, hasVideo: false,
    category: { slug: 'scania-sensors', nameFa: 'سنسورها و فشنگی‌های اسکانیا' },
    media: [{ id: 'm7', type: 'IMAGE', url: '/images/products/sensor-feshar-roghan-retarder-1.png', altFa: 'سنسور فشار روغن ریتاردر اسکانیا', isPrimary: true }],
  },
  {
    id: 'p8', slug: 'board-motor-scania-euro4-xpi-2021', sku: 'SC-ECU-XPI21', partNumber: 'ECU-XPI-2021',
    titleFa: 'برد موتور اسکانیا یورو۴ مخصوص موتورهای XPI (سال ساخت ۲۰۲۱ پلمپ غیرتعمیری)',
    shortDescFa: 'برد موتور استوک اصلی اروپایی اسکانیا یورو۴ مخصوص موتورهای XPI، سال ساخت ۲۰۲۱ و پلمپ بدون تعمیر.',
    descriptionFa: 'برد موتور (ECU) اسکانیا یورو۴ استوک اصلی اروپایی مخصوص موتورهای XPI سال ساخت ۲۰۲۱ پلمپ غیرتعمیری.',
    condition: 'GENUINE_USED_EU', warrantyFa: '۷۲ ساعت مهلت تست دیاگ',
    compatibleModels: ['R440', 'R450', 'G450', 'XPI Euro4'],
    tags: ['برد موتور اسکانیا', 'ECU یورو۴', 'موتور XPI'],
    priceToman: 53430000, compareAtPriceToman: 58000000, partnerPriceToman: null, stockQty: 2, isFeatured: true, hasVideo: true,
    category: { slug: 'scania-ecu-board', nameFa: 'بردهای الکترونیکی و ECU' },
    media: [{ id: 'm8', type: 'IMAGE', url: '/images/products/board-motor-scania-euro4-xpi-1.png', altFa: 'برد موتور اسکانیا یورو4 XPI', isPrimary: true }],
  },
  {
    id: 'p9', slug: 'panel-cooler-bokhari-digital-scania-eu', sku: 'SC-HVAC-DIGI', partNumber: 'HVAC-DIGI-EU',
    titleFa: 'پنل کولر و بخاری دیجیتال اسکانیا استوک اصلی اروپایی (پلمپ غیرتعمیری)',
    shortDescFa: 'پنل کنترل کولر و بخاری دیجیتال اسکانیا پلمپ غیرتعمیری با کلیدها و ولوم‌های سالم.',
    descriptionFa: 'پنل کامل کنترل تهویه، کولر و بخاری دیجیتال کشنده‌های اسکانیا پلمپ غیرتعمیری.',
    condition: 'GENUINE_USED_EU', warrantyFa: '۴۸ ساعت مهلت تست فنی',
    compatibleModels: ['R420', 'R440', 'R450', 'G410'],
    tags: ['پنل کولر اسکانیا', 'پلمپ غیرتعمیری'],
    priceToman: 13500000, compareAtPriceToman: 15000000, partnerPriceToman: null, stockQty: 3, isFeatured: true, hasVideo: true,
    category: { slug: 'scania-cabin-dashboard-switches', nameFa: 'کلیدهای اتاق و داشبورد' },
    media: [{ id: 'm9', type: 'IMAGE', url: '/images/products/panel-cooler-bokhari-digital-1.png', altFa: 'پنل کولر بخاری دیجیتال اسکانیا', isPrimary: true }],
  },
];

async function safeFetch<T>(path: string, noStore = true): Promise<T | null> {
  try {
    const res = await fetch(
      `${SERVER_API_BASE}${path}`,
      noStore ? { cache: 'no-store' } : { next: { revalidate: 30 } },
    );
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchBootstrap(): Promise<BootstrapPayload> {
  const data = await safeFetch<BootstrapPayload>('/catalog/bootstrap', true);
  if (data) return data;
  return {
    fx: { USD: 288850, IQD: 52, updatedAt: new Date().toISOString() },
    categories: FALLBACK_CATEGORIES,
    featuredProducts: FALLBACK_PRODUCTS,
    siteSettings: DEFAULT_SITE_SETTINGS,
  };
}

export async function fetchProducts(query: {
  category?: string;
  q?: string;
  inStock?: boolean;
  hasVideo?: boolean;
  sort?: string;
}): Promise<{ items: ProductDto[]; total: number; fx: { USD: number; IQD: number } }> {
  const sp = new URLSearchParams();
  if (query.category && query.category !== 'all') sp.set('category', query.category);
  if (query.q) sp.set('q', query.q);
  if (query.inStock) sp.set('inStock', 'true');
  if (query.hasVideo) sp.set('hasVideo', 'true');
  if (query.sort) sp.set('sort', query.sort);

  const data = await safeFetch<{
    items: ProductDto[];
    pagination: { total: number };
    fx: { USD: number; IQD: number };
  }>(`/catalog/products?${sp.toString()}`);

  if (data) return { items: data.items, total: data.pagination.total, fx: data.fx };

  let items = [...FALLBACK_PRODUCTS];
  if (query.category && query.category !== 'all') {
    items = items.filter((p) => p.category?.slug === query.category);
  }
  if (query.q) {
    const term = query.q.toLowerCase();
    items = items.filter(
      (p) =>
        p.titleFa.toLowerCase().includes(term) ||
        p.partNumber.toLowerCase().includes(term) ||
        p.compatibleModels.some((m) => m.toLowerCase().includes(term)),
    );
  }
  if (query.inStock) items = items.filter((p) => p.stockQty > 0);
  if (query.hasVideo) items = items.filter((p) => p.hasVideo);
  if (query.sort === 'price_asc') items.sort((a, b) => a.priceToman - b.priceToman);
  if (query.sort === 'price_desc') items.sort((a, b) => b.priceToman - a.priceToman);
  if (query.sort === 'discount') items = items.filter((p) => Boolean(p.compareAtPriceToman));

  return { items, total: items.length, fx: { USD: 68500, IQD: 52 } };
}

export async function fetchProductBySlug(
  slug: string,
): Promise<{ product: ProductDto; related: ProductDto[]; fx: { USD: number; IQD: number } } | null> {
  const data = await safeFetch<{
    product: ProductDto;
    related: ProductDto[];
    fx: { USD: number; IQD: number };
  }>(`/catalog/products/${encodeURIComponent(slug)}`);
  if (data) return data;

  const found = FALLBACK_PRODUCTS.find((p) => p.slug === slug);
  if (!found) return null;
  return {
    product: found,
    related: FALLBACK_PRODUCTS.filter((p) => p.slug !== slug).slice(0, 4),
    fx: { USD: 68500, IQD: 52 },
  };
}
