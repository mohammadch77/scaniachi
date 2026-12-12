export interface SitePhone {
  labelFa: string;
  labelEn: string;
  number: string;
}

export interface SiteSettingsMap {
  phones: SitePhone[];
  heroBanner: {
    badgeFa: string;
    badgeEn: string;
    titleFa: string;
    titleEn: string;
    subtitleFa: string;
    subtitleEn: string;
    imageUrl: string;
    primaryBtnTextFa: string;
    primaryBtnTextEn: string;
    primaryBtnUrl: string;
    secondaryBtnTextFa: string;
    secondaryBtnTextEn: string;
    secondaryBtnUrl: string;
  };
  discountCard: {
    enabled: boolean;
    badgeFa: string;
    badgeEn: string;
    titleFa: string;
    titleEn: string;
    subtitleFa: string;
    subtitleEn: string;
    btnTextFa: string;
    btnTextEn: string;
    btnUrl: string;
  };
  cooperationCard: {
    badgeFa: string;
    badgeEn: string;
    titleFa: string;
    titleEn: string;
    subtitleFa: string;
    subtitleEn: string;
    btnTextFa: string;
    btnTextEn: string;
    btnUrl: string;
  };
  cooperationPage: {
    titleFa: string;
    titleEn: string;
    introFa: string;
    introEn: string;
    rulesFa: string[];
    rulesEn: string[];
    formTitleFa: string;
    formTitleEn: string;
    panelWelcomeFa: string;
    panelWelcomeEn: string;
  };
  socialBanners: {
    telegram: {
      titleFa: string;
      titleEn: string;
      subtitleFa: string;
      subtitleEn: string;
      btnTextFa: string;
      btnTextEn: string;
      url: string;
    };
    instagram: {
      titleFa: string;
      titleEn: string;
      subtitleFa: string;
      subtitleEn: string;
      btnTextFa: string;
      btnTextEn: string;
      url: string;
    };
  };
  aboutPage: {
    titleFa: string;
    titleEn: string;
    bodyFa: string;
    bodyEn: string;
  };
  contactPage: {
    titleFa: string;
    titleEn: string;
    bodyFa: string;
    bodyEn: string;
    addressFa: string;
    addressEn: string;
    workHoursFa: string;
    workHoursEn: string;
  };
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsMap = {
  phones: [
    { labelFa: 'جوادزاده', labelEn: 'Javadzadeh', number: '09153441442' },
    { labelFa: 'همایونفر', labelEn: 'Homayounfar', number: '09153528042' },
  ],
  heroBanner: {
    badgeFa: 'واردکننده‌ی مستقیم قطعات اصلی و استوک اروپایی اسکانیا',
    badgeEn: 'Direct Importer of Genuine European Used Scania Parts',
    titleFa: 'قطعات اصلی اسکانیا با تست فنی، ویدیوی واقعی و ارسال فوری',
    titleEn: 'Genuine Scania Parts with Technical Test, Real Video & Fast Dispatch',
    subtitleFa:
      'تخصصی‌ترین مرجع برد ECU، کلیدهای اتاق و داشبورد، سنسورها و لوازم استوک اروپایی اسکانیا سری R، S، G و P با قیمت ارزی به‌روز و ارسال سریع به سراسر کشور.',
    subtitleEn:
      'Specialized hub for Scania R, S, G & P series ECU boards, cabin switches, sensors and genuine European used parts with live USD pricing.',
    imageUrl: '/images/brand/logo-emblem.jpg',
    primaryBtnTextFa: 'مشاهده‌ی قطعات موجود',
    primaryBtnTextEn: 'Browse Available Parts',
    primaryBtnUrl: '/category/all',
    secondaryBtnTextFa: 'استعلام قطعه‌ی ناموجود',
    secondaryBtnTextEn: 'Inquire Missing Part',
    secondaryBtnUrl: '/request-part',
  },
  discountCard: {
    enabled: true,
    badgeFa: 'جشنواره‌ی فروش ویژه',
    badgeEn: 'Special Offers',
    titleFa: 'تخفیف ویژه‌ی بردها، سنسورها و کلیدهای داشبورد',
    titleEn: 'Special Discounts on ECUs, Sensors & Cabin Switches',
    subtitleFa: 'قطعات منتخب استوک اروپایی اسکانیا با تخفیف مستقیم و ضمانت تست سلامت فنی.',
    subtitleEn: 'Selected genuine European Scania parts with direct discounts and full technical warranty.',
    btnTextFa: 'مشاهده‌ی تخفیف‌ها',
    btnTextEn: 'View Discounts',
    btnUrl: '/category/all?sort=discount',
  },
  cooperationCard: {
    badgeFa: 'همکاری در فروش و تعمیرگاه‌ها',
    badgeEn: 'Affiliate & Workshop Partners',
    titleFa: 'همکاری در فروش قطعات اصلی اسکانیا',
    titleEn: 'ScaniaChi Affiliate & Workshop Cooperation',
    subtitleFa:
      'تعمیرگاه‌ها، فروشندگان و فعالان حوزه‌ی کشنده‌های اسکانیا می‌توانند با ثبت درخواست همکاری از قیمت همکار و پورسانت فروش بهره‌مند شوند.',
    subtitleEn:
      'Workshops, dealers and Scania specialists can apply for partner wholesale pricing and sales commissions.',
    btnTextFa: 'ورود به صفحه‌ی همکاری در فروش',
    btnTextEn: 'Join Partner Program',
    btnUrl: '/cooperation',
  },
  cooperationPage: {
    titleFa: 'همکاری در فروش و جذب نمایندگی تعمیرگاهی اسکانیاچی',
    titleEn: 'ScaniaChi Sales Cooperation & Workshop Partnership',
    introFa:
      'مجموعه‌ی اسکانیاچی با هدف گسترش شبکه‌ی تأمین قطعات اصلی و استوک اروپایی اسکانیا در سراسر کشور، از تعمیرگاه‌های تخصصی، برق‌کاران کشنده، مکانیک‌ها و فروشندگان قطعات یدکی دعوت به همکاری می‌نماید.',
    introEn:
      'ScaniaChi invites specialized Scania workshops, truck electricians, mechanics and parts dealers to join our nationwide sales cooperation program.',
    rulesFa: [
      'تأیید نهایی حساب همکار پس از بررسی مشخصات و سوابق کاری توسط مدیریت اسکانیاچی انجام می‌شود.',
      'پس از تأیید، تعرفه‌ی همکار و امکانات پنل همکاری در فروش در حساب کاربری شما فعال می‌گردد.',
      'تمامی قطعات ارسالی برای همکاران دارای مهلت تست فنی مشخص (۴۸ تا ۷۲ ساعت) و پلمپ معتبر هستند.',
      'قیمت‌گذاری شفاف بوده و تسویه سفارش‌ها به‌صورت نقدی یا از طریق کیف پول حساب کاربری انجام می‌شود.',
      'تیم فنی اسکانیاچی موظف به ارائه‌ی مشاوره‌ی تطبیق شماره‌ی فنی (OEM) پیش از ارسال قطعه است.',
    ],
    rulesEn: [
      'Partner accounts are activated after review and approval by ScaniaChi management.',
      'Approved partners receive access to wholesale pricing and the Cooperation Panel inside their account.',
      'All dispatched parts include a 48–72h technical test guarantee and factory seal verification.',
      'Pricing is transparent and orders are settled directly via gateway or wallet balance.',
      'ScaniaChi engineers assist with OEM part number verification prior to dispatch.',
    ],
    formTitleFa: 'فرم ثبت درخواست همکاری در فروش',
    formTitleEn: 'Cooperation Application Form',
    panelWelcomeFa:
      'به پنل اختصاصی همکاری در فروش اسکانیاچی خوش آمدید. از این بخش می‌توانید وضعیت همکاری، مزایای تعرفه‌ی همکار و معرفی مشتریان خود را پیگیری نمایید.',
    panelWelcomeEn:
      'Welcome to the ScaniaChi Partner Cooperation Panel. Track your partnership status and wholesale benefits here.',
  },
  socialBanners: {
    telegram: {
      titleFa: 'کانال و ربات تلگرام اسکانیاچی',
      titleEn: 'ScaniaChi Telegram Channel & Bot',
      subtitleFa: 'اعلان موجودی جدید و استعلام فوری قطعات (t.me/scaniachi)',
      subtitleEn: 'New stock alerts & instant part inquiries (t.me/scaniachi)',
      btnTextFa: 'عضویت در کانال',
      btnTextEn: 'Join Channel',
      url: 'https://t.me/scaniachi',
    },
    instagram: {
      titleFa: 'صفحه‌ی اینستاگرام اسکانیاچی (@scania.chi)',
      titleEn: 'ScaniaChi Instagram (@scania.chi)',
      subtitleFa: 'ویدیوهای واقعی تست قطعات، مشترکات اسکانیا و گزارش اجناس ارسالی روزانه',
      subtitleEn: 'Real part testing videos, compatibility tips & daily dispatches',
      btnTextFa: 'مشاهده‌ی صفحه',
      btnTextEn: 'Visit Page',
      url: 'https://instagram.com/scania.chi',
    },
  },
  aboutPage: {
    titleFa: 'درباره‌ی مجموعه‌ی اسکانیاچی',
    titleEn: 'About ScaniaChi',
    bodyFa:
      'مجموعه‌ی اسکانیاچی با تمرکز تخصصی بر تأمین قطعات استوک اصلی اروپایی کامیون‌ها و کشنده‌های اسکانیا (سری‌های R، S، G، P و اتوبوس‌های ۱۲ و ۱۳ لیتری)، تمامی قطعات را پیش از عرضه از نظر سلامت ظاهری، پلمپ غیرتعمیری و تست فنی روی میز تست و دیاگ بررسی می‌کند.\n\nهدف ما حذف واسطه‌ها، ارائه‌ی تصویر و ویدیوی واقعی از هر قطعه پیش از خرید، شفافیت کامل در قیمت‌گذاری بر پایه‌ی نرخ لحظه‌ای ارز و ارسال سریع و مطمئن به سراسر کشور است.',
    bodyEn:
      'ScaniaChi specializes in sourcing genuine European used parts for Scania trucks and buses (R, S, G, P series). Every ECU, sensor, and cabin module is inspected for factory seals and tested prior to listing.\n\nOur mission is direct import without middlemen, real photos and test videos before purchase, transparent live USD pricing, and fast nationwide dispatch.',
  },
  contactPage: {
    titleFa: 'تماس با اسکانیاچی و مشاوره‌ی فنی رایگان',
    titleEn: 'Contact ScaniaChi & Technical Support',
    bodyFa:
      'پیش از خرید قطعات حساس مانند بردهای ECU، کوآردیناتور و سنسورها می‌توانید شماره‌ی شاسی (VIN) یا شماره‌ی فنی قطعه‌ی خود را برای کارشناسان اسکانیاچی ارسال کنید تا تطبیق ۱۰۰٪ انجام شود.',
    bodyEn:
      'Before ordering sensitive electronics such as ECUs, coordinators, or sensors, share your VIN or OEM part number with our technical team for 100% compatibility verification.',
    addressFa: 'دفتر مرکزی و انبار اسکانیاچی — ارسال فوری به سراسر کشور',
    addressEn: 'ScaniaChi Central Warehouse — Fast Nationwide Dispatch',
    workHoursFa: 'شنبه تا پنج‌شنبه: ۹ صبح تا ۷ عصر (پاسخ‌گویی تلفنی و تلگرام)',
    workHoursEn: 'Saturday – Thursday: 9:00 AM – 7:00 PM',
  },
};
