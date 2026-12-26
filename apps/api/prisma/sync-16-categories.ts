import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const CATEGORIES_16 = [
  {
    slug: 'scania-ecu-board',
    nameFa: 'بردهای الکترونیکی ECU',
    nameEn: 'ECU & Electronic Boards',
    descriptionFa: 'انواع برد موتور S6 و S8، کوآردیناتور COO7 و بردهای الکترونیکی استوک اصلی اسکانیا',
    descriptionEn: 'Engine ECUs (S6/S8), COO7 coordinators and genuine Scania electronic boards',
    iconKey: 'cpu',
    sortOrder: 1,
  },
  {
    slug: 'scania-sensors',
    nameFa: 'سنسورها و فشنگی‌های اسکانیا',
    nameEn: 'Scania Sensors & Switches',
    descriptionFa: 'تمامی سنسورجات و فشنگی‌های فشار روغن، گاز کولر، اگزوز، ریتارد و گیربکس اسکانیا',
    descriptionEn: 'All Scania oil pressure, AC, exhaust, retarder and gearbox sensors',
    iconKey: 'compass',
    sortOrder: 2,
  },
  {
    slug: 'scania-engine-fuel-system',
    nameFa: 'موتور',
    nameEn: 'Engine',
    descriptionFa: 'لوازم برقی و مکانیکی موتوری، سیستم سوخت‌رسانی و قطعات اصلی موتور اسکانیا',
    descriptionEn: 'Electrical and mechanical engine parts and fuel system components',
    iconKey: 'cog',
    sortOrder: 3,
  },
  {
    slug: 'scania-gearbox-differential',
    nameFa: 'گیربکس',
    nameEn: 'Gearbox',
    descriptionFa: 'لوازم گیربکس، شیر برقی و قطعات استوک اصلی اروپایی گیربکس اسکانیا',
    descriptionEn: 'Scania gearbox assemblies, solenoid valves and genuine EU parts',
    iconKey: 'wrench',
    sortOrder: 4,
  },
  {
    slug: 'scania-retarder',
    nameFa: 'ریتارد',
    nameEn: 'Retarder',
    descriptionFa: 'مجموعه‌ی ریتاردر، شیرها و لوازم جانبی ریتارد استوک اصلی اروپایی اسکانیا',
    descriptionEn: 'Scania retarder units, valves and genuine European spare parts',
    iconKey: 'cog',
    sortOrder: 5,
  },
  {
    slug: 'scania-body-lights',
    nameFa: 'بدنه',
    nameEn: 'Body',
    descriptionFa: 'چراغ جلو LED، آینه بغل، سپر و لوازم بدنه‌ی اسکانیا سری R، S، G و P',
    descriptionEn: 'LED headlights, mirrors, bumpers and exterior Scania body parts',
    iconKey: 'truck',
    sortOrder: 6,
  },
  {
    slug: 'scania-cabin-dashboard-switches',
    nameFa: 'کابین',
    nameEn: 'Cabin',
    descriptionFa: 'لوازم اتاق، کلیدهای داشبورد، شیشه‌بالابر، پنل کولر و بخاری اسکانیا',
    descriptionEn: 'Cabin switches, dashboard controls, HVAC panels and interior parts',
    iconKey: 'sliders',
    sortOrder: 7,
  },
  {
    slug: 'scania-wheel',
    nameFa: 'چرخ',
    nameEn: 'Wheel & Hub',
    descriptionFa: 'لوازم چرخ، توپی، سنسور ABS و متعلقات چرخ کشنده‌های اسکانیا',
    descriptionEn: 'Wheel hubs, ABS components and wheel-end parts for Scania',
    iconKey: 'cog',
    sortOrder: 8,
  },
  {
    slug: 'scania-chassis',
    nameFa: 'شاسی',
    nameEn: 'Chassis',
    descriptionFa: 'قطعات شاسی، سیستم تعلیق، باد و اتصالات شاسی اسکانیا',
    descriptionEn: 'Chassis parts, air suspension and structural components',
    iconKey: 'truck',
    sortOrder: 9,
  },
  {
    slug: 'scania-automatic-parts',
    nameFa: 'لوازم اتومات',
    nameEn: 'Automatic Parts',
    descriptionFa: 'لوازم گیربکس اتوماتیک، اپتیکروز، کلاچ و عملگرهای اتومات اسکانیا',
    descriptionEn: 'Opticruise, automatic clutch actuators and automatic transmission parts',
    iconKey: 'sliders',
    sortOrder: 10,
  },
  {
    slug: 'scania-wiring-harness',
    nameFa: 'دسته سیم',
    nameEn: 'Wiring Harness',
    descriptionFa: 'انواع دسته‌سیم موتور، گیربکس، اتاق و شاسی اصلی اروپایی اسکانیا',
    descriptionEn: 'Genuine European Scania engine, gearbox, cabin and chassis wiring harnesses',
    iconKey: 'cpu',
    sortOrder: 11,
  },
  {
    slug: 'scania-sockets',
    nameFa: 'سوکت',
    nameEn: 'Sockets & Connectors',
    descriptionFa: 'انواع سوکت فابریک ECU، سنسورها و اتصالات برقی اسکانیا',
    descriptionEn: 'OEM Scania ECU plugs, sensor sockets and electrical connectors',
    iconKey: 'cpu',
    sortOrder: 12,
  },
  {
    slug: 'scania-bolts-fasteners',
    nameFa: 'پیچ',
    nameEn: 'Bolts & Fasteners',
    descriptionFa: 'انواع پیچ و مهره‌های فابریک و تخصصی موتور، شاسی و گیربکس اسکانیا',
    descriptionEn: 'Genuine Scania OEM bolts, studs and specialized fasteners',
    iconKey: 'wrench',
    sortOrder: 13,
  },
  {
    slug: 'scania-fuses',
    nameFa: 'فیوز',
    nameEn: 'Fuses',
    descriptionFa: 'انواع فیوز و جعبه‌فیوز اصلی و فابریک کامیون‌های اسکانیا',
    descriptionEn: 'Genuine Scania fuses and fuse boxes',
    iconKey: 'shield',
    sortOrder: 14,
  },
  {
    slug: 'scania-relays',
    nameFa: 'رله',
    nameEn: 'Relays',
    descriptionFa: 'انواع رله‌های اصلی اروپایی برق، استارت، بخاری و اتاق اسکانیا',
    descriptionEn: 'Genuine European Scania relays for electrical, starter and cabin systems',
    iconKey: 'cpu',
    sortOrder: 15,
  },
  {
    slug: 'scania-accessories',
    nameFa: 'تزئینات',
    nameEn: 'Accessories & Trim',
    descriptionFa: 'انواع تزئینات کابین و بدنه، آرم‌ها و لوازم جانبی اسکانیا',
    descriptionEn: 'Scania interior/exterior trim, emblems and accessories',
    iconKey: 'sparkles',
    sortOrder: 16,
  },
];

async function main() {
  const activeSlugs = new Set<string>();

  for (const cat of CATEGORIES_16) {
    activeSlugs.add(cat.slug);
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        nameFa: cat.nameFa,
        nameEn: cat.nameEn,
        descriptionFa: cat.descriptionFa,
        descriptionEn: cat.descriptionEn,
        iconKey: cat.iconKey,
        sortOrder: cat.sortOrder,
        isActive: true,
        deletedAt: null,
      },
      create: {
        slug: cat.slug,
        nameFa: cat.nameFa,
        nameEn: cat.nameEn,
        descriptionFa: cat.descriptionFa,
        descriptionEn: cat.descriptionEn,
        iconKey: cat.iconKey,
        sortOrder: cat.sortOrder,
        isActive: true,
      },
    });
  }

  // Reassign any products from retired 'scania-steering-sensors' to 'scania-sensors' so zero products are lost
  const sensorsCat = await prisma.category.findUnique({ where: { slug: 'scania-sensors' } });
  const oldSteering = await prisma.category.findUnique({ where: { slug: 'scania-steering-sensors' } });
  if (oldSteering && sensorsCat) {
    const moved = await prisma.product.updateMany({
      where: { categoryId: oldSteering.id },
      data: { categoryId: sensorsCat.id },
    });
    await prisma.category.update({
      where: { id: oldSteering.id },
      data: { isActive: false, deletedAt: new Date() },
    });
    console.log(`Moved ${moved.count} product(s) from scania-steering-sensors -> scania-sensors and deactivated old category.`);
  }

  // Remove any stale saved footer override if it still contains the old footer intro text
  const footerRow = await prisma.siteSetting.findUnique({ where: { key: 'footer' } });
  if (footerRow && footerRow.value && typeof footerRow.value === 'object') {
    const val = footerRow.value as Record<string, unknown>;
    val.aboutTextFa =
      'مجموعه‌ی اسکانیاچی، واردکننده و عرضه‌کننده‌ی تخصصی انواع بردهای الکترونیکی و تمامی سنسورجات و لوازم برقی و مکانیکی موتوری، گیربکس، اتاق و شاسی و لوازم استوک اصلی اروپایی اسکانیا با تست سلامت و ارسال سریع به سراسر کشور.';
    val.aboutTextEn =
      'ScaniaChi is a specialized importer and supplier of all types of electronic ECU boards, sensors, electrical and mechanical engine, gearbox, cabin, and chassis parts, plus genuine European used Scania parts with technical testing and fast nationwide dispatch.';
    await prisma.siteSetting.update({ where: { key: 'footer' }, data: { value: val as object } });
    console.log('Updated existing saved footer setting with new description.');
  }

  const count = await prisma.category.count({ where: { isActive: true, deletedAt: null } });
  console.log(`SYNC_16_CATEGORIES_DONE: activeCategories=${count}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
