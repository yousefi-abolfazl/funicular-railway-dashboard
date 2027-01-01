  /* ========================================================================
     2. BILINGUAL DICTIONARY (ZERO EMOJIS, STRICT PERSIAN ORTHOGRAPHY)
     ======================================================================== */
  const I18N = {
    fa: {
      appTitle: 'قطار فونیکولار',
      printTitle: 'گزارش محاسبات مهندسی سیستم محرکه و خط قطار فونیکولار',
      printSub: 'بررسی‌های محاسباتی منتخب بر مبنای BS EN 12929-1، BS EN 12930، BS EN 12927، BS EN 13796-1، BS EN 13107 و GB 19402-2012 (اثبات انطباق کامل با همه بندها نیست)',
      lblStdMode: 'معیار:',
      optStdEN: 'BS EN (اروپایی)',
      optStdENGB: 'EN + GB 19402 (سخت‌گیرانه)',
      lblPreset: 'سناریو:',
      presetUrban: 'خط شهری ۱۲ نفره (پیش‌فرض)',
      presetMountain: 'کوهستانی شیب‌دار ۱۲ نفره',
      presetShort: 'خط کوتاه ملایم ۱۰ نفره',
      presetBoundary: 'آزمون مرزی (نمایش هشدارها)',
      presetCustom: 'سفارشی (ویرایش‌شده)',
      btnReset: 'بازنشانی',
      printInvalidStamp: 'ورودی نامعتبر — این گزارش فاقد اعتبار محاسباتی است (INVALID)',
      printInvalidAlert: 'برخی ورودی‌ها خالی یا نامعتبر هستند. پیش از چاپ گزارش رسمی، خطاهای مشخص‌شده با کادر قرمز را اصلاح کنید.',
      btnSaveJson: 'ذخیره JSON',
      btnLoadJson: 'بارگذاری',
      themeLight: 'پوسته: روشن',
      themeDark: 'پوسته: تیره',
      btnPrint: 'چاپ گزارش (A4 PDF)',
      datGeomLbl: 'هندسه خط و شیب مسیر',
      kpiPowerLbl: 'توان الکتروموتور محرک',
      kpiGearLbl: 'نسبت تبدیل گیربکس',
      kpiBrakeLbl: 'ترمز ایمنی (اعمال‌شده روی فلکه)',
      kpiTensionLbl: 'کشش بیشینه و ضریب ایمنی',
      datAuditLbl: 'بررسی‌های پوش طراحی',
      slackAlert: 'هشدار بحرانی: کشش کمینه کابل (<span class="sym"><i>T</i><sub>min</sub></span>) منفی یا صفر شده است؛ کابل دچار شل‌شدگی می‌شود. پیش‌کشش ایستگاه پایین (<span class="sym"><i>T</i><sub>0</sub></span>) را افزایش دهید یا از محاسبه خودکار استفاده کنید.',
      slackAlertOpen: 'هشدار بحرانی: در آرایش «حلقه باز» کشش کمینه کابل (<span class="sym"><i>T</i><sub>min</sub></span>) صفر یا منفی شده است؛ مطابق GB 19402 بند 5.11.1 آرایش کابل را به «حلقه بسته با کابل تعادل» تغییر دهید.',
      hintT0Open: 'غیرفعال در حلقه باز (بدون کابل تعادل)',
      btnDismiss: 'بستن',
      saveJsonInvalid: 'ذخیره JSON ممکن نیست: برخی ورودی‌ها خالی یا نامعتبر هستند. ابتدا خطاهای مشخص‌شده با کادر قرمز را اصلاح کنید.',
      invalidJsonErr: 'فایل پیکربندی JSON نامعتبر است.',
      loadJsonOk: 'فایل پیکربندی JSON با موفقیت بارگذاری شد.',
      loadJsonLegacyWarn: 'فایل پیکربندی JSON با پیش‌فرض محافظه‌کارانه بارگذاری شد:',
      loadJsonInvalidInputs: 'فایل JSON دارای ورودی نامعتبر است — تغییری اعمال نشد:',
      optMotor980: '980 RPM (6 قطب)',
      optMotor1480: '1480 RPM (4 قطب)',
      optMotor2950: '2950 RPM (2 قطب)',
      navTab1: 'ورودی‌ها',
      navTab2: 'کابل و فلکه‌ها',
      navTab3: 'خروجی‌ها',
      navTab4: 'بررسی‌ها',
      navTab5: 'شماتیک',
      navTab6: 'گزارش',
      box1Title: 'ورودی‌های کارفرما: مسیر و ناوگان',
      box1Col1Title: 'خط، ناوگان و انتقال قدرت',
      box1Col2Title: 'شتاب‌ها، ترمزها و بارهای محیطی',
      grp1Geom: '1. هندسه و سرعت خط',
      grp1Fleet: '2. ناوگان و بارگذاری',
      lblLength: 'طول مایل خط',
      lblHeight: 'اختلاف ارتفاع ایستگاه‌ها',
      lblAlpha: 'زاویه شیب مسیر',
      lblSpeed: 'سرعت نامی بهره‌برداری',
      lblCap: 'ظرفیت هر واگن',
      unitPax: 'نفر',
      lblEmptyMass: 'جرم خالی هر واگن',
      lblPaxMass: 'جرم مبنای هر مسافر',
      optPax75: '75 kg (عادی — EN 12930 §7.2.1)',
      optPax80: '80 kg (اسکی / تجهیزات زمستانی)',
      lblLoadMode: 'سناریوی فعال برای نمایش جزئیات',
      optLoadAsym: 'نامتقارن بحرانی (n / 0)',
      optLoadSym: 'متقارن کامل (n / n)',
      optLoadCustom: 'تنظیم دستی مسافران',
      lblPaxUp: 'مسافر واگن 1 (دستی Custom)',
      lblPaxDown: 'مسافر واگن 2 (دستی Custom)',
      t1TableTitle: 'جدول ۱-۱: پارامترهای استنتاجی هندسه خط، جرم‌های متحرک و سینماتیک چرخه سفر',
      t1FigTitle: 'نمودار ۱-۱: پروفیل هندسی طولی مسیر و محدوده دوراهی میانی ابت',
      box2Title: 'مشخصات کابل و فلکه‌ها و اندرکنش خط',
      grp2Rope: 'مشخصات کابل',
      grp2Sheave: '۲. هندسه فلکه‌های ایستگاه محرک و هرزگرد',
      grp2Fric: '۳. پیش‌کشش، اصطکاک شیار و مقاومت خط',
      lblRopeCore: 'نوع مغزی سیم‌بکسل',
      optCoreFC: 'مغزی الیافی (FC)',
      optCoreIWRC: 'مغزی فولادی (IWRC)',
      lblRopePreset: 'کاتالوگ مرجع',
      optRopeCustom: 'تنظیم دستی پارامترهای کابل',
      lblRopeD: 'قطر اسمی کابل کشنده',
      lblMBL: 'حداقل نیروی گسیختگی کابل',
      lblRopeQ: 'جرم واحد طول کابل',
      lblRopeLoop: 'آرایش حلقه کابل',
      optLoopClosed: 'حلقه بسته (با کابل تعادل)',
      optLoopOpen: 'کابل کشنده باز (بدون کابل تعادل)',
      lblDbull: 'قطر فلکه محرک (Bullwheel)',
      lblDret: 'قطر فلکه هرزگرد / برگشت',
      lblWrap: 'زاویه پیچش کابل روی فلکه',
      optWrap180: '180° (نیم‌دور استاندارد)',
      optWrap210: '210° (با فلکه انحراف)',
      optWrap270: '270° (سه‌چهارم دور)',
      optWrap360: '360° (یک دور کامل / دو شیار)',
      optWrap540: '540° (۱.۵ دور کششی)',
      lblT0: 'پیش‌کشش ایستگاه پایین',
      lblMu: 'ضریب اصطکاک شیار فلکه',
      lblWheelType: 'نوع چرخ واگن (قوس ابت)',
      optWheelSteel: 'چرخ فولادی روی ریل (1.0% مستقیم / 2.0% قوس ابت — EN §7.2.3)',
      optWheelPneumatic: 'تایر لاستیکی بادی (1.5% مستقیم / 2.5% قوس ابت — EN §7.2.3)',
      lblFr: 'ضریب مقاومت غلتش چرخ (خط مستقیم)',
      lblFroller: 'ضریب مقاومت رولر کابل',
      lblSheaveBearing: 'یاتاقان فلکه هرزگرد / برگشت',
      optBearingRoller: 'یاتاقان غلتشی (0.3% — EN §7.2.3 / GB §3.6.5)',
      optBearingJournal: 'یاتاقان لغزشی (1.0% — EN §7.2.3 / GB §3.6.5)',
      hintSheaveBearingOpen: 'غیرفعال در حلقه باز (بدون فلکه برگشت)',
      autoT0Hint: 'تنظیم پیش‌کشش روی پوش طراحی کامل (اویلر، ترمز ریل و S_t):',
      btnAutoT0: 'محاسبه خودکار T₀ بهینه',
      t2MatrixTitle: 'جدول ۲-۱: ماتریس کشش شاخه‌های کابل در رژیم‌های بحرانی بهره‌برداری',
      thRegime: 'رژیم عملکردی خط',
      thAcc: 'شتاب [m/s²]',
      thT1: 'شاخه بالا <span class="sym"><i>T</i><sub>1</sub></span> [kN]',
      thT2: 'شاخه برگشت <span class="sym"><i>T</i><sub>2</sub></span> [kN]',
      thRatio: 'نسبت <span class="sym"><i>T</i><sub>hi</sub>/<i>T</i><sub>lo</sub></span> (بزرگ‌تر/کوچک‌تر)',
      thMuErf: 'اصطکاک لازم <span class="sym"><i>μ</i><sub>erf</sub></span>',
      thSt: 'ضریب ایمنی <span class="sym"><i>S</i><sub>t</sub></span>',
      t2CheckTitle: 'جدول ۲-۲: کنترل ضوابط استاندارد کابل، نسبت خمش فلکه‌ها و شرط عدم لغزش اویلر',
      chartTensionTitle: 'نمودار ۲-۱: پروفیل توزیع کشش شاخه‌های کابل در طول مسیر (۰ تا L)',
      box3DriveTitle: 'تنظیمات محرکه، ترمز و باد کارکرد',
      grp3Motor: '3. موتور و انتقال قدرت',
      grp3Brake: '4. شتاب‌ها و ترمزها',
      grp3Wind: '5. باد و پناهگاه ایستگاه',
      lblNmotor: 'دور نامی الکتروموتور',
      lblEta: 'راندمان کل انتقال قدرت',
      lblKs: 'ضریب سرویس موتور (فرض طراحی)',
      hintKs: 'فرض طراحی (خارج از الزام EN/GB) — اثر روی انتخاب IEC در جدول 3-1 نمایش داده می‌شود',
      lblJrot: 'اینرسی چرخشی معادل',
      lblJrotElsewhere: 'اینرسی چرخان جای دیگری حساب شده است (پذیرش J_rot = 0)',
      hintJrotElsewhere: 'فقط زمانی فعال شود که اینرسی قطعات دوار در محاسبه جداگانه یا جرم معادل لحاظ شده باشد (EN 12930 §9.4 / GB §5.3.2)',
      lblAstart: 'شتاب راه‌اندازی خط',
      lblAbServ: 'شتاب ترمز سرویس',
      lblAbEmerg: 'شتاب ترمز اضطراری',
      lblSb: 'ضریب نگهداری استاتیکی ترمز (فرض طراحی)',
      hintSb: 'فرض طراحی (خارج از الزام عمومی EN/GB) — فقط روی M_stat اعمال می‌شود',
      lblWindArea: 'سطح بادگیر واگن',
      lblWindQ: 'فشار باد کارکرد',
      lblTrackGauge: 'عرض ریل / گیج مسیر',
      hintTrackGauge: 'فرض هندسی طراح — از نقشه واقعی شاسی وارد شود',
      lblWindHeight: 'ارتفاع مرکز فشار باد از ریل',
      hintWindHeight: 'فرض هندسی طراح — از نقشه واقعی واگن وارد شود',
      lblStationShelter: 'وضعیت پناهگاه باد در ایستگاه',
      optShelterUnsheltered: 'بدون پناهگاه باد — ایستگاه روباز (چک خارج از بهره‌برداری فعال)',
      optShelterSheltered: 'دارای پناهگاه باد در ایستگاه (معاف از چک خارج از بهره‌برداری)',
      grp3IceSnow: '6. یخ کابل و برف سقف واگن',
      lblIceEnabled: 'بار یخ روی کابل (Ice Curtain)',
      lblSnowEnabled: 'بار برف سقف واگن (Roof Snow)',
      lblRoofArea: 'مساحت سقف واگن',
      t3DriveTitle: 'جدول 3-1: خروجی‌ها — انتخاب الکتروموتور (توان) و نسبت تبدیل گیربکس (GR)',
      t3BrakeTitle: 'جدول 3-2: تحلیل ترمز سرویس و ایمنی (ظرفیت، گشتاور اعمال‌شده، شتاب و محل نصب)',
      thBrakeMode: 'مؤلفه / رژیم ترمزگیری',
      thBrakeServ: 'ترمز سرویس (Service)',
      thBrakeEmerg: 'ترمز اضطراری (Safety)',
      thUnit: 'واحد / توضیح',
      chartPowerTitle: 'نمودار ۳-۱: پروفیل سرعت خط v(x) و توان لحظه‌ای شفت محرک P(x)',
      box3Title: 'جدول 4-1: بررسی‌های محاسباتی منتخب ایمنی و استانداردهای فونیکولار — پوش طراحی (Pass / Warn / Fail)',
      csTotal: 'تعداد بررسی‌های منتخب فعال',
      csPass: 'قبول (PASS)',
      csWarn: 'مرزی / هشدار (WARN)',
      csFail: 'مردود (FAIL)',
      thChkId: 'شناسه',
      thCheckName: 'ضابطه کنترلی و پارامتر',
      thT4Criterion: 'ضابطه',
      thT4Inputs: 'ورودی‌ها',
      thCalcVal: 'مقدار محاسبه‌شده',
      thAllowLim: 'حد مجاز استاندارد (EN / GB)',
      thT4AllowLim: 'حد مجاز',
      thUtil: 'نسبت بهره‌برداری',
      thT4Ref: 'مرجع',
      thStatus: 'وضعیت',
      t4InputsMoreTitle: 'نمایش سایر ورودی‌های مؤثر',
      t4InputsLessTitle: 'بستن ورودی‌های بیشتر',
      simTitle: 'شماتیک سیستم و دوراهی ابت (ایستگاه محرک راست، برگشت/کشش چپ و پروفیل شیب)',
      qdTitle: 'تنظیم سریع زنده:',
      tabTop: 'نمای پلان دوراهی ابت (Top-Down)',
      tabSide: 'نمای پروفیل شیب (Side Elevation)',
      tabSplit: 'نمای ترکیبی هم‌زمان (Split)',
      btnPause: 'توقف حرکت',
      btnPlay: 'ادامه حرکت',
      btnReverse: 'تغییر جهت',
      btnReverseLockedTitle: 'تغییر جهت هنگام فعال بودن ترمز اضطراری قفل است — ابتدا ترمز را رها کنید',
      btnEmergBrake: 'آزمون ترمز اضطراری',
      btnReleaseBrake: 'رهاسازی ترمز',
      lblScrub: 'موقعیت واگن ۱ روی خط:',
      svgDriveTitle: 'ایستگاه محرک (Drive Station)',
      svgRetTitle: 'ایستگاه کشش / هرزگرد',
      svgRetTitleOpen: 'ایستگاه پایین (حلقه باز)',
      svgBrakeLbl: 'ترمز محرک',
      svgAbtLbl: 'دوراهی ابت بدون سوزن متحرک (Abt Passing Loop)',
      car1: 'واگن ۱',
      car2: 'واگن ۲',
      sideBotLbl: 'ایستگاه پایین (T₀)',
      sideBotLblOpen: 'ایستگاه پایین (حلقه باز)',
      sideTopLbl: 'ایستگاه محرک بالا (M+GR)',
      dosSec1: 'بخش 1: خلاصه پارامترهای ورودی پروژه',
      dosSec2: 'بخش 2: کاربرگ محاسبات گام‌به‌گام روابط و نتایج (Calculation Sheet)',
      dosSecScen: 'بخش 3: مقایسه هم‌زمان سناریوهای بارگذاری و انتخاب موتور نهایی خط',
      dosSecEnv: 'بخش 4: بارهای محیطی، فرض‌های هندسی واژگونی و مرز محدوده محاسبه',
      dosSec3: 'بخش 5: خلاصه بررسی‌های محاسباتی منتخب ایمنی و استانداردها (پوش طراحی)',
      printSec5: 'بخش 5: ماتریس کشش کابل و نمودار پروفیل کشش در طول مسیر',
      refPrintSec5: 'کشش شاخه‌ها و نمودار پروفیل',
      printSec6: 'بخش 6: مشخصات محرکه، ترمزها و نمودار پروفیل سرعت و توان شفت',
      refPrintSec6: 'محرکه، ترمز و نمودار توان',
      printSec7: 'بخش 7: بررسی‌های محاسباتی منتخب ایمنی و استانداردها (پوش طراحی)',
      refPrintSec7: 'ماتریس بررسی‌های پوش طراحی',
      printSec8: 'بخش 8: شماتیک فنی سیستم، دوراهی ابت و پروفیل طولی شیب',
      refPrintSec8: 'نقشه‌های فنی سیستم',
      t3ScenarioTitle: 'جدول 3-3: مقایسه هم‌زمان سناریوهای بارگذاری (نامتقارن، متقارن و دستی)',
      refDosScen: 'مقایسه 3 سناریو و پوش طراحی',
      refDosEnv: 'یادداشت‌های رسمی استاندارد و محدوده',
      scenEmergencyNote: 'توضیح: کنترل‌های اضطراری (T_max، S_t، ترمز اضطراری و اویلر اضطراری) مطابق استاندارد بر مبنای بدترین ترکیب بارگذاری طراحی (واگن پُر در برابر خالی) محاسبه می‌شوند و به همین دلیل در هر سه ستون مقدار ایمنی یکسانی دارند. حکم کلی PASS/FAIL نرم‌افزار و گزارش چاپی همیشه از پوش 4 حالت طراحی (n/0، 0/n، n/n، 0/0) می‌آید؛ ستون Custom صرفاً بررسی موردی (What-if) است و حکم کلی را تغییر نمی‌دهد.',
      thParam: 'پارامتر مهندسی',
      thSymbol: 'نماد / رابطه',
      thFormula: 'رابطه استاندارد',
      thValue: 'مقدار محاسبه‌شده',
      thRef: 'مرجع استاندارد',
      thBasis: 'مبنا',
      dbHeaderTitle: 'مبنای این نتیجه',
      dbScopeSelectedChecks: 'بررسی‌های محاسباتی منتخب؛ اثبات انطباق کامل با همهٔ بندها نیست',
      dbCalcHalted: 'محاسبه متوقف شد',
      dbCalcHaltedSub: 'ورودی خارج از بازه یا نامعتبر — حکم کلی و نتایج بررسی محاسبه نشدند',
      dbLblStd: 'معیار',
      dbLblPreset: 'سناریو',
      dbLblEnvelope: 'پوش طراحی',
      dbLblActiveCase: 'نمای فعال',
      dbLblVerdict: 'خلاصهٔ بررسی‌های منتخب',
      dbLblAssumptions: 'فرض‌ها و محدودهٔ مبنا',
      dbGrp_geometry_fleet: '1. هندسه و ناوگان',
      dbGrp_rope_sheaves: '2. کابل و فلکه‌ها',
      dbGrp_drive_brakes: '3. محرکه و ترمز',
      dbGrp_resistances_env: '4. مقاومت‌ها و بارهای محیطی',
      dbGrp_criteria_scenario: '5. معیار و سناریو',
      dbThCode: 'کد',
      dbThParam: 'پارامتر',
      dbThValue: 'مقدار',
      dbThUnit: 'واحد',
      dbThSource: 'منبع',
      dbThRange: 'بازهٔ ورودی',
      dbThStatus: 'وضعیت',
      dbSrc_user: 'ورودی کاربر',
      dbSrc_catalog: 'کاتالوگ مرجع',
      dbSrc_design_assumption: 'فرض طراحی',
      dbSrc_standard_reference: 'مرجع استاندارد',
      dbSt_in_range: 'در بازهٔ ورودی',
      dbSt_note: 'توجه',
      dbSt_out_of_range: 'خارج از بازه',
      dbSt_not_used: 'استفاده‌نشده',
      dbRangeFootnote: 'بازهٔ ورودی، دامنهٔ پذیرش نرم‌افزار است و حد مجاز استاندارد نیست.',
      dbBasisRefsLbl: 'مراجع:',
      dbBasisCaseLbl: 'حالت حاکم:',
      dbBasisComboLbl: 'ترکیب محیطی:',
      dbBasisInputsLbl: 'ورودی‌های مبنا:',
      dbBasisNaLbl: 'دلیل غیرکاربردی:',
      dbOptBoolTrue: 'فعال',
      dbOptBoolFalse: 'خاموش',
      dbValOpenLoopNa: 'ندارد (حلقه باز)',
      dbValLoopClosed: 'حلقه بسته',
      dbValLoopOpen: 'حلقه باز',
      dbValCoreFC: 'مغزی الیافی (FC)',
      dbValCoreIWRC: 'مغزی فولادی (IWRC)',
      dbValWheelSteel: 'چرخ فولادی',
      dbValWheelPneumatic: 'تایر لاستیکی',
      dbValBearRoller: 'یاتاقان غلتشی',
      dbValBearJournal: 'یاتاقان لغزشی',
      dbValShelterUnsheltered: 'بدون پناهگاه باد',
      dbValShelterSheltered: 'دارای پناهگاه باد',
      dbValLoadAsym: 'نامتقارن بحرانی (n/0)',
      dbValLoadSym: 'متقارن کامل (n/n)',
      dbValLoadCustom: 'دستی (Custom)',
      dbNa_open_loop_no_return_sheave: 'حلقه باز — فلکهٔ برگشت و کابل تعادل وجود ندارد',
      dbNa_station_wind_sheltered: 'ایستگاه دارای پناهگاه باد اعلام شده است (معاف از بررسی خارج از بهره‌برداری)',
      dbReason_open_loop_no_return_sheave: 'حلقه باز (بدون فلکهٔ برگشت)',
      dbReason_open_loop_no_pretension: 'حلقه باز (بدون پیش‌کشش ایستگاه پایین)',
      dbReason_snow_disabled: 'بار برف سقف غیرفعال است',
      dbReason_jrot_nonzero: 'تنها در حالت J_rot = 0 کاربرد دارد',
      dbReason_load_mode_not_custom: 'تنها در حالت بارگذاری دستی (Custom) فعال است',
      dbReason_fr_below_std_min: 'کمتر از حداقل مقاومت غلتش چرخ',
      dbReason_froller_below_std_min: 'کمتر از حداقل مقاومت رولر لاینردار',
      dbReason_jrot_zero_unacknowledged: 'اینرسی چرخان صفر بدون اعلام محاسبه در جای دیگر (محدودیت مدل)',
      dbReason_jrot_zero_accounted_elsewhere: 'اینرسی چرخان صفر — اعلام‌شده در جای دیگر',
      dbReason_gb_requires_fc: 'مغزی فولادی در معیار سخت‌گیرانه مجاز نیست',
      dbReason_en_spliced_iwrc_full_mbl_prohibited: 'مغزی فولادی در حلقهٔ بستهٔ اسپلایس‌شده غیرمجاز است',
      dbReason_en_open_iwrc_conditional: 'استفادهٔ مشروط به سرکابل مجاز و گواهی سازنده',
      dbReason_rope_user_custom_unverified: 'مقدار سفارشی کاربر — نیازمند گواهی سازنده',
      dbReason_rope_fc_unverified_preview: 'مرجع موقت تأییدنشده با متن کامل استاندارد',
      dbReason_rope_iwrc_formula_not_t9: 'فرمولی خارج از جدول مرجع بالابری — نیازمند گواهی سازنده',
      dbReason_rope_iwrc_lifting_ref_only: 'مرجع بالابری عمومی — نیازمند گواهی کابل کشنده',
      dbReason_chk01_alert: 'هشدار نسبت قطر فلکهٔ محرک',
      dbReason_chk02_alert: 'هشدار نسبت قطر فلکهٔ برگشت',
      dbReason_chk07_alert: 'هشدار حد سرعت خط',
      dbReason_chk08_alert: 'هشدار شتاب یا ترمز',
      dbReason_chk09_model_limitation: 'خارج از دامنهٔ مدل تک‌بعدی (محدودیت مدل)',
      dbReason_station_wind_sheltered: 'معافیت خارج از بهره‌برداری منوط به کفایت پناهگاه ایستگاه',
      dbReason_outOfRange: 'خارج از بازهٔ پذیرش نرم‌افزار',
      dbReason_emptyOrInvalid: 'خالی یا غیرعددی',
      dbReason_negative: 'مقدار منفی مجاز نیست',
      dbReason_notInteger: 'باید عدد صحیح باشد',
      dbReason_htmlValidity: 'ناسازگار با گام مجاز فیلد',
      dbReason_invalidSelect: 'گزینهٔ نامعتبر',
      dbReason_brakeDecelOrder: 'شتاب ترمز سرویس نباید بیشتر از ترمز اضطراری باشد',
      dbReason_geomHgeL: 'اختلاف ارتفاع باید کمتر از طول مایل باشد',
      dbReason_paxExceedsCap: 'تعداد مسافر بیش از ظرفیت واگن است',
      dbReason_alphaOutOfRange: 'زاویهٔ شیب خارج از بازه است',
      dbReason_alphaStep: 'ناسازگار با گام مجاز زاویه',
      dbAssump_drive_design_assumptions: 'ضریب سرویس K_s، مقسوم پیک و ضریب نگهداری S_b فرض طراحی هستند (الزام استاندارد نیستند).',
      dbAssump_rope_provenance_table_fc: 'داده‌های کاتالوگ کابل (FC) مرجع موقت و تأییدنشده با متن کامل استاندارد است و نیاز به گواهی سازنده دارد.',
      dbAssump_rope_provenance_formula_fc: 'مقادیر کابل (FC) فرمولی و مرجع موقت است و نیاز به گواهی سازنده دارد.',
      dbAssump_rope_provenance_table_iwrc: 'داده‌های کاتالوگ کابل (IWRC) مرجع بالابری عمومی است و نیاز به گواهی کابل کشنده دارد.',
      dbAssump_rope_provenance_formula_iwrc: 'مقادیر کابل (IWRC) فرمولی (خارج از ردیف جدول مرجع) است و نیاز به گواهی سازنده دارد.',
      dbAssump_rope_provenance_custom: 'مقادیر کابل به‌صورت سفارشی کاربر وارد شده و نیازمند تطبیق با گواهی سازنده است.',
      dbAssump_custom_what_if_only: 'حالت Custom صرفاً بررسی موردی است و حکم پوش طراحی را عوض نمی‌کند.',
      dbAssump_env_loads_shelter_status: 'وضعیت بارهای محیطی و پناهگاه:',
      dbAssump_en1908_not_implemented: 'هیچ بررسی‌ای از این استاندارد اجرا نشده است:',
      dbQEffPrefix: 'جرم مؤثر با یخ:',
      dbAbtSubPrefix: 'قوس ابت:',
      dbBearSubPrefix: 'ضریب یاتاقان:',
      dbBearInactiveOpen: 'غیرفعال در حلقه باز',
      dbInvalidBannerNote: 'جدول ورودی‌های مبنای طراحی با مقادیر خام فعلی — ردیف‌های مشکل‌دار با وضعیت «خارج از بازه» مشخص شده‌اند.',
      sbSolver: 'حلگر: مدل شبه‌دینامیکی ۵۱ نقطه‌ای خط',
      svgTopBrakeDefault: 'ترمز اضطراری فعال — فاصله توقف: 0.0 m (0.0 s)',
      t1ElevInvalidTxt: 'ورودی نامعتبر — پروفیل هندسی قابل ترسیم نیست',
      refBox1: 'باکس 01 | ورودی‌های کارفرما',
      refT1Matrix: 'ماتریس سینماتیک و جرم‌ها',
      refBox2: 'باکس 02 | مشخصات کابل و فلکه‌ها',
      refBox3: 'خروجی‌های اصلی | محرکه و ترمز',
      refSimCad: 'شماتیک فنی سیستم | جهت چپ‌به‌راست',
      refDosSec1: 'خلاصه مشخصات ورودی',
      refDosSec2: 'روابط تحلیلی و نتایج محاسبات',
      refDosSec3: 'خلاصه بررسی‌های پوش طراحی',
      overallPass: 'قبول بررسی‌های منتخب',
      overallWarn: 'دارای هشدار',
      overallFail: 'عدم انطباق',
      overallInvalid: 'ورودی نامعتبر',
      stdRefLblLimits: 'رابطه/حد',
      stdRefLblUsedBy: 'در نرم‌افزار استفاده‌شده در',
      stdRefBtnClose: 'بستن',
      stdRefPendingMsg: 'خلاصهٔ تأییدشده برای این بند هنوز ثبت نشده است؛ به متن استاندارد مراجعه کنید.',
      stdRefOutsideMsg: 'این مرجع در مجموعهٔ مراجع پروژه موجود نیست.',
      stdRefCardFootnote: 'خلاصه با بیان نرم‌افزار است، نه متن استاندارد؛ بخشی از بررسی‌های محاسباتی منتخب.',
      stdRefStatus_approved: 'تأییدشده',
      stdRefStatus_pending: 'در انتظار خلاصه',
      stdRefStatus_outsideProjectRefs: 'خارج از مراجع پروژه',
      stdRefAppendixTitle: 'پیوست مراجع: خلاصهٔ بندهای به‌کاررفته در بررسی‌های محاسباتی منتخب',
      stdRefAppendixRef: 'پیوست مراجع فعال',
      stdRefAppendixSub: 'برچسب‌های ستون مرجع جدول 4-1 در بخش 7 کلید یافتن هر بند در این پیوست هستند. این پیوست فقط بندهای فعال در وضعیت فعلی محاسبه را پوشش می‌دهد و اثبات انطباق کامل با استانداردها نیست.',
      stdRefThClause: 'مرجع',
      stdRefThTitle: 'عنوان',
      stdRefThSummary: 'خلاصه یا پیام وضعیت',
      stdRefThLimit: 'رابطه/حد',
      stdRefThUsedBy: 'بررسی‌های استفاده‌کننده',
      stdRefThStatus: 'وضعیت خلاصه',
      stdRefLim_limBullSheave: 'فلکهٔ محرک',
      stdRefLim_limRetSheave: 'فلکهٔ برگشت',
      stdRefLim_limSfDynamicMin: 'حداقل کششی (دینامیکی)',
      stdRefLim_limSfSpliceCap: 'سقف استاتیکی کابل اسپلایس‌شده',
      stdRefLim_limSfGbMin: 'حداقل کششی سخت‌گیرانه',
      stdRefLim_limMaxSpeedEn: 'بیشینهٔ سرعت بهره‌برداری',
      stdRefLim_limMaxSpeedGb: 'بیشینهٔ سرعت سخت‌گیرانه',
      stdRefLim_limRecoveryDriveL: 'آستانهٔ الزام محرک بازیابی',
      stdRefLim_limStartAccelMin: 'حداقل شتاب شروع',
      stdRefLim_limStartAccelMaxGb: 'بیشینهٔ شتاب عادی',
      stdRefLim_limServBrakeMinEn: 'حداقل شتاب ترمز با موتور محرک',
      stdRefLim_limServBrakeMinGb: 'حداقل شتاب متوسط (هر ترمز)',
      stdRefLim_limEmergBrakeMax: 'بیشینهٔ شتاب سامانهٔ ترمز',
      stdRefLim_limTsgBrakeWarn: 'سقف آزمون نوعی ترمز اضطراری',
      stdRefLim_limGbStartFactor: 'ضریب اینرسی راه‌اندازی',
      stdRefLim_limGbStartMinAccel: 'حداقل شتاب در محاسبهٔ اینرسی',
      stdRefLim_limGbBrakeReduction: 'افت نیروی ترمز',
      stdRefLim_limGbBrakeRemaining: 'کسر باقی‌ماندهٔ نیروی ترمز',
      stdRefLim_limEulerNorm: 'رژیم عادی',
      stdRefLim_limEulerEmerg: 'ترمز اضطراری',
      stdRefLim_limFrSteelStraight: 'چرخ فولادی (خط مستقیم)',
      stdRefLim_limFrSteelBend: 'چرخ فولادی (قوس افقی / خارج‌ازمرکز)',
      stdRefLim_limFrPneumStraight: 'تایر لاستیکی (خط مستقیم)',
      stdRefLim_limFrPneumBend: 'تایر لاستیکی (قوس افقی / خارج‌ازمرکز)',
      stdRefLim_limFrGbCar: 'مقاومت غلتش واگن',
      stdRefLim_limRollerPlastic: 'رولر لاینر پلاستیکی',
      stdRefLim_limRollerRubber: 'رولر لاینر لاستیکی',
      stdRefLim_limBearRoller: 'یاتاقان غلتشی فلکه',
      stdRefLim_limBearJournal: 'یاتاقان لغزشی فلکه',
      stdRefLim_limRigidBedGrade: 'آستانهٔ الزام بستر صلب',
      stdRefLim_limBallastMaxV: 'سقف سرعت برای بالاست',
      stdRefLim_limGbAuxGrade: 'آستانهٔ شیب محرک کمکی',
      stdRefLim_limGbAuxH: 'آستانهٔ اختلاف ارتفاع محرک کمکی',
      stdRefLim_limGbAuxL: 'آستانهٔ طول مسیر محرک کمکی',
      stdRefLim_limGbAuxPax: 'آستانهٔ ظرفیت خط محرک کمکی',
      stdRefLim_limWindOpMin: 'فشار باد بهره‌برداری',
      stdRefLim_limWindOosEn: 'فشار باد خارج از بهره‌برداری',
      stdRefLim_limWindOosGb: 'فشار باد خارج از بهره‌برداری',
      stdRefLim_limWindCfGb: 'ضریب شکل واگن مستطیلی',
      stdRefLim_limOtInService: 'پایداری در حال بهره‌برداری',
      stdRefLim_limOtOutOfService: 'پایداری خارج از بهره‌برداری',
      stdRefLim_limTtripFloor: 'کف ثابت فعال‌شدن ترمز ریلی',
      stdRefLim_limTtripGbFactor: 'نسبت به بیشینهٔ کشش محل واگن',
      stdRefLim_limGbRailBrakeDecel: 'شتاب کاهندهٔ آزمون عدم تحریک',
      stdRefLim_limTsgBrakeMin: 'حداقل شتاب کاهندهٔ متوسط آزمون نوعی',
      stdRefLblScope: 'دامنه و کاربرد',
      stdRefLblSymbols: 'تعریف نمادها و واحدها',
      stdRefLblConditions: 'شرط‌ها، استثناها و ارجاع‌های متقابل',
      stdRefThSym: 'نماد',
      stdRefThDef: 'تعریف',
      stdRefThUnit: 'واحد'
    },
    en: {
      appTitle: 'Funicular Railway',
      printTitle: 'Funicular Railway Drive & Track Engineering Calculation Dossier',
      printSub: 'Selected computational checks based on BS EN 12929-1, BS EN 12930, BS EN 12927, BS EN 13796-1, BS EN 13107 & GB 19402-2012 (not proof of full standards compliance)',
      lblStdMode: 'Basis:',
      optStdEN: 'BS EN (European)',
      optStdENGB: 'EN + GB 19402 (Strict)',
      lblPreset: 'Scenario:',
      presetUrban: 'Urban 12-Pax (Default)',
      presetMountain: 'Steep Mountain 12-Pax',
      presetShort: 'Short Gentle 10-Pax',
      presetBoundary: 'Boundary Test (Warnings)',
      presetCustom: 'Custom (Modified)',
      btnReset: 'Reset',
      printInvalidStamp: 'INVALID INPUTS — REPORT NOT VALID FOR SUBMISSION',
      printInvalidAlert: 'Some input fields are empty or invalid. Please correct the highlighted errors before printing an official calculation dossier.',
      btnSaveJson: 'Save JSON',
      btnLoadJson: 'Load',
      themeLight: 'Theme: Light',
      themeDark: 'Theme: Dark',
      btnPrint: 'Print Dossier (A4 PDF)',
      datGeomLbl: 'Track Geometry & Slope',
      kpiPowerLbl: 'Drive Motor Power',
      kpiGearLbl: 'Gearbox Ratio',
      kpiBrakeLbl: 'Safety Brake (Applied, Bullwheel)',
      kpiTensionLbl: 'Peak Tension & Safety',
      datAuditLbl: 'Design Envelope Checks',
      slackAlert: 'Critical Alert: Minimum rope tension (<span class="sym"><i>T</i><sub>min</sub></span>) is zero or negative (slack rope detected). Increase lower pretension (<span class="sym"><i>T</i><sub>0</sub></span>) or click "Auto-Optimize".',
      slackAlertOpen: 'Critical Alert: Minimum rope tension (<span class="sym"><i>T</i><sub>min</sub></span>) is zero or negative in Open Loop mode. Switch to Closed Loop with counter rope per GB 19402 §5.11.1.',
      hintT0Open: 'Inactive in Open Loop (no counter rope)',
      btnDismiss: 'Dismiss',
      saveJsonInvalid: 'Cannot save JSON: some inputs are empty or invalid. Please fix highlighted errors first.',
      invalidJsonErr: 'Invalid JSON configuration file.',
      loadJsonOk: 'JSON configuration loaded successfully.',
      loadJsonLegacyWarn: 'JSON configuration loaded with conservative legacy default:',
      loadJsonInvalidInputs: 'JSON file contains invalid inputs — changes were not applied:',
      optMotor980: '980 RPM (6-pole)',
      optMotor1480: '1480 RPM (4-pole)',
      optMotor2950: '2950 RPM (2-pole)',
      navTab1: 'Inputs',
      navTab2: 'Rope & Sheaves',
      navTab3: 'Outputs',
      navTab4: 'Checks',
      navTab5: 'Schematic',
      navTab6: 'Report',
      box1Title: 'Client Inputs: Line & Fleet',
      box1Col1Title: 'Line, Fleet & Drivetrain',
      box1Col2Title: 'Accelerations, Brakes & Environmental Loads',
      grp1Geom: '1. Line Geometry & Operating Speed',
      grp1Fleet: '2. Fleet Capacity & Loading Case',
      lblLength: 'Inclined Track Length',
      lblHeight: 'Station Elevation Rise',
      lblAlpha: 'Track Slope Angle',
      lblSpeed: 'Nominal Operating Speed',
      lblCap: 'Capacity per Carriage',
      unitPax: 'pax',
      lblEmptyMass: 'Empty Carriage Mass',
      lblPaxMass: 'Design Mass per Passenger',
      optPax75: '75 kg (Standard — EN 12930 §7.2.1)',
      optPax80: '80 kg (Ski / Winter Equipment)',
      lblLoadMode: 'Active Scenario (Detail View)',
      optLoadAsym: 'Critical Asymmetric (n / 0)',
      optLoadSym: 'Symmetric Full (n / n)',
      optLoadCustom: 'Custom Passenger Count',
      lblPaxUp: 'Car 1 Pax (Custom)',
      lblPaxDown: 'Car 2 Pax (Custom)',
      t1TableTitle: 'Table 1-1: Derived Track Geometry, Moving Masses & Trip Cycle Kinematics',
      t1FigTitle: 'Figure 1-1: Scaled Longitudinal Elevation Profile & Abt Passing Loop Zone',
      box2Title: 'Rope & Sheave Specs & Line Friction',
      grp2Rope: 'Rope Specifications',
      grp2Sheave: '2. Drive & Return Sheave Geometry',
      grp2Fric: '3. Pretension, Groove Friction & Line Resistance',
      lblRopeCore: 'Wire Rope Core Type',
      optCoreFC: 'Fibre Core (FC)',
      optCoreIWRC: 'Steel Core (IWRC)',
      lblRopePreset: 'Reference Catalog',
      optRopeCustom: 'Custom Rope Parameters',
      lblRopeD: 'Nominal Rope Diameter',
      lblMBL: 'Min. Breaking Load',
      lblRopeQ: 'Unit Rope Mass',
      lblRopeLoop: 'Rope Loop Arrangement',
      optLoopClosed: 'Closed Loop (with Counter Rope)',
      optLoopOpen: 'Open Haul Rope (No Counter Rope)',
      lblDbull: 'Bullwheel Diameter',
      lblDret: 'Return Sheave Diameter',
      lblWrap: 'Wrap Angle on Bullwheel',
      optWrap180: '180° (Standard Half-Turn)',
      optWrap210: '210° (with Deflection Sheave)',
      optWrap270: '270° (Three-Quarter Turn)',
      optWrap360: '360° (Full Turn / Double Groove)',
      optWrap540: '540° (1.5 Turns Traction)',
      lblT0: 'Lower Station Pretension',
      lblMu: 'Groove Friction Coefficient',
      lblWheelType: 'Carriage Wheel Type (Abt Loop)',
      optWheelSteel: 'Steel Wheels on Rail (1.0% straight / 2.0% Abt bend — EN §7.2.3)',
      optWheelPneumatic: 'Pneumatic Tyres (1.5% straight / 2.5% Abt bend — EN §7.2.3)',
      lblFr: 'Wheel Rolling Resistance (Straight)',
      lblFroller: 'Line Roller Friction',
      lblSheaveBearing: 'Return Sheave Bearing Type',
      optBearingRoller: 'Roller Bearings (0.3% — EN §7.2.3 / GB §3.6.5)',
      optBearingJournal: 'Journal / Plain Bearings (1.0% — EN §7.2.3 / GB §3.6.5)',
      hintSheaveBearingOpen: 'Inactive in Open Loop (no return sheave)',
      autoT0Hint: 'Optimize pretension over full Design Envelope (Euler, track brake & S_t):',
      btnAutoT0: 'Auto-Optimize T₀',
      t2MatrixTitle: 'Table 2-1: Rope Branch Tension Matrix Across Critical Operating Regimes',
      thRegime: 'Operating Regime',
      thAcc: 'Accel. [m/s²]',
      thT1: 'Pull Branch <span class="sym"><i>T</i><sub>1</sub></span> [kN]',
      thT2: 'Return Branch <span class="sym"><i>T</i><sub>2</sub></span> [kN]',
      thRatio: 'Ratio <span class="sym"><i>T</i><sub>hi</sub>/<i>T</i><sub>lo</sub></span> (max/min)',
      thMuErf: 'Req. Friction <span class="sym"><i>μ</i><sub>erf</sub></span>',
      thSt: 'Safety Factor <span class="sym"><i>S</i><sub>t</sub></span>',
      t2CheckTitle: 'Table 2-2: Rope Safety, Bending Ratios & Euler Traction Verification',
      chartTensionTitle: 'Figure 2-1: Rope Branch Tension Profile Along Inclined Track (0 to L)',
      box3DriveTitle: 'Drive, Braking & Operating Wind Parameters',
      grp3Motor: '3. Motor & Drivetrain',
      grp3Brake: '4. Accelerations & Brakes',
      grp3Wind: '5. Wind & Station Shelter',
      lblNmotor: 'Motor Rated Speed',
      lblEta: 'Drivetrain Efficiency',
      lblKs: 'Motor Service Factor (Design Assumption)',
      hintKs: 'Design assumption (not an EN/GB mandate) — IEC frame impact shown in Table 3-1',
      lblJrot: 'Equiv. Rotary Inertia',
      lblJrotElsewhere: 'Rotary inertia accounted for elsewhere (accept J_rot = 0)',
      hintJrotElsewhere: 'Enable only when rotating-component inertia is included separately or in equivalent mass (EN 12930 §9.4 / GB §5.3.2)',
      lblAstart: 'Starting Acceleration',
      lblAbServ: 'Service Brake Deceleration',
      lblAbEmerg: 'Emergency Brake Deceleration',
      lblSb: 'Static Hold Design Factor (Assumption)',
      hintSb: 'Design assumption (not an EN/GB mandate) — applies to M_stat only',
      lblWindArea: 'Carriage Wind Area',
      lblWindQ: 'Operating Wind Pressure',
      lblTrackGauge: 'Track Gauge (Rail Spacing)',
      hintTrackGauge: 'Designer geometric assumption — supply from chassis drawing',
      lblWindHeight: 'Wind Pressure Center Height',
      hintWindHeight: 'Designer geometric assumption — above railhead',
      lblStationShelter: 'Station Wind Shelter Status',
      optShelterUnsheltered: 'Unsheltered / Open Station (Out-of-Service Wind Checked)',
      optShelterSheltered: 'Wind-Sheltered Station (Out-of-Service Check Exempt)',
      grp3IceSnow: '6. Rope Ice & Roof Snow',
      lblIceEnabled: 'Ice Curtain on Rope',
      lblSnowEnabled: 'Carriage Roof Snow Load',
      lblRoofArea: 'Carriage Roof Area',
      t3DriveTitle: 'Table 3-1: Key Outputs — Drive Motor Power & Gearbox Ratio (GR)',
      t3BrakeTitle: 'Table 3-2: Service & Safety Brake Analysis (Applied Torque, Capacity, Decel & Location)',
      thBrakeMode: 'Braking Component / Parameter',
      thBrakeServ: 'Service Brake',
      thBrakeEmerg: 'Emergency Safety Brake',
      thUnit: 'Unit / Notes',
      chartPowerTitle: 'Figure 3-1: Line Velocity v(x) & Instantaneous Shaft Power P(x) Profile',
      box3Title: 'Table 4-1: Selected Safety & Standards Computational Checks — Design Envelope (Pass / Warn / Fail)',
      csTotal: 'Active Selected Checks',
      csPass: 'Passed (PASS)',
      csWarn: 'Marginal / Warning (WARN)',
      csFail: 'Failed (FAIL)',
      thChkId: 'ID',
      thCheckName: 'Standard Criterion & Parameter',
      thT4Criterion: 'Criterion',
      thT4Inputs: 'Inputs',
      thCalcVal: 'Calculated Value',
      thAllowLim: 'Allowable Limit (EN / GB)',
      thT4AllowLim: 'Allowable Limit',
      thUtil: 'Utilization Ratio',
      thT4Ref: 'Reference',
      thStatus: 'Status',
      t4InputsMoreTitle: 'Show remaining active inputs',
      t4InputsLessTitle: 'Hide extra inputs',
      simTitle: 'System Layout & Abt Loop Schematic (Drive Right, Return Left & Slope Profile)',
      qdTitle: 'Live Quick Controls:',
      tabTop: 'Abt Loop Plan (Top-Down)',
      tabSide: 'Slope Profile (Side Elevation)',
      tabSplit: 'Combined Split View',
      btnPause: 'Pause Motion',
      btnPlay: 'Resume Motion',
      btnReverse: 'Reverse Direction',
      btnReverseLockedTitle: 'Reverse is locked while Emergency Brake is engaged — release brake first',
      btnEmergBrake: 'Emergency Brake Test',
      btnReleaseBrake: 'Release Brake',
      lblScrub: 'Car 1 Position Along Track:',
      svgDriveTitle: 'Drive Station (M + GR + Brake)',
      svgRetTitle: 'Return / Tensioning Station',
      svgRetTitleOpen: 'Lower Station (Open Loop)',
      svgBrakeLbl: 'Drive Brake',
      svgAbtLbl: 'Abt Passing Loop (No Moving Switch Points)',
      car1: 'Car 1',
      car2: 'Car 2',
      sideBotLbl: 'Lower Station (T₀)',
      sideBotLblOpen: 'Lower Station (Open Loop)',
      sideTopLbl: 'Upper Drive Station (M+GR)',
      dosSec1: 'Section 1: Project Design Input Summary',
      dosSec2: 'Section 2: Step-by-Step Calculation Sheet & Results',
      dosSecScen: 'Section 3: Simultaneous Load Scenario Comparison & Final Motor Envelope',
      dosSecEnv: 'Section 4: Environmental Actions, Overturning Assumptions & Scope Notes',
      dosSec3: 'Section 5: Selected Safety & Standards Checks Summary (Design Envelope)',
      printSec5: 'Section 5: Rope Branch Tension Matrix & Track Tension Profile',
      refPrintSec5: 'ROPE TENSIONS & PROFILE PLOT',
      printSec6: 'Section 6: Drivetrain, Braking & Velocity/Power Profile',
      refPrintSec6: 'DRIVE, BRAKE & POWER PLOT',
      printSec7: 'Section 7: Selected Safety & Standards Checks (Design Envelope)',
      refPrintSec7: 'DESIGN ENVELOPE AUDIT MATRIX',
      printSec8: 'Section 8: System CAD Layout, Abt Passing Loop & Slope Profile',
      refPrintSec8: 'SYSTEM CAD SCHEMATICS',
      t3ScenarioTitle: 'Table 3-3: Simultaneous Load Scenario Comparison (Asymmetric, Symmetric & Custom)',
      refDosScen: '3-SCENARIO COMPARISON & ENVELOPE',
      refDosEnv: 'OFFICIAL STANDARD & SCOPE NOTES',
      scenEmergencyNote: 'Note: Emergency safety checks (T_max, S_t, emergency brake torque, and emergency Euler traction) are evaluated on the worst-case design load combination (loaded vs. empty carriage) per EN/GB standards and therefore share identical safety values across all three columns. Overall PASS/FAIL across the dashboard and printed dossier always reflects the 4-case Design Envelope (n/0, 0/n, n/n, 0/0); Custom is a case-only What-If inspection and never alters the overall verdict.',
      thParam: 'Engineering Parameter',
      thSymbol: 'Symbol / Expression',
      thFormula: 'Standard Equation',
      thValue: 'Computed Result',
      thRef: 'Standard Reference',
      thBasis: 'Basis',
      dbHeaderTitle: 'Basis of This Result',
      dbScopeSelectedChecks: 'Selected computational checks; not proof of full compliance with all clauses',
      dbCalcHalted: 'Calculation halted',
      dbCalcHaltedSub: 'Input out of range or invalid — overall verdict and check results not computed',
      dbLblStd: 'Standard Basis',
      dbLblPreset: 'Scenario',
      dbLblEnvelope: 'Design Envelope',
      dbLblActiveCase: 'Active Case',
      dbLblVerdict: 'Selected Checks Summary',
      dbLblAssumptions: 'Basis Assumptions & Scope',
      dbGrp_geometry_fleet: '1. Geometry & Fleet',
      dbGrp_rope_sheaves: '2. Rope & Sheaves',
      dbGrp_drive_brakes: '3. Drive & Brakes',
      dbGrp_resistances_env: '4. Resistances & Environmental Loads',
      dbGrp_criteria_scenario: '5. Criteria & Scenario',
      dbThCode: 'Code',
      dbThParam: 'Parameter',
      dbThValue: 'Value',
      dbThUnit: 'Unit',
      dbThSource: 'Source',
      dbThRange: 'Input Range',
      dbThStatus: 'Status',
      dbSrc_user: 'User input',
      dbSrc_catalog: 'Reference catalog',
      dbSrc_design_assumption: 'Design assumption',
      dbSrc_standard_reference: 'Standard reference',
      dbSt_in_range: 'In input range',
      dbSt_note: 'Note',
      dbSt_out_of_range: 'Out of range',
      dbSt_not_used: 'Not used',
      dbRangeFootnote: 'Input range denotes the software acceptance domain, not an allowable standard limit.',
      dbBasisRefsLbl: 'Refs:',
      dbBasisCaseLbl: 'Governing:',
      dbBasisComboLbl: 'Combo:',
      dbBasisInputsLbl: 'Basis inputs:',
      dbBasisNaLbl: 'N/A reason:',
      dbOptBoolTrue: 'ON',
      dbOptBoolFalse: 'OFF',
      dbValOpenLoopNa: 'N/A (Open Loop)',
      dbValLoopClosed: 'Closed Loop',
      dbValLoopOpen: 'Open Loop',
      dbValCoreFC: 'Fibre Core (FC)',
      dbValCoreIWRC: 'Steel Core (IWRC)',
      dbValWheelSteel: 'Steel wheels',
      dbValWheelPneumatic: 'Pneumatic tyres',
      dbValBearRoller: 'Roller bearings',
      dbValBearJournal: 'Journal bearings',
      dbValShelterUnsheltered: 'Unsheltered',
      dbValShelterSheltered: 'Wind-sheltered',
      dbValLoadAsym: 'Critical Asymmetric (n/0)',
      dbValLoadSym: 'Symmetric Full (n/n)',
      dbValLoadCustom: 'Custom',
      dbNa_open_loop_no_return_sheave: 'Open Loop — no return sheave or counter rope',
      dbNa_station_wind_sheltered: 'Station declared wind-sheltered (exempt from out-of-service overturning check)',
      dbReason_open_loop_no_return_sheave: 'Open Loop (no return sheave)',
      dbReason_open_loop_no_pretension: 'Open Loop (no lower pretension)',
      dbReason_snow_disabled: 'Roof snow load is disabled',
      dbReason_jrot_nonzero: 'Applies only when J_rot = 0',
      dbReason_load_mode_not_custom: 'Active only in Custom load mode',
      dbReason_fr_below_std_min: 'Below minimum wheel rolling resistance',
      dbReason_froller_below_std_min: 'Below minimum lined-roller friction',
      dbReason_jrot_zero_unacknowledged: 'Zero rotary inertia without elsewhere-accounted declaration (Model Limitation)',
      dbReason_jrot_zero_accounted_elsewhere: 'Zero rotary inertia — declared accounted elsewhere',
      dbReason_gb_requires_fc: 'Steel core prohibited under strict mode',
      dbReason_en_spliced_iwrc_full_mbl_prohibited: 'Full steel-core MBL prohibited in spliced Closed Loop',
      dbReason_en_open_iwrc_conditional: 'Conditional on approved end fixing and rope certificate',
      dbReason_rope_user_custom_unverified: 'User custom value — verify against manufacturer certificate',
      dbReason_rope_fc_unverified_preview: 'Provisional reference unverified against full standard text',
      dbReason_rope_iwrc_formula_not_t9: 'Formula-derived outside reference table — verify against certificate',
      dbReason_rope_iwrc_lifting_ref_only: 'General-lifting reference — verify against haulage rope certificate',
      dbReason_chk01_alert: 'Drive sheave ratio alert',
      dbReason_chk02_alert: 'Return sheave ratio alert',
      dbReason_chk07_alert: 'Operating speed limit alert',
      dbReason_chk08_alert: 'Acceleration or braking alert',
      dbReason_chk09_model_limitation: 'Outside 1D model domain (Model Limitation)',
      dbReason_station_wind_sheltered: 'Out-of-service exemption relies on verified station wind shelter',
      dbReason_outOfRange: 'Outside software acceptance range',
      dbReason_emptyOrInvalid: 'Empty or non-numeric',
      dbReason_negative: 'Negative value not allowed',
      dbReason_notInteger: 'Must be an integer',
      dbReason_htmlValidity: 'Not aligned with allowed field step',
      dbReason_invalidSelect: 'Invalid option',
      dbReason_brakeDecelOrder: 'Service brake decel cannot exceed emergency brake decel',
      dbReason_geomHgeL: 'Elevation rise must be less than inclined length',
      dbReason_paxExceedsCap: 'Passenger count exceeds carriage capacity',
      dbReason_alphaOutOfRange: 'Slope angle out of range',
      dbReason_alphaStep: 'Slope angle step mismatch',
      dbAssump_drive_design_assumptions: 'Service factor K_s, peak divisor, and static hold factor S_b are design assumptions (not standard mandates).',
      dbAssump_rope_provenance_table_fc: 'Built-in FC rope catalog values are provisional/unverified against full standard text and require manufacturer certification.',
      dbAssump_rope_provenance_formula_fc: 'FC rope values are formula-derived provisional references and require manufacturer certification.',
      dbAssump_rope_provenance_table_iwrc: 'Built-in IWRC rope catalog values are general-lifting references and require haulage-rope certification.',
      dbAssump_rope_provenance_formula_iwrc: 'IWRC rope values are formula-derived outside the reference table and require manufacturer certification.',
      dbAssump_rope_provenance_custom: 'Rope properties are user custom values and require verification against a manufacturer certificate.',
      dbAssump_custom_what_if_only: 'Custom mode is What-If inspection only and never alters the Design Envelope verdict.',
      dbAssump_env_loads_shelter_status: 'Environmental loads & station shelter:',
      dbAssump_en1908_not_implemented: 'Zero checks implemented from:',
      dbQEffPrefix: 'Effective mass with ice:',
      dbAbtSubPrefix: 'Abt bend:',
      dbBearSubPrefix: 'Bearing coeff.:',
      dbBearInactiveOpen: 'Open Loop N/A',
      dbInvalidBannerNote: 'Design Basis inputs table with current raw values — offending rows are marked "Out of range".',
      sbSolver: 'Solver: 51-Point Quasi-Dynamic Line Model',
      svgTopBrakeDefault: 'EMERGENCY BRAKE ENGAGED — Stop Dist: 0.0 m (0.0 s)',
      t1ElevInvalidTxt: 'INVALID INPUT — ELEVATION PROFILE UNAVAILABLE',
      refBox1: 'BOX-01 | CLIENT INPUTS',
      refT1Matrix: 'KINEMATICS & MASS MATRIX',
      refBox2: 'BOX-02 | ROPE & SHEAVE SPECS',
      refBox3: 'KEY OUTPUTS | DRIVE & BRAKE',
      refSimCad: 'CAD SYSTEM LAYOUT | DIRECTION: LTR',
      refDosSec1: 'INPUT SPECIFICATION SUMMARY',
      refDosSec2: 'ANALYTICAL EQUATIONS & RESULTS',
      refDosSec3: 'SELECTED CHECKS (ENVELOPE)',
      overallPass: 'Checks Passed',
      overallWarn: 'Warnings',
      overallFail: 'Checks Failed',
      overallInvalid: 'Invalid Input',
      stdRefLblLimits: 'Formula / Limit',
      stdRefLblUsedBy: 'Used in software by',
      stdRefBtnClose: 'Close',
      stdRefPendingMsg: 'An approved summary for this clause has not yet been recorded; consult the standard text.',
      stdRefOutsideMsg: 'This reference is not included in the project reference collection.',
      stdRefCardFootnote: 'Software-authored summary, not standard text; part of the selected computational checks.',
      stdRefStatus_approved: 'Approved',
      stdRefStatus_pending: 'Pending summary',
      stdRefStatus_outsideProjectRefs: 'Outside project refs',
      stdRefAppendixTitle: 'Appendix: Summaries of Clauses Used in the Selected Computational Checks',
      stdRefAppendixRef: 'ACTIVE STANDARD REFERENCES',
      stdRefAppendixSub: 'Reference labels in Table 4-1 (Section 7) serve as the lookup keys for this appendix. Only clauses active in the current calculation state are listed; this is not proof of full standards compliance.',
      stdRefThClause: 'Reference',
      stdRefThTitle: 'Title',
      stdRefThSummary: 'Summary / Status Notice',
      stdRefThLimit: 'Formula / Limit',
      stdRefThUsedBy: 'Used By',
      stdRefThStatus: 'Summary Status',
      stdRefLim_limBullSheave: 'Drive sheave',
      stdRefLim_limRetSheave: 'Return sheave',
      stdRefLim_limSfDynamicMin: 'Minimum tensile (dynamic)',
      stdRefLim_limSfSpliceCap: 'Spliced-rope static cap',
      stdRefLim_limSfGbMin: 'Strict tensile floor',
      stdRefLim_limMaxSpeedEn: 'Max operating speed',
      stdRefLim_limMaxSpeedGb: 'Strict max operating speed',
      stdRefLim_limRecoveryDriveL: 'Recovery drive length threshold',
      stdRefLim_limStartAccelMin: 'Minimum starting acceleration',
      stdRefLim_limStartAccelMaxGb: 'Maximum normal acceleration',
      stdRefLim_limServBrakeMinEn: 'Min. drive-motor braking deceleration',
      stdRefLim_limServBrakeMinGb: 'Min. average deceleration (each brake)',
      stdRefLim_limEmergBrakeMax: 'Max braking-system deceleration',
      stdRefLim_limTsgBrakeWarn: 'Type-test emergency decel cap',
      stdRefLim_limGbStartFactor: 'Starting inertia factor',
      stdRefLim_limGbStartMinAccel: 'Min acceleration for inertia',
      stdRefLim_limGbBrakeReduction: 'Brake force reduction',
      stdRefLim_limGbBrakeRemaining: 'Remaining brake force factor',
      stdRefLim_limEulerNorm: 'Normal operation',
      stdRefLim_limEulerEmerg: 'Emergency braking',
      stdRefLim_limFrSteelStraight: 'Steel wheel (straight)',
      stdRefLim_limFrSteelBend: 'Steel wheel (horizontal bend / eccentric)',
      stdRefLim_limFrPneumStraight: 'Pneumatic tyre (straight)',
      stdRefLim_limFrPneumBend: 'Pneumatic tyre (horizontal bend / eccentric)',
      stdRefLim_limFrGbCar: 'Carriage rolling resistance',
      stdRefLim_limRollerPlastic: 'Plastic-lined roller',
      stdRefLim_limRollerRubber: 'Rubber-lined roller',
      stdRefLim_limBearRoller: 'Roller sheave bearing',
      stdRefLim_limBearJournal: 'Journal sheave bearing',
      stdRefLim_limRigidBedGrade: 'Rigid track-bed gradient',
      stdRefLim_limBallastMaxV: 'Max speed for ballast',
      stdRefLim_limGbAuxGrade: 'Aux drive gradient trigger',
      stdRefLim_limGbAuxH: 'Aux drive rise trigger',
      stdRefLim_limGbAuxL: 'Aux drive length trigger',
      stdRefLim_limGbAuxPax: 'Aux drive line capacity trigger',
      stdRefLim_limWindOpMin: 'Operating wind pressure',
      stdRefLim_limWindOosEn: 'Out-of-service wind pressure',
      stdRefLim_limWindOosGb: 'Out-of-service wind pressure',
      stdRefLim_limWindCfGb: 'Rectangular car shape factor',
      stdRefLim_limOtInService: 'In-service overturning',
      stdRefLim_limOtOutOfService: 'Out-of-service overturning',
      stdRefLim_limTtripFloor: 'Fixed rail-brake trip floor',
      stdRefLim_limTtripGbFactor: 'Ratio to max car-end tension',
      stdRefLim_limGbRailBrakeDecel: 'Non-actuation test decel',
      stdRefLim_limTsgBrakeMin: 'Type-test min mean braking decel',
      stdRefLblScope: 'Scope & Applicability',
      stdRefLblSymbols: 'Symbols & Units',
      stdRefLblConditions: 'Conditions, Exceptions & Cross-References',
      stdRefThSym: 'Symbol',
      stdRefThDef: 'Definition',
      stdRefThUnit: 'Unit'
    }
  };

  // Populate engineering-limit I18N strings strictly from DESIGN_STD & ENV_STD (Single Source of Truth)
  Object.assign(I18N.fa, {
    motorOutOfRange: `> ${DESIGN_STD.IEC_MAX_KW} kW — خارج از رنج IEC`,
    hintWindAreaMin: `اکیداً مثبت (حداقل ${ENV_STD.WIND_AREA_MIN} m²)`,
    hintWindQMin: `حداقل استاندارد ${ENV_STD.WIND_Q_MIN.toFixed(2)} kN/m² (EN 12930 §6.5.4 / GB 3.6.6.1)`,
    hintRoofArea: `فرض هندسی طراح — GB 19402 §3.6.8.3 (${ENV_STD.SNOW_DEPTH_M} m × ${ENV_STD.SNOW_UNIT_WT_KN_M3} kN/m³ = ${ENV_STD.SNOW_PRESSURE_KN_M2.toFixed(2)} kN/m²)`,
    stdRefs: {
      EN12927_T3: {
        "title": "بند 7.1 سیم‌بکسل‌ها — جدول 3: معیار انتخاب سیم‌بکسل (سامانهٔ زمینی)",
        "summary": "ساختارهای مجاز سیم‌بکسل برای سامانه‌های زمینی (فونیکولار و تله‌اسکی)، لحاظ راندمان سرکابل در F_min و قاعدهٔ مغزی فولادی هم‌تاب در کابل بدون اسپلایس فونیکولار را تعیین می‌کند.",
        "scope": "سامانه‌های کابلی زمینی (فونیکولار و تله‌اسکی).",
        "body": [
          "سیم‌بکسل‌های سامانه‌های زمینی باید مطابق جدول 3 انتخاب شوند. در تعیین حداقل نیروی گسیختگی (F_min) باید راندمان اتصال انتهایی انتخاب‌شده لحاظ شود."
        ],
        "tables": [
          {
            "caption": "جدول 3 — معیار انتخاب سیم‌بکسل (سامانهٔ زمینی)",
            "headers": [
              "سامانه",
              "کاربرد کابل",
              "اتصال / مفصل",
              "ساختار مجاز سیم‌بکسل"
            ],
            "rows": [
              [
                "فونیکولار",
                "کابل کشنده",
                "اسپلایس‌شده (Spliced)",
                "کابل رشته‌ای تک‌لایه (Single layer stranded rope)"
              ],
              [
                "فونیکولار",
                "کابل کشنده",
                "انتهاثابت (End fixed)",
                "کابل رشته‌ای تک‌لایه یا مقاوم در برابر چرخش"
              ],
              [
                "فونیکولار",
                "کابل کشش (شامل دوکابله)",
                "—",
                "قفل‌دار کامل (Full locked coil) یا رشته‌ای تک‌لایه (مغزی الیافی، پلیمر جامد یا فولادی) یا مقاوم در برابر چرخش"
              ],
              [
                "فونیکولار",
                "کابل بازیابی / تخلیه",
                "اسپلایس / انتهاثابت",
                "رشته‌ای تک‌لایه (اسپلایس) / رشته‌ای تک‌لایه یا مقاوم در برابر چرخش (انتهاثابت)"
              ],
              [
                "فونیکولار",
                "کابل مهار / سیگنال",
                "—",
                "رشته‌ای مارپیچ، قفل‌دار کامل یا رشته‌ای تک‌لایه"
              ],
              [
                "تله‌اسکی",
                "بند یدک (Towing cord)",
                "—",
                "رشته‌ای تک‌لایه (مطابق EN 12385-4)"
              ]
            ]
          }
        ],
        "conditions": [
          "قاعدهٔ مغزی فولادی فونیکولار: کابل‌های کشندهٔ فونیکولار که نیاز به اسپلایس ندارند می‌توانند مغزی فولادی هم‌تاب (parallel laid steel core) داشته باشند؛ در این حالت نیروی گسیختگی شامل مغزی فولادی است.",
          "محدودیت جایگزینی: کابل‌های نوع \"Hercules\" فقط برای جایگزینی کابل‌های \"Hercules\" موجود مجازند.",
          "ارجاع‌های متقابل: کابل‌های رشته‌ای مطابق EN 12385-8؛ کابل‌های قفل‌دار مطابق EN 12385-9 (در PDFهای پروژه موجود نیست)؛ کابل‌های کشش، تله‌اسکی کم‌ارتفاع و بند یدک مطابق EN 12385-4؛ تعریف کابل‌های مقاوم در برابر چرخش / کم‌چرخش مطابق EN 12385-2 (ص 18 چاپی / 20 PDF)."
        ]
      },
      EN12927_T4: {
        "title": "بند 7.4 اتصالات انتهایی (به‌جز اسپلایس بلند) — جدول 4",
        "summary": "انواع اتصال انتهایی مجاز برای کابل کشنده (سوکت ریختگی، سوکت کلمپی، درام، سوکت گوه‌ای) و انواع غیرمجاز را تعیین می‌کند.",
        "scope": "اتصالات انتهایی سیم‌بکسل‌های کابلی (به‌استثنای اسپلایس بلند).",
        "body": [
          "اتصالات انتهایی (به‌جز اسپلایس بلند) باید بر اساس کاربرد کابل مطابق جدول 4 انتخاب شوند."
        ],
        "tables": [
          {
            "caption": "جدول 4 — معیار انتخاب اتصال انتهایی (ستون کابل کشنده)",
            "headers": [
              "نوع اتصال انتهایی",
              "کابل کشنده",
              "سایر کاربردها در جدول 4"
            ],
            "rows": [
              [
                "سوکت ریختگی (Filled socket)",
                "مجاز (yes)",
                "باربر، کشش، مهار/سیگنال، بازیابی/تخلیه"
              ],
              [
                "سوکت کلمپی (Clamp socket)",
                "مجاز (yes)",
                "کشش، مهار/سیگنال، بازیابی/تخلیه"
              ],
              [
                "درام (Drum)",
                "مجاز (yes)",
                "باربر، کشش، بازیابی/تخلیه"
              ],
              [
                "سوکت گوه‌ای (Wedge socket)",
                "مجاز (yes)",
                "کشش، مهار/سیگنال، بازیابی/تخلیه"
              ],
              [
                "کلمپ پیچ‌ومهره‌ای (Bolted clamp)",
                "غیرمجاز",
                "باربر (مهار)، کشش، مهار/سیگنال"
              ],
              [
                "چشمی اسپلایس‌شده (Spliced eye)",
                "غیرمجاز",
                "مهار/سیگنال (محدود)"
              ],
              [
                "چشمی گیره / فرول (Gripped / Ferrule eye)",
                "غیرمجاز",
                "مهار/سیگنال / یدک"
              ],
              [
                "وینچ اهرمی (Lever winch)",
                "غیرمجاز",
                "کاربردهای خاص کشش / کمکی"
              ]
            ]
          }
        ],
        "conditions": [
          "استثنای دامنه: اسپلایس بلند از شمول بند 7.4 و جدول 4 خارج است و ذیل بندهای اسپلایس EN 12927 بررسی می‌شود.",
          "راندمان اتصال انتهایی باید مطابق بند 7.1 در تعیین F_min لحاظ شود."
        ]
      },
      EN12927_T5: {
        "title": "بند 8.2 ایمنی کششی — جدول 5: الزام‌های ضریب ایمنی کششی",
        "summary": "ضرایب ایمنی کششی انواع سیم‌بکسل (4.20 برای کابل کشندهٔ فونیکولار) و سقف <= 20.00 در اسپلایس بلند را با ارجاع به EN 12930 فهرست می‌کند.",
        "scope": "همهٔ کاربردهای سیم‌بکسل تحت پوشش BS EN 12927.",
        "body": [
          "ضریب ایمنی کششی سیم‌بکسل‌ها باید مقادیر جدول 5 را برآورده سازد. روش محاسبه (از جمله نحوهٔ لحاظ آثار دینامیکی در برابر حالت استاتیکی) تابع استاندارد مرجع در ستون چهارم (EN 12930 برای کابل کشندهٔ فونیکولار) است."
        ],
        "tables": [
          {
            "caption": "جدول 5 — الزام‌های ضریب ایمنی کششی",
            "headers": [
              "کاربرد کابل",
              "نوع سامانه / شرط",
              "ضریب ایمنی کششی",
              "استاندارد مرجع"
            ],
            "rows": [
              [
                "کابل کشنده",
                "فونیکولار",
                "≥ 4.20",
                "EN 12930"
              ],
              [
                "کابل کشنده",
                "تله‌کابین رفت‌وبرگشتی بدون ترمز واگن",
                "≥ 4.50",
                "EN 12929-2"
              ],
              [
                "کابل کشنده",
                "تله‌کابین رفت‌وبرگشتی با ترمز واگن",
                "≥ 3.80",
                "EN 12930"
              ],
              [
                "کابل کشنده",
                "دوکابلهٔ یک‌طرفه",
                "≥ 4.00",
                "EN 12930"
              ],
              [
                "کابل کشنده",
                "در اسپلایس‌های بلند (سقف مجاز)",
                "≤ 20.00",
                "EN 12930"
              ],
              [
                "کابل باربر",
                "عادی / با ترمز کابل باربر",
                "≥ 3.15 / ≥ 2.70",
                "EN 12930"
              ],
              [
                "کابل باربر-کشنده",
                "عادی / در اسپلایس‌های بلند",
                "≥ 4.00 / ≤ 20.00",
                "EN 12930"
              ],
              [
                "کابل کشش",
                "تکی / موازی بدون توازن",
                "≥ 5.00 / ≥ 6.00",
                "EN 12930"
              ],
              [
                "کابل بازیابی / تخلیه",
                "عادی / اسپلایس / انتهاثابت",
                "≥ 2.90 / ≤ 20.00 / ≥ 5.00",
                "EN 12930"
              ],
              [
                "کابل سیگنال / مهار / هشدار",
                "بهره‌برداری عادی",
                "≥ 3.00",
                "EN 12930 / EN 13107"
              ]
            ]
          }
        ],
        "conditions": [
          "تفکیک محاسباتی: در خود جدول 5 فقط 4.20 و ≤ 20.00 (در اسپلایس‌های بلند) ذکر شده و تفکیک لفظی دینامیکی/استاتیکی نیامده است؛ قواعد محاسبه (با آثار دینامیکی برای ≥ 4.2 و بدون آثار دینامیکی برای ≤ 20 در کابل اسپلایس‌شده) در BS EN 12930 §7.5.2(a),(d) تعریف شده‌اند."
        ]
      },
      EN12927_T6: {
        "title": "بند 8.3 نسبت قطر — جدول 6: حداقل نسبت قطر فلکه",
        "summary": "حداقل نسبت D/d را بر حسب کاربرد کابل و نوع تکیه‌گاه تعیین می‌کند: کابل کشنده در خمش همراه با حرکت = 80، درام وینچ = 80، درام ثابت = 22؛ با ارجاع به جدول 7.",
        "scope": "فلکه‌ها و درام‌های نگهدارندهٔ سیم‌بکسل در تأسیسات کابلی.",
        "body": [
          "نسبت قطر D/d باید حداقل برابر مقادیر جدول‌های 6 و 7 باشد."
        ],
        "symbols": [
          {
            "sym": "D",
            "def": "قطر فلکه یا درام (در خط محور کابل)",
            "unit": "mm"
          },
          {
            "sym": "d",
            "def": "قطر اسمی سیم‌بکسل",
            "unit": "mm"
          }
        ],
        "tables": [
          {
            "caption": "جدول 6 — حداقل نسبت قطر (فلکه و درام)",
            "headers": [
              "کاربرد کابل",
              "نوع تکیه‌گاه کابل",
              "رشته‌ای",
              "قفل‌دار کامل",
              "رشته مارپیچ"
            ],
            "rows": [
              [
                "کابل باربر",
                "خمش با حرکت / بدون حرکت",
                "—",
                "300 / 65",
                "—"
              ],
              [
                "کابل کشنده",
                "خمش همراه با حرکت در بهره‌برداری",
                "80",
                "—",
                "—"
              ],
              [
                "کابل کشنده",
                "درام وینچ (winch drum)",
                "80",
                "—",
                "—"
              ],
              [
                "کابل کشنده",
                "درام ثابت (fixing drum)",
                "22",
                "—",
                "—"
              ],
              [
                "کابل باربر-کشنده",
                "خمش همراه با حرکت در بهره‌برداری",
                "80",
                "—",
                "—"
              ],
              [
                "باربر-کشنده (تله‌اسکی)",
                "خمش با حرکت / زاویه < 0.3 rad",
                "60 / 40",
                "—",
                "—"
              ],
              [
                "کابل کشش",
                "با حرکت / بدون حرکت / تله‌اسکی",
                "40 / 20 / 30",
                "— / 65 / —",
                "—"
              ],
              [
                "بازیابی و تخلیه",
                "حلقه کابل / وینچ و فلکه‌های مرتبط",
                "60 / 30",
                "—",
                "—"
              ],
              [
                "مهار و سیگنال",
                "همهٔ تکیه‌گاه‌ها",
                "20",
                "65",
                "40"
              ]
            ]
          }
        ],
        "conditions": [
          "مبنای دسته‌بندی: جدول 6 به‌جای تفکیک نام «فلکه محرک/برگشت»، معیار «خمش همراه با حرکت در بهره‌برداری» (80 برای کابل کشنده رشته‌ای) را تعریف می‌کند که هم فلکهٔ محرک و هم فلکهٔ برگشت حلقهٔ بسته را شامل می‌شود.",
          "ارجاع به جدول 7 (ص 22 چاپی / 24 PDF): زنجیر غلتک کابل باربر = 300، کفشک کابل باربر = 500، کفشک کابل کشش = 500."
        ]
      },
      EN12385_8_5_5: {
        "title": "بند 5.5 نیروی گسیختگی",
        "summary": "مبنای حداقل نیروی گسیختگی، غیرباربر بودن مفتول‌های مغزی فولادی در کابل کشنده و باربر-کشنده (نیروی گسیختگی کاهش‌یافته) و الزام آزمون Method 1 روی هر طول تولیدی را مقرر می‌کند.",
        "scope": "سیم‌بکسل‌های رشته‌ای کشنده و باربر-کشنده برای تأسیسات کابلی (EN 12385-8:2002).",
        "body": [
          "فقط حداقل نیروی گسیختگی (minimum breaking force) باید به‌عنوان نیروی گسیختگی مشخص شود.",
          "مقادیر حداقل نیروی گسیختگی برای کلاس‌ها و گریدهای متداول نباید کمتر از جدول‌های 2 تا 4 باشد. برای اقطار میانی، مقادیر نباید کمتر از مقدار حاصل از فرمول پیوست C با ضرایب جدول‌ها باشد.",
          "مفتول‌های فلزی موجود در مغزی فولادی کابل‌های کشنده (hauling) و باربر-کشنده (carrying-hauling) باید غیرباربر محسوب شوند و در تعیین حداقل نیروی گسیختگی کابل به حساب نیایند."
        ],
        "conditions": [
          "یادداشت 1 (NOTE 1): بسته به طراحی واقعی کابل، مقادیر بالاتر از جدول‌ها یا پیوست C قابل اعلام است.",
          "یادداشت 2 (NOTE 2): در حالت حذف مفتول‌های مغزی فولادی، نیروی گسیختگی کابل با عنوان «حداقل نیروی گسیختگی کاهش‌یافته» (reduced minimum breaking force) شناخته می‌شود.",
          "آزمون تولید: سازنده باید آزمون نیروی گسیختگی را مطابق روش 1 (Method 1) در بند 6.4.1 از بخش 1 (EN 12385-1) روی نمونهٔ هر طول تولیدی انجام دهد.",
          "مغزی با روکش پلیمر جامد: آزمون کابل‌های دارای مغزی فلزی غیرمغناطیسی یا مغزی فولادی با روکش پلیمر جامد مطابق بند 6.8 انجام می‌شود."
        ],
        "previewNote": "محدودیت فایل پیش‌نمایش: در پروژه فقط نسخهٔ پیش‌نمایش 11صفحه‌ای (SIST EN 12385-8:2003 تا جدول 3 در صفحه 11 PDF) موجود است. متن بند 5.5 در بالا مستقیماً از صفحه 9 PDF بررسی شده، اما جدول 4، پیوست C، بند 6.8 و EN 12385-1 §6.4.1 در PDFهای پروژه موجود نیستند و قابل بررسی نیستند."
      },
      EN12929_1_9_2_1: {
        "title": "بند 9.2.1 بیشینهٔ سرعت بهره‌برداری فونیکولار",
        "summary": "بیشینهٔ سرعت بهره‌برداری فونیکولار را به 14.0 m/s محدود می‌کند و برای محدودهٔ ایستگاه‌ها به بند 11.1.7 ارجاع می‌دهد.",
        "scope": "فونیکولارها (ذیل بند 9.2: بیشینهٔ سرعت بهره‌برداری فونیکولارها و تله‌کابین‌ها).",
        "body": [
          "بیشینهٔ سرعت بهره‌برداری برای فونیکولارها نباید از 14.0 m/s بیشتر شود."
        ],
        "conditions": [
          "ارجاع متقابل ایستگاه‌ها: در مجاورت ایستگاه‌ها باید بند 11.1.7 رعایت شود (از جمله سقف 1.0 m/s در عبور/ورود به ایستگاه برای واگن‌های غیراتوماتیک بدون همراه و بدون حفاظ سکو در دسترس مسافران).",
          "زیربندهای 9.2.2 تا 9.2.5 مربوط به تله‌کابین‌ها هستند."
        ]
      },
      EN12929_1_10_1_1: {
        "title": "بند 10.1.1 سامانه‌های محرکهٔ فونیکولار و تله‌کابین",
        "summary": "محرک اصلی دوجهته و محرک بازیابی را الزامی می‌کند و صرف‌نظر از محرک بازیابی را به برقراری هم‌زمان هر سه شرط (L <= 500 m، تعداد واگن <= 30، امکان بازیابی گرانشی/تخلیه) مشروط می‌سازد.",
        "scope": "فونیکولارها و تله‌کابین‌ها.",
        "body": [
          "فونیکولارها و تله‌کابین‌ها باید به سامانهٔ محرک اصلی و، در صورت برقرار نبودن شرط‌های معافیت زیر، همچنین به سامانهٔ محرک بازیابی (recovery drive) مجهز باشند.",
          "سامانهٔ محرک اصلی باید امکان راه‌اندازی در همهٔ شرایط بارگذاری بهره‌برداری و حرکت در هر دو جهت را فراهم کند. این الزام هرگاه برای بازیابی لازم باشد، شامل محرک بازیابی نیز می‌شود."
        ],
        "conditions": [
          "شرط‌های تجمعی برای صرف‌نظر کردن از نصب محرک بازیابی (هر سه شرط باید هم‌زمان برقرار باشند):",
          "1) طول مایل خط از 500 m بیشتر نباشد (L ≤ 500 m)؛",
          "2) تعداد واگن‌ها روی هر کابل از 30 عدد بیشتر نباشد؛",
          "3) بازیابی سامانه با گرانش یا نجات مسافران با تجهیزات تکمیلی مناسب (مانند مسیر تخلیه در امتداد خط فونیکولار مطابق بند 13.2، روشنایی و ناحیهٔ استراحت) امکان‌پذیر باشد.",
          "محرک کمکی (auxiliary drive): نیاز به محرک کمکی به الزام‌های ترافیکی سامانه بستگی دارد."
        ]
      },
      EN12930_7_2_2: {
        "title": "بند 7.2.2 آثار دینامیکی",
        "summary": "حداقل شتاب شروع (>= 0.15 m/s²)، حداقل شتاب کاهندهٔ ترمز با موتور محرک (>= 0.4 m/s²)، سه خطر تعیین‌کنندهٔ بیشینهٔ شتاب ترمز مکانیکی، و دو حالت استثنایی را مشخص می‌کند.",
        "scope": "محاسبهٔ پروفیل طولی و سیم‌بکسل (ذیل بند 7.2).",
        "body": [
          "آثار دینامیکی در راه‌اندازی، ترمزگیری و حالت‌های بهره‌برداری استثنایی باید به شرح زیر فرض شوند:"
        ],
        "conditions": [
          "a) شتاب راه‌اندازی باید حداقل 0.15 m/s² فرض شود.",
          "b)(1) ترمزگیری با موتور محرک: حداقل شتاب کاهنده هنگام ترمزگیری با موتور محرک برابر 0.4 m/s² فرض می‌شود.",
          "b)(2) ترمزگیری مکانیکی: بیشینهٔ شتاب کاهندهٔ رخ‌داده در عملکرد عادی ترمزهای محرک باید لحاظ شود و با توجه به سه خطر تعیین گردد: (i) آسیب یا سقوط افراد در واگن؛ (ii) بلندشدن کابل‌ها از تکیه‌گاه‌ها بر اثر نوسان بزرگ خیز؛ (iii) بلندشدن بوژی‌ها یا شاسی واگن از روی ریل یا کابل باربر.",
          "c) حالت‌های بهره‌برداری استثنایی: (1) پارگی یک کابل کشنده در سامانه‌های دارای دو یا چند کابل کشنده؛ (2) عمل‌کردن ترمز روی واگن در حالی که کابل کشنده همچنان سالم است."
        ]
      },
      EN12930_7_2_3: {
        "title": "بند 7.2.3 ضرایب اصطکاک",
        "summary": "ضرایب اصطکاک مفروض (درصد نیروی تکیه‌گاهی با شمول مقاومت خمش کابل) را برای رولرها، یاتاقان فلکه‌ها و چرخ فولادی/تایر لاستیکی واگن در خط مستقیم و قوس افقی تعیین می‌کند.",
        "scope": "محاسبهٔ پروفیل طولی و سیم‌بکسل (مقاومت خمش کابل در همهٔ مقادیر لحاظ شده است).",
        "body": [
          "ضرایب اصطکاک زیر که به‌صورت درصد نیروهای تکیه‌گاهی و با شمول مقاومت خمش کابل بیان شده‌اند، باید در محاسبهٔ پروفیل طولی و سیم‌بکسل فرض شوند:"
        ],
        "tables": [
          {
            "caption": "ضرایب اصطکاک مفروض — BS EN 12930:2015 بند 7.2.3",
            "headers": [
              "قطعه / فصل مشترک",
              "مقدار مفروض"
            ],
            "rows": [
              [
                "رولرهای با لاینر لاستیکی",
                "3.0 %"
              ],
              [
                "رولرهای با لاینر پلاستیکی",
                "2.0 %"
              ],
              [
                "فلکه‌های با یاتاقان غلتشی",
                "0.3 %"
              ],
              [
                "فلکه‌های با یاتاقان لغزشی",
                "1.0 %"
              ],
              [
                "چرخ فولادی واگن فونیکولار (بدون اتصال خارج‌ازمرکز کابل کشنده)",
                "1.0 %"
              ],
              [
                "چرخ فولادی واگن فونیکولار (در قوس افقی یا اتصال خارج‌ازمرکز کابل کشنده)",
                "2.0 %"
              ],
              [
                "تایر لاستیکی بادی واگن فونیکولار روی تیر بتنی/فولادی (بدون اتصال خارج‌ازمرکز)",
                "1.5 %"
              ],
              [
                "تایر لاستیکی بادی واگن فونیکولار (در قوس افقی یا اتصال خارج‌ازمرکز کابل کشنده)",
                "2.5 %"
              ],
              [
                "کابل روی کفشک کابل باربر",
                "10.0 %"
              ],
              [
                "زنجیر غلتک کابل باربر — یاتاقان غلتشی / لغزشی",
                "0.5 % / 1.0 %"
              ],
              [
                "غلتک‌های شاسی واگن تله‌کابین",
                "2.0 %"
              ],
              [
                "غلتک فولادی روی سطح فولادی",
                "1.0 %"
              ],
              [
                "اسکی روی مسیر تله‌اسکی",
                "10.0 %"
              ]
            ]
          }
        ],
        "conditions": [
          "مقاومت خمش سیم‌بکسل در تمام درصدهای بالا از پیش لحاظ شده است.",
          "در قوس‌های افقی (مانند دوراهی) یا در اتصال خارج‌ازمرکز کابل کشنده، مقادیر افزایش‌یافته (2.0 % چرخ فولادی؛ 2.5 % تایر لاستیکی) اعمال می‌شوند."
        ]
      },
      EN12930_7_5_2_A: {
        "title": "بند 7.5.2(a) کابل‌های کشنده و تعادل — حداقل ضریب ایمنی کششی",
        "summary": "حداقل ضریب ایمنی کششی با آثار دینامیکی: فونیکولار >= 4.2، تله‌کابین رفت‌وبرگشتی با ترمز کابل باربر >= 3.8، دوکابله یک‌طرفه >= 4.0.",
        "scope": "کابل‌های کشنده و تعادل (بند 7.5.2).",
        "body": [
          "a) ضریب ایمنی کششی با در نظر گرفتن آثار دینامیکی نباید کمتر از مقادیر زیر باشد:"
        ],
        "tables": [
          {
            "caption": "حداقل ضرایب ایمنی کششی — بند 7.5.2(a)",
            "headers": [
              "نوع تأسیسات",
              "حداقل ضریب ایمنی"
            ],
            "rows": [
              [
                "1) فونیکولارها",
                "4.2"
              ],
              [
                "2) تله‌کابین‌های رفت‌وبرگشتی با ترمز کابل باربر",
                "3.8"
              ],
              [
                "3) تله‌کابین‌های دوکابلهٔ یک‌طرفه",
                "4.0"
              ]
            ]
          }
        ],
        "conditions": [
          "b) نیروی کشش پایه در محاسبهٔ کمترین ضریب ایمنی تعیین‌کننده است؛ اگر تنظیم کشش پایه فقط پس از انحراف بیش از 5 % نسبت به بیشینهٔ کشش انجام شود، بخش اضافی باید لحاظ شود.",
          "c) آثار دینامیکی بند 7.2.2(a) و (b) به‌طور تقریبی با فرض چسبیده‌بودن و توزیع یکنواخت اینرسی جرم‌های متحرک در طول کابل لحاظ می‌شوند. (یادآوری متنی PDF: در چاپ رسمی بند 7.5.2(a) به \"b)\" ارجاع شده ولی تعریف آثار دینامیکی در \"c)\" آمده است.)",
          "سایر زیربندهای 7.5.2: (d) سقف استاتیکی اسپلایس ≤ 20؛ (e) عدم تحریک ناخواستهٔ ترمز واگن؛ (f) حالت استثنایی 7.2.2(c) ≥ 1.5؛ (g) باد و یخ خارج از بهره‌برداری 7.2.4(b) ≥ 2.25؛ (h) فلکه‌های چندشیاره (1.3 × μ_erf، حد 2.5)."
        ]
      },
      EN12930_7_5_2_AD: {
        "title": "بند 7.5.2(a),(d) حداقل ضریب ایمنی کششی و سقف استاتیکی کابل اسپلایس‌شده",
        "summary": "حداقل ضریب ایمنی کششی فونیکولار را >= 4.2 (با آثار دینامیکی) و سقف ضریب ایمنی کابل‌های اسپلایس‌شده را <= 20 (بدون آثار دینامیکی) تعیین می‌کند.",
        "scope": "کابل‌های کشنده و تعادل اسپلایس‌شده در فونیکولارها و تله‌کابین‌ها.",
        "body": [
          "a) با لحاظ آثار دینامیکی، ضریب ایمنی کششی نباید کمتر از این مقادیر باشد: 1) فونیکولارها 4.2؛ 2) تله‌کابین‌های رفت‌وبرگشتی با ترمز کابل باربر 3.8؛ 3) دوکابلهٔ یک‌طرفه 4.0.",
          "d) برای کابل‌های اسپلایس‌شده، ضریب ایمنی کششی بدون در نظر گرفتن آثار دینامیکی نباید از 20 بیشتر شود."
        ],
        "conditions": [
          "b) نیروی کشش پایه مبنای محاسبه است و انحراف بیش از 5 % پیش از تنظیم باید لحاظ شود.",
          "c) آثار دینامیکی بند 7.2.2(a) و (b) در زیربند (a) لحاظ می‌شوند، اما زیربند (d) کشش استاتیکی بدون آثار دینامیکی را می‌سنجد."
        ]
      },
      EN12930_7_5_2_E: {
        "title": "بند 7.5.2(e) کشش کمینهٔ کابل کشنده و عدم تحریک ناخواستهٔ ترمز واگن",
        "summary": "در فونیکولارها و تله‌کابین‌های دوکابلهٔ رفت‌وبرگشتی، کشش کمینهٔ کابل کشنده در شرایط عادی باید به‌قدری باشد که ترمز روی واگن به‌طور ناخواسته آزاد/فعال نشود.",
        "scope": "فونیکولارها و تله‌کابین‌های دوکابلهٔ رفت‌وبرگشتی.",
        "body": [
          "e) در فونیکولارها و تله‌کابین‌های دوکابلهٔ رفت‌وبرگشتی، کمینهٔ نیروی کشش در کابل کشنده باید به‌اندازه‌ای باشد که ترمز روی واگن در شرایط عادی بهره‌برداری به‌طور ناخواسته فعال نشود."
        ],
        "conditions": [
          "ارجاع متقابل: آستانهٔ فعال‌شدن خودکار ترمز روی واگن در محل شاسی واگن در BS EN 13796-1 §10.1(a) تعیین شده است."
        ]
      },
      EN12930_8_1: {
        "title": "بند 8.1 انتقال ایمن نیروی مماسی روی فلکهٔ محرک",
        "summary": "شرط عدم لغزش روی فلکهٔ محرک را با معادلهٔ (5) μ_zul >= μ_erf = (1/α) ln(T_max/T_min) برای عملکرد عادی (a) و خرابی ترمز (b) بررسی می‌کند.",
        "scope": "فلکهٔ محرک (یا هر یک از فلکه‌های محرک در سامانه‌های چندفلکه‌ای).",
        "body": [
          "انتقال ایمن نیروی مماسی به فلکهٔ محرک، یا به هر فلکهٔ محرک در صورت وجود چند فلکهٔ محرک، باید بررسی شود. این بررسی زمانی قابل قبول است که ضریب اصطکاک مجاز μ_zul در همهٔ بارگذاری‌ها (با لحاظ آثار دینامیکی) شرط معادلهٔ (5) را برآورده کند:"
        ],
        "equations": [
          {
            "expr": "μ_zul ≥ μ_erf = (1 / α) × ln(T_max / T_min)",
            "num": "(5)"
          }
        ],
        "symbols": [
          {
            "sym": "α",
            "def": "زاویهٔ تماس کابل با فلکهٔ محرک",
            "unit": "rad"
          },
          {
            "sym": "T_max, T_min",
            "def": "بیشترین و کمترین نیروی کشش کابل روی فلکهٔ محرک در همان حالت بارگذاری",
            "unit": "N یا kN"
          },
          {
            "sym": "μ_erf",
            "def": "ضریب اصطکاک لازم روی فلکهٔ محرک",
            "unit": "—"
          },
          {
            "sym": "μ_zul",
            "def": "ضریب اصطکاک مجاز روی فلکهٔ محرک (مطابق 8.2.1)",
            "unit": "—"
          }
        ],
        "conditions": [
          "a) عملکرد عادی ترمزهای محرک: آثار دینامیکی مطابق 7.2.2(a) و (b) باید لحاظ شوند.",
          "b) عملکرد معیوب ترمزهای محرک: بیشینهٔ شتاب کاهندهٔ ممکن در خرابی ترمزهای محرک باید لحاظ شود (ارجاع به EN 13223 — در PDFهای پروژه موجود نیست).",
          "روش تقریبی: در صورت برقراری شرایط بند 7.1.4، همان روش تقریبی برای محاسبهٔ T_max و T_min قابل استفاده است.",
          "استثنای تله‌اسکی: آثار دینامیکی بند 7.2.2(a) برای تله‌اسکی‌ها نیاز به لحاظ‌کردن ندارد."
        ]
      },
      EN12930_8_2_1: {
        "title": "بند 8.2.1 ضریب اصطکاک مجاز روی فلکهٔ محرک",
        "summary": "μ_zul را بر حسب μ واقعی (کابل تر/روغنی در +40 °C) در سه حالت تعریف می‌کند: 0.67 μ (8.1a)، 0.73 μ (افت کامل فشار هیدرولیکی)، 0.80 μ (8.1b و افت فشار هیدرولیکی)؛ پیش‌فرض لاستیک μ = 0.30.",
        "scope": "فونیکولارها و تله‌کابین‌ها (لاینر فلکهٔ محرک).",
        "body": [
          "ضریب اصطکاک مجاز μ_zul روی فلکهٔ محرک باید بر حسب ضریب اصطکاک μ در شرایط واقعی (مثلاً کابل تر یا کابل روغنی در دمای +40 °C) برای سه حالت زیر محاسبه شود:"
        ],
        "tables": [
          {
            "caption": "ضریب اصطکاک مجاز فلکهٔ محرک μ_zul — بند 8.2.1",
            "headers": [
              "حالت بررسی",
              "ضریب اصطکاک مجاز μ_zul"
            ],
            "rows": [
              [
                "آثار دینامیکی بند 8.1(a) (عملکرد عادی ترمزها)",
                "μ_zul = 0.67 μ"
              ],
              [
                "افت کامل فشار در کشش‌دهنده‌های هیدرولیکی",
                "μ_zul = 0.73 μ"
              ],
              [
                "آثار دینامیکی بند 8.1(b) و افت کامل فشار در کشش‌دهنده‌های هیدرولیکی",
                "μ_zul = 0.80 μ"
              ]
            ]
          }
        ],
        "conditions": [
          "مقدار پیش‌فرض لاستیک: برای لاینر لاستیکی می‌توان حداقل مقدار μ = 0.30 فرض کرد.",
          "سایر مواد: برای سایر مصالح، ضریب اصطکاک واقعی μ باید با آزمون تعیین شود."
        ]
      },
      EN12930_9_1: {
        "title": "بند 9.1 محاسبهٔ توان محرکه — کلیات",
        "summary": "مبنای محاسبهٔ توان محرکه را نیرو و سرعت در طوقهٔ فلکهٔ محرک (محور کابل) و توان مشخصه را در شفت موتور محرک در سرعت نامی تعیین می‌کند.",
        "scope": "تأسیسات کابلی و تله‌اسکی‌ها.",
        "body": [
          "توان سامانه‌های محرکه باید با در نظر گرفتن تمام ویژگی‌های مؤثر تأسیسات کابلی یا تله‌اسکی و بهره‌برداری آن تعیین شود.",
          "برای محاسبه، نیرو و سرعت مشخصه مربوط به طوقهٔ فلکهٔ محرک (در محور کابل) و توان مشخصه مربوط به شفت موتور محرک در سرعت نامی است."
        ],
        "conditions": [
          "ارجاع متقابل: برای فونیکولارها (بهره‌برداری غیرپیوسته)، توان پیوسته از روش مقدار مؤثر چرخهٔ کامل در بند 9.2 محاسبه می‌شود."
        ]
      },
      EN12930_9_4: {
        "title": "بند 9.4 توان شتاب‌گیری",
        "summary": "اجازه می‌دهد همهٔ جرم‌های انتقالی و اینرسی‌های چرخان تحت شتاب ثابت محرکه فرض شوند و نیروهای اینرسی حاصل ثابت در نظر گرفته شوند.",
        "scope": "محاسبهٔ توان شتاب‌گیری و ترمزگیری (مورد ارجاع بندهای 9.2.1 و 9.3.2).",
        "body": [
          "در تعیین توان شتاب‌گیری یا شتاب کاهنده، مجاز است فرض شود تمام جرم‌های انتقالی و تمام اینرسی‌های چرخان سامانهٔ کابلی تحت شتاب (یا شتاب کاهندهٔ) ثابت از سوی سامانهٔ محرکه قرار می‌گیرند.",
          "نیروهای اینرسی ناشی از شتاب‌گیری یا شتاب کاهنده باید ثابت فرض شوند."
        ],
        "conditions": [
          "ارجاع متقابل: در نمودار زمان-نیروی مماسی بند 9.2.1 (کاربردی برای فونیکولارها) و کنترل اوج بند 9.3.2 استفاده می‌شود."
        ]
      },
      EN13107_11_6_1: {
        "title": "بند 11.6.1 مسیر و روسازی خط فونیکولار",
        "summary": "تا شیب 300 ‰ (30 %) روسازی بالاستی روی بستر صلب و مقاوم به یخبندان با ضخامت >= 0.4 m و مهار لغزش را مجاز می‌داند و در شیب‌های تندتر از 300 ‰ مسیر صلب را الزامی می‌کند.",
        "scope": "سازه‌های خط فونیکولارها (بند 11.6).",
        "body": [
          "برای شیب‌های تا 300 ‰ (30 %)، روسازی خط می‌تواند به‌صورت مسیر بالاستی اجرا شود که باید روی زیرسازی صلب و مقاوم در برابر یخبندان بنا گردد.",
          "لایهٔ بالاست باید حداقل 0.4 m ضخامت داشته باشد و از لغزش بالاست جلوگیری شود.",
          "برای شیب‌های تندتر از 300 ‰ (30 %)، باید مسیر صلب (solid track) ایجاد شود."
        ],
        "conditions": [
          "ارجاع متقابل (11.6.3.1): در شیب‌های تندتر از 300 ‰، تراورس‌ها و/یا ریل‌ها باید روی زیرسازی صلب مهار شوند (ریل مستقیماً روی بستر ننشیند تا خاصیت ارتجاعی حفظ شود، مهارها محکم باشند و از نفوذ آب به مهار جلوگیری شود)."
        ]
      },
      EN13796_1_6_2_3_A: {
        "title": "بند 6.2.3 بار باد (Fw)",
        "summary": "معادلهٔ (1) F_w = q·c_f·A_ref، فشارهای پیش‌فرض q = 0.25 kN/m² (بهره‌برداری) و 1.20 kN/m² (خارج از بهره‌برداری) و ضریب شکل کابین 1.2 (تیزگوشه) و 0.8 (گوشه‌گرد r/l > 0.25) را تعیین می‌کند.",
        "scope": "نیروهای باد وارد بر واگن‌ها و کابین‌ها (BS EN 13796-1:2017).",
        "body": [
          "اثر باد روی واگن‌ها باید به‌صورت نیروی کل بیان شود و در نقاط به‌ویژه در معرض باد، بادهای استثنایی لحاظ شوند. مطابق EN 12930 نیروی باد چنین تعریف می‌شود:"
        ],
        "equations": [
          {
            "expr": "F_w = q · c_f · A_ref",
            "num": "(1)"
          },
          {
            "expr": "q = q_ref · c_e(Z_e) · c_d",
            "num": ""
          }
        ],
        "symbols": [
          {
            "sym": "q",
            "def": "فشار باد",
            "unit": "kN/m²"
          },
          {
            "sym": "c_f (C_f)",
            "def": "ضریب نیروی آیرودینامیکی",
            "unit": "—"
          },
          {
            "sym": "A_ref",
            "def": "سطح مرجع متناظر با C_f",
            "unit": "m²"
          }
        ],
        "conditions": [
          "a) فشار باد پیش‌فرض (در نبود بررسی اختصاصی): در حال بهره‌برداری q = 0.25 kN/m²؛ و در حالت خارج از بهره‌برداری q = 1.20 kN/m² (برخلاف کاهش دهانه‌ای EN 12930).",
          "b)(1) ضریب نیروی کابین (در نبود آزمون تونل باد یا شبیه‌سازی عددی): (i) تیزگوشه C_f = 1.2؛ (ii) گوشه‌گرد C_f = 0.8 (وقتی نسبت شعاع گوشه به طول کابین r/l > 0.25 مطابق شکل 2).",
          "b)(2)–(3): صندلی‌های روباز c_f·A_ref = 0.2 + 0.1n (خالی) و 0.4 + 0.2n (پُر) [m²]؛ صندلی‌های حباب‌دار در زوایای 0°، 90° و 180° با حباب باز و بسته."
        ]
      },
      EN13796_1_9_1: {
        "title": "بند 9.1 شاسی فونیکولار — پایداری در برابر واژگونی",
        "summary": "پایداری واژگونی را نسبت مجموع گشتاورهای مقاوم به مجموع گشتاورهای واژگون‌کننده تعریف کرده و ضرایب >= 2 (باد بهره‌برداری) و >= 1.4 (باد خارج از بهره‌برداری بدون پناهگاه) را الزام می‌کند.",
        "scope": "شاسی واگن‌های فونیکولار.",
        "body": [
          "پایداری در برابر واژگونی برابر است با نسبت مجموع همهٔ گشتاورهای مقاوم به مجموع همهٔ گشتاورهای واژگون‌کننده. ضرایب ایمنی زیر باید برقرار باشند:"
        ],
        "tables": [
          {
            "caption": "ضرایب پایداری واژگونی — BS EN 13796-1 بند 9.1",
            "headers": [
              "حالت بارگذاری",
              "ضریب پایداری در برابر واژگونی"
            ],
            "rows": [
              [
                "اثر باد در حال بهره‌برداری",
                "≥ 2"
              ],
              [
                "اثر باد خارج از بهره‌برداری (اگر واگن‌ها در ایستگاه‌ها در برابر باد محافظت نشده باشند)",
                "≥ 1.4"
              ]
            ]
          }
        ],
        "conditions": [
          "شرط معافیت: ضریب 1.4 خارج از بهره‌برداری در صورتی الزامی است که واگن‌ها در ایستگاه‌ها در برابر باد محافظت نشده باشند.",
          "بند مرتبط 9.3: کمترین بار روی هر چرخ هنگام درگیری ترمز روی واگن نباید از 20 % مقدار (1/n) m g cos(α) کمتر باشد."
        ]
      },
      EN13796_1_10_1_A: {
        "title": "بند 10.1 عمل‌کردن خودکار ترمز روی واگن",
        "summary": "فعال‌شدن خودکار ترمز واگن در پارگی کابل کشنده/تعادل یا شکست سرکابل (زیر max(5 kN، نصف کشش اختلاف ارتفاع))، اضافه‌سرعت 25 % یا برگشت ناخواستهٔ جهت را الزامی می‌کند.",
        "scope": "ترمزهای روی واگن (ترمز ریلی فونیکولار و ترمز کابین تله‌کابین).",
        "body": [
          "ترمز روی واگن باید در شرایط زیر به‌طور خودکار عمل کند:"
        ],
        "conditions": [
          "a) پارگی کابل کشنده یا کابل تعادل یا شکست اتصال انتهایی: آستانهٔ تحریک باید متناسب با مشخصات تأسیسات تا حد ممکن روی مقدار بالا تنظیم شود. در هر حال، اگر کشش کابل در محل شاسی واگن (carrier truck) زیر مقدار بزرگ‌تر میان دو مقدار زیر بیفتد، ترمز باید عمل کند: (1) نصف کشش ناشی از اختلاف ارتفاع ایستگاه‌ها (در متن استاندارد به‌صورت نثر است و فرمول جبری چاپی ندارد)؛ (2) 5 kN.",
          "b) اضافه‌سرعت: در صورت تجاوز بیش از 25 % از بیشینهٔ سرعت مجاز واگن، اگر تحقق شرط (a) ممکن نباشد.",
          "c) برگشت ناخواسته: در صورت برگشت ناخواستهٔ جهت حرکت در فونیکولارها.",
          "قاعدهٔ سرازیری: جز در موارد خاص، ترمز ریلی فونیکولار فقط باید روی واگنِ در حال حرکت به سمت پایین عمل کند."
        ]
      },
      GB19402_3_1_5: {
        "title": "بند 3.1.5 شتاب عادی بهره‌برداری",
        "summary": "شتاب عادی را به <= 0.50 m/s² محدود می‌کند و الزام دارد مسیر و شعاع قوس، هدایت واگن یا عملکرد مؤثر ترمز ریلی را مختل نکنند.",
        "scope": "الزام‌های پایهٔ طراحی خط (GB 19402-2012، بخش 3.1).",
        "body": [
          "شتاب عادی نباید از 0.50 m/s² بیشتر شود.",
          "طرح مسیر و انتخاب شعاع قوس نباید هدایت واگن یا عملکرد مؤثر ترمز ریلی را مختل سازد."
        ],
        "conditions": []
      },
      GB19402_3_4_1: {
        "title": "بند 3.4.1 بیشینهٔ سرعت بهره‌برداری",
        "summary": "بیشینهٔ سرعت بهره‌برداری را به <= 12 m/s محدود کرده و توجه به حرکت ایمن/نرم واگن، ترمزهای محرک و ریلی و ضربه‌گیرها، شرایط مسیر و شعاع قوس را الزامی می‌کند.",
        "scope": "سرعت بهره‌برداری فونیکولارهای مسافربری (بخش 3.4).",
        "body": [
          "بیشینهٔ سرعت بهره‌برداری نباید از 12 m/s بیشتر شود و باید موارد زیر نیز لحاظ شوند:"
        ],
        "conditions": [
          "1) حرکت ایمن و نرم واگن؛",
          "2) عملکرد ترمزهای محرک، ترمزهای ریلی و ضربه‌گیرها؛",
          "3) شرایط مسیر؛",
          "4) شعاع قوس.",
          "زیربندهای مجاور: 3.4.2 سرعت محرک کمکی < نصف سرعت اصلی و محرک اضطراری ≤ 2 m/s؛ 3.4.3 بیشینهٔ سرعت عبور یا ورود به ایستگاه ≤ 1.0 m/s."
        ]
      },
      GB19402_3_6_3: {
        "title": "بند 3.6.3 نیروهای دینامیکی (نیروهای اینرسی)",
        "summary": "پنج حالت نیروی اینرسی را الزامی می‌کند: راه‌اندازی سربالایی 1.2× بار کامل (>= 0.15 m/s²)، ترمز سرازیری 0.4 m/s² (تنظیم خودکار) / 0.6 m/s² (بدون تنظیم)، ترمز سربالایی 1.5 m/s²، و دینامیک حلقه پس از ترمز ریلی.",
        "scope": "محاسبات خط — نیروهای دینامیکی اینرسی (بخش 3.6).",
        "body": [
          "محاسبات خط باید هر پنج حالت نیروی دینامیکی / اینرسی زیر را در بر بگیرند:"
        ],
        "conditions": [
          "1) نیروی اینرسی برای راه‌اندازی سربالایی با 1.2 برابر بار کامل واقعی و حداقل شتاب راه‌اندازی 0.15 m/s²؛",
          "2) نیروی اینرسی برای حرکت سرازیری پُر با نیروی ترمز دارای تنظیم خودکار و شتاب کاهندهٔ 0.4 m/s²؛",
          "3) نیروی اینرسی برای حرکت سرازیری پُر در حالتی که نیروی ترمز به‌طور خودکار تنظیم نمی‌شود و شتاب کاهندهٔ 0.6 m/s²؛",
          "4) نیروی اینرسی برای حرکت سربالایی پُر با بیشینهٔ شتاب کاهندهٔ متوسط ترمز سرویس 1.5 m/s²؛",
          "5) نیروی دینامیکی در سرتاسر حلقهٔ کامل کابل کشنده پس از عمل‌کردن ترمز ریلی."
        ]
      },
      GB19402_3_6_4_1: {
        "title": "بند 3.6.4.1 ضرایب اصطکاک لاینر فلکهٔ محرک و جدول 1",
        "summary": "جدول 1 لاینرها را ارائه داده و ضریب مجاز را برابر μ_zul = (2/3) μ در شتاب کاهندهٔ عادی و 80 % مقدار μ در حالت غیرعادی (کابل تر/روغن‌کاری‌شده در +40 °C) تعیین می‌کند.",
        "scope": "ضرایب اصطکاک لاینر فلکهٔ محرک (بخش 3.6.4).",
        "body": [
          "ضرایب اصطکاک مجاز μ_zul برای لاینرهای فلکهٔ محرک در جدول 1 آمده‌اند. ضریب μ باید بیانگر شرایط واقعی، مانند کابل تر یا کابل روغن‌کاری‌شده در دمای +40 °C باشد.",
          "در محاسبات: هنگام لحاظ نیروی دینامیکی در شتاب کاهندهٔ عادی از μ_zul = (2/3) μ و در بیشینهٔ شتاب کاهنده در شرایط غیرعادی از 80 % مقدار μ استفاده می‌شود."
        ],
        "equations": [
          {
            "expr": "μ_zul = (2 / 3) μ   (شتاب کاهندهٔ عادی)",
            "num": ""
          },
          {
            "expr": "μ_zul = 0.80 μ   (بیشینهٔ شتاب کاهندهٔ غیرعادی)",
            "num": ""
          }
        ],
        "tables": [
          {
            "caption": "جدول 1 — ضرایب اصطکاک برای لاینرهای فلکهٔ محرک",
            "headers": [
              "جنس لاینر",
              "حرکت یکنواخت",
              "شروع و ترمزگیری"
            ],
            "rows": [
              [
                "شیار فولادی یا چدنی",
                "0.07",
                "0.07"
              ],
              [
                "لاینر لاستیکی، پلاستیکی یا مشابه",
                "0.20",
                "0.22"
              ],
              [
                "لاینر آلومینیوم نرم (سختی برینل ≤ 500 N/mm²)",
                "0.20",
                "0.20"
              ]
            ]
          }
        ],
        "conditions": [
          "سایر مصالح مهندسی: ضرایب واقعی برای سایر مصالح مهندسی باید با آزمون تعیین شوند.",
          "ارجاع متقابل: در بررسی شرط اویلر بند 5.3.4 معادلهٔ (3) به‌کار می‌رود."
        ]
      },
      GB19402_3_6_5: {
        "title": "بند 3.6.5 مقاومت‌های اصطکاکی",
        "summary": "درصد مقاومت اصطکاکی (با شمول مقاومت خمش کابل) را تعیین می‌کند: فلکه لاستیکی 3.0 %، پلاستیکی 2.0 %، یاتاقان غلتشی 0.3 %، لغزشی 1 %، چرخ فولادی 1.0 %، تایر لاستیکی بادی 1.0 %.",
        "scope": "محاسبات خط — مقاومت اصطکاکی (با شمول مقاومت خمش سیم‌بکسل در همهٔ موارد).",
        "body": [
          "در محاسبات خط، مقاومت اصطکاکی باید برابر درصدهای زیر از نیروی متناظر در نظر گرفته شود و در هر حالت شامل مقاومت خمش سیم‌بکسل است:"
        ],
        "tables": [
          {
            "caption": "درصدهای مقاومت اصطکاکی — GB 19402-2012 بند 3.6.5",
            "headers": [
              "جزء سامانه",
              "مقاومت (درصد نیروی متناظر)"
            ],
            "rows": [
              [
                "فلکهٔ با لاینر لاستیکی",
                "3.0 % بار فلکه"
              ],
              [
                "فلکهٔ با لاینر پلاستیکی",
                "2.0 % بار فلکه"
              ],
              [
                "فلکهٔ با یاتاقان غلتشی",
                "0.3 % بار یاتاقان"
              ],
              [
                "فلکهٔ با یاتاقان لغزشی",
                "1 % بار یاتاقان"
              ],
              [
                "چرخ فولادی واگن",
                "1.0 % بار چرخ"
              ],
              [
                "تایر لاستیکی بادی واگن",
                "1.0 % بار چرخ"
              ]
            ]
          }
        ],
        "conditions": [
          "مقاومت خمش سیم‌بکسل در همهٔ مقادیر بالا لحاظ شده است.",
          "نکتهٔ تطبیقی: استاندارد GB برای تایر لاستیکی بادی 1.0 % تعیین می‌کند (در برابر 1.5 % مستقیم و 2.5 % قوس افقی در BS EN 12930 §7.2.3)."
        ]
      },
      GB19402_3_6_6_1: {
        "title": "بند 3.6.6.1 فشار باد پایه",
        "summary": "فشار باد پایه را 0.25 kN/m² در بهره‌برداری و 0.8 kN/m² خارج از بهره‌برداری تعیین کرده و در سرعت باد بیش از 36 m/s استفاده از فشار باد محلی را الزامی می‌کند.",
        "scope": "محاسبات بار باد (بخش 3.6.6).",
        "body": [
          "فشار باد پایه باید برابر باشد با: در حال بهره‌برداری 0.25 kN/m²؛ خارج از بهره‌برداری 0.8 kN/m²."
        ],
        "conditions": [
          "مناطق بادخیز: هرگاه سرعت باد از 36 m/s بیشتر شود، باید از فشار باد محلی متناظر استفاده شود.",
          "ارجاع‌های متقابل: ضرایب شکل مطابق 3.6.6.2 جدول 2؛ پایداری واژگونی واگن مطابق 8.2.5 جدول 7."
        ]
      },
      GB19402_T2: {
        "title": "بند 3.6.6.2 ضرایب شکل آیرودینامیکی باد — جدول 2",
        "summary": "ضریب شکل سیم‌بکسل (1.0–1.2)، واگن مستطیلی (1.3)، واگن گوشه‌گرد (1.3 − 2r/L)، فلکهٔ نگهدارنده (1.6) و پایه‌ها (1.2 و 2.0) را تعیین می‌کند.",
        "scope": "ضرایب شکل بار باد (بند 3.6.6.2).",
        "body": [
          "ضرایب شکل باید با جدول 2 مطابقت داشته باشند:"
        ],
        "equations": [
          {
            "expr": "c_f = 1.3 − 2r / L   (واگن مستطیلی با گوشه‌های گرد)",
            "num": ""
          }
        ],
        "symbols": [
          {
            "sym": "r",
            "def": "شعاع گوشهٔ واگن",
            "unit": "m"
          },
          {
            "sym": "L",
            "def": "طول واگن",
            "unit": "m"
          }
        ],
        "tables": [
          {
            "caption": "جدول 2 — ضرایب شکل",
            "headers": [
              "عضو / جزء",
              "ضریب شکل",
              "توضیح"
            ],
            "rows": [
              [
                "سیم‌بکسل",
                "1.0–1.2",
                "—"
              ],
              [
                "واگن مستطیلی",
                "1.3",
                "—"
              ],
              [
                "واگن مستطیلی با گوشه‌های گرد",
                "1.3 − 2r/L",
                "r: شعاع گوشه؛ L: طول واگن"
              ],
              [
                "فلکهٔ نگهدارنده",
                "1.6",
                "—"
              ],
              [
                "پایهٔ لوله‌ای دایره‌ای",
                "1.2",
                "—"
              ],
              [
                "پایهٔ قوطی مربع یا پروفیل نوردشده",
                "2.0",
                "—"
              ]
            ]
          }
        ],
        "conditions": [
          "یادداشت: داده‌های به‌دست‌آمده از آزمون تونل باد قابل استفاده است."
        ]
      },
      GB19402_4_1_2: {
        "title": "بند 4.1.2 اصول انتخاب سیم‌بکسل",
        "summary": "کابل کشنده و تعادل را رشته‌ای با مغزی الیافی و تاب موازی یا وارینگتون، کابل کشش را انعطاف‌پذیر و مقاوم به خمش، و گالوانیزه‌کردن هر سه نوع را در محیط خورنده الزامی می‌کند.",
        "scope": "انتخاب سیم‌بکسل در فونیکولارهای مسافربری (بخش 4.1).",
        "body": [
          "کابل‌های کشنده و تعادل باید سیم‌بکسل‌های رشته‌ای (stranded ropes) با مغزی الیافی و تاب موازی یا وارینگتون باشند.",
          "کابل‌های کشش باید انعطاف‌پذیر و مقاوم در برابر خمش باشند.",
          "کابل‌های کشنده، تعادل و کشش که در محیط خورنده کار می‌کنند باید گالوانیزه باشند."
        ],
        "conditions": [
          "ارجاع متقابل (4.1.1): سیم‌بکسل‌ها باید با GB 8918 مطابقت داشته باشند (در PDFهای پروژه موجود نیست).",
          "ارجاع متقابل (4.1.3): در سامانهٔ دارای کابل تعادل، هر یک از کابل‌های کشنده و تعادل باید یکپارچه بدون مفصل باشند؛ در کابل کشندهٔ بی‌پایان، طول اسپلایس ≥ 1200d، طول درگیری > 60d و فاصله بین اسپلایس‌های مجاور ≥ 3000d است."
        ]
      },
      GB19402_4_2_1: {
        "title": "بند 4.2.1 ضرایب ایمنی سیم‌بکسل",
        "summary": "ضریب ایمنی کابل کشنده و تعادل را در کارکرد عادی (با اینرسی شروع/ترمز) > 5، با ضربهٔ ترمز ریلی > 3، و در فونیکولار بدون ترمز ریلی >= 6 مقرر می‌کند.",
        "scope": "کابل‌های کشنده و تعادل (بخش 4.2).",
        "body": [
          "ضریب ایمنی کابل کشنده یا کابل تعادل — نسبت حداقل نیروی گسیختگی به بیشینهٔ کشش کابل با لحاظ نیروی اینرسی هنگام شروع و ترمزگیری — باید الزام‌های زیر را برآورده سازد:"
        ],
        "tables": [
          {
            "caption": "ضرایب ایمنی کابل کشنده و تعادل — GB 19402-2012 بند 4.2.1",
            "headers": [
              "حالت بررسی",
              "ضریب ایمنی الزامی"
            ],
            "rows": [
              [
                "بهره‌برداری عادی (با اینرسی شروع و ترمزگیری)",
                "> 5 (اکیداً بزرگ‌تر از 5)"
              ],
              [
                "با لحاظ نیروی ضربهٔ عمل‌کردن ترمز ریلی",
                "> 3 (اکیداً بزرگ‌تر از 3)"
              ],
              [
                "فونیکولار بدون ترمز ریلی",
                "≥ 6 (حداقل 6)"
              ]
            ]
          }
        ],
        "conditions": [
          "ارجاع‌های متقابل: ضریب ایمنی کابل کشش ≥ 5.5 (بند 4.2.2)؛ اجزای تشکیل‌دهندهٔ بیشینهٔ کشش کاری در بند 4.2.3 آمده‌اند."
        ]
      },
      GB19402_4_2_4: {
        "title": "بند 4.2.4 کشش کمینهٔ کابل هنگام ترمزگیری محرک",
        "summary": "مقرر می‌کند هنگامی که ترمز محرک شتاب کاهندهٔ 1.5 m/s² ایجاد می‌کند، کمینهٔ کشش کابل نباید موجب فعال‌شدن ترمز ریلی شود.",
        "scope": "کشش کمینهٔ کابل کشنده و هماهنگی با ترمز ریلی.",
        "body": [
          "هنگامی که ترمز محرک شتاب کاهندهٔ 1.5 m/s² تولید می‌کند، کمینهٔ کشش کابل نباید باعث عمل‌کردن ترمز ریلی شود."
        ],
        "conditions": [
          "ارجاع متقابل: شروط فعال‌شدن خودکار ترمز ریلی در بند 8.6.2 تعیین شده‌اند."
        ]
      },
      GB19402_4_2_5_1: {
        "title": "بند 4.2.5.1 حداقل نسبت قطر فلکه و درام — جدول 3",
        "summary": "حداقل نسبت D/d و نسبت به قطر مفتول بیرونی را در جدول 3 تعیین می‌کند (فلکهٔ محرک/هدایت یا درام محرک >= 80d و >= 800 برابر قطر مفتول بیرونی؛ مدول لاینر نرم <= 10 kN/mm²).",
        "scope": "فلکه‌های محرک، هدایت، نگهدارنده، درام‌ها و کفشک‌های هدایت (بخش 4.2.5).",
        "body": [
          "نسبت قطر فلکه یا درام D به قطر اسمی کابل d (و به قطر مفتول بیرونی در ردیف‌های دارای حد) نباید کمتر از مقادیر جدول 3 باشد:"
        ],
        "symbols": [
          {
            "sym": "D",
            "def": "قطر فلکه یا درام",
            "unit": "mm"
          },
          {
            "sym": "d",
            "def": "قطر اسمی سیم‌بکسل",
            "unit": "mm"
          }
        ],
        "tables": [
          {
            "caption": "جدول 3 — حداقل نسبت‌های قطر فلکه و درام",
            "headers": [
              "کابل",
              "فلکه یا درام",
              "ضریب قطر اسمی d",
              "ضریب قطر مفتول بیرونی"
            ],
            "rows": [
              [
                "کابل کشنده",
                "فلکهٔ نگهدارنده (Support sheave)",
                "8",
                "—"
              ],
              [
                "کابل کشنده",
                "فلکهٔ محرک، فلکهٔ هدایت یا درام محرک",
                "80",
                "800"
              ],
              [
                "کابل کشنده",
                "درام ثابت (Fixed drum)",
                "22",
                "—"
              ],
              [
                "کابل کشنده",
                "کفشک هدایت (Guide shoe)",
                "160",
                "—"
              ],
              [
                "کابل کشنده",
                "درام نجات (Rescue drum)",
                "30",
                "—"
              ],
              [
                "کابل کشش",
                "فلکه‌ای که کابل روی آن حرکت دارد",
                "40",
                "800"
              ],
              [
                "کابل کشش",
                "فلکه یا درام بدون حرکت کابل",
                "20",
                "—"
              ],
              [
                "کابل کشش",
                "حلقهٔ غلاف (Sleeve ring)",
                "7",
                "—"
              ]
            ]
          }
        ],
        "conditions": [
          "یادداشت جدول 3: مدول الاستیسیتهٔ لاینر نرم نباید از 10 kN/mm² بیشتر باشد.",
          "زیربند مرتبط 4.2.5.2 (ص 15 PDF): برای فلکهٔ نگهدارنده یا فلکهٔ کابل بدون لاینر، نسبت قطر باید حداقل 25 % بیشتر از مقدار جدول 3 باشد."
        ]
      },
      GB19402_5_1_1: {
        "title": "بند 5.1.1 شتاب راه‌اندازی و عملکرد دوجهتهٔ محرک اصلی",
        "summary": "الزام می‌کند محرک اصلی در نامساعدترین بارگذاری با حداقل شتاب متوسط 0.15 m/s² راه‌اندازی شود و در هر دو جهت کار کند.",
        "scope": "تجهیزات مکانیکی ایستگاه — محرک اصلی (بخش 5.1).",
        "body": [
          "در نامساعدترین حالت بارگذاری، محرک اصلی باید با حداقل شتاب متوسط 0.15 m/s² راه‌اندازی شود و در هر دو جهت عمل کند."
        ],
        "conditions": [
          "زیربند مرتبط 5.1.2: محرکه باید سرعت بازرسی 0.3 تا 0.5 m/s فراهم کند."
        ]
      },
      GB19402_5_2_1: {
        "title": "بند 5.2.1 شروط الزام محرک کمکی یا اضطراری",
        "summary": "نصب محرک کمکی یا اضطراری را در تحقق هر یک از 5 شرط الزامی می‌کند: ظرفیت خط >= 100 نفر، اختلاف ارتفاع >= 500 m، شیب >= 60 %، طول مسیر > 1000 m، یا تونل > 500 m کل / > 200 m تکی.",
        "scope": "تأسیسات محرک کمکی یا اضطراری (بخش 5.2).",
        "body": [
          "در صورت تحقق هر یک از پنج شرط زیر، باید محرک کمکی یا اضطراری نصب شود:"
        ],
        "conditions": [
          "1) بار مسافر مؤثر در هر خط به 100 نفر برسد (≥ 100)؛",
          "2) اختلاف ارتفاع مسیر به 500 m برسد (≥ 500 m)؛",
          "3) بیشینهٔ شیب به 60 % برسد (≥ 60 %)؛",
          "4) طول مسیر از 1000 m بیشتر شود (> 1000 m)؛",
          "5) طول تجمعی تونل از 500 m بیشتر شود (> 500 m)، یا طول یک قطعهٔ تونل از 200 m بیشتر شود (> 200 m).",
          "زیربندهای مرتبط: 5.2.2 شتاب شروع محرک کمکی ≥ 0.10 m/s²؛ 5.2.6 امکان راه‌اندازی دستی ظرف 15 دقیقه."
        ]
      },
      GB19402_5_3_2: {
        "title": "بند 5.3.2 شمول اصطکاک و اینرسی اجزا در بررسی محرکه",
        "summary": "الزام می‌کند بررسی‌های 5.3.1 شامل مقاومت‌های اصطکاکی 3.6.5 و در حرکت غیریکنواخت شامل اینرسی کابل کشنده، واگن‌ها، مسافران/بار و قطعات دوار متصل به کابل باشد.",
        "scope": "انتقال نیرو روی فلکهٔ محرک (بخش 5.3).",
        "body": [
          "بررسی‌های بند 5.3.1 باید مقاومت اصطکاکی بند 3.6.5 و در حرکت غیریکنواخت، اینرسی اجزای زیر را در بر بگیرند:"
        ],
        "conditions": [
          "1) کابل کشنده؛",
          "2) واگن‌ها؛",
          "3) مسافران یا بار مفید؛",
          "4) قطعات دوارِ به حرکت درآمده توسط سیم‌بکسل.",
          "ارجاع‌های متقابل: بند 5.3.1 پنج حالت بار/حرکت الزامی را مشخص می‌کند (یکنواخت خالی/پُر، سربالایی پُر یکنواخت و شروع 3.6.3، سرازیری پُر یکنواخت و ترمز 3.6.3)؛ بند 3.6.5 مقاومت‌های اصطکاکی را تعیین می‌کند."
        ]
      },
      GB19402_5_3_4: {
        "title": "بند 5.3.4 بررسی ضریب اصطکاک لازم فلکهٔ محرک",
        "summary": "ضریب اصطکاک لازم را با معادلهٔ (3) μ_zul >= μ_erf = (1/α) ln(T_max/T_min) در برابر مقادیر مجاز بند 3.6.4.1 بررسی می‌کند.",
        "scope": "انتقال نیرو روی فلکهٔ محرک (بخش 5.3).",
        "body": [
          "ضریب اصطکاک لازم باید بررسی شود و از مقدار مجاز در بند 3.6.4.1 بیشتر نشود:"
        ],
        "equations": [
          {
            "expr": "μ_zul ≥ μ_erf = (1 / α) ln(T_max / T_min)",
            "num": "(3)"
          }
        ],
        "symbols": [
          {
            "sym": "α",
            "def": "زاویهٔ پیچش کابل روی فلکهٔ محرک",
            "unit": "rad"
          },
          {
            "sym": "T_max, T_min",
            "def": "بیشینه و کمینهٔ کشش رخ‌داده روی فلکهٔ محرک در همان حالت بارگذاری",
            "unit": "N یا kN"
          },
          {
            "sym": "μ_erf",
            "def": "ضریب اصطکاک لازم فلکهٔ محرک",
            "unit": "—"
          },
          {
            "sym": "μ_zul",
            "def": "ضریب اصطکاک مجاز فلکهٔ محرک مطابق 3.6.4.1",
            "unit": "—"
          }
        ],
        "conditions": [
          "ارجاع متقابل: مقدار مجاز μ_zul در بند 3.6.4.1 و جدول 1 تعیین شده است."
        ]
      },
      GB19402_5_5_1: {
        "title": "بند 5.5.1 توان توقف هر ترمز و حداقل شتاب کاهندهٔ متوسط",
        "summary": "الزام می‌کند هر ترمز بتواند فونیکولار را در نامساعدترین بارگذاری متوقف کند و مسافت توقف هر ترمز با حداقل شتاب کاهندهٔ متوسط 0.5 m/s² محاسبه شود.",
        "scope": "سامانه‌های ترمز ایستگاه محرک (ترمز سرویس و ترمز ایمنی، بخش 5.5).",
        "body": [
          "هر ترمز باید فونیکولار را در نامساعدترین حالت بارگذاری متوقف کند.",
          "مسافت توقف متناظر هر ترمز باید با حداقل شتاب کاهندهٔ متوسط 0.5 m/s² محاسبه شود."
        ],
        "conditions": [
          "دامنهٔ کاربرد: این الزام برای «هر ترمز» (هم ترمز سرویس و هم ترمز ایمنی) برقرار است و به ترمز سرویس محدود نیست."
        ]
      },
      GB19402_5_5_2: {
        "title": "بند 5.5.2 حفظ قابلیت توقف با افت 15 % نیروی ترمز",
        "summary": "الزام می‌کند در صورت کاهش 15 % نیروی ترمز، تجهیزات همچنان قادر به متوقف‌شدن باشند.",
        "scope": "سامانه‌های ترمز ایستگاه محرک (بخش 5.5).",
        "body": [
          "در صورتی که نیروی ترمز به میزان 15 % کاهش یابد، تجهیزات همچنان باید متوقف شوند."
        ],
        "conditions": [
          "نکته: متن استاندارد صراحتاً کاهش 15 % نیروی ترمز را ملاک قرار می‌دهد (یعنی با 85 % نیروی باقی‌مانده همچنان توقف کامل رخ دهد)."
        ]
      },
      GB19402_5_5_3: {
        "title": "بند 5.5.3 بیشینهٔ مجاز شتاب کاهندهٔ سامانهٔ ترمز",
        "summary": "شتاب کاهندهٔ سامانهٔ ترمز را به حداکثر 2.0 m/s² محدود می‌کند.",
        "scope": "سامانه‌های ترمز (بخش 5.5).",
        "body": [
          "شتاب کاهندهٔ سامانهٔ ترمز نباید از 2.0 m/s² بیشتر شود."
        ],
        "conditions": [
          "دامنهٔ کاربرد: شامل کل سامانهٔ ترمز است و منحصراً محدود به ترمز اضطراری نیست."
        ]
      },
      GB19402_5_5_1_TO_5_5_3: {
        "title": "بندهای 5.5.1 تا 5.5.3 توان توقف، افت 15 % نیرو و سقف 2.0 m/s²"
      },
      GB19402_7_5_3: {
        "title": "بند 7.5.3 بستر مسیر — محدودیت بالاست و شالودهٔ صلب",
        "summary": "در شیب کمتر از 30 % و سرعت کمتر از 5 m/s بستر بالاست سنگ‌شکسته (حداقل 0.4 m ضخامت) را مجاز می‌داند و بالای 30 % شالودهٔ بتن مسلح، پیش‌تنیده، فولادی یا مرکب را الزامی می‌کند.",
        "scope": "تأسیسات خط — شالوده‌ها (بخش 7.5).",
        "body": [
          "هرجا شیب کمتر از 30 % و سرعت بهره‌برداری کمتر از 5 m/s باشد، می‌توان از بالاست سنگ‌شکسته با ضخامت کل حداقل 0.4 m برای بستر مسیر استفاده کرد.",
          "برای شیب‌های بیشتر از 30 %، شالودهٔ مسیر باید از بتن مسلح، بتن پیش‌تنیده، فولاد، یا سازهٔ مرکب فولاد و بتن ساخته شود."
        ],
        "conditions": [
          "نکتهٔ مرزی متن: متن استاندارد عبارت «کمتر از 30 %» برای بالاست و «بیشتر از 30 %» برای شالودهٔ صلب را به‌کار برده است (دقیقاً روی 30.0 % سکوت دارد).",
          "زیربند مرتبط 7.5.8: در شیب بالای 30 %، تراورس یا ریل باید از طریق نشیمنگاه‌های ویژه (نه اتصال مستقیم) محکم به شالوده مهار شود و هیچ نقطهٔ مهاری آب را راه ندهد."
        ]
      },
      GB19402_8_2_5_T7: {
        "title": "بند 8.2.5 پایداری واگن زیر بار باد — جدول 7",
        "summary": "پایداری واگن پُر و خالی (نسبت گشتاورهای پایدارکننده به واژگون‌کننده) را مطابق جدول 7 بررسی می‌کند: >= 2.0 در باد بهره‌برداری و >= 1.4 در ایستگاه بدون محافظ باد (بند 3.6.6).",
        "scope": "واگن‌های مسافربری فونیکولار در هر دو حالت پُر و خالی (بند 8.2.5).",
        "body": [
          "پایداری واگن باید در شرایط مختلف باد، هم در حالت کاملاً پُر و هم در حالت خالی بررسی شود. ضریب ایمنی پایداری — مجموع همهٔ گشتاورهای پایدارکننده تقسیم بر مجموع همهٔ گشتاورهای واژگون‌کننده — باید با جدول 7 مطابقت داشته باشد:"
        ],
        "tables": [
          {
            "caption": "جدول 7 — ضرایب ایمنی پایداری زیر بار باد",
            "headers": [
              "وضعیت باد",
              "ضریب ایمنی پایداری"
            ],
            "rows": [
              [
                "بیشینهٔ باد در حال بهره‌برداری (بند 3.6.6)",
                "≥ 2.0"
              ],
              [
                "بیشینهٔ باد (بند 3.6.6) هنگام قرارگیری واگن در ساختمان ایستگاه بدون محافظ باد",
                "≥ 1.4"
              ]
            ]
          }
        ],
        "conditions": [
          "ارجاع‌های متقابل: فشار باد و ضرایب شکل مطابق بند 3.6.6 (3.6.6.1 و جدول 2)؛ پایداری بار چرخ هنگام عمل ترمز ریلی مطابق بند 8.2.5.1 معادلهٔ (11)."
        ]
      },
      GB19402_8_6_2: {
        "title": "بند 8.6.2 عمل‌کردن خودکار ترمز ریلی",
        "summary": "عمل‌کردن خودکار ترمز ریلی را در پارگی کابل کشنده، اضافه‌سرعت 25 % یا افت کشش کابل در محل شاسی به نصف بیشینه یا کمتر از 5 kN الزامی می‌کند.",
        "scope": "ترمزهای ریلی واگن (بخش 8.6).",
        "body": [
          "ترمز ریلی باید در صورت وقوع هر یک از حالات زیر به‌طور خودکار عمل کند:"
        ],
        "conditions": [
          "1) کابل کشنده پاره شود؛",
          "2) اضافه‌سرعت به 25 % برسد؛",
          "3) کشش کابل کشنده در محل شاسی (running gear) به نصف مقدار بیشینهٔ خود برسد یا به زیر 5 kN بیفتد.",
          "ارجاع متقابل: عدم تحریک در ترمزگیری 1.5 m/s² محرک مطابق 4.2.4؛ شرط‌های معافیت ترمز ریلی (شیب متوسط < 10 %، حلقه بسته، ضریب ایمنی ≥ 6، بازرسی مغناطیسی و گیره) مطابق 8.6.1."
        ]
      },
      TSG_S7005_2_5: {
        "title": "پیوست 2، بخش II، بند 2.5 ترمزها (آزمون نوعی بی‌باری)",
        "summary": "آزمون نوعی در بیشینهٔ سرعت نامی (هر ترمز 3 بار): شتاب کاهندهٔ ترمز اضطراری فونیکولار <= 1.5 m/s² (مبنای ارجاع بندهای 3.1.5 نامتقارن سربالایی و 4.5 بار کامل).",
        "scope": "پیوست 2 (دستگاه‌های محرک و برگشت)، بخش II، ردیف 13 — آزمون بی‌باری (و مورد ارجاع «مشابه 2.5» در 3.1.5 سربالایی پُر و 4.5 بار کامل).",
        "body": [
          "آزمون‌های ترمز ایمنی و ترمز اضطراری باید انجام شوند:"
        ],
        "conditions": [
          "(1) تله‌کابین‌های گردشی مسافربری: شتاب کاهندهٔ ترمز اضطراری ≤ 1.5 m/s²؛",
          "(2) تله‌کابین‌های دوکابلهٔ رفت‌وبرگشتی: شتاب کاهندهٔ ترمز ایمنی و اضطراری در بازهٔ (0.5 تا 2) m/s²؛",
          "(3) فونیکولارهای مسافربری: شتاب کاهندهٔ ترمز اضطراری ≤ 1.5 m/s².",
          "روش آزمون: اجرا در بیشینهٔ سرعت نامی؛ تکرار هر یک از آزمون‌های ترمز ایمنی و اضطراری 3 بار؛ اندازه‌گیری ولتاژ (ولتمتر)، جریان شروع (آمپرمتر)، مسافت توقف (متر نواری) و زمان توقف (کرنومتر)."
        ]
      },
      TSG_S7005_3_2_5: {
        "title": "پیوست 2، بخش II، بند 3.2.5 ترمزها (آزمون بار نامتقارن سرازیری پُر)",
        "summary": "آزمون نامتقارن سرازیری پُر / سربالایی خالی: توقف مستقل هر ترمز، شتاب کاهندهٔ اضطراری فونیکولار <= 1.5 m/s² و شتاب کاهندهٔ متوسط >= 0.5 m/s².",
        "scope": "پیوست 2 (دستگاه‌های محرک و برگشت)، بخش II، ردیف 23 — بخش 3.2 آزمون بار نامتقارن (سرازیری پُر، سربالایی خالی).",
        "body": [
          "آزمون‌های ترمز ایمنی و ترمز اضطراری باید انجام شوند و ترمز سرویس و ترمز اضطراری هر یک به‌تنهایی بتوانند سامانه را به‌طور مؤثر متوقف کنند:"
        ],
        "conditions": [
          "(1) تله‌کابین‌های تک‌کابلهٔ گردشی: شتاب کاهندهٔ متوسط ترمز اضطراری ≤ 1.5 m/s²؛",
          "(2) تله‌کابین‌های دوکابلهٔ رفت‌وبرگشتی: شتاب کاهندهٔ ترمز ≤ 2 m/s²؛",
          "(3) فونیکولارهای مسافربری: شتاب کاهندهٔ ترمز اضطراری ≤ 1.5 m/s²؛",
          "(4) تله‌کابین‌های گیره‌ثابت: شتاب کاهندهٔ متوسط ترمز ≥ 0.3 m/s²؛",
          "(5) سایر انواع سامانه (از جمله فونیکولار مسافربری): شتاب کاهندهٔ متوسط ترمز ≥ 0.5 m/s².",
          "روش آزمون: (1) اجرا در بیشینهٔ سرعت نامی و انجام 3 آزمون ترمز ایمنی و 3 آزمون ترمز اضطراری (اندازه‌گیری ولتاژ، جریان شروع، مسافت و زمان توقف)؛ (2) سپس از مدار خارج‌کردن یا آزادسازی نوبتی ترمز سرویس و ترمز اضطراری و انجام 3 آزمون توقف با عملکرد مستقل هر ترمز به‌تنهایی."
        ]
      },
      IEC_60034_1: {
        "title": "IEC 60034-1 — ماشین‌های الکتریکی دوار: رتبه‌بندی و کارکرد"
      },
      EN12385_4_T9: {
        "title": "جدول 9 (کلاس 6×36) و پیوست A — کابل‌های رشته‌ای بالابری عمومی",
        "summary": "جرم طولی تقریبی و حداقل نیروی گسیختگی کابل‌های کلاس 6×36 (K_1 = 0.330 الیافی، K_2 = 0.356 فولادی) و رابطهٔ پیوست A یعنی F_min = K·d²·R_r ÷ 1000 را ارائه می‌دهد.",
        "scope": "سیم‌بکسل‌های رشته‌ای بالابری عمومی (BS EN 12385-4:2002؛ مرجع کابل کشش یا مقایسهٔ کاتالوگ، نه گواهی کابل کشندهٔ EN 12385-8).",
        "body": [
          "جدول 9 مقادیر آگاهی‌بخش جرم واحد طول و حداقل نیروی گسیختگی کلاس 6×36 (6 رشتهٔ بیرونی، 1 لایه رشته، 29 تا 57 مفتول در هر رشته) را ارائه می‌دهد و پیوست A فرمول محاسبهٔ حداقل نیروی گسیختگی را تعریف می‌کند:"
        ],
        "equations": [
          {
            "expr": "F_min = (K · d² · R_r) ÷ 1000   (2 mm ≤ d ≤ 60 mm)",
            "num": "A.1"
          }
        ],
        "symbols": [
          {
            "sym": "F_min",
            "def": "حداقل نیروی گسیختگی",
            "unit": "kN"
          },
          {
            "sym": "d",
            "def": "قطر اسمی سیم‌بکسل",
            "unit": "mm"
          },
          {
            "sym": "R_r",
            "def": "گرید مقاومت سیم‌بکسل (مانند 1770، 1960، 2160)",
            "unit": "N/mm² (MPa)"
          },
          {
            "sym": "K",
            "def": "ضریب تجربی نیروی گسیختگی (کلاس 6×36: الیافی K_1 = 0.330؛ فولادی K_2 = 0.356)",
            "unit": "—"
          }
        ],
        "tables": [
          {
            "caption": "مقادیر منتخب کلاس 6×36 گرید 1960 — BS EN 12385-4 جدول 9",
            "headers": [
              "قطر d (mm)",
              "جرم FC / IWRC (kg/100 m)",
              "F_min الیافی (kN)",
              "F_min فولادی (kN)"
            ],
            "rows": [
              [
                "18",
                "119 / 133",
                "210",
                "226"
              ],
              [
                "22",
                "178 / 198",
                "313",
                "338"
              ],
              [
                "24",
                "211 / 236",
                "373",
                "402"
              ],
              [
                "26",
                "248 / 276",
                "437",
                "472"
              ],
              [
                "28",
                "288 / 321",
                "507",
                "547"
              ],
              [
                "32",
                "376 / 419",
                "662",
                "715"
              ],
              [
                "36",
                "476 / 530",
                "838",
                "904"
              ]
            ]
          }
        ],
        "conditions": [
          "ضرایب جرم طولی (آگاهی‌بخش): W_1 = 0.367 (FC) و W_2 = 0.409 (IWRC). ضرایب سطح مقطع فلزی: C_1 = 0.393 (FC) و C_2 = 0.460 (IWRC).",
          "تفاوت کابلی: کابل کشندهٔ فونیکولار تابع EN 12385-8 است (نه EN 12385-4) و در بند 5.5 آن مفتول‌های مغزی فولادی غیرباربر محسوب می‌شوند."
        ]
      },
      EN12929_1_5_2: {
        "title": "بند 5.2 مسیر خط فونیکولارها (5.2.1 تا 5.2.4)",
        "summary": "الزام‌های هندسی خط فونیکولار: شتاب عرضی <= 0.65 m/s² (یا 1.0 m/s² با جرک <= 0.8 m/s³)، شیب طولی کف واگن +/- 0.20 rad و طول دوراهی برای جلوگیری از برخورد.",
        "scope": "طراحی مسیر افقی و پروفیل طولی فونیکولارها.",
        "body": [
          "5.2.1 در تعیین مسیر فونیکولار باید شتاب عرضی وارد بر مسافران، اتکای ایمن کابل روی رولرها، هدایت ایمن واگن‌ها روی ریل (با لحاظ کاهش بار چرخ)، نیروی ترمز و عملکرد ایمن ترمز ریلی و مشخصات واگن‌ها لحاظ شوند."
        ],
        "conditions": [
          "5.2.2 شتاب عرضی: به‌طور معمول ≤ 0.65 m/s²؛ با قوس اتصال محدودکنندهٔ جرک به حداکثر 0.8 m/s³ تا 1.0 m/s² مجاز است. بَرو (قوس‌تراز) مجاز است به شرط آنکه هدایت واگن و کارایی ترمز ریلی مختل نشود.",
          "5.2.3 شیب کف واگن: شیب مسیر طوری انتخاب شود که انحراف طولی کف واگن نسبت به افق حداکثر ±0.20 rad باشد.",
          "5.2.4 طول دوراهی (passing loop): باید طوری تعیین شود که هنگام عمل ترمز ریلی در پارگی کابل کشنده یا شکست سرکابل، برخوردی میان واگن‌ها رخ ندهد (برای تحریک روی واگن پایین‌رونده و بالارونده با لحاظ بدترین موقعیت، زمان واکنش، مسافت توقف/حرکت آزاد و نیروی کابل تعادل)."
        ]
      },
      EN12929_1_5_2_3: {
        "title": "بند 5.2.3 انحراف طولی کف واگن فونیکولار",
        "summary": "الزام می‌کند شیب مسیر طوری انتخاب شود که انحراف طولی واقعی کف واگن نسبت به افق حداکثر ±0.20 rad باشد.",
        "scope": "پروفیل طولی خط و آسایش/ایمنی واگن فونیکولار.",
        "body": [
          "به‌دلایل ایمنی و آسایش در طول سفر، شیب مسیر باید طوری انتخاب شود که انحراف طولی واقعی کف واگن نسبت به افق حداکثر ±0.20 rad تغییر کند."
        ],
        "conditions": [
          "بند والد 5.2 همچنین شتاب عرضی (5.2.2) و طول دوراهی (5.2.4) را پوشش می‌دهد."
        ]
      },
      EN12929_1_10_2_1: {
        "title": "بند 10.2.1 سامانه‌های ترمز — استقلال و عمل مستقیم روی فلکهٔ محرک",
        "summary": "الزام توقف در بدترین شرایط بار و چسبندگی با حداقل دو سامانهٔ ترمز مستقل در ایستگاه محرک، به‌طوری که ترمز نهایی به‌طور خودکار جایگزین دیگری شده و مستقیم روی فلکهٔ محرک عمل کند.",
        "scope": "فونیکولارها و تله‌کابین‌ها.",
        "body": [
          "باید امکان متوقف‌کردن واگن‌ها در هر لحظه تحت نامساعدترین شرایط بارگذاری و چسبندگی بهره‌برداری با کوتاه‌ترین مسافت توقفِ لازم برای ایمنی وجود داشته باشد.",
          "جز در تأسیساتی که ترمز ایمن واگن مستقل از کابل متحرک تضمین می‌شود، باید حداقل دو سامانهٔ ترمز مستقل در ایستگاه محرک وجود داشته باشد."
        ],
        "conditions": [
          "الزام‌های قطعی سامانهٔ ترمز نهایی (ایمنی):",
          "1) در صورت ناکافی‌شدن کارایی سامانهٔ دیگر، به‌طور خودکار جایگزین آن شود؛",
          "2) مستقیماً روی فلکهٔ محرک عمل کند."
        ]
      },
      EN12929_1_10_2_4: {
        "title": "بند 10.2.4 سامانه‌های ترمز — نگهداری ساکن و محدودیت شتاب کاهنده",
        "summary": "الزام توقف و نگهداری ساکن توسط هر سامانهٔ ترمز در بدترین بارگذاری و جلوگیری از شتاب‌های کاهندهٔ خطرناک (با ارجاع به EN 13223).",
        "scope": "همهٔ سامانه‌های ترمز فونیکولارها و تله‌کابین‌ها.",
        "body": [
          "تمام سامانه‌های ترمز باید قادر باشند تأسیسات را در نامساعدترین شرایط بارگذاری بهره‌برداری متوقف کرده و در حالت سکون نگه دارند.",
          "از شتاب‌های کاهنده‌ای که برای افراد خطر ایجاد کرده یا رفتار صحیح کابل‌ها، واگن‌ها یا سایر اجزا را مختل می‌کنند، باید با تدابیر مناسب جلوگیری شود."
        ],
        "conditions": [
          "ارجاع متقابل: برای مقادیر عددی شتاب کاهنده به EN 13223 ارجاع شده است (فایل EN 13223 در PDFهای پروژه موجود نیست).",
          "ریسک باقی‌مانده: هنگام توقف ناشی از ترمز روی واگن، ممکن است شتاب‌های کاهندهٔ بزرگ‌تری رخ دهد که ریسک باقی‌مانده به شمار می‌رود."
        ]
      },
      EN12930_6_3: {
        "title": "بند 6.3 نحوهٔ ارائهٔ محاسبات",
        "summary": "اسناد محاسباتی شفاف و خودکفا با ذکر منشأ، تاریخ، نسخهٔ نرم‌افزار، شرح مدل/روش/فرض‌ها، تعریف نمادها و ارتباط ورودی‌ها با خروجی‌ها را الزامی می‌کند.",
        "scope": "تمام مستندات محاسباتی تأسیسات کابلی.",
        "body": [
          "اسناد محاسباتی باید شفاف و بدون نیاز به اطلاعات تکمیلی کاملاً قابل فهم باشند و منشأ و تاریخ تهیهٔ آن‌ها ذکر شود.",
          "نتایج محاسبات رایانه‌ای باید همراه با برگه‌ای شامل شرح مدل محاسباتی، روش‌ها، فرض‌ها، نمادها و اختصارات و نسخهٔ برنامه باشند و ارتباط ورودی‌ها و خروجی‌ها مشخص شود."
        ],
        "conditions": []
      },
      EN12930_6_5_4: {
        "title": "بند 6.5.4 بارهای ناشی از باد",
        "summary": "معادلهٔ (1) F_w = q×c_f×A_ref، حداقل فشار باد q >= 0.25 kN/m² (بهره‌برداری) و 1.20 kN/m² (خارج از بهره‌برداری) و ضریب کاهش دهانهٔ معادلهٔ (2) q_red = β×q را تعریف می‌کند.",
        "scope": "بار باد روی کابل‌ها، واگن‌ها و تأسیسات کابلی (قاعدهٔ عمومی EN 12930).",
        "body": [
          "نیروی برآیند باد عموماً مطابق EN 1991-1-4 با معادلهٔ (1) محاسبه می‌شود. چنانچه استانداردهای بخشی دیگر قاعدهٔ متفاوتی نداشته باشند، مقادیر حداقل فشار دینامیکی زیر اعمال می‌شوند:"
        ],
        "equations": [
          {
            "expr": "F_w = q × c_f × A_ref",
            "num": "(1)"
          },
          {
            "expr": "q_red = β × q   (خارج از بهره‌برداری در طول مایل دهانه l*)",
            "num": "(2)"
          }
        ],
        "symbols": [
          {
            "sym": "q",
            "def": "فشار دینامیکی باد",
            "unit": "kN/m²"
          },
          {
            "sym": "c_f",
            "def": "ضریب نیرو",
            "unit": "—"
          },
          {
            "sym": "A_ref",
            "def": "سطح مرجع متناظر با c_f",
            "unit": "m²"
          },
          {
            "sym": "β",
            "def": "ضریب کاهش دهانه (1.00 در l* = 0 m؛ 0.65 در l* = 600 m؛ 0.50 در l* ≥ 2000 m؛ درون‌یابی خطی)",
            "unit": "—"
          }
        ],
        "conditions": [
          "a) در حال بهره‌برداری: حداقل فشار دینامیکی q = 0.25 kN/m² (در خطوط خاص ممکن است مقدار بالاتر لازم باشد).",
          "b) خارج از بهره‌برداری: حداقل فشار دینامیکی q = 1.20 kN/m² مگر آنکه شرایط محلی یا مقررات ملی مقدار دیگری تعیین کنند.",
          "c) کاهش دهانه‌ای خارج از بهره‌برداری: معادلهٔ (2) به‌صورت یکنواخت در طول مایل l* اعمال می‌شود. نکته: برای واگن‌ها، BS EN 13796-1 §6.2.3(a) مقدار 1.20 kN/m² بدون کاهش را مقرر می‌کند.",
          "ارجاع متقابل: انحراف جانبی کابل‌ها مطابق EN 12929-1."
        ]
      },
      EN12930_6_5_5_2: {
        "title": "بند 6.5.5.2 آثار ناشی از یخ روی سیم‌بکسل‌ها",
        "summary": "لحاظ بار یخ روی کابل‌ها را الزامی می‌کند مگر در شرایط اقلیمی به‌ویژه مساعد که بخش‌های مختلف خط باید جداگانه بررسی شوند.",
        "scope": "سیم‌بکسل‌های تأسیسات کابلی.",
        "body": [
          "آثار ناشی از یخ روی سیم‌بکسل‌ها باید در محاسبات لحاظ شوند، مگر آنکه شرایط اقلیمی به‌ویژه مساعدی برقرار باشد که در این صورت بخش‌های مختلف خط باید حسب نیاز جداگانه بررسی شوند."
        ],
        "conditions": [
          "ارجاع متقابل: مقدار عددی بار یخ روی کابل در بند 6.5.5.3 و ترکیب آن با باد در بند 7.2.4 تعریف شده‌اند."
        ]
      },
      EN12930_6_5_5_3: {
        "title": "بند 6.5.5.3 مقدار بار یخ روی سیم‌بکسل",
        "summary": "چگالی یخ 600 kg/m³ با ضخامت 20 mm برای d <= 10 mm (11.1 N/m) تا 25 mm برای d >= 100 mm (57.8 N/m) با درون‌یابی خطی را در صورت نبود امکان یخ‌زدایی به‌موقع مفروض می‌دارد.",
        "scope": "سیم‌بکسل‌هایی که لایهٔ یخ آن‌ها با حرکت یا راه‌اندازی به‌موقع قابل زدودن نیست.",
        "body": [
          "در صورتی که لایهٔ یخ روی کابل را نتوان با حرکت‌دادن یا راندن کابل به موقع زدود، بار یخ روی کابل باید لحاظ شود.",
          "در نبود نظر کارشناسی متفاوت، لایهٔ یخی با چگالی 600 kg/m³ و ضخامت 20 mm برای قطر اسمی ≤ 10 mm (معادل 11.1 N/m) و ضخامت 25 mm برای قطر اسمی ≥ 100 mm (معادل 57.8 N/m) با درون‌یابی خطی برای اقطار میانی فرض می‌شود."
        ],
        "tables": [
          {
            "caption": "مقادیر مبنای بار یخ کابل — BS EN 12930 بند 6.5.5.3 (چگالی 600 kg/m³)",
            "headers": [
              "قطر اسمی کابل d",
              "ضخامت یخ",
              "بار خطی یخ"
            ],
            "rows": [
              [
                "d ≤ 10 mm",
                "20 mm",
                "11.1 N/m"
              ],
              [
                "10 mm < d < 100 mm",
                "درون‌یابی خطی",
                "درون‌یابی خطی (11.1 تا 57.8 N/m)"
              ],
              [
                "d ≥ 100 mm",
                "25 mm",
                "57.8 N/m"
              ]
            ]
          }
        ],
        "conditions": [
          "تعدیل اقلیمی محلی: در صورت اقتضای اقلیم محلی ضخامت یا چگالی بیشتر فرض می‌شود و در شرایط اقلیمی مساعد مقادیر کمتر نیز مجاز است."
        ]
      },
      EN12930_7_1_2: {
        "title": "بند 7.1.2 عوامل مؤثر در محاسبهٔ کشش سیم‌بکسل‌ها",
        "summary": "هفت عامل الزامی (a) تا (g) را برمی‌شمارد: اصطکاک کشش‌دهنده/عدم‌دقت وزنه تعادل (±3 %)، بازهٔ تنظیم، افت روغن هیدرولیک، اصطکاک تکیه‌گاه و انحراف در هر دو جهت، تجهیزات متصل، دما و باد/یخ (> ±3 %).",
        "scope": "محاسبهٔ نیروهای کشش سیم‌بکسل در همهٔ تأسیسات کابلی.",
        "body": [
          "در محاسبهٔ نیروهای کشش در سیم‌بکسل‌ها، موارد زیر به‌طور خاص باید لحاظ شوند:"
        ],
        "conditions": [
          "a) مقاومت اصطکاکی سامانهٔ کشش‌دهنده و عدم دقت جرم وزنهٔ تعادل (چنانچه اثر ترکیبی آن‌ها بدون اینرسی وزنه بیش از ±3 % نباشد، قابل صرف‌نظر است).",
          "b) بازهٔ کاری کشش‌دهنده‌های کنترل‌شده در صورتی که اثر آن بر کشش کابل بیش از ±3 % باشد.",
          "c) خرابی یا افت کامل روغن در سامانهٔ هیدرولیک کشش‌دهندهٔ کنترل‌شده.",
          "d) مقاومت اصطکاکی روی تکیه‌گاه‌های کابل و اجزای انحراف کابل که کابل روی آن‌ها حرکت می‌کند، در هر دو جهت حرکت.",
          "e) توان مورد نیاز تجهیزات مکانیکی که توسط کابل به حرکت درمی‌آیند.",
          "f) اثر تغییرات دمای محیط (بند 7.1.3: حداقل ΔT = 60 °C عمومی، یا 30 °C با تجهیزات تنظیم کشش/کورس).",
          "g) آثار اضافی مانند باد و یخ در صورتی که اثر آن‌ها بر کشش کابل بیش از ±3 % باشد (بند 7.2.4)."
        ]
      },
      EN12930_7_2_1: {
        "title": "بند 7.2.1 وزن خود و بارهای بهره‌برداری",
        "summary": "وزن خود اجزا را از اطلاعات سازنده (با رواداری ±3 % در تله‌کابین) و جرم متوسط هر نفر را 75 kg (و با تجهیزات ورزش زمستانی / تله‌اسکی 80 kg) مقرر می‌کند.",
        "scope": "محاسبهٔ پروفیل طولی و سیم‌بکسل.",
        "body": [
          "a) وزن خود سیم‌بکسل‌ها و واگن‌ها از اطلاعات تأمین‌کنندگان گرفته می‌شود. در تله‌کابین‌ها صحت اطلاعات پیش از بهره‌برداری بررسی می‌شود و در صورت اختلاف بیش از ±3 % محاسبات تکرار می‌گردد.",
          "b) جرم متوسط هر شخص 75 kg فرض می‌شود؛ برای تأسیساتی که افراد را همراه با تجهیزات ورزش زمستانی جابه‌جا می‌کنند و نیز تله‌اسکی‌ها، 80 kg فرض می‌شود."
        ],
        "conditions": [
          "ارجاع متقابل (6.5.2): جرم مسافر برای طراحی سازه‌ای واگن مطابق BS EN 13796-1 است."
        ]
      },
      EN12930_7_2_4: {
        "title": "بند 7.2.4 آثار هم‌زمان باد و یخ",
        "summary": "دو ترکیب بهره‌برداری (100 % باد + 40 % یخ؛ 80 % باد + 100 % یخ) و دو ترکیب خارج از بهره‌برداری (65 % باد + 40 % یخ؛ 40 % باد + 100 % یخ) را تعریف می‌کند.",
        "scope": "ترکیب هم‌زمان باد (6.5.4) و یخ روی کابل (6.5.5.3).",
        "body": [
          "حالت‌های زیر با اثر هم‌زمان باد و یخ باید فرض شوند:"
        ],
        "tables": [
          {
            "caption": "ترکیب‌های هم‌زمان باد و یخ — BS EN 12930 بند 7.2.4",
            "headers": [
              "وضعیت",
              "حالت",
              "نیروی باد (6.5.4)",
              "بار یخ (6.5.5.3)"
            ],
            "rows": [
              [
                "a) در حال بهره‌برداری",
                "حالت 1",
                "100 %",
                "40 %"
              ],
              [
                "a) در حال بهره‌برداری",
                "حالت 2",
                "80 %",
                "100 %"
              ],
              [
                "b) خارج از بهره‌برداری",
                "حالت 1",
                "65 %",
                "40 %"
              ],
              [
                "b) خارج از بهره‌برداری",
                "حالت 2",
                "40 %",
                "100 %"
              ]
            ]
          }
        ],
        "conditions": [
          "ارجاع‌های متقابل: نیروی باد مطابق 6.5.4؛ بار یخ مطابق 6.5.5.3؛ ضریب ایمنی کابل کشنده در حالت خارج از بهره‌برداری مطابق 7.5.2(g) (≥ 2.25)."
        ]
      },
      EN12930_7_5_1: {
        "title": "بند 7.5.1 کابل‌های کشنده و تعادل — نیروهای کشش و خیز",
        "summary": "محاسبهٔ نیروهای کشش و خیز کابل‌های کشنده و تعادل را برای نامساعدترین بارها و موقعیت‌های بارگذاری با بارهای منفرد الزامی می‌کند.",
        "scope": "کابل‌های کشنده و تعادل.",
        "body": [
          "محاسبات باید با لحاظ نامساعدترین بارها و نامساعدترین موقعیت‌های بار با بارهای منفرد انجام شوند."
        ],
        "conditions": [
          "تله‌کابین‌های یک‌طرفه: در صورت پیش‌بینی بهره‌برداری با کابل کشندهٔ خالی، حتی در یک دهانه، باید این حالت لحاظ شود."
        ]
      },
      EN12930_7_5_2_H: {
        "title": "بند 7.5.2(h) فلکه‌های محرک چندشیاره",
        "summary": "بررسی ایمنی کابل در فلکه‌های محرک چندشیاره با لحاظ اختلاف قطر شیارها و 1.3 برابر حداقل ضریب اصطکاک لازم (حد 2.5) را بیان می‌کند.",
        "scope": "تأسیسات دارای فلکه‌های محرک چندشیاره.",
        "body": [
          "h) در مورد فلکه‌های محرک چندشیاره، ایمنی کابل با لحاظ کشش‌های اضافی ناشی از اختلاف قطر شیارها و محاسبه با 1.3 برابر حداقل ضریب اصطکاک لازم، باید مقدار 2.5 را برآورده سازد."
        ],
        "conditions": [
          "نکتهٔ متنی نسخهٔ انگلیسی: در چاپ رسمی انگلیسی BS EN 12930:2015 (ص 18) عبارت \"shall not exceed the value 2,5\" آمده است؛ در طراحی چندشیاره باید کنترل تخصصی انجام شود."
        ]
      },
      EN12930_9_2_1: {
        "title": "بند 9.2 توان پیوسته در بهره‌برداری غیرپیوسته (9.2.1 و 9.2.2)",
        "summary": "توان پیوستهٔ فونیکولار را از مقدار مؤثر (RMS) نمودار زمان-نیروی مماسی چرخهٔ کامل (با شتاب 9.4) تعیین کرده و کفایت گشتاور/توان/جریان اوج را با لحاظ ارتفاع و دما بررسی می‌کند.",
        "scope": "فونیکولارها، تله‌کابین‌های رفت‌وبرگشتی و پالسی (یادداشت زیر بند 9.2.2).",
        "body": [
          "9.2.1 در تأسیساتی با تغییرات سرعت برنامه‌ریزی‌شده یا کارکرد غیرپیوسته، توان پیوسته برای هر حالت بارگذاری از نمودار زمان-نیروی مماسی یک چرخهٔ کامل سفر (با لحاظ تغییرات نیروی مماسی ناشی از شتاب‌گیری/ترمزگیری بند 9.4) و محاسبهٔ مقدار مؤثر (RMS) به‌دست می‌آید.",
          "9.2.2 با در نظر گرفتن ارتفاع از سطح دریا و دمای محل نصب، باید کفایت مقادیر مجاز سامانهٔ محرکه (گشتاور اوج، توان اوج، بار جریان) علاوه بر توان پیوسته 9.2.1 برای مقادیر حدی نمودار تأیید شود (ارجاع به EN 13223 و EN 13243 — در PDFهای پروژه موجود نیستند)."
        ],
        "conditions": [
          "یادداشت (NOTE): روش محاسبهٔ بند 9.2 به‌طور کلی برای فونیکولارها، تله‌کابین‌های رفت‌وبرگشتی و تله‌کابین‌های پالسی کاربرد دارد."
        ]
      },
      EN13107_7_3_3_7: {
        "title": "بند 7.3.3.7 بارهای باد روی واگن‌ها و سازه‌ها",
        "summary": "باد بهره‌برداری و خارج از بهره‌برداری را به‌صورت افقی و عمود بر محور خط در مرکز ثقل سطوح جانبی واگن (با لحاظ افزایش سطح از برف/یخ) اعمال می‌کند.",
        "scope": "واگن‌های پُر و خالی، ایستگاه‌ها، پل‌ها و سازه‌های مشابه.",
        "body": [
          "بارهای باد شامل باد «در حال بهره‌برداری» و «خارج از بهره‌برداری» روی واگن‌های پُر و خالی، ایستگاه‌ها، پل‌ها و سازه‌های مشابه هستند و هرگونه افزایش سطح مرجع بر اثر تجمع برف یا یخ باید لحاظ شود.",
          "در مهم‌ترین حالت‌های بارگذاری، نیروی باد روی واگن‌ها به‌صورت افقی و عمود بر محور خط و در مرکز ثقل سطوح جانبی مربوط وارد می‌شود."
        ],
        "conditions": [
          "a)، c)، d) مقدار مشخصهٔ نیروی کل باد F_w و حداقل فشار دینامیکی در بهره‌برداری و خارج از بهره‌برداری مطابق 7.2.3.7 است.",
          "b) ضرایب آیرودینامیکی c_f برای ایستگاه‌ها/پل‌ها مطابق EN 1991-1-4 و برای واگن‌ها مطابق EN 13796-1 است.",
          "e) در ترکیب باد و یخ، شرایط اقلیمی محلی لحاظ می‌شود (پاورقی a جدول 1)."
        ]
      },
      EN13107_7_3_3_8: {
        "title": "بند 7.3.3.8 بارهای برف",
        "summary": "بار برف روی ایستگاه‌ها، پل‌ها و واگن‌های بدون پناهگاه خارج از سرویس (EN 1991-1-3 با احتمال تجاوز سالانه 0.02)، خزش/لغزش برف و معادلهٔ (3) q_k = b·ρ (ρ = 4 kN/m³) را بیان می‌کند.",
        "scope": "ایستگاه‌ها، پل‌ها، واگن‌های بدون پناهگاه خارج از سرویس و سکوهای کار باریک.",
        "body": [
          "بارهای برف باید برای ایستگاه‌ها، پل‌ها و واگن‌هایی که هنگام خارج از سرویس پناهگاه ندارند، و نیز نیروهای ناشی از خزش و لغزش برف روی سازه‌ها لحاظ شوند."
        ],
        "equations": [
          {
            "expr": "q_k = b · ρ   (سکوهای کار و گذرگاه‌های باریک)",
            "num": "(3)"
          }
        ],
        "symbols": [
          {
            "sym": "q_k",
            "def": "بار مشخصهٔ برف روی سکو/گذرگاه باریک",
            "unit": "kN/m² (یا kN/m)"
          },
          {
            "sym": "b",
            "def": "عرض سکو",
            "unit": "m"
          },
          {
            "sym": "ρ",
            "def": "وزن مخصوص برف (برابر 4 kN/m³)",
            "unit": "kN/m³"
          }
        ],
        "conditions": [
          "a) مقدار مشخصهٔ برف بر مبنای احتمال تجاوز سالانهٔ 0.02 مطابق EN 1991-1-3، نقشه‌های ملی برف، شرایط محلی و/یا نظر کارشناسی تعیین می‌شود.",
          "b) بارهای خزش و لغزش برف با نظر کارشناسی مشخص می‌شوند."
        ]
      },
      EN13796_1_6_2_16: {
        "title": "بند 6.2.16 آثار برف و یخ‌زدگی روی واگن‌ها",
        "summary": "تعیین بار برف و یخ‌زدگی را به EN 12930 ارجاع می‌دهد (افزایش بار واگن و سطح بادگیر) و تصریح می‌کند اگر در طراحی واگن لحاظ نشده باشد باید در دفترچهٔ بهره‌برداری ذکر شود.",
        "scope": "واگن‌ها و کابین‌های تأسیسات کابلی.",
        "body": [
          "آثار برف و یخ‌زدگی باید مطابق EN 12930 تعیین شوند."
        ],
        "conditions": [
          "a) آثار محتمل روی واگن: (1) افزایش بار واگن؛ (2) افزایش سطح در معرض باد.",
          "b) الزام افشا در صورت حذف: اگر بارهای برف و یخ‌زدگی در ابعاددهی واگن لحاظ نشوند، این موضوع باید در دستورالعمل بهره‌برداری (operating manual) ذکر شود."
        ]
      },
      EN13796_1_6_2_19: {
        "title": "بند 6.2.19 نیروی عرضی عمود بر مسیر (F_Y)",
        "summary": "نیروی عرضی F_Y را متشکل از شتاب عرضی (حداقل 0.10 g در قوس‌ها و دوراهی مگر اثبات مقدار کمتر)، نیروهای هدایت کابل و بار باد (بند 6.2.3) تعیین می‌کند.",
        "scope": "واگن‌های فونیکولار.",
        "body": [
          "نیروی عرضی عمود بر مسیر فونیکولار (F_Y) باید شامل شتاب عرضی، نیروهای ناشی از هدایت‌کننده‌های کابل و بار باد (مطابق 6.2.3) با لحاظ نیروهای نوسان عرضی باشد."
        ],
        "conditions": [
          "حداقل شتاب عرضی: حداقل 0.10 g در بهره‌برداری (به‌ویژه در ورود و خروج دوراهی و در قوس‌ها)؛ مقادیر کمتر تنها در صورت اثبات با اندازه‌گیری یا محاسبه مجازند.",
          "نیروهای هدایت کابل: انحراف افقی کابل روی رولرها در سوزن‌ها و قوس‌ها با نامساعدترین عوامل هندسی و بیشترین تغییرات دینامیکی مجاز کشش کابل محاسبه می‌شود."
        ]
      },
      EN13796_1_9_3: {
        "title": "بند 9.3 حداقل بار چرخ هنگام عمل ترمز روی واگن",
        "summary": "الزام می‌کند در نامساعدترین حالت پایداری هنگام درگیری ترمز واگن، بار روی هر چرخ از 20 % مقدار معادلهٔ (8) یعنی (1/n)·m·g·cos(α) کمتر نشود، مگر آنکه از خروج از ریل جلوگیری شود.",
        "scope": "شاسی واگن‌های فونیکولار.",
        "body": [
          "اگر ترمز روی واگن در نامساعدترین حالت پایداری (حد سرعت باد بهره‌برداری، بار، شتاب کاهندهٔ ترمز، شیب مسیر، حرکت در قوس) درگیر شود، بار روی یک چرخ نباید کمتر از 20 % مقدار معادلهٔ (8) باشد:"
        ],
        "equations": [
          {
            "expr": "F_wheel,min ≥ 0.20 × (1 / n) × m × g × cos(α)",
            "num": "(8)"
          }
        ],
        "symbols": [
          {
            "sym": "n",
            "def": "تعداد چرخ‌های هر واگن",
            "unit": "—"
          },
          {
            "sym": "m",
            "def": "جرم واگن در حالت خالی یا پُر",
            "unit": "kg"
          },
          {
            "sym": "g",
            "def": "شتاب گرانش",
            "unit": "m/s²"
          },
          {
            "sym": "α",
            "def": "شیب مسیر",
            "unit": "rad یا °"
          }
        ],
        "conditions": [
          "استثنا: عدول از این الزام تنها در صورتی ممکن است که از خروج شاسی از ریل جلوگیری شود."
        ]
      },
      GB19402_3_6_8_1: {
        "title": "بندهای 3.6.8.1 و 3.6.8.2 بار برف بر حسب ارتفاع",
        "summary": "بار برف سطح پوشش‌دار تا ارتفاع h_0 <= 2000 m را با معادلهٔ (2) S = [1 + (h_0/350)²] × 0.4 kN/m² >= 0.9 kN/m² و بالای 2000 m از داده‌های هواشناسی تعیین می‌کند.",
        "scope": "بار برف محلی روی سطوح پوشش‌دار (بخش 3.6.8).",
        "body": [
          "3.6.8.1 در مکان‌هایی با ارتفاع حداکثر 2000 m از سطح دریا که بار برف مطرح است، بار برف بر واحد سطح پوشش‌دار از معادلهٔ (2) تعیین می‌شود:"
        ],
        "equations": [
          {
            "expr": "S = [1 + (h_0 / 350)²] × 0.4 kN/m² ≥ 0.9 kN/m²",
            "num": "(2)"
          }
        ],
        "symbols": [
          {
            "sym": "S",
            "def": "بار برف بر متر مربع",
            "unit": "kN/m²"
          },
          {
            "sym": "h_0",
            "def": "ارتفاع از سطح دریا (اعلامی مرجع نقشه‌برداری زمین‌شناسی)",
            "unit": "m"
          }
        ],
        "conditions": [
          "3.6.8.2 شرایط استثنایی (ارتفاع بیش از 2000 m یا مناطق پربرف): بار برف باید از داده‌های سازمان هواشناسی محلی تعیین شود."
        ]
      },
      GB19402_3_6_8_3: {
        "title": "بند 3.6.8.3 برف انباشته روی سقف واگن در ایستگاه",
        "summary": "محاسبهٔ برف انباشته‌شده روی سقف واگن داخل ایستگاه را با ضخامت 0.5 m و چگالی 0.4 kN/m³ (0.20 kN/m²) تعیین می‌کند.",
        "scope": "بار برف سقف واگن (بخش 3.6.8).",
        "body": [
          "برف انباشته‌شده روی سقف واگن داخل ایستگاه باید با عمق 0.5 m و چگالی 0.4 kN/m³ محاسبه شود (معادل 0.5 × 0.4 = 0.20 kN/m²)."
        ],
        "conditions": []
      },
      GB19402_5_1_4: {
        "title": "بند 5.1.4 ترمز سرویس و ترمز ایمنی روی محرکه‌ها",
        "summary": "برای هر محرک اصلی و کمکی دو ترمز مستقل خودکار (سرویس و ایمنی) با عمل مستقیم یکی روی فلکهٔ محرک را الزامی می‌کند (استثنای تک‌ترمز در نبود نیروی محرکهٔ منفی).",
        "scope": "محرک‌های اصلی و کمکی (بخش 5.1).",
        "body": [
          "هر محرک اصلی و کمکی باید دارای دو ترمز مستقل با عملکرد خودکار باشد: یک ترمز سرویس و یک ترمز ایمنی. یکی از ترمزها باید مستقیماً روی فلکهٔ محرک عمل کند."
        ],
        "conditions": [
          "استثنای تک‌ترمز: استفاده از تنها یک ترمز فقط زمانی مجاز است که فونیکولار در هیچ حالت بارگذاری نیروی محرکهٔ منفی تولید نکند، پس از قطع برق به‌طور طبیعی متوقف شود و پس از توقف نتواند برگردد."
        ]
      },
      GB19402_5_5_4: {
        "title": "بند 5.5.4 ممنوعیت عمل هم‌زمان ترمز سرویس و ایمنی",
        "summary": "عمل‌کردن هم‌زمان ترمز سرویس و ترمز ایمنی را ممنوع می‌کند مگر آنکه برای جلوگیری از یک حادثهٔ بزرگ قریب‌الوقوع ضروری باشد.",
        "scope": "سامانه‌های ترمز ایستگاه محرک (بخش 5.5).",
        "body": [
          "ترمز سرویس و ترمز ایمنی نباید به‌طور هم‌زمان عمل کنند، مگر آنکه برای جلوگیری از یک حادثهٔ بزرگ قریب‌الوقوع ضروری باشد."
        ],
        "conditions": []
      },
      GB19402_5_5_8: {
        "title": "بند 5.5.8 محل نصب ترمز ایمنی",
        "summary": "الزام می‌کند ترمز ایمنی مستقیماً روی فلکهٔ محرک، روی درام با دورهای کافی کابل، یا روی دیسک ترمز متصل به فلکهٔ محرک یا درام عمل کند.",
        "scope": "محل استقرار ترمز ایمنی (بخش 5.5).",
        "body": [
          "ترمز ایمنی باید مستقیماً روی فلکهٔ محرک، روی درامی با دورهای کافی کابل، یا روی دیسک ترمز متصل به فلکهٔ محرک یا درام عمل کند."
        ],
        "conditions": [
          "بند مرتبط 5.5.9: کنترل دستی ترمز ایمنی باید در میز فرمان یا موقعیت کنترلی دیگر در دسترس باشد."
        ]
      },
      GB19402_5_7_2: {
        "title": "بند 5.7.2 فلکه‌های محرک و متحرک چندشیاره",
        "summary": "تجهیزات کنترل عمق شیار را الزامی کرده و کشش کابل بین فلکهٔ محرک و متحرک را با 30 % بیشتر از ضریب اصطکاک استاتیکی بند 3.6.4.1 محاسبه می‌کند.",
        "scope": "فلکه‌های محرک و متحرک چندشیاره (بخش 5.7).",
        "body": [
          "فلکه‌های محرک و متحرک چندشیاره باید به ابزار بررسی عمق شیار مجهز باشند.",
          "در نامساعدترین ترکیب بار، کشش کابل میان فلکهٔ محرک و متحرک باید با مقداری 30 % بیشتر از ضریب اصطکاک استاتیکی بند 3.6.4.1 محاسبه شود."
        ],
        "conditions": [
          "ارجاع متقابل: ضرایب اصطکاک استاتیکی مطابق بند 3.6.4.1 جدول 1."
        ]
      },
      GB19402_5_11_1: {
        "title": "بند 5.11.1 دستگاه‌های کشش‌دهندهٔ کابل کشنده",
        "summary": "کشش‌دهندهٔ وزنه‌ای/هیدرولیکی (یا وزن واگن با محاسبهٔ کشش کمینه) را توصیه کرده، عدم تحریک ترمز ریلی را الزام می‌کند و در نبود کشش کافی، نصب کابل تعادل را مقرر می‌دارد.",
        "scope": "دستگاه‌های کشش‌دهنده (بخش 5.11).",
        "body": [
          "کابل کشنده به‌طور معمول باید مجهز به دستگاه کشش‌دهندهٔ وزنه‌ای (گرانشی) یا هیدرولیکی باشد. وزن واگن نیز می‌تواند برای کشش‌دهی استفاده شود، مشروط به آنکه کمینهٔ کشش کابل محاسبه شود.",
          "کمینهٔ کشش کابل کشنده در بهره‌برداری نباید باعث عمل‌کردن ترمز ریلی شود. هرجا نتوان کشش لازم کابل کشنده را در بهره‌برداری حفظ کرد، باید کابل تعادل نصب شود."
        ],
        "conditions": [
          "بند مرتبط 5.11.2: اجزای سازه‌ای مرتبط با کابل کشنده و سیلندر هیدرولیک کشش‌دهنده باید ضریب ایمنی در برابر تسلیم حداقل 3 داشته باشند."
        ]
      },
      GB19402_8_2_5_1: {
        "title": "بند 8.2.5.1 حداقل بار چرخ هنگام عمل ترمز ریلی",
        "summary": "الزام می‌کند در نامساعدترین حالت پایداری هنگام عمل یک ترمز ریلی، بار روی هر چرخ حداقل 20 % مقدار معادلهٔ (11) یعنی (1/n) m g cos(α) باشد.",
        "scope": "پایداری واگن هنگام عمل ترمز ریلی (بند 8.2.5).",
        "body": [
          "هنگام عمل یک ترمز ریلی در نامساعدترین شرایط پایداری (بیشینهٔ باد بهره‌برداری، بیشینهٔ بار، بیشینهٔ شتاب کاهندهٔ ترمز، شیب خط و حرکت در قوس)، بار روی هر یک از چرخ‌ها باید حداقل 20 % مقدار معادلهٔ (11) باشد:"
        ],
        "equations": [
          {
            "expr": "F_wheel,min ≥ 0.20 × (1 / n) m g cos(α)",
            "num": "(11)"
          }
        ],
        "symbols": [
          {
            "sym": "n",
            "def": "تعداد چرخ‌های هر واگن",
            "unit": "—"
          },
          {
            "sym": "m",
            "def": "جرم واگن خالی",
            "unit": "kg"
          },
          {
            "sym": "g",
            "def": "شتاب گرانش",
            "unit": "m/s²"
          },
          {
            "sym": "α",
            "def": "بیشینهٔ شیب خط",
            "unit": "rad یا °"
          }
        ],
        "conditions": []
      },
      EN12385_8_T4: {
        "title": "EN 12385-8 جدول 4 — جدول نیروی گسیختگی سیم‌بکسل (خارج از فایل پیش‌نمایش)"
      },
      EN13223: {
        "title": "EN 13223 — سامانه‌های محرکه و سایر تجهیزات مکانیکی"
      },
      EN13243: {
        "title": "EN 13243 — تجهیزات الکتریکی غیر از سامانه‌های محرکه"
      },
      EN1908: {
        "title": "EN 1908 — دستگاه‌های کشش‌دهنده"
      }
    },
    stdBasisNote: `مبنای ممیزی: این نرم‌افزار تنها ${CHECK_IDS.length} بررسی محاسباتی منتخب (CHK-01 تا CHK-12) از استانداردهای BS EN 12929-1:2015، BS EN 12930:2015، BS EN 12927:2019، BS EN 13796-1:2017، BS EN 13107:2015 و GB 19402-2012 را اجرا می‌کند و اثبات انطباق کامل با همه بندهای این استانداردها نیست؛ همچنین هیچ بررسی از استاندارد EN 1908 (INSO 11353) در این نسخه پیاده‌سازی نشده است. نسبت قطر فلکه محرک و برگشت به کابل (≥ ${DESIGN_STD.SHEAVE_RATIO.BULL_STD}) و سقف ضریب ایمنی استاتیکی کابل اسپلایس‌شده در حلقه بسته (S_t,stat ≤ ${DESIGN_STD.SF_CABLE.SPLICE_MAX.toFixed(1)} طبق EN 12930 §7.5.2(d)) در هر دو حالت EN و EN + GB شرط مردودی هستند، انتخاب مغزی فولادی (IWRC) در EN + GB (مغایر GB 19402 §4.1.2) و در حلقه بسته اسپلایس‌شده EN (مغایر EN 12927 Table 3 و EN 12385-8 §5.5) مردود و در حلقه باز بدون اسپلایس EN فقط مشروط به سرکابل Table 4 و گواهی سازنده قابل استفاده است، جداول داخلی FC/IWRC مرجع بوده و تأییدشده با متن کامل EN 12385-8 نیستند، اصطکاک قوس افقی دوراهی ابت طبق BS EN 12930 §7.2.3 بر اساس نوع چرخ انتخابی (چرخ فولادی ${(DESIGN_STD.WHEEL_FRICTION.TYPES.steel.bend * 100).toFixed(1)}% / تایر لاستیکی ${(DESIGN_STD.WHEEL_FRICTION.TYPES.pneumatic.bend * 100).toFixed(1)}%) در محدوده فیزیکی دوراهی و اصطکاک یاتاقان فلکه برگشت حلقه بسته (غلتشی ${(DESIGN_STD.SHEAVE_BEARING.TYPES.roller.coeff * 100).toFixed(1)}% / لغزشی ${(DESIGN_STD.SHEAVE_BEARING.TYPES.journal.coeff * 100).toFixed(1)}% طبق EN 12930 §7.1.2(d) & §7.2.3 و GB §3.6.5) جدا از اصطکاک چرخ و راندمان گیربکس اعمال می‌شوند، مقادیر مقاومت غلتش کمتر از حداقل BS EN 12930 §7.2.3 / GB 19402 §3.6.5 (چرخ فولادی ${(DESIGN_STD.WHEEL_FRICTION.TYPES.steel.straight * 100).toFixed(1)}% / تایر لاستیکی ${(DESIGN_STD.WHEEL_FRICTION.TYPES.pneumatic.straight * 100).toFixed(1)}% و رولر لاینردار ${(DESIGN_STD.ROLLER_FRICTION.PLASTIC_LINED_MIN * 100).toFixed(1)}%) هرگز PASS نمی‌گیرند، شتاب ترمز سرویس نمی‌تواند از ترمز اضطراری بیشتر باشد (a_b,serv ≤ a_b,emg)، و J_rot = 0 بدون اعلام صریح محاسبه اینرسی در جای دیگر با هشدار محدودیت مدل (EN 12930 §9.4 / GB 19402 §5.3.2) مشخص می‌شود، توان اوج P_peak از پروفیل واقعی سرعت و نیرو در هر دو جهت محاسبه شده و ضریب سرویس K_s و تقسیم بر ${DESIGN_STD.IEC_PEAK_DIVISOR.toFixed(1)} صرفاً فرض طراحی (خارج از الزام EN/GB) هستند، هنگام فعال بودن برف سقف، برف یک‌طرفه روی هر دو واگن/جهت نیز در پوش طراحی بررسی می‌شود، کشش کمینه ترمز ریل در محل اتصال کابل به هر دو واگن سنجیده می‌شود، ترمز نهایی/ایمنی طبق EN 12929-1 §10.2.1 و GB 19402 §5.1.4 باید مستقیماً روی فلکه محرک عمل کند (S_b صرفاً فرض طراحی نگهداری استاتیکی است)، سقف شتاب ترمز اضطراری (≤ ${DESIGN_STD.ACCEL.EMERG_MAX.toFixed(2)} m/s²) به GB 19402 §5.5.3 مستند است (EN 13223 در منابع موجود نیست)، شیب بالای ${DESIGN_STD.SLOPE_GRADE_PCT.MODEL_DOMAIN_MAX_PCT}% (${DESIGN_STD.SLOPE_GRADE_PCT.MODEL_DOMAIN_MAX_DEG}°) صرفاً محدودیت مدل (هشدار) است نه FAIL استاندارد، و واژگونی باد خارج از بهره‌برداری (CHK-12: فشار ${ENV_STD.WIND_Q_OOS_EN.toFixed(2)} kN/m² در EN و ${ENV_STD.WIND_Q_OOS_GB.toFixed(2)} kN/m² در GB با S_ot,oos ≥ ${ENV_STD.OT_SF_OOS_MIN.toFixed(2)}) به‌صورت جدا از باد بهره‌برداری (CHK-11) و بر اساس وضعیت صریح پناهگاه باد ایستگاه ارزیابی می‌شود (در نبود اعلام پناهگاه، پیش‌فرض محافظه‌کارانه «بدون پناهگاه» است). در حالت «EN + GB 19402 (سخت‌گیرانه)» حدود سخت‌گیرانه‌تر ضریب ایمنی کابل (> ${DESIGN_STD.SF_CABLE.GB_STRICT_MIN.toFixed(1)})، الزام مغزی الیافی GB 19402 §4.1.2، سقف شتاب شروع عادی GB 19402 §3.1.5 (≤ ${DESIGN_STD.ACCEL.START_GB_MAX.toFixed(2)} m/s²)، ضریب اینرسی شروع GB 19402 §3.6.3 (${DESIGN_STD.ACCEL.GB_START_INERTIA_FACTOR.toFixed(1)}× با حداقل ${DESIGN_STD.ACCEL.GB_START_MIN_ACCEL.toFixed(2)} m/s²)، شتاب سرویس (≥ ${DESIGN_STD.ACCEL.SERV_GB_MIN.toFixed(2)} m/s²)، شرط توقف با کاهش 15% نیروی ترمز GB 19402 §5.5.2، سقف سرعت (≤ ${DESIGN_STD.SPEED_MAX.GB.toFixed(1)} m/s) و آستانه ترمز ریل GB 19402 §8.6.2 و §4.2.4 (${DESIGN_STD.TTRIP.GB_BRAKE_DECEL.toFixed(1)} m/s²) نیز به‌عنوان شرط مردودی اعمال می‌شود.`
  });
  Object.assign(I18N.en, {
    motorOutOfRange: `> ${DESIGN_STD.IEC_MAX_KW} kW — Out of IEC Range`,
    hintWindAreaMin: `Strictly positive (min ${ENV_STD.WIND_AREA_MIN} m²)`,
    hintWindQMin: `Standard min ${ENV_STD.WIND_Q_MIN.toFixed(2)} kN/m² (EN 12930 §6.5.4 / GB 3.6.6.1)`,
    hintRoofArea: `Designer assumption — GB 19402 §3.6.8.3 (${ENV_STD.SNOW_DEPTH_M} m × ${ENV_STD.SNOW_UNIT_WT_KN_M3} kN/m³ = ${ENV_STD.SNOW_PRESSURE_KN_M2.toFixed(2)} kN/m²)`,
    stdRefs: {
      EN12927_T3: {
        "title": "7.1 Ropes — Table 3: Selection criteria for ropes (Surface system)",
        "summary": "Specifies permitted rope constructions for surface systems (funiculars & ski-tows), end-fixing efficiency on F_min, and parallel-laid steel-core rule for unspliced funicular haulage ropes.",
        "scope": "Surface cableway systems (funicular railways and ski-tows).",
        "body": [
          "Ropes for surface systems shall be selected in accordance with Table 3. Minimum breaking force (F_min) shall take into account the efficiency of the adopted end fixing."
        ],
        "tables": [
          {
            "caption": "Table 3 — Selection criteria for ropes — Surface system",
            "headers": [
              "System",
              "Rope function",
              "Joint / termination",
              "Permitted rope construction"
            ],
            "rows": [
              [
                "Funicular railway",
                "Haulage rope",
                "Spliced",
                "Single layer stranded rope"
              ],
              [
                "Funicular railway",
                "Haulage rope",
                "End fixed",
                "Single layer stranded rope or rotation resistant"
              ],
              [
                "Funicular railway",
                "Tension rope (incl. dual ropes)",
                "—",
                "Full locked coil rope or single layer stranded rope (fibre, solid polymer or steel core) or rotation resistant rope"
              ],
              [
                "Funicular railway",
                "Recovery / evacuation rope",
                "Spliced / End fixed",
                "Single layer stranded rope (spliced) / Single layer stranded or rotation resistant (end fixed)"
              ],
              [
                "Funicular railway",
                "Guy / signal rope",
                "—",
                "Spiral strand, full locked coil or single layer stranded rope"
              ],
              [
                "Ski-tow",
                "Towing cord",
                "—",
                "Single layer stranded rope (per EN 12385-4)"
              ]
            ]
          }
        ],
        "conditions": [
          "Funicular steel-core rule: Haulage ropes for funicular railways which do not require splicing can include a parallel laid steel core; in this case breaking force includes the steel core.",
          "Replacement restriction: \"Hercules\" ropes may only be used to replace existing \"Hercules\" ropes.",
          "Cross-references: Stranded ropes per EN 12385-8; locked coil ropes per EN 12385-9 (not in project PDFs); tension ropes, low-level ski-tow ropes and towing cords per EN 12385-4; rotation resistant / low rotation rope definitions per EN 12385-2 (p. 18 / PDF p. 20)."
        ]
      },
      EN12927_T4: {
        "title": "7.4 End fixings (excluding long splice) — Table 4",
        "summary": "Defines permitted end-fixing hardware for unspliced ropes (filled socket, clamp socket, drum, wedge socket for haulage ropes) and explicitly excluded types.",
        "scope": "End fixings for cableway ropes (excluding long splices).",
        "body": [
          "End fixings (excluding long splices) shall be selected according to rope function in Table 4."
        ],
        "tables": [
          {
            "caption": "Table 4 — End fixing selection criteria (Haulage rope column)",
            "headers": [
              "End-fixing type",
              "Haulage rope",
              "Other rope functions in Table 4"
            ],
            "rows": [
              [
                "Filled socket",
                "Permitted (yes)",
                "Carrying, Tension, Guy/Signal, Recovery/Evacuation"
              ],
              [
                "Clamp socket",
                "Permitted (yes)",
                "Tension, Guy/Signal, Recovery/Evacuation"
              ],
              [
                "Drum",
                "Permitted (yes)",
                "Carrying, Tension, Recovery/Evacuation"
              ],
              [
                "Wedge socket",
                "Permitted (yes)",
                "Tension, Guy/Signal, Recovery/Evacuation"
              ],
              [
                "Bolted clamp",
                "Not permitted",
                "Carrying (anchorage), Tension, Guy/Signal"
              ],
              [
                "Spliced eye",
                "Not permitted",
                "Guy/Signal (limited)"
              ],
              [
                "Gripped eye / Ferrule secured eye",
                "Not permitted",
                "Guy/Signal / Towing"
              ],
              [
                "Lever winch",
                "Not permitted",
                "Specific tensioning / auxiliary duties"
              ]
            ]
          }
        ],
        "conditions": [
          "Scope exclusion: Long splices are excluded from Clause 7.4 and Table 4 (covered separately under splicing clauses of EN 12927).",
          "End-fixing efficiency shall be accounted for when verifying F_min per Clause 7.1."
        ]
      },
      EN12927_T5: {
        "title": "8.2 Tensile safety — Table 5: Tensile safety requirements",
        "summary": "Tabulates minimum tensile safety factors across rope functions (4.20 for funicular haulage ropes) and the <= 20.00 ceiling in long splices, cross-referencing EN 12930.",
        "scope": "All cableway rope functions covered by BS EN 12927.",
        "body": [
          "The tensile safety of ropes shall meet the values specified in Table 5. Calculation methods (including dynamic vs static treatment) are governed by the referenced design standard in column 4 (EN 12930 for funicular haulage ropes)."
        ],
        "tables": [
          {
            "caption": "Table 5 — Tensile safety requirements",
            "headers": [
              "Rope function",
              "Installation / condition",
              "Tensile safety",
              "Reference standard"
            ],
            "rows": [
              [
                "Haulage rope",
                "Funicular railways",
                "≥ 4.20",
                "EN 12930"
              ],
              [
                "Haulage rope",
                "Reversible aerial ropeways without carrier truck brakes",
                "≥ 4.50",
                "EN 12929-2"
              ],
              [
                "Haulage rope",
                "Reversible aerial ropeways with carrier truck brakes",
                "≥ 3.80",
                "EN 12930"
              ],
              [
                "Haulage rope",
                "Bi-cable uni-directional aerial ropeways",
                "≥ 4.00",
                "EN 12930"
              ],
              [
                "Haulage rope",
                "In long splices (upper limit)",
                "≤ 20.00",
                "EN 12930"
              ],
              [
                "Carrying rope",
                "Normal operation / with track brake",
                "≥ 3.15 / ≥ 2.70",
                "EN 12930"
              ],
              [
                "Carrying-hauling rope",
                "Normal / in long splices",
                "≥ 4.00 / ≤ 20.00",
                "EN 12930"
              ],
              [
                "Tension rope",
                "Single / parallel without equalization",
                "≥ 5.00 / ≥ 6.00",
                "EN 12930"
              ],
              [
                "Recovery / evacuation rope",
                "Normal / spliced / end fixed",
                "≥ 2.90 / ≤ 20.00 / ≥ 5.00",
                "EN 12930"
              ],
              [
                "Signal / guy / warning rope",
                "Normal operation",
                "≥ 3.00",
                "EN 12930 / EN 13107"
              ]
            ]
          }
        ],
        "conditions": [
          "Calculation distinction: Table 5 lists 4.20 and ≤ 20.00 (in long splices) without printing \"dynamic\" vs \"static\"; the exact calculation rules (with dynamic effects for ≥ 4.2 and without dynamic effects for ≤ 20 in spliced ropes) are defined in BS EN 12930 §7.5.2(a),(d)."
        ]
      },
      EN12927_T6: {
        "title": "8.3 Diameter ratio — Table 6: Minimum diameter ratio (sheave)",
        "summary": "Sets minimum D/d ratios by rope function and support type: haulage rope bending with movement = 80, winch drum = 80, fixing drum = 22; cross-references Table 7.",
        "scope": "Sheaves and drums supporting cableway ropes.",
        "body": [
          "The diameter ratio D/d shall be at least equal to the values in Tables 6 and 7."
        ],
        "symbols": [
          {
            "sym": "D",
            "def": "Sheave or drum diameter (at rope centreline)",
            "unit": "mm"
          },
          {
            "sym": "d",
            "def": "Nominal rope diameter",
            "unit": "mm"
          }
        ],
        "tables": [
          {
            "caption": "Table 6 — Minimum diameter ratio (sheave)",
            "headers": [
              "Rope function",
              "Type of rope support",
              "Stranded rope",
              "Full locked coil",
              "Spiral strand"
            ],
            "rows": [
              [
                "Carrying rope",
                "Bending with movement / without movement",
                "—",
                "300 / 65",
                "—"
              ],
              [
                "Haulage rope",
                "Bending with movement during operation",
                "80",
                "—",
                "—"
              ],
              [
                "Haulage rope",
                "Winch drum",
                "80",
                "—",
                "—"
              ],
              [
                "Haulage rope",
                "Fixing drum",
                "22",
                "—",
                "—"
              ],
              [
                "Carrying-hauling rope",
                "Bending with movement during operation",
                "80",
                "—",
                "—"
              ],
              [
                "Carrying-hauling (ski-tow)",
                "Moving bending / angle < 0.3 rad",
                "60 / 40",
                "—",
                "—"
              ],
              [
                "Tension rope",
                "Moving / non-moving / ski-tows",
                "40 / 20 / 30",
                "— / 65 / —",
                "—"
              ],
              [
                "Recovery & evacuation rope",
                "Rope loop / winch & related sheaves",
                "60 / 30",
                "—",
                "—"
              ],
              [
                "Guy rope & signal cable",
                "All supports",
                "20",
                "65",
                "40"
              ]
            ]
          }
        ],
        "conditions": [
          "Support-type basis: Table 6 classifies sheaves by \"Bending with movement during operation\" (80 for haulage stranded rope) rather than naming drive vs return sheave separately; both drive bullwheel and closed-loop return sheave undergo moving bending during operation.",
          "Cross-reference to Table 7 (p. 22 / PDF p. 24): Carrying rope roller chain = 300, rope shoe = 500; tension rope for carrying rope shoe = 500."
        ]
      },
      EN12385_8_5_5: {
        "title": "5.5 Breaking force",
        "summary": "Specifies minimum breaking force basis, excludes metallic wires in steel cores of hauling/carrying-hauling ropes (reduced MBL), and requires Method 1 testing per production length.",
        "scope": "Stranded hauling and carrying-hauling ropes for cableway installations (EN 12385-8:2002).",
        "body": [
          "Only the minimum breaking force shall be specified as the breaking force.",
          "Values of minimum breaking force for common classes and grades shall not be less than those in Tables 2 to 4. For intermediate rope diameters, values shall not be less than those obtained from the formula in Annex C using the factors in the tables.",
          "Metallic wires in steel cores of hauling and carrying-hauling ropes shall be regarded as non-load-bearing wires and shall not be taken into account when determining the minimum breaking force of the rope."
        ],
        "conditions": [
          "NOTE 1: Depending on actual rope design, higher values than in the tables or calculated per Annex C can be specified.",
          "NOTE 2: When steel-core metallic wires are excluded, the breaking force value of the rope is referred to as the \"reduced minimum breaking force\".",
          "Production testing: The manufacturer shall carry out a breaking force test per Method 1 of 6.4.1 of Part 1 (EN 12385-1) on a sample from each production length.",
          "Polymer-covered cores: Ropes incorporating a non-magnetizable metal core or steel core covered with solid polymer shall be tested per Clause 6.8."
        ],
        "previewNote": "Preview PDF limitation: Only the 11-page preview (SIST EN 12385-8:2003, ending at Table 3 on PDF p. 11) is present in project files. Clause 5.5 text above is verified from PDF p. 9, whereas Table 4, Annex C, Clause 6.8, and EN 12385-1 §6.4.1 are NOT in project PDFs and cannot be verified."
      },
      EN12929_1_9_2_1: {
        "title": "9.2.1 Maximum operating speeds — Funicular railways",
        "summary": "Limits maximum operating speed of funicular railways to 14.0 m/s, with station-vicinity speed provisions referenced in Clause 11.1.7.",
        "scope": "Funicular railways (under Clause 9.2: Maximum operating speeds of funicular railways and aerial ropeways).",
        "body": [
          "The maximum operating speed for funicular railways shall not exceed 14.0 m/s."
        ],
        "conditions": [
          "Station vicinity cross-reference: In the vicinity of stations, observe Clause 11.1.7 (e.g. maximum 1.0 m/s through/entering stations for unaccompanied non-automatic carriers without platform barriers when passengers can access platforms).",
          "Sub-clauses 9.2.2 to 9.2.5 apply to aerial ropeways."
        ]
      },
      EN12929_1_10_1_1: {
        "title": "10.1.1 Drive systems for funicular railways and aerial ropeways",
        "summary": "Mandates bidirectional main drive and recovery drive; permits omitting recovery drive only if all 3 cumulative conditions hold (L <= 500 m, carriers <= 30, gravity/evacuation devices).",
        "scope": "Funicular railways and aerial ropeways.",
        "body": [
          "Funicular railways and aerial ropeways shall be equipped with a main drive system and, if the exemption conditions below are not fulfilled, also with a recovery drive system.",
          "The main drive system shall permit start-up under all operational loading conditions and movement in both directions. This also applies to the recovery drive system whenever necessary for recovery."
        ],
        "conditions": [
          "Cumulative conditions to forego a recovery drive (ALL THREE must be fulfilled):",
          "1) Slope length of the installation shall not exceed 500 m (L ≤ 500 m);",
          "2) Number of carriers per rope shall not exceed 30;",
          "3) The installation can be recovered by gravity, or passengers can be rescued using appropriate additional devices (e.g. along the funicular line per Clause 13.2, lighting, rest zone).",
          "Auxiliary drive: The need for an auxiliary drive system depends on the traffic requirements the cableway installation shall fulfil."
        ]
      },
      EN12930_7_2_2: {
        "title": "7.2.2 Dynamic effects",
        "summary": "Sets starting acceleration >= 0.15 m/s², drive-motor braking deceleration >= 0.4 m/s², mechanical braking max normal deceleration hazards, and exceptional cases (rope rupture / on-board brake).",
        "scope": "Longitudinal profile and rope calculations (under Clause 7.2).",
        "body": [
          "Dynamic effects during starting, braking and exceptional operating cases shall be assumed as follows:"
        ],
        "conditions": [
          "a) Starting acceleration shall be assumed to be at least 0.15 m/s².",
          "b)(1) Drive-motor braking: Minimum deceleration assumed when braking with the drive motor is 0.4 m/s².",
          "b)(2) Mechanical braking: Maximum deceleration occurring during normal operation of drive brakes shall be taken into account, considering three hazards: (i) injury to or falling of people in carriers; (ii) lifting of ropes from supports due to large sag oscillations; (iii) lifting of bogies or carrier trucks from rails or track ropes.",
          "c) Exceptional operating cases to investigate: (1) rupture of one haul rope in installations with two or more haul ropes; (2) application of on-board brakes while the haul rope remains intact."
        ]
      },
      EN12930_7_2_3: {
        "title": "7.2.3 Friction coefficients",
        "summary": "Prescribes assumed friction percentages of bearing forces (including rope bending resistance) for rollers, sheaves, funicular steel/pneumatic wheels on straight track and horizontal bends.",
        "scope": "Longitudinal profile and rope calculations (bending resistance of ropes included in every entry).",
        "body": [
          "The friction coefficients below, expressed as percentages of bearing forces and including rope bending resistance, shall be assumed for longitudinal profile and rope calculations:"
        ],
        "tables": [
          {
            "caption": "Assumed friction resistance ratios (BS EN 12930:2015 §7.2.3)",
            "headers": [
              "Component / interface",
              "Assumed value"
            ],
            "rows": [
              [
                "Rubber-lined rollers",
                "3.0 %"
              ],
              [
                "Plastic-lined rollers",
                "2.0 %"
              ],
              [
                "Sheaves with roller bearings",
                "0.3 %"
              ],
              [
                "Sheaves with journal bearings",
                "1.0 %"
              ],
              [
                "Steel wheels on funicular carriers (without eccentric haul rope connection)",
                "1.0 %"
              ],
              [
                "Steel wheels on funicular carriers (horizontal bends or eccentric haul rope connection)",
                "2.0 %"
              ],
              [
                "Pneumatic tyres on funicular carriers on concrete/steel girders (without eccentric connection)",
                "1.5 %"
              ],
              [
                "Pneumatic tyres on funicular carriers (horizontal bends or eccentric haul rope connection)",
                "2.5 %"
              ],
              [
                "Ropes on track rope shoes",
                "10.0 %"
              ],
              [
                "Track rope roller chains — roller bearings / journal bearings",
                "0.5 % / 1.0 %"
              ],
              [
                "Carrier truck rollers on aerial ropeway carriers",
                "2.0 %"
              ],
              [
                "Steel rollers on steel surfaces",
                "1.0 %"
              ],
              [
                "Skis on ski-tow tow-tracks",
                "10.0 %"
              ]
            ]
          }
        ],
        "conditions": [
          "Bending resistance of ropes is already included in every listed percentage.",
          "Horizontal bends and eccentric haul-rope connections apply the elevated funicular wheel friction (2.0 % steel; 2.5 % pneumatic)."
        ]
      },
      EN12930_7_5_2_A: {
        "title": "7.5.2(a) Haul and ballast ropes — Minimum tension safety factor",
        "summary": "Sets minimum dynamic tension safety factor for haul ropes: funicular railways >= 4.2, reversible aerial with track brake >= 3.8, bi-cable uni-directional >= 4.0.",
        "scope": "Haul and ballast ropes (Clause 7.5.2).",
        "body": [
          "a) The tension safety factor shall not be less than the following values with dynamic effects taken into account:"
        ],
        "tables": [
          {
            "caption": "Minimum tension safety factors — Clause 7.5.2(a)",
            "headers": [
              "Installation type",
              "Minimum safety factor"
            ],
            "rows": [
              [
                "1) Funicular railways",
                "4.2"
              ],
              [
                "2) Reversible aerial ropeways with track rope brake",
                "3.8"
              ],
              [
                "3) Bi-cable uni-directional aerial ropeways",
                "4.0"
              ]
            ]
          }
        ],
        "conditions": [
          "b) Basic tensioning force governs minimum safety factor; if regulation occurs only after > 5 % deviation relative to maximum rope tension, the additional tension section shall be considered.",
          "c) Dynamic effects per 7.2.2(a) and (b) are accounted for approximately by treating moved masses as firmly attached and uniformly distributed along the rope. (Note: printed text of 7.5.2(a) cross-references \"b)\" while dynamic effects are defined in \"c)\".)",
          "Other sub-clauses of 7.5.2: (d) spliced static cap ≤ 20; (e) on-board brake non-release; (f) exceptional 7.2.2(c) ≥ 1.5; (g) out-of-operation wind+ice per 7.2.4(b) ≥ 2.25; (h) multi-grooved drive sheaves (1.3 × μ_erf, ≤ 2.5)."
        ]
      },
      EN12930_7_5_2_AD: {
        "title": "7.5.2(a),(d) Haul-rope safety factor floor and spliced-rope static cap",
        "summary": "Requires funicular haul-rope safety factor >= 4.2 (with dynamic effects) and <= 20 for spliced ropes (without dynamic effects).",
        "scope": "Spliced haul and ballast ropes of funicular railways and aerial ropeways.",
        "body": [
          "a) With dynamic effects taken into account, tension safety factor shall not be less than: 1) funicular railways 4.2; 2) reversible aerial ropeways with track rope brake 3.8; 3) bi-cable uni-directional aerial ropeways 4.0.",
          "d) The tension safety factor shall not exceed 20 for spliced ropes, with dynamic effects not being taken into account."
        ],
        "conditions": [
          "b) Basic tensioning force is decisive; deviations > 5 % before tensioning regulation shall be included.",
          "c) Dynamic effects per 7.2.2(a) and (b) are included in 7.5.2(a) by distributing inertia of moved masses uniformly along the rope, whereas 7.5.2(d) evaluates static tension without dynamic effects."
        ]
      },
      EN12930_7_5_2_E: {
        "title": "7.5.2(e) Minimum haul-rope tension vs on-board brake",
        "summary": "Requires minimum haul-rope tension in funicular railways and bi-cable reversible aerial ropeways to prevent inadvertent on-board brake release under normal operation.",
        "scope": "Funicular railways and bi-cable reversible aerial ropeways.",
        "body": [
          "e) In the case of funicular railways and bi-cable reversible aerial ropeways, the minimum tension force in the haul rope shall be sufficient that the on-board brake is not released inadvertently under normal operating conditions."
        ],
        "conditions": [
          "Cross-reference: Automatic on-board brake triggering threshold at the carrier truck is specified in BS EN 13796-1 §10.1(a)."
        ]
      },
      EN12930_8_1: {
        "title": "8.1 Safe transmission of tangential force",
        "summary": "Verifies non-slip drive-sheave traction via Formula (5) μ_zul >= μ_erf = (1/α) ln(T_max/T_min) for normal brake operation (a) and defective brake max deceleration (b).",
        "scope": "Drive sheave (or each drive sheave in multiple-drive-sheave installations).",
        "body": [
          "Safe transmission of tangential force to the drive sheave, or to each drive sheave in the case of multiple drive sheaves, shall be verified. Verification is satisfactory if permissible friction coefficient μ_zul for all loadings (including dynamic effects) satisfies Formula (5):"
        ],
        "equations": [
          {
            "expr": "μ_zul ≥ μ_erf = (1 / α) × ln(T_max / T_min)",
            "num": "(5)"
          }
        ],
        "symbols": [
          {
            "sym": "α",
            "def": "Angle of contact with the drive sheave",
            "unit": "rad"
          },
          {
            "sym": "T_max, T_min",
            "def": "Greatest and smallest rope tension force occurring for the same load case on the drive sheave",
            "unit": "N or kN"
          },
          {
            "sym": "μ_erf",
            "def": "Required friction coefficient on the drive sheave",
            "unit": "—"
          },
          {
            "sym": "μ_zul",
            "def": "Permissible friction coefficient on the drive sheave (see 8.2.1)",
            "unit": "—"
          }
        ],
        "conditions": [
          "a) Normal operation of drive brakes: dynamic effects per 7.2.2(a) and (b) shall be taken into account.",
          "b) Defective operation of drive brakes: maximum possible deceleration occurring in the event of defective operation of drive brakes shall be taken into account (refer to EN 13223 — not in project PDFs).",
          "Approximation: If requirements of 7.1.4 are complied with, the same approximation method may be used to calculate T_max and T_min.",
          "Ski-tow exception: Dynamic effects in 7.2.2(a) need not be taken into account for ski-tows."
        ]
      },
      EN12930_8_2_1: {
        "title": "8.2.1 Permissible coefficient of friction at the drive sheave",
        "summary": "Defines μ_zul from realistic μ (wet/oily +40 °C): 0.67 μ (normal 8.1a), 0.73 μ (hydraulic tensioner pressure loss), 0.80 μ (8.1b + hydraulic loss); rubber default μ = 0.30.",
        "scope": "Funiculars and aerial lifts (drive sheave lining).",
        "body": [
          "Permissible friction coefficient μ_zul at the drive sheave shall be calculated from the friction coefficient μ existing under realistic conditions (e.g. wet cable, oily cable at +40 °C) for the three conditions below:"
        ],
        "tables": [
          {
            "caption": "Permissible drive-sheave friction μ_zul — Clause 8.2.1",
            "headers": [
              "Condition",
              "Permissible friction μ_zul"
            ],
            "rows": [
              [
                "Dynamic effects in 8.1(a) (normal brake operation)",
                "μ_zul = 0.67 μ"
              ],
              [
                "Complete loss of pressure in hydraulic tensioners",
                "μ_zul = 0.73 μ"
              ],
              [
                "Dynamic effects in 8.1(b) AND complete loss of pressure in hydraulic tensioners",
                "μ_zul = 0.80 μ"
              ]
            ]
          }
        ],
        "conditions": [
          "Rubber lining default: A minimum value of μ = 0.30 can be assumed for rubber.",
          "Other lining materials: Actual coefficient of friction μ must be determined by testing."
        ]
      },
      EN12930_9_1: {
        "title": "9.1 Calculation of drive power — General",
        "summary": "Defines drive power calculation basis: characteristic force and speed at the rim of the drive sheave (rope axis) and characteristic power at the motor shaft at nominal speed.",
        "scope": "Cableways and ski-tows.",
        "body": [
          "Drive system power shall be determined taking into account all characteristics of the cableway or ski-tow relevant to the system and its operation.",
          "For calculation purposes, characteristic force and speed shall be those at the rim of the drive sheave (at the axis of the rope), and characteristic power shall be that at the shaft of the drive motor at nominal speed."
        ],
        "conditions": [
          "Cross-reference: For funicular railways (non-continuous operation), continuous power is determined via the complete travel cycle RMS method of Clause 9.2."
        ]
      },
      EN12930_9_4: {
        "title": "9.4 Acceleration power",
        "summary": "Permits assuming constant drive acceleration/deceleration applied to all translational masses and rotational inertias, yielding constant resulting inertia forces.",
        "scope": "Acceleration and deceleration power calculations (referenced by 9.2.1 and 9.3.2).",
        "body": [
          "When determining acceleration or deceleration power, it is permissible to assume that all translational masses and all rotational inertia of a cableway are subjected to a constant acceleration (or deceleration) from the drive system.",
          "The resulting inertia forces in the case of acceleration or deceleration shall be assumed to be constant."
        ],
        "conditions": [
          "Cross-reference: Used in time-tangential force diagrams for non-continuous operation (Clause 9.2.1, applicable to funicular railways) and continuous-operation peak checks (Clause 9.3.2)."
        ]
      },
      EN13107_11_6_1: {
        "title": "11.6.1 Funicular track superstructure",
        "summary": "Permits ballasted track up to 300 ‰ (30 %) on solid frost-proof subgrade with >= 0.4 m ballast depth and anti-slippage; mandates solid track above 300 ‰.",
        "scope": "Line structures of funicular railways (Clause 11.6).",
        "body": [
          "For gradients up to 300 ‰ (30 %), the track superstructure may be constructed as a ballast track founded on a solid and frost-proof subgrade (track infrastructure).",
          "The ballast bed shall have a thickness of at least 0.4 m, wherein slippage of the ballast shall be prevented.",
          "For gradients steeper than 300 ‰ (30 %), a solid track shall be created."
        ],
        "conditions": [
          "Cross-reference (11.6.3.1): For gradients steeper than 300 ‰, sleepers and/or rails shall be fixed on the track infrastructure (solid track) without resting rails directly on the infrastructure, solidly anchored, with water ingress into anchorages prevented."
        ]
      },
      EN13796_1_6_2_3_A: {
        "title": "6.2.3 Wind action (Fw)",
        "summary": "Defines wind force Formula (1) F_w = q·c_f·A_ref, default wind pressures q = 0.25 kN/m² (in operation) and 1.20 kN/m² (out of operation), and cabin C_f = 1.2 (sharp) / 0.8 (rounded r/l > 0.25).",
        "scope": "Wind actions on carriers (BS EN 13796-1:2017).",
        "body": [
          "Wind actions on carriers shall be expressed as overall forces; exceptional wind actions in particularly exposed locations shall be accounted for. EN 12930 defines wind action as a force:"
        ],
        "equations": [
          {
            "expr": "F_w = q · c_f · A_ref",
            "num": "(1)"
          },
          {
            "expr": "q = q_ref · c_e(Z_e) · c_d",
            "num": ""
          }
        ],
        "symbols": [
          {
            "sym": "q",
            "def": "Wind pressure",
            "unit": "kN/m²"
          },
          {
            "sym": "c_f (C_f)",
            "def": "Aerodynamic force coefficient",
            "unit": "—"
          },
          {
            "sym": "A_ref",
            "def": "Reference surface area for C_f",
            "unit": "m²"
          }
        ],
        "conditions": [
          "a) Default wind pressures (in the absence of any verification): q = 0.25 kN/m² during operation; q = 1.20 kN/m² when not in operation (contrary to the requirements of EN 12930 regarding span reduction).",
          "b)(1) Cabin force coefficients (in absence of wind-tunnel tests or numerical simulations): (i) sharp edged C_f = 1.2; (ii) rounded edges C_f = 0.8 (a cabin is considered rounded if edge-radius to length ratio r/l > 0.25, see Figure 2).",
          "b)(2)–(3): Uncovered chairs use c_f·A_ref = 0.2 + 0.1n (empty) / 0.4 + 0.2n (occupied) [m²]; covered chairs are verified hood open/closed at 0°, 90°, 180°."
        ]
      },
      EN13796_1_9_1: {
        "title": "9.1 Chassis of funicular railways — Overturning stability",
        "summary": "Defines overturning stability as sum of restoring moments divided by sum of overturning moments, requiring >= 2 (operating wind) and >= 1.4 (out-of-service unsheltered wind).",
        "scope": "Chassis of funicular railways.",
        "body": [
          "Stability against overturning is equal to the ratio of the sum of all restoring moments to the sum of all overturning moments. The safety coefficients below shall be met:"
        ],
        "tables": [
          {
            "caption": "Overturning stability coefficients — BS EN 13796-1 §9.1",
            "headers": [
              "Load case",
              "Stability against overturning"
            ],
            "rows": [
              [
                "Action of the wind during operation",
                "≥ 2"
              ],
              [
                "Action of the wind when not in operation if the carriages are not protected against the wind in the stations",
                "≥ 1.4"
              ]
            ]
          }
        ],
        "conditions": [
          "Exemption scope: The out-of-service coefficient 1.4 applies if the carriages are NOT protected against the wind in the stations.",
          "Related clause 9.3: Minimum load on any single wheel during on-board brake engagement shall be at least 20 % of (1/n) m g cos(α)."
        ]
      },
      EN13796_1_10_1_A: {
        "title": "10.1 Automatic application of on-board brakes",
        "summary": "Mandates automatic brake trip on haulage/counterrope or end-fixing failure if truck tension drops below max(5 kN, half altitude-difference tension), overspeed > 25 %, or unexpected reversal.",
        "scope": "On-board brakes (track brakes of funicular railways and carriage brakes of aerial ropeways).",
        "body": [
          "The on-board brake shall operate automatically under the following conditions:"
        ],
        "conditions": [
          "a) Haulage rope or counterrope breaking or end fixing failing: Triggering threshold shall be set as high as possible relative to installation characteristics. In any case, triggering shall occur if rope tension at the carrier truck falls below the higher of: (1) half the tension resulting from the altitude difference of the stations (stated in prose in the standard with no printed algebraic equation); (2) 5 kN.",
          "b) Overspeed: When maximum permissible carrier speed is exceeded by 25 %, if requirement (a) cannot be met.",
          "c) Direction reversal: If an unexpected reversal of direction of travel occurs on funicular railways.",
          "Downhill rule: Except in special cases, the track brake of funicular railways shall only operate on the carrier going downhill."
        ]
      },
      GB19402_3_1_5: {
        "title": "3.1.5 Normal operating acceleration",
        "summary": "Caps normal acceleration at <= 0.50 m/s² and requires route layout and curve-radius selection not to impair vehicle guidance or rail-brake operation.",
        "scope": "Basic line design requirements (GB 19402-2012, Section 3.1).",
        "body": [
          "Normal acceleration shall not exceed 0.50 m/s².",
          "Route layout and curve-radius selection shall not impair vehicle guidance or effective operation of the rail brake."
        ],
        "conditions": []
      },
      GB19402_3_4_1: {
        "title": "3.4.1 Maximum operating speed",
        "summary": "Limits maximum operating speed to <= 12 m/s accounting for ride smoothness, drive/rail brakes and buffers, route conditions, and curve radius.",
        "scope": "Operating speed of passenger funiculars (Section 3.4).",
        "body": [
          "Maximum operating speed shall not exceed 12 m/s and shall also account for:"
        ],
        "conditions": [
          "1) Safe and smooth vehicle operation;",
          "2) Performance of drive brakes, rail brakes, and buffers;",
          "3) Route conditions;",
          "4) Curve radius.",
          "Related sub-clauses: 3.4.2 auxiliary-drive speed < 0.5× main speed, emergency-drive speed ≤ 2 m/s; 3.4.3 maximum station transit/entry speed ≤ 1.0 m/s."
        ]
      },
      GB19402_3_6_3: {
        "title": "3.6.3 Dynamic forces (inertial forces)",
        "summary": "Mandates 5 inertial force cases: 1.2× full-load uphill start (>= 0.15 m/s²), loaded downhill braking 0.4 m/s² (auto-regulated) / 0.6 m/s² (unregulated), loaded uphill 1.5 m/s², and rail-brake loop dynamics.",
        "scope": "Line calculations — dynamic inertial forces (Section 3.6).",
        "body": [
          "Line calculations shall include all five dynamic / inertial force cases below:"
        ],
        "conditions": [
          "1) Inertial force for uphill starting with 1.2 times actual full load and a minimum starting acceleration of 0.15 m/s²;",
          "2) Inertial force for loaded downhill travel with automatically regulated braking force and a deceleration of 0.4 m/s²;",
          "3) Inertial force for loaded downhill travel where braking force is not automatically regulated and a deceleration of 0.6 m/s²;",
          "4) Inertial force for loaded uphill travel with maximum average service-brake deceleration of 1.5 m/s²;",
          "5) Dynamic force throughout the complete haul-rope loop after the rail brake applies."
        ]
      },
      GB19402_3_6_4_1: {
        "title": "3.6.4.1 Drive-sheave lining friction coefficients & Table 1",
        "summary": "Gives Table 1 drive-sheave lining friction values, sets μ_zul = (2/3) μ for normal deceleration and 80 % of μ for abnormal max deceleration (wet/lubricated at +40 °C).",
        "scope": "Drive-sheave lining friction coefficients (Section 3.6.4).",
        "body": [
          "Permissible friction coefficients μ_zul for drive-sheave linings are given in Table 1. The coefficient μ shall reflect actual conditions, such as a wet rope or a lubricated rope at +40 °C.",
          "For calculation: where dynamic force at normal deceleration is considered, use μ_zul = (2/3) μ; where dynamic force at maximum deceleration under an abnormal condition is considered, use 80 % of μ."
        ],
        "equations": [
          {
            "expr": "μ_zul = (2 / 3) μ   (normal deceleration)",
            "num": ""
          },
          {
            "expr": "μ_zul = 0.80 μ   (abnormal max deceleration)",
            "num": ""
          }
        ],
        "tables": [
          {
            "caption": "Table 1 — Friction coefficients for drive-sheave linings",
            "headers": [
              "Lining material",
              "Uniform motion",
              "Starting and braking"
            ],
            "rows": [
              [
                "Steel rope groove or cast-iron rope groove",
                "0.07",
                "0.07"
              ],
              [
                "Rubber, plastic lining, or similar material",
                "0.20",
                "0.22"
              ],
              [
                "Soft-aluminium lining, Brinell hardness ≤ 500 N/mm²",
                "0.20",
                "0.20"
              ]
            ]
          }
        ],
        "conditions": [
          "Other materials: Actual coefficients for other engineering materials shall be established by test.",
          "Cross-reference: Used in Euler friction verification under Clause 5.3.4 Eq. (3)."
        ]
      },
      GB19402_3_6_5: {
        "title": "3.6.5 Frictional resistance",
        "summary": "Specifies line frictional resistance percentages (including rope bending resistance): rubber-lined sheave 3.0 %, plastic-lined 2.0 %, rolling bearing 0.3 %, plain bearing 1 %, steel wheel 1.0 %, pneumatic tyre 1.0 %.",
        "scope": "Line calculations — frictional resistance (rope bending resistance included in every case).",
        "body": [
          "For line calculations, frictional resistance shall be taken as the following percentage of the corresponding force and shall include wire-rope bending resistance in every case:"
        ],
        "tables": [
          {
            "caption": "Frictional resistance percentages — GB 19402-2012 §3.6.5",
            "headers": [
              "Component",
              "Resistance (% of corresponding force)"
            ],
            "rows": [
              [
                "Rubber-lined sheave",
                "3.0 % of sheave load"
              ],
              [
                "Plastic-lined sheave",
                "2.0 % of sheave load"
              ],
              [
                "Sheave with rolling bearings",
                "0.3 % of bearing load"
              ],
              [
                "Sheave with plain bearings",
                "1 % of bearing load"
              ],
              [
                "Steel car wheel",
                "1.0 % of wheel load"
              ],
              [
                "Pneumatic rubber car tire",
                "1.0 % of wheel load"
              ]
            ]
          }
        ],
        "conditions": [
          "Wire-rope bending resistance is included in every value above.",
          "Comparison note: GB 19402 specifies 1.0 % for pneumatic rubber car tires (vs 1.5 % straight / 2.5 % bend in BS EN 12930 §7.2.3)."
        ]
      },
      GB19402_3_6_6_1: {
        "title": "3.6.6.1 Basic wind pressure",
        "summary": "Sets basic wind pressure to 0.25 kN/m² during operation and 0.8 kN/m² out of service, requiring local wind pressure where wind speed exceeds 36 m/s.",
        "scope": "Wind load calculations (Section 3.6.6).",
        "body": [
          "Basic wind pressure shall be: during operation 0.25 kN/m²; out of service 0.8 kN/m²."
        ],
        "conditions": [
          "High-wind regions: Where wind speed exceeds 36 m/s, the applicable local wind pressure shall be used.",
          "Cross-reference: Shape coefficients per 3.6.6.2 Table 2; car overturning stability per 8.2.5 Table 7."
        ]
      },
      GB19402_T2: {
        "title": "3.6.6.2 Wind shape coefficients — Table 2",
        "summary": "Tabulates aerodynamic shape coefficients for wire ropes (1.0–1.2), rectangular cars (1.3), rounded-corner cars (1.3 − 2r/L), support sheaves (1.6), and supports (1.2 / 2.0).",
        "scope": "Wind load shape coefficients (Section 3.6.6.2).",
        "body": [
          "Shape coefficients shall comply with Table 2:"
        ],
        "equations": [
          {
            "expr": "c_f = 1.3 − 2r / L   (rectangular car with rounded corners)",
            "num": ""
          }
        ],
        "symbols": [
          {
            "sym": "r",
            "def": "Corner radius of the car",
            "unit": "m"
          },
          {
            "sym": "L",
            "def": "Car length",
            "unit": "m"
          }
        ],
        "tables": [
          {
            "caption": "Table 2 — Shape coefficients",
            "headers": [
              "Element",
              "Shape coefficient",
              "Remark"
            ],
            "rows": [
              [
                "Wire rope",
                "1.0–1.2",
                "—"
              ],
              [
                "Rectangular car",
                "1.3",
                "—"
              ],
              [
                "Rectangular car with rounded corners",
                "1.3 − 2r/L",
                "r: corner radius; L: car length"
              ],
              [
                "Support sheave",
                "1.6",
                "—"
              ],
              [
                "Circular-tube support",
                "1.2",
                "—"
              ],
              [
                "Square-tube or rolled-section support",
                "2.0",
                "—"
              ]
            ]
          }
        ],
        "conditions": [
          "Note: Data obtained from wind-tunnel testing may be used."
        ]
      },
      GB19402_4_1_2: {
        "title": "4.1.2 Wire-rope selection principles",
        "summary": "Requires haul and counter ropes to be stranded ropes with fibre cores and parallel or Warrington lay, flexible bending-resistant tension ropes, and galvanizing in corrosive environments.",
        "scope": "Wire-rope selection for passenger funiculars (Section 4.1).",
        "body": [
          "Haul and counter ropes shall be stranded ropes with fibre cores and parallel or Warrington lay.",
          "Tension ropes shall be flexible and resistant to bending.",
          "Haul, counter, and tension ropes operating in a corrosive environment shall be galvanized."
        ],
        "conditions": [
          "Cross-reference (4.1.1): Wire ropes shall comply with GB 8918 (not in project PDFs).",
          "Cross-reference (4.1.3): Counter-rope installations use continuous unjointed haul/counter ropes; endless haul rope splice length ≥ 1200d, insertion > 60d, distance between adjacent splices ≥ 3000d."
        ]
      },
      GB19402_4_2_1: {
        "title": "4.2.1 Wire-rope safety factors",
        "summary": "Sets haul/counter rope safety factor > 5 (with starting/braking inertia), > 3 (including rail-brake impact force), and >= 6 (funicular without rail brake).",
        "scope": "Haul and counter ropes (Section 4.2).",
        "body": [
          "The safety factor of a haul rope or counter rope — defined as the ratio of minimum breaking force to maximum rope tension, including inertial force during starting and braking — shall satisfy all applicable conditions below:"
        ],
        "tables": [
          {
            "caption": "Haul and counter rope safety factors — GB 19402-2012 §4.2.1",
            "headers": [
              "Condition",
              "Required safety factor"
            ],
            "rows": [
              [
                "Normal operation (incl. starting & braking inertia)",
                "> 5 (strictly greater than 5)"
              ],
              [
                "Including impact force from rail-brake application",
                "> 3 (strictly greater than 3)"
              ],
              [
                "Funicular without a rail brake",
                "≥ 6 (at least 6)"
              ]
            ]
          }
        ],
        "conditions": [
          "Cross-reference: Tension-rope safety factor ≥ 5.5 (4.2.2); components of maximum working tension listed in 4.2.3."
        ]
      },
      GB19402_4_2_4: {
        "title": "4.2.4 Minimum rope tension under drive braking",
        "summary": "Requires minimum rope tension under 1.5 m/s² drive-brake deceleration not to cause the carriage rail brake to actuate.",
        "scope": "Haul-rope minimum tension and rail-brake coordination.",
        "body": [
          "When the drive brake produces a deceleration of 1.5 m/s², minimum rope tension shall not cause the rail brake to actuate."
        ],
        "conditions": [
          "Cross-reference: Rail-brake automatic actuation triggers are defined in Clause 8.6.2."
        ]
      },
      GB19402_4_2_5_1: {
        "title": "4.2.5.1 Minimum sheave and drum diameter ratios — Table 3",
        "summary": "Sets minimum D/d and outer-wire diameter ratios in Table 3 (drive/guide sheave or drive drum >= 80d and >= 800 outer-wire diameters; soft-lining modulus <= 10 kN/mm²).",
        "scope": "Drive sheaves, guide sheaves, support sheaves, drums and guide shoes (Section 4.2.5).",
        "body": [
          "The ratio of sheave or drum diameter D to nominal rope diameter d (and to outer-wire diameter where tabulated) shall be at least the value in Table 3:"
        ],
        "symbols": [
          {
            "sym": "D",
            "def": "Sheave or drum diameter",
            "unit": "mm"
          },
          {
            "sym": "d",
            "def": "Nominal wire-rope diameter",
            "unit": "mm"
          }
        ],
        "tables": [
          {
            "caption": "Table 3 — Minimum sheave and drum diameter ratios",
            "headers": [
              "Rope",
              "Sheave or drum",
              "Multiple of d",
              "Multiple of outer-wire dia."
            ],
            "rows": [
              [
                "Haul rope",
                "Support sheave",
                "8",
                "—"
              ],
              [
                "Haul rope",
                "Drive sheave, guide sheave, or drive drum",
                "80",
                "800"
              ],
              [
                "Haul rope",
                "Fixed drum",
                "22",
                "—"
              ],
              [
                "Haul rope",
                "Guide shoe",
                "160",
                "—"
              ],
              [
                "Haul rope",
                "Rescue drum",
                "30",
                "—"
              ],
              [
                "Tension rope",
                "Sheave on which the rope moves",
                "40",
                "800"
              ],
              [
                "Tension rope",
                "Sheave or drum without rope movement",
                "20",
                "—"
              ],
              [
                "Tension rope",
                "Sleeve ring",
                "7",
                "—"
              ]
            ]
          }
        ],
        "conditions": [
          "Table 3 Note: The elastic modulus of a soft lining shall not exceed 10 kN/mm².",
          "Related sub-clause 4.2.5.2 (PDF p. 15): For an unlined support sheave or rope sheave, the D/d ratio shall be at least 25 % greater than the applicable value in Table 3."
        ]
      },
      GB19402_5_1_1: {
        "title": "5.1.1 Main drive starting acceleration and bidirectionality",
        "summary": "Requires main drive start-up under the most unfavorable load condition at >= 0.15 m/s² minimum average acceleration and operation in both directions.",
        "scope": "Station mechanical equipment — main drive (Section 5.1).",
        "body": [
          "Under the most unfavorable load condition, the main drive shall start with a minimum average acceleration of 0.15 m/s² and shall operate in both directions."
        ],
        "conditions": [
          "Related sub-clause 5.1.2: Inspection speed shall be 0.3 to 0.5 m/s."
        ]
      },
      GB19402_5_2_1: {
        "title": "5.2.1 Triggers for auxiliary or emergency drive",
        "summary": "Mandates an auxiliary or emergency drive if any of 5 triggers applies: line capacity >= 100 pax, rise >= 500 m, max grade >= 60 %, route length > 1000 m, or tunnel > 500 m total / > 200 m single.",
        "scope": "Auxiliary or emergency drive installations (Section 5.2).",
        "body": [
          "An auxiliary or emergency drive shall be installed where ANY of the following five conditions applies:"
        ],
        "conditions": [
          "1) Effective passenger load on each line reaches 100 persons (≥ 100);",
          "2) Route elevation difference reaches 500 m (≥ 500 m);",
          "3) Maximum gradient reaches 60 % (≥ 60 %);",
          "4) Route length exceeds 1000 m (> 1000 m);",
          "5) Cumulative tunnel length exceeds 500 m (> 500 m), OR a single tunnel section exceeds 200 m (> 200 m).",
          "Related sub-clauses: 5.2.2 auxiliary start accel ≥ 0.10 m/s²; 5.2.6 manual changeover within 15 min."
        ]
      },
      GB19402_5_3_2: {
        "title": "5.3.2 Frictional resistance and moving inertia in drive verifications",
        "summary": "Requires 5.3.1 drive verifications to include 3.6.5 frictional resistance and nonuniform-motion inertia of haul rope, cars, payload, and rope-driven rotating components.",
        "scope": "Transmission of force at the drive sheave (Section 5.3).",
        "body": [
          "The verifications in 5.3.1 shall include frictional resistance from 3.6.5 and, during nonuniform motion, the inertia of:"
        ],
        "conditions": [
          "1) The haul rope;",
          "2) The cars;",
          "3) Persons or payload;",
          "4) Rotating components driven by the wire rope.",
          "Cross-references: 5.3.1 specifies the 5 mandatory load/motion cases (uniform empty/full, loaded uphill uniform & start per 3.6.3, loaded downhill uniform & braking per 3.6.3); 3.6.5 defines frictional resistances."
        ]
      },
      GB19402_5_3_4: {
        "title": "5.3.4 Required drive-sheave friction verification",
        "summary": "Verifies required drive-sheave friction via Equation (3) μ_zul >= μ_erf = (1/α) ln(T_max/T_min) against permissible values in 3.6.4.1.",
        "scope": "Transmission of force at the drive sheave (Section 5.3).",
        "body": [
          "The required friction coefficient shall be verified and shall not exceed the permissible value in 3.6.4.1:"
        ],
        "equations": [
          {
            "expr": "μ_zul ≥ μ_erf = (1 / α) ln(T_max / T_min)",
            "num": "(3)"
          }
        ],
        "symbols": [
          {
            "sym": "α",
            "def": "Rope wrap angle on the drive sheave",
            "unit": "rad"
          },
          {
            "sym": "T_max, T_min",
            "def": "Maximum and minimum tensions occurring at the drive sheave under the same load condition",
            "unit": "N or kN"
          },
          {
            "sym": "μ_erf",
            "def": "Required drive-sheave friction coefficient",
            "unit": "—"
          },
          {
            "sym": "μ_zul",
            "def": "Permissible drive-sheave friction coefficient per 3.6.4.1",
            "unit": "—"
          }
        ],
        "conditions": [
          "Cross-reference: Permissible μ_zul is specified in Clause 3.6.4.1 and Table 1."
        ]
      },
      GB19402_5_5_1: {
        "title": "5.5.1 Brake stopping capability and minimum average deceleration",
        "summary": "Requires each brake to stop the funicular under the most unfavorable load condition, calculating stopping travel with >= 0.5 m/s² minimum average deceleration.",
        "scope": "Drive station braking systems (service brake and safety brake, Section 5.5).",
        "body": [
          "Each brake shall stop the funicular under the most unfavorable load condition.",
          "Corresponding stopping travel for each brake shall be calculated using a minimum average deceleration of 0.5 m/s²."
        ],
        "conditions": [
          "Applicability: Applies to EACH brake (both service brake and safety brake), not exclusively the service brake."
        ]
      },
      GB19402_5_5_2: {
        "title": "5.5.2 Stopping under 15 % brake-force reduction",
        "summary": "Requires the equipment to still stop if brake force is reduced by 15 %.",
        "scope": "Drive station braking systems (Section 5.5).",
        "body": [
          "The equipment shall still stop if brake force is reduced by 15 %."
        ],
        "conditions": [
          "Note: The standard states the 15 % brake-force reduction criterion directly (leaving 85 % of braking force to still bring the installation to a stop)."
        ]
      },
      GB19402_5_5_3: {
        "title": "5.5.3 Maximum braking-system deceleration",
        "summary": "Limits braking-system deceleration to not exceed 2.0 m/s².",
        "scope": "Braking systems (Section 5.5).",
        "body": [
          "Braking-system deceleration shall not exceed 2.0 m/s²."
        ],
        "conditions": [
          "Applicability: Applies to the braking system as a whole (not restricted solely to emergency braking)."
        ]
      },
      GB19402_5_5_1_TO_5_5_3: {
        "title": "5.5.1–5.5.3 Drive brake stopping, 15 % reduction & 2.0 m/s² cap"
      },
      GB19402_7_5_3: {
        "title": "7.5.3 Track roadbed — Ballast limits and rigid foundation",
        "summary": "Permits crushed-stone ballast (>= 0.4 m thick) below 30 % gradient and below 5 m/s; mandates reinforced/prestressed concrete, steel, or composite foundation above 30 %.",
        "scope": "Line facilities — foundations (Section 7.5).",
        "body": [
          "Where the gradient is below 30 % and operating speed is below 5 m/s, crushed-stone ballast may be used for the roadbed, with a total thickness of at least 0.4 m.",
          "For gradients above 30 %, the track foundation shall be constructed of reinforced concrete, prestressed concrete, steel, or a composite steel-and-concrete structure."
        ],
        "conditions": [
          "Boundary wording: Text specifies \"below 30 %\" for ballast and \"above 30 %\" for rigid foundation (silent on exact 30.0 %).",
          "Related sub-clause 7.5.8: Above 30 % gradient, sleepers or rails shall be fixed to the track foundation via special foundation seats (not connected directly), securely fastened, and protected against water ingress."
        ]
      },
      GB19402_8_2_5_T7: {
        "title": "8.2.5 Car wind overturning stability — Table 7",
        "summary": "Verifies loaded and empty car stability (stabilizing / overturning moments) per Table 7: >= 2.0 in maximum operating wind and >= 1.4 in unsheltered station wind (see 3.6.6).",
        "scope": "Funicular passenger cars, fully loaded and empty (Section 8.2.5).",
        "body": [
          "Car stability shall be verified under different wind conditions, both fully loaded and empty. The stability safety factor — the sum of all stabilizing moments divided by the sum of all overturning moments — shall comply with Table 7:"
        ],
        "tables": [
          {
            "caption": "Table 7 — Stability safety factors under wind loading",
            "headers": [
              "Wind condition",
              "Stability safety factor"
            ],
            "rows": [
              [
                "Maximum wind during operation (see 3.6.6)",
                "≥ 2.0"
              ],
              [
                "Maximum wind (see 3.6.6) while the car is in a station building without wind protection",
                "≥ 1.4"
              ]
            ]
          }
        ],
        "conditions": [
          "Cross-references: Wind pressures and shape coefficients per Clause 3.6.6 (3.6.6.1 & Table 2); wheel load stability under rail brake per 8.2.5.1 Eq. (11)."
        ]
      },
      GB19402_8_6_2: {
        "title": "8.6.2 Automatic actuation of rail brakes",
        "summary": "Requires automatic rail-brake actuation upon haul-rope breakage, 25 % overspeed, or running-gear haul-rope tension falling to half its maximum value or below 5 kN.",
        "scope": "Carriage rail brakes (Section 8.6).",
        "body": [
          "The rail brake shall operate automatically if any of the following occurs:"
        ],
        "conditions": [
          "1) The haul rope breaks;",
          "2) Overspeed reaches 25 %;",
          "3) Haul-rope tension at the running gear falls to one-half of its maximum value or below 5 kN.",
          "Cross-reference: Non-actuation under 1.5 m/s² drive braking per 4.2.4; rail-brake exemption conditions (< 10 % avg grade, closed loop, SF ≥ 6, MRT inspection, grips) per 8.6.1."
        ]
      },
      TSG_S7005_2_5: {
        "title": "Annex 2, Part II, §2.5 Brakes (No-load type test)",
        "summary": "Type test at max rated speed (3× safety & 3× emergency): funicular emergency braking deceleration <= 1.5 m/s² (also referenced by 3.1.5 uphill unbalanced & 4.5 full-load tests).",
        "scope": "Annex 2 (Drive and Return Devices), Part II, Item 13 — No-load test (also referenced as \"Same as 2.5\" by 3.1.5 loaded uphill and 4.5 full-load tests).",
        "body": [
          "Carry out safety braking and emergency braking tests:"
        ],
        "conditions": [
          "(1) Circulating passenger aerial ropeways: emergency braking deceleration ≤ 1.5 m/s²;",
          "(2) Bi-cable reversible passenger aerial ropeways: emergency and safety braking deceleration within (0.5 to 2) m/s²;",
          "(3) Passenger funiculars: emergency braking deceleration ≤ 1.5 m/s².",
          "Test method: Run at maximum rated speed; perform safety braking and emergency braking tests 3 times each; measure voltage (voltmeter), starting current (ammeter), braking distance (tape measure), and braking time (stopwatch)."
        ]
      },
      TSG_S7005_3_2_5: {
        "title": "Annex 2, Part II, §3.2.5 Brakes (Loaded downhill, empty uphill test)",
        "summary": "Unbalanced loaded-downhill brake type test: independent stopping by service and emergency brake, funicular emergency decel <= 1.5 m/s², and mean braking decel >= 0.5 m/s².",
        "scope": "Annex 2 (Drive and Return Devices), Part II, Item 23 — Section 3.2 Loaded downhill, empty uphill unbalanced-load test.",
        "body": [
          "Safety braking and emergency braking tests shall be carried out. The service brake and emergency brake shall each be capable of stopping the ropeway effectively when acting alone:"
        ],
        "conditions": [
          "(1) Monocable circulating passenger aerial ropeways: mean emergency braking deceleration ≤ 1.5 m/s²;",
          "(2) Bi-cable reversible passenger aerial ropeways: braking deceleration ≤ 2 m/s²;",
          "(3) Passenger funiculars: emergency braking deceleration ≤ 1.5 m/s²;",
          "(4) Fixed-grip ropeways: mean braking deceleration ≥ 0.3 m/s²;",
          "(5) Other types of ropeway (including passenger funiculars): mean braking deceleration ≥ 0.5 m/s².",
          "Test method: (1) Run at maximum rated speed and carry out safety and emergency braking tests 3 times each (measuring voltage, starting current, braking distance, braking time); (2) bypass/release service brake and emergency brake in turn and carry out 3 stopping tests with each brake acting alone."
        ]
      },
      IEC_60034_1: {
        "title": "IEC 60034-1 — Rotating electrical machines: Rating and performance"
      },
      EN12385_4_T9: {
        "title": "Table 9 (Class 6×36) & Annex A — General lifting stranded ropes",
        "summary": "Tabulates nominal length mass and minimum breaking force for Class 6×36 general lifting ropes (K_1 = 0.330 FC, K_2 = 0.356 IWRC) and Annex A formula F_min = K·d²·R_r ÷ 1000.",
        "scope": "Stranded steel wire ropes for general lifting applications (BS EN 12385-4:2002; referenced for tension ropes / provisional catalog comparison only, NOT haulage certification per EN 12385-8).",
        "body": [
          "Table 9 provides informative nominal length mass and minimum breaking force values for Class 6×36 stranded ropes (6 outer strands, 1 layer of strands, 29–57 wires per strand). Annex A defines minimum breaking force calculation:"
        ],
        "equations": [
          {
            "expr": "F_min = (K · d² · R_r) ÷ 1000   (2 mm ≤ d ≤ 60 mm)",
            "num": "A.1"
          }
        ],
        "symbols": [
          {
            "sym": "F_min",
            "def": "Minimum breaking force",
            "unit": "kN"
          },
          {
            "sym": "d",
            "def": "Nominal rope diameter",
            "unit": "mm"
          },
          {
            "sym": "R_r",
            "def": "Rope grade (e.g. 1770, 1960, 2160)",
            "unit": "N/mm² (MPa)"
          },
          {
            "sym": "K",
            "def": "Empirical breaking-force factor (Class 6×36: K_1 = 0.330 FC; K_2 = 0.356 IWRC)",
            "unit": "—"
          }
        ],
        "tables": [
          {
            "caption": "Selected Class 6×36 Rope Grade 1960 values — BS EN 12385-4 Table 9",
            "headers": [
              "d (mm)",
              "Mass FC / IWRC (kg/100 m)",
              "F_min FC (kN)",
              "F_min IWRC (kN)"
            ],
            "rows": [
              [
                "18",
                "119 / 133",
                "210",
                "226"
              ],
              [
                "22",
                "178 / 198",
                "313",
                "338"
              ],
              [
                "24",
                "211 / 236",
                "373",
                "402"
              ],
              [
                "26",
                "248 / 276",
                "437",
                "472"
              ],
              [
                "28",
                "288 / 321",
                "507",
                "547"
              ],
              [
                "32",
                "376 / 419",
                "662",
                "715"
              ],
              [
                "36",
                "476 / 530",
                "838",
                "904"
              ]
            ]
          }
        ],
        "conditions": [
          "Length mass factors (informative): W_1 = 0.367 (FC), W_2 = 0.409 (IWRC). Metallic area factors: C_1 = 0.393 (FC), C_2 = 0.460 (IWRC).",
          "Cableway distinction: Funicular haulage ropes are governed by EN 12385-8 (not EN 12385-4), where steel-core wires are non-load-bearing under §5.5."
        ]
      },
      EN12929_1_5_2: {
        "title": "5.2 Line of funicular railways (5.2.1–5.2.4)",
        "summary": "Establishes funicular route alignment requirements: transverse acceleration <= 0.65 m/s² (1.0 m/s² with jerk <= 0.8 m/s³), floor tilt +/- 0.20 rad, and passing-loop collision clearance.",
        "scope": "Line layout and longitudinal/horizontal geometry of funicular railways.",
        "body": [
          "5.2.1 Course of line shall account for transverse passenger acceleration, safe rope support on rollers, safe carriage guidance (including wheel load reduction), braking force and track-brake function, and carrier characteristics."
        ],
        "conditions": [
          "5.2.2 Transverse acceleration: Normally ≤ 0.65 m/s²; may reach 1.0 m/s² if a transition curve limits jerk to max 0.8 m/s³. Superelevation is permitted provided guidance and track-brake effectiveness are not impaired.",
          "5.2.3 Longitudinal floor inclination: Track gradient shall be selected so actual longitudinal inclination of carrier floor varies by at most ±0.20 rad to horizontal.",
          "5.2.4 Passing loop length: Sized so that track-brake actuation on haul-rope rupture or end-fixing failure causes no collision between carriers, evaluating worst positions, brake reaction time, stopping/coasting distances, and counter-rope downhill force for both descending and ascending triggers."
        ]
      },
      EN12929_1_5_2_3: {
        "title": "5.2.3 Longitudinal inclination of funicular carrier floor",
        "summary": "Requires track gradient selection so the actual longitudinal inclination of the carrier floor varies by at most +/- 0.20 rad to horizontal.",
        "scope": "Funicular railway track profile and carrier comfort/safety.",
        "body": [
          "For reasons of safety and comfort during the journey, the gradient of the track shall be selected so that the actual longitudinal inclination of the carrier floor varies at most by ±0.20 rad to the horizontal."
        ],
        "conditions": [
          "Parent clause 5.2 also governs transverse acceleration (5.2.2) and passing-loop length (5.2.4)."
        ]
      },
      EN12929_1_10_2_1: {
        "title": "10.2.1 Braking systems — Independence and direct bullwheel action",
        "summary": "Requires stopping under worst load/adherence with at least two independent drive-station braking systems; the final brake must automatically replace the other and act directly on the drive sheave.",
        "scope": "Funicular railways and aerial ropeways.",
        "body": [
          "It shall be possible to bring carriers to rest at any time under the most unfavourable operational loading and adherence conditions, with stopping distance as short as installation safety requires.",
          "Except where safe carrier braking is ensured independently of the moving rope, at least two independent braking systems shall be provided in the drive station."
        ],
        "conditions": [
          "Mandatory duties of the final (safety) braking system:",
          "1) Automatically replace the other braking system if its efficacy becomes insufficient;",
          "2) Act directly on the drive sheave."
        ]
      },
      EN12929_1_10_2_4: {
        "title": "10.2.4 Braking systems — Holding and deceleration limits",
        "summary": "Requires every braking system to stop and hold the installation under worst operational load, preventing hazardous decelerations (cross-referencing EN 13223).",
        "scope": "All braking systems of funicular railways and aerial ropeways.",
        "body": [
          "All braking systems shall be capable of bringing the installation to rest and holding it stationary under the most unfavourable operational loading condition.",
          "Decelerations which may present a hazard to persons or hinder correct behaviour of ropes, carriers or other parts shall be prevented by appropriate measures."
        ],
        "conditions": [
          "Cross-reference: For numerical deceleration values, reference is made to EN 13223 (NOT present in project PDFs).",
          "Residual risk note: When on-board brakes cause a standstill, greater decelerations may occur representing a residual risk."
        ]
      },
      EN12930_6_3: {
        "title": "6.3 Presentation of calculations",
        "summary": "Requires clear, self-contained calculation documents with origin, date, program version, model/method/assumptions sheet, symbol definitions, and explicit input-output traceability.",
        "scope": "All cableway calculation documentation.",
        "body": [
          "Calculation documents shall be clear and perfectly comprehensible without additional information, stating their origin and date of production.",
          "Results of computer calculations shall be accompanied by a sheet describing the calculation model, methods employed, assumptions, symbols/abbreviations, and software version, with input values and output values related to each other."
        ],
        "conditions": []
      },
      EN12930_6_5_4: {
        "title": "6.5.4 Actions from wind",
        "summary": "Defines resultant wind force Formula (1) F_w = q×c_f×A_ref, minimum dynamic pressures q >= 0.25 kN/m² (in op) and 1.20 kN/m² (out of op), and span reduction Formula (2) q_red = β×q.",
        "scope": "Wind actions on ropes, carriers and cableway installations (general EN 12930 provision).",
        "body": [
          "Resultant wind force shall generally be calculated per EN 1991-1-4 using Formula (1). Provided no other cableway part standard stipulates otherwise, minimum dynamic pressures (a)–(c) apply:"
        ],
        "equations": [
          {
            "expr": "F_w = q × c_f × A_ref",
            "num": "(1)"
          },
          {
            "expr": "q_red = β × q   (out of operation, over slope length l*)",
            "num": "(2)"
          }
        ],
        "symbols": [
          {
            "sym": "q",
            "def": "Dynamic wind pressure",
            "unit": "kN/m²"
          },
          {
            "sym": "c_f",
            "def": "Force coefficient",
            "unit": "—"
          },
          {
            "sym": "A_ref",
            "def": "Reference area for c_f",
            "unit": "m²"
          },
          {
            "sym": "β",
            "def": "Span reduction factor (1.00 at l* = 0 m; 0.65 at l* = 600 m; 0.50 at l* ≥ 2000 m; linear interpolation)",
            "unit": "—"
          }
        ],
        "conditions": [
          "a) In operation: minimum dynamic pressure q = 0.25 kN/m² (higher value may be necessary for specific cableways).",
          "b) Out of operation: minimum dynamic pressure q = 1.20 kN/m² unless local circumstances or national provisions stipulate otherwise.",
          "c) Out of operation span reduction: Formula (2) applies uniformly over slope length l*. Note: For carriers, BS EN 13796-1 §6.2.3(a) mandates q = 1.20 kN/m² without reduction.",
          "Cross-reference: Lateral rope deflections per EN 12929-1."
        ]
      },
      EN12930_6_5_5_2: {
        "title": "6.5.5.2 Actions due to ice on ropes",
        "summary": "Requires accounting for ice actions on ropes unless particularly favourable climatic conditions exist, with individual investigation of line sections as required.",
        "scope": "Ropes of cableway installations.",
        "body": [
          "Actions due to ice on the ropes shall be taken into account, unless particularly favourable climatic conditions exist, in which case different sections of the cableway shall be investigated individually as required."
        ],
        "conditions": [
          "Cross-reference: Quantitative rope ice loads are defined in 6.5.5.3 and combined with wind in 7.2.4."
        ]
      },
      EN12930_6_5_5_3: {
        "title": "6.5.5.3 Rope ice load magnitude",
        "summary": "Assumes 600 kg/m³ ice sheath (20 mm at d <= 10 mm -> 11.1 N/m; 25 mm at d >= 100 mm -> 57.8 N/m; linear interpolation) when ice curtain cannot be removed in time.",
        "scope": "Moving and stationary cableway ropes where ice curtain cannot be removed in good time.",
        "body": [
          "An ice load on the rope shall be taken into account if the ice curtain cannot be removed in good time by moving or driving the rope in another manner.",
          "Absent an expert opinion establishing another load, assume an ice sheet density of 600 kg/m³ with thickness 20 mm for d ≤ 10 mm (11.1 N/m) and 25 mm for d ≥ 100 mm (57.8 N/m), linearly interpolated for intermediate nominal diameters."
        ],
        "tables": [
          {
            "caption": "Default rope ice load anchors — BS EN 12930 §6.5.5.3 (ρ_ice = 600 kg/m³)",
            "headers": [
              "Nominal rope diameter d",
              "Ice thickness",
              "Linear ice load"
            ],
            "rows": [
              [
                "d ≤ 10 mm",
                "20 mm",
                "11.1 N/m"
              ],
              [
                "10 mm < d < 100 mm",
                "Linear interpolation",
                "Linear interpolation (11.1 to 57.8 N/m)"
              ],
              [
                "d ≥ 100 mm",
                "25 mm",
                "57.8 N/m"
              ]
            ]
          }
        ],
        "conditions": [
          "Local climate adjustment: Greater thickness or density shall be assumed if local climate requires; lower values may be taken under favourable climatic conditions."
        ]
      },
      EN12930_7_1_2: {
        "title": "7.1.2 Influences to include in rope tension calculations",
        "summary": "Lists 7 required tension influences (a)–(g): tensioner friction/counterweight tolerance (±3 %), controlled tensioner range, hydraulic oil loss, deflection/support friction both ways, rope-driven gear, temperature, and wind/ice (> ±3 %).",
        "scope": "Rope tension calculations for all cableways.",
        "body": [
          "The following influences shall be taken into account when calculating rope tension forces:"
        ],
        "conditions": [
          "a) Friction resistance of tensioning device and counterweight mass inaccuracy (may be neglected if combined effect, excluding counterweight inertia, does not exceed ±3 %).",
          "b) Working range of controlled tensioning devices if effect on rope tension exceeds ±3 %.",
          "c) Breakdown or total oil loss in the hydraulic system of a controlled tensioning device.",
          "d) Friction resistance on rope supports and rope deflection components over which the rope moves, in both directions of movement.",
          "e) Power requirements of mechanical equipment driven by the rope.",
          "f) Influence of ambient temperature changes (see Clause 7.1.3: ≥ 60 °C general, 30 °C with tension/travel adjustment).",
          "g) Additional influences such as wind and ice if their effect on rope tension exceeds ±3 % (see Clause 7.2.4)."
        ]
      },
      EN12930_7_2_1: {
        "title": "7.2.1 Self weight and imposed loads",
        "summary": "Uses supplier self-weights (±3 % verification tolerance for aerial ropeways) and assumes average person mass = 75 kg (or 80 kg with winter sports equipment / ski-tows).",
        "scope": "Longitudinal profile and rope calculations.",
        "body": [
          "a) Self weights of ropes and carriers shall be taken from supplier information. For aerial ropeways, accuracy shall be verified before commissioning; if actual self-weights differ by more than ±3 %, calculations shall be repeated with actual values.",
          "b) Average mass of a person shall be assumed to be 75 kg; for cableways transporting persons with winter sports equipment and for ski-tows, 80 kg."
        ],
        "conditions": [
          "Cross-reference (6.5.2): Carrier structural dimensioning person mass is per BS EN 13796-1."
        ]
      },
      EN12930_7_2_4: {
        "title": "7.2.4 Simultaneous actions from wind and ice",
        "summary": "Defines two in-operation combinations (100 % wind + 40 % ice; 80 % wind + 100 % ice) and two out-of-operation combinations (65 % wind + 40 % ice; 40 % wind + 100 % ice).",
        "scope": "Simultaneous wind (6.5.4) and rope ice (6.5.5.3) load combinations.",
        "body": [
          "The following simultaneous wind and ice load combinations shall be assumed:"
        ],
        "tables": [
          {
            "caption": "Simultaneous wind and ice combinations — BS EN 12930 §7.2.4",
            "headers": [
              "State",
              "Case",
              "Wind force (6.5.4)",
              "Ice load (6.5.5.3)"
            ],
            "rows": [
              [
                "a) In operation",
                "Case 1",
                "100 %",
                "40 %"
              ],
              [
                "a) In operation",
                "Case 2",
                "80 %",
                "100 %"
              ],
              [
                "b) Out of operation",
                "Case 1",
                "65 %",
                "40 %"
              ],
              [
                "b) Out of operation",
                "Case 2",
                "40 %",
                "100 %"
              ]
            ]
          }
        ],
        "conditions": [
          "Cross-references: Wind force per 6.5.4; ice load per 6.5.5.3; out-of-operation haul-rope safety factor per 7.5.2(g) (≥ 2.25)."
        ]
      },
      EN12930_7_5_1: {
        "title": "7.5.1 Haul and ballast ropes — Tension forces and sag",
        "summary": "Requires calculating haul and ballast rope tensions and sag for the most unfavourable loads and load positions with individual loads.",
        "scope": "Haul and ballast ropes.",
        "body": [
          "Calculations shall be made taking into account the most unfavourable loads and load positions with individual loads."
        ],
        "conditions": [
          "Uni-directional aerial ropeways: Operation with an empty haul rope, even over a single span, shall be taken into account if provided for."
        ]
      },
      EN12930_7_5_2_H: {
        "title": "7.5.2(h) Multi-grooved drive sheaves — Additional tension safety check",
        "summary": "Requires verifying rope safety on multi-grooved drive sheaves accounting for differing groove diameters using 1.3× minimum required friction coefficient (limit value 2.5).",
        "scope": "Installations equipped with multi-grooved drive sheaves.",
        "body": [
          "h) In the case of multi-grooved drive sheaves, the safety of the rope, when taking into consideration the additional tension effects arising from differing groove diameters, calculated with 1.3 times the minimum required friction coefficient, shall satisfy the limit value 2.5."
        ],
        "conditions": [
          "Note on printed wording: Printed English BS EN 12930:2015 p. 18 states \"shall not exceed the value 2,5\" (corresponds to German/French minimum-safety check wording; verify with specialist multi-groove calculation)."
        ]
      },
      EN12930_9_2_1: {
        "title": "9.2 Continuous power in non-continuous operation (9.2.1–9.2.2)",
        "summary": "Sizes funicular continuous drive power from the RMS value of a complete-cycle time-tangential force diagram (including 9.4 acceleration) and verifies peak torque/power/current at site altitude and temperature.",
        "scope": "Funicular railways, reversible aerial ropeways and pulsed-movement aerial ropeways (NOTE under 9.2.2).",
        "body": [
          "9.2.1 For cableways with set speed changes or non-continuous drive operation, continuous power shall be calculated for each load case from a complete-cycle time-tangential force diagram incorporating acceleration/deceleration changes per 9.4, taking the mean square (RMS) value as the basis for required continuous power.",
          "9.2.2 Taking site altitude and temperature into account, verify adequacy of drive permissible limit values (peak torque, peak power, current load) for the extreme values in the diagram in addition to continuous power (see EN 13223 and EN 13243 — not in project PDFs)."
        ],
        "conditions": [
          "NOTE: The calculation method in 9.2 is generally applicable for funicular railways, reversible aerial ropeways and pulsed-movement aerial ropeways."
        ]
      },
      EN13107_7_3_3_7: {
        "title": "7.3.3.7 Wind actions on carriages and structures",
        "summary": "Applies in-operation and out-of-operation wind horizontally and perpendicular to track centre-line at the centre of gravity of carriage lateral surfaces (with snow/ice area enlargement).",
        "scope": "Loaded/unloaded carriages, stations, bridges and similar structures.",
        "body": [
          "Wind actions include in-operation and out-of-operation wind applied to loaded or unloaded carriages, stations, bridges and similar structures, accounting for any reference-area enlargement from snow or ice.",
          "In the most relevant load cases, wind forces on carriages act horizontally and perpendicular to the track centre-line, at the centre of gravity of the relevant lateral surfaces."
        ],
        "conditions": [
          "a), c), d) Global wind force F_w and minimum in-operation / out-of-operation dynamic pressures follow 7.2.3.7.",
          "b) Aerodynamic coefficients c_f: EN 1991-1-4 for stations/bridges/structures; EN 13796-1 for carriages.",
          "e) Wind + ice combinations account for local environmental conditions (Table 1 Footnote a)."
        ]
      },
      EN13107_7_3_3_8: {
        "title": "7.3.3.8 Snow actions",
        "summary": "Requires snow loads on stations, bridges and unsheltered parked carriages per EN 1991-1-3 (annual exceedance 0.02), snow creep/slipping by expert opinion, and narrow platform Formula (3) q_k = b·ρ (ρ = 4 kN/m³).",
        "scope": "Stations, bridges, unsheltered parked carriages, and narrow work platforms/roads.",
        "body": [
          "Snow actions shall be taken into account for stations, bridges, and carriages not sheltered when out of service, plus snow creep and slipping actions."
        ],
        "equations": [
          {
            "expr": "q_k = b · ρ   (narrow work platforms and roads)",
            "num": "(3)"
          }
        ],
        "symbols": [
          {
            "sym": "q_k",
            "def": "Characteristic snow action on narrow work platforms/roads",
            "unit": "kN/m² (or kN/m)"
          },
          {
            "sym": "b",
            "def": "Platform width",
            "unit": "m"
          },
          {
            "sym": "ρ",
            "def": "Unit weight of snow (taken as 4 kN/m³)",
            "unit": "kN/m³"
          }
        ],
        "conditions": [
          "a) Characteristic snow action based on annual exceedance probability 0.02 per EN 1991-1-3, national snow maps, local conditions and/or expert opinion.",
          "b) Snow creep and slipping characteristic actions specified by expert opinion."
        ]
      },
      EN13796_1_6_2_16: {
        "title": "6.2.16 Snow and frost actions on carriers",
        "summary": "References EN 12930 for snow/frost actions (increasing carrier load and wind-exposed area) and mandates stating in the operating manual if snow/frost loads are omitted from carrier dimensioning.",
        "scope": "Carriers of cableway installations.",
        "body": [
          "Snow and frost actions shall be determined in accordance with EN 12930."
        ],
        "conditions": [
          "a) Effects on carriers: (1) increase carrier load; (2) increase area exposed to wind.",
          "b) Omission disclosure: If snow and frost loads are not taken into account when dimensioning the carrier, this information shall be given in the operating manual."
        ]
      },
      EN13796_1_6_2_19: {
        "title": "6.2.19 Force transverse to the track (F_Y)",
        "summary": "Requires transverse track force F_Y to account for transverse acceleration (>= 0.10 g minimum in curves/passing loop unless verified lower), rope-guide horizontal deviations, and wind per 6.2.3.",
        "scope": "Funicular railway carriages.",
        "body": [
          "Force transverse to the funicular track F_Y shall account for: transverse acceleration, rope-guide forces, and wind action (per 6.2.3), including swaying forces."
        ],
        "conditions": [
          "Minimum transverse acceleration: At least 0.10 g during operation, particularly entering/leaving the passing loop and in curves (lower values allowed if verified by measurement or calculation).",
          "Rope-guide forces: Horizontal deviation from rollers at points and bends calculated geometrically with maximum allowable dynamic rope-tension variations."
        ]
      },
      EN13796_1_9_3: {
        "title": "9.3 Minimum wheel load under on-board brake",
        "summary": "Requires single-wheel load under worst stability conditions with on-board brake engaged to be >= 20 % of (1/n)·m·g·cos(α) (Formula 8), unless derailment is prevented.",
        "scope": "Chassis of funicular railways.",
        "body": [
          "If the on-board brake is engaged in the most unfavourable case regarding stability (wind speed limit during operation, load, braking deceleration, track gradient, travelling round curves), the load on any one wheel shall not be less than 20 % of Formula (8):"
        ],
        "equations": [
          {
            "expr": "F_wheel,min ≥ 0.20 × (1 / n) × m × g × cos(α)",
            "num": "(8)"
          }
        ],
        "symbols": [
          {
            "sym": "n",
            "def": "Number of wheels per carriage",
            "unit": "—"
          },
          {
            "sym": "m",
            "def": "Mass of the carriage when empty or loaded",
            "unit": "kg"
          },
          {
            "sym": "g",
            "def": "Gravitational acceleration",
            "unit": "m/s²"
          },
          {
            "sym": "α",
            "def": "Gradient of the track",
            "unit": "rad or °"
          }
        ],
        "conditions": [
          "Exception: Deviation from this requirement is possible if derailment of the chassis is prevented."
        ]
      },
      GB19402_3_6_8_1: {
        "title": "3.6.8.1–3.6.8.2 Snow load by elevation",
        "summary": "Defines snow load per covered area for elevation h_0 <= 2000 m via Equation (2) S = [1 + (h_0/350)²] × 0.4 kN/m² >= 0.9 kN/m², and meteorological data above 2000 m.",
        "scope": "Site snow load on covered areas (Section 3.6.8).",
        "body": [
          "3.6.8.1 At a location no more than 2000 m above sea level where snow load applies, snow load per square metre of covered area shall be determined by Equation (2):"
        ],
        "equations": [
          {
            "expr": "S = [1 + (h_0 / 350)²] × 0.4 kN/m² ≥ 0.9 kN/m²",
            "num": "(2)"
          }
        ],
        "symbols": [
          {
            "sym": "S",
            "def": "Snow load per square metre",
            "unit": "kN/m²"
          },
          {
            "sym": "h_0",
            "def": "Elevation above sea level (geological-survey authority)",
            "unit": "m"
          }
        ],
        "conditions": [
          "3.6.8.2 Exceptional conditions (elevation > 2000 m or heavy snowfall areas): Snow load shall be determined from local meteorological authority data."
        ]
      },
      GB19402_3_6_8_3: {
        "title": "3.6.8.3 Accumulated snow on car roof inside a station",
        "summary": "Specifies calculating accumulated snow on a car roof inside a station using 0.5 m depth and 0.4 kN/m³ density (0.20 kN/m²).",
        "scope": "Car roof snow load (Section 3.6.8).",
        "body": [
          "Accumulated snow on a car roof inside a station shall be calculated using a depth of 0.5 m and a density of 0.4 kN/m³ (yielding 0.5 × 0.4 = 0.20 kN/m²)."
        ],
        "conditions": []
      },
      GB19402_5_1_4: {
        "title": "5.1.4 Service brake and safety brake on drives",
        "summary": "Requires every main and auxiliary drive to have two independent automatic brakes (service + safety), with one acting directly on the drive sheave (single-brake exception if no negative driving force).",
        "scope": "Main and auxiliary drives (Section 5.1).",
        "body": [
          "Every main and auxiliary drive shall have two independent automatically acting brakes: a service brake and a safety brake. One brake shall act directly on the drive sheave."
        ],
        "conditions": [
          "Single-brake exception: Only one brake is permitted where, under every load condition, the funicular develops no negative driving force, stops naturally after loss of power, and cannot reverse after stopping."
        ]
      },
      GB19402_5_5_4: {
        "title": "5.5.4 Non-simultaneous brake application",
        "summary": "Prohibits simultaneous application of service and safety brakes except when necessary to prevent an imminent major accident.",
        "scope": "Drive station braking systems (Section 5.5).",
        "body": [
          "The service and safety brakes shall not apply simultaneously, except where this is necessary to prevent an imminent major accident."
        ],
        "conditions": []
      },
      GB19402_5_5_8: {
        "title": "5.5.8 Safety brake mounting location",
        "summary": "Mandates the safety brake to act directly on the drive sheave, on a drum with sufficient rope wraps, or on a brake disc connected to the drive sheave or drum.",
        "scope": "Safety brake installation (Section 5.5).",
        "body": [
          "The safety brake shall act directly on the drive sheave, on a drum having sufficient rope wraps, or on a brake disc connected to the drive sheave or drum."
        ],
        "conditions": [
          "Related clause 5.5.9: Manual control of the safety brake shall be available at the control console or another control position."
        ]
      },
      GB19402_5_7_2: {
        "title": "5.7.2 Multi-groove drive and driven sheaves",
        "summary": "Requires groove-depth checking devices on multi-groove sheaves and calculates inter-sheave rope tension using 30 % above the static friction coefficient in 3.6.4.1.",
        "scope": "Multi-groove drive and driven sheaves (Section 5.7).",
        "body": [
          "Multi-groove drive and driven sheaves shall have devices for checking groove depth.",
          "Under the most unfavorable load combination, rope tension between drive and driven sheaves shall be calculated using a value 30 % greater than the static friction coefficient in 3.6.4.1."
        ],
        "conditions": [
          "Cross-reference: Static friction coefficients per Clause 3.6.4.1 Table 1."
        ]
      },
      GB19402_5_11_1: {
        "title": "5.11.1 Haul-rope tensioning devices",
        "summary": "Recommends gravity/hydraulic tensioners (or car weight with verified min tension), requires min tension not to actuate the rail brake, and mandates a counter rope if required tension cannot be maintained.",
        "scope": "Tensioning devices (Section 5.11).",
        "body": [
          "The haul rope should normally be provided with a gravity or hydraulic tensioning device. The weight of a car may also be used for tensioning, but minimum rope tension shall be calculated.",
          "Minimum haul-rope tension in operation shall not cause the rail brake to operate. Where required haul-rope tension cannot be maintained during operation, a counter rope shall be installed."
        ],
        "conditions": [
          "Related clause 5.11.2: Structural components associated with haul rope and hydraulic tensioning cylinder shall have yield safety factor ≥ 3."
        ]
      },
      GB19402_8_2_5_1: {
        "title": "8.2.5.1 Minimum wheel load during rail-brake actuation",
        "summary": "Requires single-wheel load under worst stability conditions with one rail brake acting to be >= 20 % of (1/n) m g cos(α) (Equation 11).",
        "scope": "Car stability under rail-brake actuation (Section 8.2.5).",
        "body": [
          "With one rail brake operating under the most unfavorable stability conditions (maximum operating wind, maximum load, maximum braking deceleration, line inclination, and curve operation), the wheel load on any one wheel shall be at least 20 % of the value from Equation (11):"
        ],
        "equations": [
          {
            "expr": "F_wheel,min ≥ 0.20 × (1 / n) m g cos(α)",
            "num": "(11)"
          }
        ],
        "symbols": [
          {
            "sym": "n",
            "def": "Number of wheels per car",
            "unit": "—"
          },
          {
            "sym": "m",
            "def": "Mass of the empty car",
            "unit": "kg"
          },
          {
            "sym": "g",
            "def": "Gravitational acceleration",
            "unit": "m/s²"
          },
          {
            "sym": "α",
            "def": "Maximum line inclination",
            "unit": "rad or °"
          }
        ],
        "conditions": []
      },
      EN12385_8_T4: {
        "title": "EN 12385-8 Table 4 — Wire-rope breaking force table (outside preview PDF)"
      },
      EN13223: {
        "title": "EN 13223 — Drive systems and other mechanical equipment"
      },
      EN13243: {
        "title": "EN 13243 — Electrical equipment other than for drive systems"
      },
      EN1908: {
        "title": "EN 1908 — Tensioning devices"
      }
    },
    stdBasisNote: `Audit Basis: This software executes only ${CHECK_IDS.length} selected computational checks (CHK-01 to CHK-12) from BS EN 12929-1:2015, BS EN 12930:2015, BS EN 12927:2019, BS EN 13796-1:2017, BS EN 13107:2015, and GB 19402-2012; it is NOT proof of full compliance with all clauses of those standards, and zero checks from EN 1908 (INSO 11353) are implemented in this version. Bullwheel and closed-loop return sheave ratios (≥ ${DESIGN_STD.SHEAVE_RATIO.BULL_STD}) and the closed-loop spliced-rope static ceiling (S_t,stat ≤ ${DESIGN_STD.SF_CABLE.SPLICE_MAX.toFixed(1)} per EN 12930 §7.5.2(d)) act as failure criteria in both EN and EN + GB modes, steel-core (IWRC) selection fails in EN + GB (GB 19402 §4.1.2) and in EN spliced Closed Loop (EN 12927 Table 3 & EN 12385-8 §5.5) and is only conditionally usable in EN unspliced Open Loop with Table 4 end fixings and manufacturer certification, built-in FC/IWRC catalogs are unverified/general-lifting references (not verified against full EN 12385-8), Abt passing-loop horizontal-bend friction follows BS EN 12930 §7.2.3 per explicit wheel type (steel ${(DESIGN_STD.WHEEL_FRICTION.TYPES.steel.bend * 100).toFixed(1)}% / pneumatic ${(DESIGN_STD.WHEEL_FRICTION.TYPES.pneumatic.bend * 100).toFixed(1)}%) where the carriage physically enters the loop and closed-loop return-sheave bearing friction (roller ${(DESIGN_STD.SHEAVE_BEARING.TYPES.roller.coeff * 100).toFixed(1)}% / journal ${(DESIGN_STD.SHEAVE_BEARING.TYPES.journal.coeff * 100).toFixed(1)}% per EN 12930 §7.1.2(d) & §7.2.3 / GB §3.6.5) is applied separately without double-counting, rolling/roller resistances below BS EN 12930 §7.2.3 / GB 19402 §3.6.5 minima (steel ${(DESIGN_STD.WHEEL_FRICTION.TYPES.steel.straight * 100).toFixed(1)}% / pneumatic ${(DESIGN_STD.WHEEL_FRICTION.TYPES.pneumatic.straight * 100).toFixed(1)}% & lined rollers ${(DESIGN_STD.ROLLER_FRICTION.PLASTIC_LINED_MIN * 100).toFixed(1)}%) never produce a clean PASS, service braking deceleration cannot exceed emergency braking deceleration (a_b,serv ≤ a_b,emg), and J_rot = 0 without explicit declaration that rotating inertia is accounted for elsewhere triggers a Model Limitation warning (EN 12930 §9.4 / GB 19402 §5.3.2), peak power P_peak is evaluated on the actual speed/force profile in both directions while motor service factor K_s and peak divisor ${DESIGN_STD.IEC_PEAK_DIVISOR.toFixed(1)} are design assumptions (not EN/GB mandates), when roof snow is enabled one-sided snow on both cars/directions is also checked in the Design Envelope, track-brake minimum tension is evaluated at both carrier trucks/running gears, the final/safety brake must act directly on the drive sheave per EN 12929-1 §10.2.1 & GB 19402 §5.1.4 (S_b is a static-holding design assumption only), the emergency braking ceiling (≤ ${DESIGN_STD.ACCEL.EMERG_MAX.toFixed(2)} m/s²) is attributed to GB 19402 §5.5.3 (EN 13223 unavailable in project refs), track grade > ${DESIGN_STD.SLOPE_GRADE_PCT.MODEL_DOMAIN_MAX_PCT}% (${DESIGN_STD.SLOPE_GRADE_PCT.MODEL_DOMAIN_MAX_DEG}°) is flagged as a Model Limitation warning (not a standards FAIL), and out-of-service wind overturning (CHK-12: ${ENV_STD.WIND_Q_OOS_EN.toFixed(2)} kN/m² EN & ${ENV_STD.WIND_Q_OOS_GB.toFixed(2)} kN/m² GB with S_ot,oos ≥ ${ENV_STD.OT_SF_OOS_MIN.toFixed(2)}) is checked separately from operating wind (CHK-11) based on explicit station wind-shelter status (conservative default: unsheltered). In "EN + GB 19402 (Strict)" mode, stricter GB limits on rope safety factor (> ${DESIGN_STD.SF_CABLE.GB_STRICT_MIN.toFixed(1)}), GB 19402 §4.1.2 fibre-core mandate, GB 19402 §3.1.5 normal starting acceleration ceiling (≤ ${DESIGN_STD.ACCEL.START_GB_MAX.toFixed(2)} m/s²), GB 19402 §3.6.3 starting inertia (${DESIGN_STD.ACCEL.GB_START_INERTIA_FACTOR.toFixed(1)}× with min ${DESIGN_STD.ACCEL.GB_START_MIN_ACCEL.toFixed(2)} m/s²), service deceleration (≥ ${DESIGN_STD.ACCEL.SERV_GB_MIN.toFixed(2)} m/s²), GB 19402 §5.5.2 −15% brake force stopping condition, operating speed (≤ ${DESIGN_STD.SPEED_MAX.GB.toFixed(1)} m/s), and GB 19402 §8.6.2 & §4.2.4 (${DESIGN_STD.TTRIP.GB_BRAKE_DECEL.toFixed(1)} m/s²) track-brake trip criteria also act as failure criteria.`
  });
  /* ==I18N_END== */

  const FIELD_LABELS = {
    L: { fa: 'طول مایل خط (L)', en: 'Inclined Length (L)' },
    H: { fa: 'اختلاف ارتفاع (H)', en: 'Elevation Rise (H)' },
    cap: { fa: 'ظرفیت واگن (n)', en: 'Car Capacity (n)' },
    emptyMass: { fa: 'جرم خالی واگن', en: 'Empty Car Mass' },
    v: { fa: 'سرعت نامی (v)', en: 'Operating Speed (v)' },
    d: { fa: 'قطر کابل (d)', en: 'Rope Diameter (d)' },
    mbl: { fa: 'نیروی گسیختگی (MBL)', en: 'Min. Breaking Load (MBL)' },
    q: { fa: 'جرم واحد طول کابل (q)', en: 'Unit Rope Mass (q)' },
    Dbull: { fa: 'قطر فلکه محرک (D_bull)', en: 'Bullwheel Diameter (D_bull)' },
    Dret: { fa: 'قطر فلکه هرزگرد (D_ret)', en: 'Return Sheave Diameter (D_ret)' },
    T0: { fa: 'پیش‌کشش (T₀)', en: 'Lower Pretension (T₀)' },
    mu: { fa: 'ضریب اصطکاک شیار (μ)', en: 'Groove Friction (μ)' },
    eta: { fa: 'راندمان انتقال قدرت (η)', en: 'Drivetrain Efficiency (η)' },
    Ks: { fa: 'ضریب سرویس موتور (K_s)', en: 'Service Factor (K_s)' },
    Sb: { fa: 'ضریب نگهداری استاتیکی ترمز (S_b)', en: 'Static Hold Design Factor (S_b)' },
    aStart: { fa: 'شتاب راه‌اندازی', en: 'Starting Acceleration' },
    abServ: { fa: 'شتاب ترمز سرویس', en: 'Service Braking Decel.' },
    abEmerg: { fa: 'شتاب ترمز اضطراری', en: 'Emergency Braking Decel.' },
    fr: { fa: 'مقاومت غلتش چرخ (f_r)', en: 'Rolling Resistance (f_r)' },
    froller: { fa: 'مقاومت رولر کابل (f_rol)', en: 'Roller Resistance (f_rol)' },
    windArea: { fa: 'سطح بادگیر (A_ref)', en: 'Wind Area (A_ref)' },
    windQ: { fa: 'فشار باد کارکرد (q_w)', en: 'Operating Wind Pressure (q_w)' },
    trackGauge: { fa: 'عرض ریل / گیج مسیر (b_g)', en: 'Track Gauge (b_g)' },
    windHeight: { fa: 'ارتفاع مرکز فشار باد (h_w)', en: 'Wind Pressure Height (h_w)' },
    roofArea: { fa: 'مساحت سقف واگن (A_roof)', en: 'Carriage Roof Area (A_roof)' },
    Jrot: { fa: 'اینرسی چرخشی (J_rot)', en: 'Rotary Inertia (J_rot)' },
    jrotAccountedElsewhere: { fa: 'اعلام محاسبه اینرسی چرخان در جای دیگر (jrotAccountedElsewhere)', en: 'Rotary Inertia Accounted Elsewhere (jrotAccountedElsewhere)' },
    stdMode: { fa: 'معیار استاندارد (stdMode)', en: 'Standard Mode (stdMode)' },
    paxMass: { fa: 'جرم هر مسافر (paxMass)', en: 'Passenger Mass (paxMass)' },
    loadMode: { fa: 'سناریوی بارگذاری (loadMode)', en: 'Loading Mode (loadMode)' },
    ropeCore: { fa: 'نوع مغزی کابل (ropeCore)', en: 'Rope Core (ropeCore)' },
    ropeLoop: { fa: 'آرایش کابل (ropeLoop)', en: 'Rope Loop (ropeLoop)' },
    wrap: { fa: 'زاویه پیچش (wrap)', en: 'Wrap Angle (wrap)' },
    Nmotor: { fa: 'دور نامی موتور (Nmotor)', en: 'Motor Speed (Nmotor)' },
    wheelType: { fa: 'نوع چرخ واگن (wheelType)', en: 'Carriage Wheel Type (wheelType)' },
    sheaveBearing: { fa: 'یاتاقان فلکه برگشت (sheaveBearing)', en: 'Return Sheave Bearing (sheaveBearing)' },
    stationWindShelter: { fa: 'وضعیت پناهگاه باد ایستگاه (stationWindShelter)', en: 'Station Wind Shelter (stationWindShelter)' },
    iceEnabled: { fa: 'بار یخ روی کابل (iceEnabled)', en: 'Rope Ice Curtain (iceEnabled)' },
    snowEnabled: { fa: 'بار برف سقف واگن (snowEnabled)', en: 'Carriage Roof Snow (snowEnabled)' },
    paxUp: { fa: 'مسافر واگن 1', en: 'Car 1 Passengers' },
    paxDown: { fa: 'مسافر واگن 2', en: 'Car 2 Passengers' },
    paxUpCfg: { fa: 'مسافر واگن 1 (paxUp)', en: 'Car 1 Passengers (paxUp)' },
    paxDownCfg: { fa: 'مسافر واگن 2 (paxDown)', en: 'Car 2 Passengers (paxDown)' },
    customPaxUp: { fa: 'مسافر دستی واگن 1 (customPaxUp)', en: 'Custom Car 1 Passengers (customPaxUp)' },
    customPaxDown: { fa: 'مسافر دستی واگن 2 (customPaxDown)', en: 'Custom Car 2 Passengers (customPaxDown)' }
  };
