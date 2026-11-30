import { PrismaClient, CurrencyCode, PartCondition, DiscountType, UserRole, BannerSlot } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding ScaniaChi PostgreSQL database...');

  // 1. Exchange Rates (USD & IQD)
  await prisma.exchangeRate.upsert({
    where: { currency: CurrencyCode.USD },
    update: {},
    create: { currency: CurrencyCode.USD, rateToman: 68500, source: 'manual-seed', maxJumpPct: 15 },
  });
  await prisma.exchangeRate.upsert({
    where: { currency: CurrencyCode.IQD },
    update: {},
    create: { currency: CurrencyCode.IQD, rateToman: 52, source: 'manual-seed', maxJumpPct: 15 },
  });

  // 2. Shipping Methods (Tailored for heavy truck parts)
  const shippingMethods = [
    { code: 'barbary', titleFa: 'ارسال با باربری (پس‌کرایه)', titleAr: 'الشحن البري (دفع عند الاستلام)', descriptionFa: 'مناسب قطعات سنگین و ارسال به سراسر ایران و مرزهای عراق', isFreightCollect: true, baseCostToman: BigInt(0), sortOrder: 1 },
    { code: 'tipax', titleFa: 'تیپاکس (ارسال سریع ۱ تا ۲ روزه)', titleAr: 'تيباكس سريع', descriptionFa: 'مناسب بردها، سنسورها و کلیدهای داشبورد', isFreightCollect: true, baseCostToman: BigInt(0), sortOrder: 2 },
    { code: 'post', titleFa: 'پست پیشتاز', titleAr: 'البريد السريع', descriptionFa: 'تحویل در نشانی پستی شما', isFreightCollect: false, baseCostToman: BigInt(120000), freeAboveToman: BigInt(25000000), sortOrder: 3 },
    { code: 'pickup', titleFa: 'تحویل حضوری از فروشگاه اسکانیاچی', titleAr: 'استلام مباشر من المتجر', descriptionFa: 'تست و تحویل حضوری با هماهنگی قبلی', isFreightCollect: false, baseCostToman: BigInt(0), sortOrder: 4 },
  ];
  for (const sm of shippingMethods) {
    await prisma.shippingMethod.upsert({ where: { code: sm.code }, update: sm, create: sm });
  }

  // 3. Categories with Finglish SEO Slugs
  const categoriesData = [
    { slug: 'scania-ecu-board', nameFa: 'بردهای الکترونیکی و ECU', nameAr: 'لوحات ECU والإلكترونيات', descriptionFa: 'برد موتور S6 و S8، کوآردیناتور COO7 و جعبه فیوز استوک اصلی اسکانیا', iconKey: 'cpu', sortOrder: 1, seoTitleFa: 'خرید برد ECU و قطعات الکترونیکی استوک اسکانیا | اسکانیاچی' },
    { slug: 'scania-cabin-dashboard-switches', nameFa: 'کلیدهای اتاق و داشبورد', nameAr: 'مفاتيح المقصورة ولوحة القيادة', descriptionFa: 'پک کامل کلیدهای شیشه‌بالابر، بخاری، کنترل فرمان و داشبورد اسکانیا', iconKey: 'sliders', sortOrder: 2, seoTitleFa: 'خرید کلیدهای اتاق و داشبورد استوک اسکانیا | اسکانیاچی' },
    { slug: 'scania-steering-sensors', nameFa: 'فرمان، برق و سنسورها', nameAr: 'المقود والكهرباء والحساسات', descriptionFa: 'فلت فرمان، سنسور فشار ریل، سنسور NOx و ABS اصلی اروپایی', iconKey: 'compass', sortOrder: 3, seoTitleFa: 'خرید فلت فرمان و سنسورهای استوک اسکانیا | اسکانیاچی' },
    { slug: 'scania-engine-fuel-system', nameFa: 'موتور و سیستم سوخت', nameAr: 'المحرك ونظام الوقود', descriptionFa: 'انژکتور، پمپ سوخت، توربوشارژر و قطعات اصلی موتور اسکانیا', iconKey: 'cog', sortOrder: 4, seoTitleFa: 'خرید قطعات استوک موتور و سوخت اسکانیا | اسکانیاچی' },
    { slug: 'scania-gearbox-differential', nameFa: 'گیربکس و دیفرانسیل', nameAr: 'ناقل الحركة والدفرنس', descriptionFa: 'اپتیکروز، ریتاردر، شیر برقی گیربکس و قطعات دیفرانسیل اسکانیا', iconKey: 'wrench', sortOrder: 5, seoTitleFa: 'خرید قطعات گیربکس و دیفرانسیل استوک اسکانیا | اسکانیاچی' },
    { slug: 'scania-body-lights', nameFa: 'کابین، چراغ و بدنه', nameAr: 'المقصورة والأضواء والهيكل', descriptionFa: 'چراغ جلو LED، آینه بغل و لوازم بدنه‌ی اسکانیا سری R و S', iconKey: 'truck', sortOrder: 6, seoTitleFa: 'خرید چراغ و لوازم بدنه استوک اسکانیا | اسکانیاچی' },
  ];

  const catMap = new Map<string, string>();
  for (const c of categoriesData) {
    const rec = await prisma.category.upsert({ where: { slug: c.slug }, update: c, create: c });
    catMap.set(c.slug, rec.id);
  }

  // 4. Products with Finglish SEO Slugs & OEM Part Numbers
  const productsData = [
    {
      categorySlug: 'scania-steering-sensors',
      slug: 'felt-farman-scania-r-s-1859661',
      sku: 'SC-1859661',
      partNumber: '1859661',
      titleFa: 'فلت فرمان استوک اصلی اسکانیا سری R و S',
      titleAr: 'فلت مقود سكانيا أصلي مستعمل فئة R و S',
      shortDescFa: 'فلت فرمان اصلی وارداتی اروپا با لیبل OEM اسکانیا و تست کامل اهمی پین‌ها پیش از ارسال.',
      descriptionFa: 'فلت فرمان (ساعت فرمان) استوک اصلی اروپایی مخصوص کشنده‌های اسکانیا سری R، S و G. تمامی پین‌ها و اتصالات سوکت پیش از ثبت در انبار توسط کارشناسان فنی اسکانیاچی تست شده و با ۴۸ ساعت مهلت تست فنی ارسال می‌گردد.',
      descriptionAr: 'فلت مقود سكانيا أصلي مستورد من أوروبا، تم فحصه بالكامل قبل الشحن مع ضمان الفحص لمدة 48 ساعة.',
      condition: PartCondition.GENUINE_USED_EU,
      warrantyFa: '۴۸ ساعت مهلت تست فنی و تضمین اصالت',
      warrantyAr: 'ضمان الفحص الفني لمدة 48 ساعة',
      compatibleModels: ['R420', 'R440', 'R450', 'S500', 'G410'],
      specsJson: { 'شماره فنی OEM': '1859661', 'کشور مبدأ': 'سوئد (استوک اروپایی)', 'تست سلامت': 'تست اهمی و سوکت تاییدشده', 'وضعیت پین‌ها': 'سالم و بدون شکستگی' },
      pricingCurrency: CurrencyCode.USD,
      basePriceAmount: 204.38,
      priceToman: BigInt(14000000),
      compareAtPriceToman: BigInt(16500000),
      partnerPriceToman: BigInt(12400000),
      stockQty: 5,
      isFeatured: true,
      hasVideo: true,
      seoTitleFa: 'خرید فلت فرمان استوک اصلی اسکانیا کد 1859661 | اسکانیاچی',
      seoDescFa: 'خرید فلت فرمان اصلی استوک اروپایی اسکانیا سری R و S با شماره فنی 1859661، تست سلامت فنی و ارسال فوری به سراسر ایران و عراق.',
    },
    {
      categorySlug: 'scania-cabin-dashboard-switches',
      slug: 'kelid-otagh-dashboard-scania-2145890',
      sku: 'SC-2145890',
      partNumber: '2145890',
      titleFa: 'پک کلیدهای اتاق و داشبورد استوک اصلی اسکانیا',
      titleAr: 'طقم مفاتيح المقصورة ولوحة القيادة سكانيا أصلي',
      shortDescFa: 'مجموعه‌ی کلیدهای اصلی داشبورد و شیشه‌بالابر اسکانیا بدون خط‌وخش با نور پس‌زمینه‌ی سالم.',
      descriptionFa: 'کلیدهای اصلی اتاق و داشبورد اسکانیا بازشده از کشنده‌های کم‌کارکرد اروپایی. شامل تست کامل عملکرد کلیدها، خارهای نگهدارنده و چراغ‌های LED پس‌زمینه.',
      descriptionAr: 'مفاتيح مقصورة ولوحة قيادة أصلية لشاحنات سكانيا الأوروبية بحالة ممتازة ومفحوصة بالكامل.',
      condition: PartCondition.GENUINE_USED_EU,
      warrantyFa: '۴۸ ساعت مهلت تست فنی',
      warrantyAr: 'ضمان الفحص لمدة 48 ساعة',
      compatibleModels: ['R440', 'R450', 'G410', 'G450'],
      specsJson: { 'شماره فنی OEM': '2145890', 'وضعیت ظاهری': 'درجه یک اروپایی', 'نور پس‌زمینه': 'تست‌شده سالم' },
      pricingCurrency: CurrencyCode.USD,
      basePriceAmount: 138.68,
      priceToman: BigInt(9500000),
      compareAtPriceToman: null,
      partnerPriceToman: BigInt(8300000),
      stockQty: 8,
      isFeatured: true,
      hasVideo: true,
      seoTitleFa: 'خرید کلیدهای اتاق و داشبورد استوک اسکانیا کد 2145890 | اسکانیاچی',
      seoDescFa: 'فروش پک کلیدهای اتاق و داشبورد استوک اروپایی اسکانیا با کد فنی 2145890 و ارسال فوری.',
    },
    {
      categorySlug: 'scania-ecu-board',
      slug: 'board-ecu-motor-scania-s8-2398412',
      sku: 'SC-2398412',
      partNumber: '2398412',
      titleFa: 'برد ECU موتور اسکانیا S8 استوک اروپایی تست‌شده',
      titleAr: 'كمبيوتر محرك سكانيا ECU S8 أصلي مستعمل مفحوص',
      shortDescFa: 'برد اصلی موتور اسکانیا S8 پلمپ و بدون تعمیر با ضمانت سلامت روی دستگاه دیاگ SDP3.',
      descriptionFa: 'برد الکترونیکی ECU موتور اسکانیا مدل S8 استوک اصلی اروپایی، پلمپ کارخانه و بدون بازشدگی یا تعمیر قبلی. پیش از ارسال روی دستگاه تست و دیاگ تخصصی اسکانیا بررسی شده و آماده‌ی برنامه‌ریزی روی شاسی خودروی شماست.',
      descriptionAr: 'لوحة تحكم محرك سكانيا S8 أصلية غير مفتوحة، تم فحصها على جهاز SDP3 وجاهزة للبرمجة.',
      condition: PartCondition.GENUINE_USED_EU,
      warrantyFa: '۷۲ ساعت مهلت تست دیاگ و سلامت پلمپ',
      warrantyAr: 'ضمان فحص 72 ساعة',
      compatibleModels: ['R450', 'R500', 'S500', 'G450'],
      specsJson: { 'شماره فنی OEM': '2398412', 'نسل برد': 'EMS S8', 'وضعیت پلمپ': 'پلمپ فابریک بدون تعمیر', 'تست دیاگ': 'تاییدشده با SDP3' },
      pricingCurrency: CurrencyCode.USD,
      basePriceAmount: 683.21,
      priceToman: BigInt(46800000),
      compareAtPriceToman: BigInt(52000000),
      partnerPriceToman: BigInt(42000000),
      stockQty: 3,
      isFeatured: true,
      hasVideo: true,
      seoTitleFa: 'خرید برد ECU موتور اسکانیا S8 استوک اروپایی کد 2398412 | اسکانیاچی',
      seoDescFa: 'فروش برد ECU موتور اسکانیا S8 پلمپ اروپایی کد 2398412 با تست SDP3 و قیمت به‌روز در اسکانیاچی.',
    },
    {
      categorySlug: 'scania-engine-fuel-system',
      slug: 'sensor-feshar-rail-sookht-scania-1924501',
      sku: 'SC-1924501',
      partNumber: '1924501',
      titleFa: 'سنسور فشار ریل سوخت اصلی اسکانیا OEM',
      titleAr: 'حساس ضغط سكة الوقود سكانيا أصلي OEM',
      shortDescFa: 'سنسور فشار ریل سوخت XPI اسکانیا با دقت قرائت فابریک و سلامت رزوه‌ها.',
      descriptionFa: 'سنسور فشار ریل سوخت اصلی اسکانیا مخصوص سیستم سوخت‌رسانی XPI. تست‌شده از نظر نشتی و دقت سیگنال خروجی.',
      descriptionAr: 'حساس ضغط سكة الوقود لنظام XPI سكانيا أصلي مفحوص بدقة عالية.',
      condition: PartCondition.GENUINE_USED_EU,
      warrantyFa: '۴۸ ساعت مهلت تست فنی',
      warrantyAr: 'ضمان الفحص لمدة 48 ساعة',
      compatibleModels: ['R420', 'R440', 'R450', 'P380'],
      specsJson: { 'شماره فنی OEM': '1924501', 'سیستم سوخت': 'Scania XPI', 'وضعیت': 'استوک اروپایی سالم' },
      pricingCurrency: CurrencyCode.IRT,
      basePriceAmount: 6800000,
      priceToman: BigInt(6800000),
      compareAtPriceToman: null,
      partnerPriceToman: BigInt(5900000),
      stockQty: 6,
      isFeatured: true,
      hasVideo: false,
      seoTitleFa: 'خرید سنسور فشار ریل سوخت اسکانیا کد 1924501 | اسکانیاچی',
      seoDescFa: 'سنسور فشار ریل سوخت استوک اصلی اسکانیا کد 1924501 با ضمانت سلامت و ارسال سریع.',
    },
    {
      categorySlug: 'scania-ecu-board',
      slug: 'coordinator-scania-coo7-2254810',
      sku: 'SC-2254810',
      partNumber: '2254810',
      titleFa: 'کوآردیناتور COO7 استوک اصلی اسکانیا پلمپ',
      titleAr: 'كوردينيتور سكانيا COO7 أصلي مستعمل',
      shortDescFa: 'برد کوآردیناتور COO7 اصلی اروپایی پلمپ و بدون تعمیر با تست شبکه CAN.',
      descriptionFa: 'برد کوآردیناتور COO7 اصلی اسکانیا جهت مدیریت شبکه‌ی ارتباطی بردهای کامیون. بدون دستکاری و با تست کامل کانال‌های CAN.',
      descriptionAr: 'وحدة التنسيق COO7 الأصلية لشاحنات سكانيا مفحوصة بالكامل على شبكة CAN.',
      condition: PartCondition.GENUINE_USED_EU,
      warrantyFa: '۷۲ ساعت مهلت تست فنی',
      warrantyAr: 'ضمان فحص 72 ساعة',
      compatibleModels: ['R420', 'R440', 'R450', 'G400'],
      specsJson: { 'شماره فنی OEM': '2254810', 'مدل': 'COO7', 'پلمپ': 'بله (بدون تعمیر)' },
      pricingCurrency: CurrencyCode.USD,
      basePriceAmount: 420,
      priceToman: BigInt(28770000),
      compareAtPriceToman: BigInt(31500000),
      partnerPriceToman: BigInt(25800000),
      stockQty: 2,
      isFeatured: true,
      hasVideo: true,
      seoTitleFa: 'خرید کوآردیناتور COO7 اسکانیا کد 2254810 | اسکانیاچی',
      seoDescFa: 'فروش کوآردیناتور COO7 استوک اروپایی اسکانیا کد 2254810 با تست شبکه CAN در اسکانیاچی.',
    },
    {
      categorySlug: 'scania-body-lights',
      slug: 'cheragh-jelo-led-scania-r-s-2641905',
      sku: 'SC-2641905',
      partNumber: '2641905',
      titleFa: 'چراغ جلو LED استوک اصلی اسکانیا نسل جدید R و S',
      titleAr: 'مصباح أمامي LED سكانيا أصلي للجيل الجديد R و S',
      shortDescFa: 'چراغ جلو فول LED فابریک اسکانیا بدون خط‌وخش روی طلق و با ترانس سالم.',
      descriptionFa: 'چراغ جلو فابریک LED اسکانیا نسل جدید سری R و S با پایه‌های کاملاً سالم، طلق شفاف بدون کدری و دی‌لایت تست‌شده.',
      descriptionAr: 'مصباح أمامي LED أصلي لشاحنات سكانيا الجيل الجديد بحالة ممتازة وقواعد سليمة.',
      condition: PartCondition.GENUINE_USED_EU,
      warrantyFa: '۴۸ ساعت مهلت تست',
      warrantyAr: 'ضمان الفحص 48 ساعة',
      compatibleModels: ['R450 NextGen', 'S500', 'S580'],
      specsJson: { 'شماره فنی OEM': '2641905', 'نوع نور': 'Full LED + DRL', 'وضعیت پایه‌ها': 'فابریک بدون جوش' },
      pricingCurrency: CurrencyCode.USD,
      basePriceAmount: 360,
      priceToman: BigInt(24660000),
      compareAtPriceToman: BigInt(27500000),
      partnerPriceToman: BigInt(22100000),
      stockQty: 4,
      isFeatured: true,
      hasVideo: false,
      seoTitleFa: 'خرید چراغ جلو LED اسکانیا نسل جدید کد 2641905 | اسکانیاچی',
      seoDescFa: 'چراغ جلو LED استوک اروپایی اسکانیا سری R و S با شماره فنی 2641905 و تضمین سلامت.',
    },
  ];

  for (const item of productsData) {
    const { categorySlug, ...rest } = item;
    const categoryId = catMap.get(categorySlug)!;
    await prisma.product.upsert({
      where: { slug: rest.slug },
      update: { ...rest, categoryId },
      create: { ...rest, categoryId, publishedAt: new Date() },
    });
  }

  // 5. Default Coupon
  await prisma.discountCoupon.upsert({
    where: { code: 'SCANIACHI10' },
    update: {},
    create: {
      code: 'SCANIACHI10',
      type: DiscountType.PERCENTAGE,
      value: BigInt(10),
      maxDiscountToman: BigInt(3000000),
      minOrderToman: BigInt(5000000),
      maxUses: 200,
      isActive: true,
    },
  });

  // 6. Demo Users (Admin + Approved Partner Mechanic)
  const adminHash = await bcrypt.hash('Admin@Scania2026!', 12);
  await prisma.user.upsert({
    where: { phone: '09153441442' },
    update: {},
    create: {
      phone: '09153441442',
      fullName: 'مدیریت اسکانیاچی (جوادزاده)',
      passwordHash: adminHash,
      role: UserRole.ADMIN,
      isPartnerApproved: true,
    },
  });

  const partnerHash = await bcrypt.hash('Partner@1234!', 12);
  await prisma.user.upsert({
    where: { phone: '09120001122' },
    update: {},
    create: {
      phone: '09120001122',
      fullName: 'تعمیرگاه تخصصی کاظمی',
      passwordHash: partnerHash,
      role: UserRole.PARTNER,
      isPartnerApproved: true,
      partnerCompanyName: 'تعمیرگاه تخصصی اسکانیا کاظمی',
      partnerCreditLimit: BigInt(50000000),
      loyaltyPoints: 420,
    },
  });

  // 7. Hero Banner
  const existingBanners = await prisma.banner.count();
  if (existingBanners === 0) {
    await prisma.banner.create({
      data: {
        slot: BannerSlot.HERO_MAIN,
        titleFa: 'قطعات اصلی اسکانیا با تست فنی، ویدیوی واقعی و ارسال فوری',
        titleAr: 'قطع غيار سكانيا الأصلية بضمان الفحص والشحن السريع',
        subtitleFa: 'واردکننده‌ی مستقیم برد، ECU، کلیدهای اتاق و لوازم استوک اروپایی سری R، S، G و P',
        subtitleAr: 'المستورد المباشر للوحات ECU ومفاتيح المقصورة وقطع غيار سكانيا الأوروبية',
        targetUrl: '/category/scania-ecu-board',
        sortOrder: 1,
        isActive: true,
      },
    });
  }

  // 8. Technical Scania SEO Blog Posts (Finglish Slugs)
  const blogPosts = [
    {
      slug: 'rahnamaye-kharid-board-ecu-scania-s8',
      titleFa: 'راهنمای تخصصی تشخیص سلامت برد ECU موتور اسکانیا S8 استوک اروپایی',
      excerptFa: 'چگونه پیش از خرید برد موتور اسکانیا S8 از پلمپ بودن، سلامت پین‌ها و تست SDP3 مطمئن شویم؟',
      bodyFa: 'برد ECU موتور اسکانیا S8 قلب سیستم مدیریت موتور در کشنده‌های سری R و S است. هنگام خرید برد استوک اروپایی توجه به سه نکته‌ی حیاتی ضروری است: اول پلمپ فابریک بدون آثار بازشدگی و لحیم‌کاری مجدد، دوم تطابق دقیق شماره‌ی فنی (Part Number) با سیستم سوخت XPI کامیون شما، و سوم بررسی خطاهای حافظه‌ی برد روی دستگاه دیاگ SDP3 پیش از نصب.\n\nدر مجموعه‌ی اسکانیاچی تمامی بردهای S8، S6 و کوآردیناتور COO7 پیش از ارسال تست فنی شده و با ویدیوی واقعی قطعه و مهلت تست ۷۲ ساعته به سراسر ایران و عراق ارسال می‌شوند.',
      seoTitleFa: 'راهنمای خرید برد ECU اسکانیا S8 استوک اصلی | اسکانیاچی',
      seoDescFa: 'نکات کلیدی تشخیص سلامت و پلمپ بودن برد موتور اسکانیا S8 استوک اروپایی و نحوه‌ی استعلام شماره فنی.',
      isPublished: true,
      publishedAt: new Date(),
    },
    {
      slug: 'alamat-kharabi-felt-farman-scania-r-s',
      titleFa: 'علائم خرابی فلت فرمان (ساعت فرمان) اسکانیا سری R و S و زمان تعویض',
      excerptFa: 'از کار افتادن دکمه‌های روی فرمان، بوق و خطای ایربگ از مهم‌ترین نشانه‌های پارگی فلت فرمان اسکانیاست.',
      bodyFa: 'فلت فرمان اسکانیا وظیفه‌ی انتقال فرمان‌های برقی از کلیدهای روی غربیلک (کروز کنترل، ریتاردر، بوق و کنترل منو) به سیستم الکترونیک کابین را بر عهده دارد. در صورت از کار افتادن هم‌زمان چند کلید روی فرمان یا روشن شدن خطای مرتبط در پشت آمپر، بررسی فلت فرمان با کد فنی اصلی (مانند 1859661) ضروری است.\n\nاستفاده از فلت فرمان استوک اصلی اروپایی با لیبل OEM نسبت به نمونه‌های متفرقه عمر بسیار بالاتری دارد و از بروز خطاهای شبکه‌ی CAN جلوگیری می‌کند.',
      seoTitleFa: 'علائم خرابی فلت فرمان اسکانیا و خرید نمونه اصلی 1859661 | اسکانیاچی',
      seoDescFa: 'بررسی نشانه‌های خرابی ساعت فرمان اسکانیا سری R و S و نکات مهم خرید فلت فرمان استوک اصلی.',
      isPublished: true,
      publishedAt: new Date(),
    },
    {
      slug: 'moshtarakat-ghataat-scania-r420-r450',
      titleFa: 'مشترکات قطعات برقی و سنسورهای اسکانیا R420، R440 و R450',
      excerptFa: 'کدام سنسورها، کلیدهای داشبورد و بردها بین نسل‌های مختلف اسکانیا مشترک هستند و چطور با Part Number تطبیق دهیم؟',
      bodyFa: 'بسیاری از رانندگان و تعمیرکاران هنگام جستجوی قطعه‌ی جایگزین این سؤال را دارند که آیا سنسور یا کلید داشبورد مدل R440 روی R450 نیز نصب می‌شود؟ پاسخ به شماره‌ی فنی OEM و نسل شبکه‌ی برقی کامیون بستگی دارد.\n\nدر فروشگاه آنلاین اسکانیاچی برای هر قطعه، فهرست مدل‌های سازگار و شماره‌ی فنی اصلی درج شده و همچنین می‌توانید از طریق استعلام سریع واتساپ یا شماره‌های تماس مستقیم، تطابق دقیق قطعه با شماره‌ی شاسی خودروی خود را تأیید کنید.',
      seoTitleFa: 'مشترکات قطعات برقی اسکانیا R420 و R450 | اسکانیاچی',
      seoDescFa: 'بررسی تطابق شماره‌های فنی و قطعات مشترک بین کشنده‌های اسکانیا سری R و G.',
      isPublished: true,
      publishedAt: new Date(),
    },
  ];

  for (const post of blogPosts) {
    await prisma.blogPost.upsert({ where: { slug: post.slug }, update: post, create: post });
  }

  console.log('✅ Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
