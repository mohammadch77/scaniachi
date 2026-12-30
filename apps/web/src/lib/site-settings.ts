export interface SitePhone {
  labelFa: string;
  labelEn: string;
  number: string;
}

export interface TrustFeatureItem {
  icon: string;
  title: string;
  desc: string;
}

export interface SiteSettingsMap {
  phones: SitePhone[];
  header: {
    logoUrl: string;
    brandNameFa: string;
    brandNameEn: string;
    supportLabelFa: string;
    supportLabelEn: string;
    searchPlaceholderFa: string;
    searchPlaceholderEn: string;
    missingPartBtnFa: string;
    missingPartBtnEn: string;
    erbilTextFa: string;
    erbilTextEn: string;
    erbilPhone: string;
    showErbilBanner: boolean;
  };
  heroBanner: {
    badgeFa: string;
    badgeEn: string;
    titleFa: string;
    titleEn: string;
    subtitleFa: string;
    subtitleEn: string;
    imageUrl: string;
    bgImageUrl: string;
    bgOpacity: number;
    showEmblem: boolean;
    primaryBtnTextFa: string;
    primaryBtnTextEn: string;
    primaryBtnUrl: string;
    secondaryBtnTextFa: string;
    secondaryBtnTextEn: string;
    secondaryBtnUrl: string;
  };
  homeSections: {
    homeProductsLimit: number;
    latestTitleFa: string;
    latestHighlightFa: string;
    latestTitleEn: string;
    latestHighlightEn: string;
    categoriesTitleFa: string;
    categoriesHighlightFa: string;
    categoriesTitleEn: string;
    categoriesHighlightEn: string;
    missingCtaTitleFa: string;
    missingCtaTitleEn: string;
    missingCtaSubtitleFa: string;
    missingCtaSubtitleEn: string;
    missingCtaBtnFa: string;
    missingCtaBtnEn: string;
    blogSectionTitleFa: string;
    blogSectionHighlightFa: string;
    blogSectionTitleEn: string;
    blogSectionHighlightEn: string;
    blogSectionBtnFa: string;
    blogSectionBtnEn: string;
    trustItemsFa: TrustFeatureItem[];
    trustItemsEn: TrustFeatureItem[];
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
      handle: string;
    };
    instagram: {
      titleFa: string;
      titleEn: string;
      subtitleFa: string;
      subtitleEn: string;
      btnTextFa: string;
      btnTextEn: string;
      url: string;
      handle: string;
    };
  };
  floatingContact: {
    enabled: boolean;
    showWhatsapp: boolean;
    whatsappNumber: string;
    showInstagram: boolean;
    instagramUrl: string;
    showPhone: boolean;
    phoneNumber: string;
  };
  aboutPage: {
    titleFa: string;
    titleEn: string;
    subtitleFa: string;
    subtitleEn: string;
    bodyFa: string;
    bodyEn: string;
    highlightsFa: string[];
    highlightsEn: string[];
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
    neshanUrl: string;
    neshanLabelFa: string;
    neshanLabelEn: string;
  };
  footer: {
    logoUrl: string;
    aboutTextFa: string;
    aboutTextEn: string;
    categoriesColTitleFa: string;
    categoriesColTitleEn: string;
    linksColTitleFa: string;
    linksColTitleEn: string;
    contactColTitleFa: string;
    contactColTitleEn: string;
    copyrightFa: string;
    copyrightEn: string;
    developerCreditFa: string;
    developerCreditEn: string;
  };
  cardToCard: {
    enabled: boolean;
    gatewayEnabled: boolean;
    gatewayProvider: 'ZARINPAL' | 'SAMAN' | 'IDPAY' | 'OTHER';
    gatewayMerchantId: string;
    gatewayToken: string;
    gatewaySandbox: boolean;
    cardNumber: string;
    shabaNumber: string;
    cardHolderName: string;
    bankName: string;
    instructionsFa: string;
    instructionsEn: string;
  };
  shippingConfig: {
    barbaryCostToman: number;
    collectNoticeFa: string;
    collectNoticeEn: string;
    pickupNoticeFa: string;
    pickupNoticeEn: string;
  };
  fxConfig: {
    enabled: boolean;
    sourceUrl: string;
    sourceName: string;
    unit: 'TOMAN' | 'RIAL';
    customRegex: string;
    intervalMinutes: number;
  };
  telegramBot: {
    enabled: boolean;
    botToken: string;
    botUsername: string;
    adminChatIds: string;
    apiBaseUrl?: string;
    notifyOnOrder: boolean;
    notifyOnReceipt: boolean;
    notifyOnMissingPart: boolean;
    notifyOnCooperation: boolean;
    notifyOnWithdrawal: boolean;
    notifyOnNewUser: boolean;
  };
  smsConfig: {
    enabled: boolean;
    provider: 'FARAZSMS_EDGE' | 'FARAZSMS_LEGACY' | 'KAVENEGAR';
    apiKey: string;
    fromNumber: string;
    otpPatternCode: string;
    resetPatternCode: string;
    orderPatternCode: string;
    otpVarName: string;
  };
  seoConfig: {
    googleSiteVerification: string;
    bingSiteVerification: string;
  };
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsMap = {
  phones: [
    { labelFa: 'جوادزاده', labelEn: 'Javadzadeh', number: '09153441442' },
  ],
  header: {
    logoUrl: '/images/brand/logo-wordmark.jpg',
    brandNameFa: 'اسکانیاچی',
    brandNameEn: 'ScaniaChi',
    supportLabelFa: 'مشاوره:',
    supportLabelEn: 'Support:',
    searchPlaceholderFa: 'جستجو با نام قطعه، شماره فنی (مثلاً 1859661) یا مدل اسکانیا...',
    searchPlaceholderEn: 'Search part name, OEM code (e.g. 1859661) or Scania model...',
    missingPartBtnFa: '+ استعلام قطعه‌ی ناموجود',
    missingPartBtnEn: '+ Missing Part Inquiry',
    erbilTextFa: 'خرید مستقیم از اربیل ۰۹۱۵۳۴۴۱۴۴۲',
    erbilTextEn: 'Direct Purchase from Erbil: 09153441442',
    erbilPhone: '09153441442',
    showErbilBanner: true,
  },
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
    bgImageUrl: '/images/brand/hero-scania-truck.jpg',
    bgOpacity: 0.55,
    showEmblem: true,
    primaryBtnTextFa: 'مشاهده‌ی قطعات موجود',
    primaryBtnTextEn: 'Browse Available Parts',
    primaryBtnUrl: '/category/all',
    secondaryBtnTextFa: 'استعلام قطعه‌ی ناموجود',
    secondaryBtnTextEn: 'Inquire Missing Part',
    secondaryBtnUrl: '/request-part',
  },
  homeSections: {
    homeProductsLimit: 8,
    latestTitleFa: 'جدیدترین قطعات',
    latestHighlightFa: 'استوک اروپایی اسکانیا',
    latestTitleEn: 'Latest',
    latestHighlightEn: 'Genuine European Scania Parts',
    categoriesTitleFa: 'دسته‌بندی‌های',
    categoriesHighlightFa: 'تخصصی قطعات اسکانیا',
    categoriesTitleEn: 'Scania',
    categoriesHighlightEn: 'Specialized Categories',
    missingCtaTitleFa: 'قطعه‌ی مورد نظرتان را با شماره‌ی فنی پیدا نکردید؟',
    missingCtaTitleEn: "Couldn't find your Scania part by OEM number?",
    missingCtaSubtitleFa:
      'نام قطعه، شماره‌ی فنی (Part Number) یا مدل اسکانیا را ثبت کنید تا تیم تأمین اسکانیاچی از انبار اصلی بررسی کرده و به شما اطلاع دهد.',
    missingCtaSubtitleEn:
      'Submit the part name, OEM Part Number, or truck model so our sourcing team checks our central warehouse and contacts you.',
    missingCtaBtnFa: 'ثبت درخواست قطعه‌ی ناموجود',
    missingCtaBtnEn: 'Submit Missing Part Inquiry',
    blogSectionTitleFa: 'آخرین مقالات و',
    blogSectionHighlightFa: 'راهنمای فنی اسکانیا',
    blogSectionTitleEn: 'Latest',
    blogSectionHighlightEn: 'Scania Technical Articles',
    blogSectionBtnFa: 'مشاهده‌ی همه‌ی مقالات وبلاگ',
    blogSectionBtnEn: 'View All Blog Articles',
    trustItemsFa: [
      { icon: 'shield', title: 'تضمین اصالت اروپایی', desc: 'استوک اصلی تست‌شده با مهلت تست فنی' },
      { icon: 'truck', title: 'ارسال فوری به سراسر کشور', desc: 'باربری مطمئن، تیپاکس و تحویل حضوری' },
      { icon: 'video', title: 'تصویر و ویدیوی واقعی', desc: 'مشاهده‌ی دقیق قطعه پیش از خرید' },
      { icon: 'phone', title: 'مشاوره‌ی تخصصی اسکانیا', desc: 'تطبیق شماره‌ی فنی با شاسی کامیون شما' },
    ],
    trustItemsEn: [
      { icon: 'shield', title: 'Genuine EU Authenticity', desc: 'Factory-sealed & tested European parts' },
      { icon: 'truck', title: 'Fast Nationwide Dispatch', desc: 'Express courier, freight & local pickup' },
      { icon: 'video', title: 'Real Photos & Test Video', desc: 'Inspect the exact part before ordering' },
      { icon: 'phone', title: 'Scania Technical Support', desc: 'VIN & OEM part number verification' },
    ],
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
      handle: 't.me/scaniachi',
    },
    instagram: {
      titleFa: 'صفحه‌ی اینستاگرام اسکانیاچی (@scania.chi)',
      titleEn: 'ScaniaChi Instagram (@scania.chi)',
      subtitleFa: 'ویدیوهای واقعی تست قطعات، مشترکات اسکانیا و گزارش اجناس ارسالی روزانه',
      subtitleEn: 'Real part testing videos, compatibility tips & daily dispatches',
      btnTextFa: 'مشاهده‌ی صفحه',
      btnTextEn: 'Visit Page',
      url: 'https://instagram.com/scania.chi',
      handle: '@scania.chi',
    },
  },
  floatingContact: {
    enabled: true,
    showWhatsapp: true,
    whatsappNumber: '09153441442',
    showInstagram: true,
    instagramUrl: 'https://instagram.com/scania.chi',
    showPhone: true,
    phoneNumber: '09153441442',
  },
  aboutPage: {
    titleFa: 'درباره‌ی مجموعه‌ی اسکانیاچی',
    titleEn: 'About ScaniaChi',
    subtitleFa: 'واردکننده‌ی مستقیم قطعات اصلی و استوک اروپایی کامیون‌های اسکانیا',
    subtitleEn: 'Direct Importer of Genuine European Used Scania Parts',
    bodyFa:
      'مجموعه‌ی اسکانیاچی با تمرکز تخصصی بر تأمین قطعات استوک اصلی اروپایی کامیون‌ها و کشنده‌های اسکانیا (سری‌های R، S، G، P و اتوبوس‌های ۱۲ و ۱۳ لیتری)، تمامی قطعات را پیش از عرضه از نظر سلامت ظاهری، پلمپ غیرتعمیری و تست فنی روی میز تست و دیاگ بررسی می‌کند.\n\nهدف ما حذف واسطه‌ها، ارائه‌ی تصویر و ویدیوی واقعی از هر قطعه پیش از خرید، شفافیت کامل در قیمت‌گذاری بر پایه‌ی نرخ لحظه‌ای ارز و ارسال سریع و مطمئن به سراسر کشور است.',
    bodyEn:
      'ScaniaChi specializes in sourcing genuine European used parts for Scania trucks and buses (R, S, G, P series). Every ECU, sensor, and cabin module is inspected for factory seals and tested prior to listing.\n\nOur mission is direct import without middlemen, real photos and test videos before purchase, transparent live USD pricing, and fast nationwide dispatch.',
    highlightsFa: ['تضمین پلمپ و اصالت', 'ویدیوی واقعی تست سلامت', 'ارسال سریع به سراسر کشور'],
    highlightsEn: ['Factory Seal Guarantee', 'Real Test Videos', 'Fast Nationwide Dispatch'],
  },
  contactPage: {
    titleFa: 'تماس با اسکانیاچی و مشاوره‌ی فنی رایگان',
    titleEn: 'Contact ScaniaChi & Technical Support',
    bodyFa:
      'پیش از خرید قطعات حساس مانند بردهای ECU، کوآردیناتور و سنسورها می‌توانید شماره‌ی شاسی (VIN) یا شماره‌ی فنی قطعه‌ی خود را برای کارشناسان اسکانیاچی ارسال کنید تا تطبیق ۱۰۰٪ انجام شود.',
    bodyEn:
      'Before ordering sensitive electronics such as ECUs, coordinators, or sensors, share your VIN or OEM part number with our technical team for 100% compatibility verification.',
    addressFa: 'شهرک صنعتی طرق، خیابان پیشه، نبش پیشه ۴',
    addressEn: 'Torogh Industrial Town, Pisheh St., Corner of Pisheh 4',
    workHoursFa: 'شنبه تا پنج‌شنبه: ۹ صبح تا ۷ عصر (پاسخ‌گویی تلفنی و تلگرام)',
    workHoursEn: 'Saturday – Thursday: 9:00 AM – 7:00 PM',
    neshanUrl: 'https://neshan.org/maps/@36.2248,59.6552,15z',
    neshanLabelFa: 'نشانی ما در نشان',
    neshanLabelEn: 'Find Us on Neshan Map',
  },
  footer: {
    logoUrl: '/images/brand/logo-wordmark.jpg',
    aboutTextFa:
      'مجموعه‌ی اسکانیاچی، واردکننده و عرضه‌کننده‌ی تخصصی انواع بردهای الکترونیکی و تمامی سنسورجات و لوازم برقی و مکانیکی موتوری، گیربکس، اتاق و شاسی و لوازم استوک اصلی اروپایی اسکانیا با تست سلامت و ارسال سریع به سراسر کشور.',
    aboutTextEn:
      'ScaniaChi is a specialized importer and supplier of all types of electronic ECU boards, sensors, electrical and mechanical engine, gearbox, cabin, and chassis parts, plus genuine European used Scania parts with technical testing and fast nationwide dispatch.',
    categoriesColTitleFa: 'دسته‌بندی قطعات',
    categoriesColTitleEn: 'Parts Categories',
    linksColTitleFa: 'خدمات و صفحات سایت',
    linksColTitleEn: 'Services & Pages',
    contactColTitleFa: 'راه‌های ارتباط مستقیم',
    contactColTitleEn: 'Direct Contact',
    copyrightFa: '© تمامی حقوق برای فروشگاه آنلاین قطعات استوک اسکانیاچی محفوظ است.',
    copyrightEn: '© All rights reserved for ScaniaChi Genuine Scania Parts.',
    developerCreditFa: 'سن استدیو (scenestudio.ir)',
    developerCreditEn: 'Scene Studio (scenestudio.ir)',
  },
  cardToCard: {
    enabled: true,
    gatewayEnabled: false,
    gatewayProvider: 'ZARINPAL',
    gatewayMerchantId: '',
    gatewayToken: '',
    gatewaySandbox: true,
    cardNumber: '6037-9975-0000-0000',
    shabaNumber: '',
    cardHolderName: 'جوادزاده (اسکانیاچی)',
    bankName: 'بانک ملی ایران',
    instructionsFa:
      'لطفاً مبلغ دقیق سفارش را به شماره‌کارت زیر واریز نموده و تصویر فیش/رسید پرداخت را بارگذاری کنید تا پس از تأیید مدیریت، ارسال قطعه انجام شود.',
    instructionsEn:
      'Please transfer the exact order amount to the card below and upload your transfer receipt image for admin confirmation.',
  },
  shippingConfig: {
    barbaryCostToman: 600000,
    collectNoticeFa:
      'پرداخت هزینه‌ی ارسال از طریق تیپاکس یا پست پیشتاز (پس‌کرایه) در زمان تحویل مرسوله بر عهده‌ی دریافت‌کننده می‌باشد و در این فاکتور محاسبه نمی‌شود.',
    collectNoticeEn:
      'Shipping fee for Tipax or Express Post is freight-collect (paid directly by recipient upon delivery).',
    pickupNoticeFa: 'تحویل حضوری رایگان از دفتر اسکانیاچی: شهرک صنعتی طرق، خیابان پیشه، نبش پیشه ۴',
    pickupNoticeEn: 'Free in-store pickup: Torogh Industrial Town, Pisheh St., Corner of Pisheh 4',
  },
  fxConfig: {
    enabled: true,
    sourceUrl: 'https://alanchand.com/currencies-price/usd',
    sourceName: 'alanchand.com',
    unit: 'TOMAN',
    customRegex: '',
    intervalMinutes: 60,
  },
  telegramBot: {
    enabled: true,
    botToken: '',
    botUsername: '@scaniachi_bot',
    adminChatIds: '6359419211',
    apiBaseUrl: '',
    notifyOnOrder: true,
    notifyOnReceipt: true,
    notifyOnMissingPart: true,
    notifyOnCooperation: true,
    notifyOnWithdrawal: true,
    notifyOnNewUser: true,
  },
  smsConfig: {
    enabled: false,
    provider: 'FARAZSMS_EDGE',
    apiKey: '',
    fromNumber: '+9890008361',
    otpPatternCode: '',
    resetPatternCode: '',
    orderPatternCode: '',
    otpVarName: 'code',
  },
  seoConfig: {
    googleSiteVerification: '',
    bingSiteVerification: '',
  },
};

export function mergeSiteSettings(raw?: Partial<SiteSettingsMap> | Record<string, unknown> | null): SiteSettingsMap {
  if (!raw || typeof raw !== 'object') return DEFAULT_SITE_SETTINGS;
  const r = raw as Record<string, unknown>;
  const merged: Record<string, unknown> = { ...DEFAULT_SITE_SETTINGS };
  for (const key of Object.keys(DEFAULT_SITE_SETTINGS)) {
    const defVal = (DEFAULT_SITE_SETTINGS as unknown as Record<string, unknown>)[key];
    const incVal = r[key];
    if (incVal === undefined || incVal === null) continue;
    if (Array.isArray(defVal)) {
      merged[key] = Array.isArray(incVal) ? incVal : defVal;
    } else if (typeof defVal === 'object' && defVal !== null && typeof incVal === 'object' && !Array.isArray(incVal)) {
      // Deep-merge one more level for nested objects like socialBanners.telegram/instagram
      const outObj: Record<string, unknown> = { ...(defVal as Record<string, unknown>) };
      for (const [subK, subV] of Object.entries(incVal as Record<string, unknown>)) {
        if (subV === undefined || subV === null) continue;
        const defSub = outObj[subK];
        if (typeof defSub === 'object' && defSub !== null && !Array.isArray(defSub) && typeof subV === 'object' && !Array.isArray(subV)) {
          outObj[subK] = { ...(defSub as Record<string, unknown>), ...(subV as Record<string, unknown>) };
        } else {
          outObj[subK] = subV;
        }
      }
      merged[key] = outObj;
    } else {
      merged[key] = incVal;
    }
  }
  return merged as unknown as SiteSettingsMap;
}
