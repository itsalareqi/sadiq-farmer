/* ==========================================================================
   صديق المزارع الذكي — Yemen Open-Field Tomato & Potato PWA Logic
   100% In-App Custom Date Picker (Past & Today Only), Custom Option Sheets,
   Strict Crop-First Guard for Agricultural Log, Zero Browser Popups
   ========================================================================== */

(() => {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. Storage Keys & Yemeni Governorates Reference Data
  // --------------------------------------------------------------------------
  const STORAGE_KEYS = {
    ONBOARDING_DONE: 'yemen_agri_onboarding_v5',
    LOCATION: 'yemen_agri_location_v5',
    WEATHER: 'yemen_agri_weather_v5',
    CROP: 'yemen_agri_crop_v5',
    LOGS: 'yemen_agri_logs_v5',
    CHAT: 'yemen_agri_chat_v5',
    FONT_PX: 'yemen_agri_font_px_v1',
    SESSION_ID: 'yemen_agri_session_id_v1',
    AI_INSIGHTS: 'yemen_agri_ai_insights_v1',
    THREADS: 'yemen_agri_threads_v1',
    ACTIVE_THREAD_ID: 'yemen_agri_active_thread_v1'
  };

  const YEMEN_GOVERNORATES = [
    { id: 'sanaa', name: 'صنعاء', zone: 'مرتفعات وسطى (2250م)', lat: 15.3694, lon: 44.1910 },
    { id: 'dhamar', name: 'ذمار', zone: 'قاع جهران (2400م)', lat: 14.5426, lon: 44.4051 },
    { id: 'ibb', name: 'إب', zone: 'مرتفعات رطبة (2050م)', lat: 13.9759, lon: 44.1709 },
    { id: 'amran', name: 'عمران', zone: 'أحواض مرتفعة (2300م)', lat: 15.6594, lon: 43.9439 },
    { id: 'saada', name: 'صعدة', zone: 'أحواض شمالية (1850م)', lat: 16.9402, lon: 43.7639 },
    { id: 'taiz', name: 'تعز', zone: 'مرتفعات وأودية (1400م)', lat: 13.5789, lon: 44.0219 },
    { id: 'hudaydah', name: 'الحديدة', zone: 'سهل تهامة الساحلي', lat: 14.7979, lon: 42.9540 }
  ];

  const CROP_VARIETIES = {
    tomato: ['هجين 448', 'إليسا', 'توباز', 'سوبر رد', 'صنف محلي'],
    potato: ['سبونتا', 'أجريا', 'مونديال', 'ديزيريه', 'أريزونا']
  };

  // In-App Option Lists (Replaces All Native <select> Menus)
  const OPTION_CATALOGS = {
    pesticide: {
      title: 'اختر المبيد / المرض المستهدف',
      hiddenInputId: 'pesticideNameValue',
      displaySpanId: 'pesticideNameDisplay',
      items: [
        'مبيد فطري للندوة المتأخرة (مانكوزيب / ميتالاكسيل)',
        'مبيد فطري للندوة المبكرة (أزوكسيستروبين)',
        'مبيد حشري للذبابة البيضاء والمن (إيميداكلوبريد)',
        'مبيد حشري لحافرة أنفاق الطماطم (توتا أبسلوتا)',
        'مبيد عناكب وحلم (أبامكتين)',
        'مبيد نحاسي وقائي (أوكسي كلورور النحاس)',
        'أخرى (اكتب اسم المبيد)'
      ]
    },
    fertilizer: {
      title: 'اختر نوع السماد',
      hiddenInputId: 'fertilizerTypeValue',
      displaySpanId: 'fertilizerTypeDisplay',
      items: [
        'السماد الأبيض يوريا',
        'السماد المركب NPK',
        'عالي البوتاسيوم',
        'عالي الفسفور',
        'كالسيوم وبورون',
        'كاسرات ملوحة',
        'أخرى (اكتب اسم السماد)'
      ]
    },
    fieldWork: {
      title: 'اختر نوع العملية الحقلية',
      hiddenInputId: 'fieldWorkValue',
      displaySpanId: 'fieldWorkDisplay',
      items: [
        'ترديم',
        'تقليم',
        'تربيط دعامات',
        'إزالة نباتات مصابة',
        'أخرى (اكتب اسم العملية)'
      ]
    }
  };

  const ARABIC_MONTHS = [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
    'يوليو',
    'أغسطس',
    'سبتمبر',
    'أكتوبر',
    'نوفمبر',
    'ديسمبر'
  ];

  // --------------------------------------------------------------------------
  // 2. Yemeni Agricultural Dialect Dictionary & Proactive Field Rules
  // --------------------------------------------------------------------------
  const YEMENI_DIALECT_TERMS = [
    {
      keys: ['اللفحة', 'لفحة', 'لفحه'],
      scientific: 'الندوة المتأخرة أو المبكرة (Late / Early Blight) — مرض فطري ينشط مع الرطوبة العالية وندى الصباح.'
    },
    {
      keys: ['الدبس', 'دبس', 'ندوة عسلية'],
      scientific: 'إفرازات عسلية ناتجة عن حشرة المنّ أو الذبابة البيضاء وتجذب العفن الهبابي.'
    },
    {
      keys: ['الرمد', 'رمد'],
      scientific: 'البياض الدقيقي (Powdery Mildew) أو تبقع الأوراق الفطري.'
    },
    {
      keys: ['السّافي', 'السافي', 'سافي'],
      scientific: 'الرياح الجافة المحملة بالغبار التي تسبب جفاف حواف الأوراق وتساقط الأزهار.'
    },
    {
      keys: ['الترديم', 'ترديم'],
      scientific: 'تحضين التربة حول سيقان البطاطس والطماطم لحماية الدرنات من الاخضرار وتقوية الجذور.'
    },
    {
      keys: ['السقيا', 'سقيا'],
      scientific: 'جدولة الري الحقلي وتوازن الرطوبة الأرضية.'
    },
    {
      keys: ['الناموسة البيضاء', 'الذبابة البيضاء', 'ذبابة بيضاء'],
      scientific: 'الذبابة البيضاء (Bemisia tabaci) — ناقلة فيروس تجعد واصفرار أوراق الطماطم (TYLCV).'
    },
    {
      keys: ['الضريب', 'الصقيع', 'صقيع'],
      scientific: 'انخفاض الحرارة الليلية دون 4 درجات مئوية مما يسبب تجمد العصارة النباتية وتلف الأنسجة.'
    }
  ];

  const AGRI_RULES = [
    {
      id: 'frost_danger',
      severity: 'high',
      title: 'تحذير صقيع (ضريب) ليلي محتمل',
      condition: (ctx) => ctx.weather && ctx.weather.minTemp <= 4,
      message: (ctx) =>
        `صغرى الليلة المتوقعة ${ctx.weather.minTemp}°م في ${ctx.location.name}. يُنصح بإعطاء رية خفيفة قبل الغروب لتدفئة التربة وتقليل أثر الصقيع على ${ctx.cropLabel}.`
    },
    {
      id: 'late_blight_risk',
      severity: 'high',
      title: 'خطر مرتفع للندوة المتأخرة (اللفحة)',
      condition: (ctx) =>
        ctx.weather && ctx.weather.humidity >= 75 && ctx.weather.temp >= 11 && ctx.weather.temp <= 23,
      message: (ctx) =>
        `الرطوبة الحالية ${ctx.weather.humidity}% مع حرارة معتدلة (${ctx.weather.temp}°م) تهيئ بيئة مثالية للفحة. افحص السطح السفلي للأوراق وتجنب الري المسائي.`
    },
    {
      id: 'wind_spray_halt',
      severity: 'medium',
      title: 'رياح نشطة — أوقف الرش الورقي',
      condition: (ctx) => ctx.weather && ctx.weather.wind >= 18,
      message: (ctx) =>
        `سرعة الرياح ${ctx.weather.wind} كم/س. يُمنع رش المبيدات أو المغذيات الورقية حالياً لتفادي انجراف المحلول وفقدان الفعالية.`
    },
    {
      id: 'heat_whitefly_alert',
      severity: 'medium',
      title: 'إجهاد حراري ونشاط الذبابة البيضاء',
      condition: (ctx) => ctx.weather && ctx.weather.temp >= 32,
      message: (ctx) =>
        `الحرارة مرتفعة (${ctx.weather.temp}°م). قسّم الري إلى فترات صباحية مبكرة وراقب الذبابة البيضاء (الناموسة البيضاء) والعناكب.`
    },
    {
      id: 'salinity_management',
      severity: 'medium',
      title: 'تنبيه إدارة الملوحة في الحقل',
      condition: (ctx) => ctx.crop && ctx.crop.salinity === true,
      message: () =>
        'بسبب وجود ملوحة في الماء أو التربة: أضف كاسرات ملوحة (هيوميك أسيد + كالسيوم) بانتظام وتجنب تعطيش النبات لئلا تتركز الأملاح حول الجذور.'
    },
    {
      id: 'potato_earthing_up',
      severity: 'low',
      title: 'موعد الترديم وتغطية الدرنات',
      condition: (ctx) => ctx.crop && ctx.crop.type === 'potato' && ctx.ageDays >= 25 && ctx.ageDays <= 45,
      message: (ctx) =>
        `عمر البطاطس ${ctx.ageDays} يوماً: نفّذ عملية الترديم (التحضين) جيداً لمنع تعرض الدرنات للشمس واخضرارها وحمايتها من فراشة درنات البطاطس.`
    },
    {
      id: 'tomato_calcium_boron',
      severity: 'low',
      title: 'دعم العقد ومنع عفن الطرف الزهري',
      condition: (ctx) => ctx.crop && ctx.crop.type === 'tomato' && ctx.ageDays >= 35 && ctx.ageDays <= 75,
      message: (ctx) =>
        `عمر الطماطم ${ctx.ageDays} يوماً (مرحلة التزهير والعقد): احرص على رش الكالسيوم والبورون صباحاً وانتظام السقيا لمنع عفن الطرف الزهري.`
    }
  ];

  // --------------------------------------------------------------------------
  // 3. Application State
  // --------------------------------------------------------------------------
  let state = {
    location: loadJSON(STORAGE_KEYS.LOCATION, null),
    weather: loadJSON(STORAGE_KEYS.WEATHER, null),
    crop: loadJSON(STORAGE_KEYS.CROP, null),
    logs: loadJSON(STORAGE_KEYS.LOGS, []),
    threads: [],
    activeThreadId: null,
    chatHistory: [],
    lastMainTab: 'farm',
    aiInsights: loadJSON(STORAGE_KEYS.AI_INSIGHTS, null),
    aiInsightsLoading: false,
    pendingImageBase64: null,
    pendingImageMime: 'image/jpeg',
    isEditingCrop: false,
    confirmCallback: null,
    onboardingIndex: 0,
    isRecording: false,
    recognitionInstance: null,
    committedText: '',
    livePhraseText: '',
    activeSpeakingBtn: null,
    activeDateTarget: null,
    calViewYear: new Date().getFullYear(),
    calViewMonth: new Date().getMonth()
  };

  // --------------------------------------------------------------------------
  // 4. Safe Storage Helpers & SVG Icon Bank (ZERO Emojis)
  // --------------------------------------------------------------------------
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      try {
        localStorage.removeItem(STORAGE_KEYS.AI_INSIGHTS);
        localStorage.removeItem(STORAGE_KEYS.CHAT);
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        showToast('ذاكرة المتصفح ممتلئة — يمكنك تفريغ الكاش من زر التثبيت', 'warn');
      }
    }
  }

  function getSvgIcon(name) {
    const icons = {
      tomato: `<svg width="26" height="26" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="20" r="11" fill="#C93B2B"/><path d="M18 9C16 6 12 6 10 8C13 9 15 10 18 11C21 10 23 9 26 8C24 6 20 6 18 9Z" fill="#236454"/><path d="M18 6V11" stroke="#236454" stroke-width="2" stroke-linecap="round"/></svg>`,
      potato: `<svg width="26" height="26" viewBox="0 0 36 36" fill="none"><path d="M10 19C9 13 14 9 20 10C26 11 29 16 27 22C25 27 18 28 13 26C10 24.5 10.5 22 10 19Z" fill="#DF7A35"/><circle cx="16" cy="16" r="1.2" fill="#8C4718"/><circle cx="22" cy="19" r="1.2" fill="#8C4718"/><circle cx="18" cy="23" r="1.1" fill="#8C4718"/></svg>`,
      safe: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
      danger: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
      pesticide: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v4M14 2v4M8 6h8l2 4v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V10l2-4z"/><path d="M18 11h3M18 14h2"/></svg>`,
      fertilizer: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22V12"/><path d="M12 12c-4 0-7-2.5-7-6.5 4 0 7 2.5 7 6.5Z"/><path d="M12 12c4 0 7-2.5 7-6.5-4 0-7 2.5-7 6.5Z"/></svg>`,
      irrigation: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
      field: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
      trash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
      share: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`,
      speaker: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
      stopSquare: `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="2.5"/></svg>`,
      checkSmall: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
      sparkle: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"/></svg>`,
      chatMini: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`
    };
    return icons[name] || '';
  }

  // --------------------------------------------------------------------------
  // 5. Local Date Utilities (Strict Past & Today Only Enforcement)
  // --------------------------------------------------------------------------
  function getTodayIsoLocal() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDaysToIso(isoStr, deltaDays) {
    const [y, m, d] = isoStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + deltaDays);
    const yy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
  }

  function formatArabicDateLabel(isoStr) {
    if (!isoStr || !isoStr.includes('-')) return 'اختر التاريخ';
    const [y, m, d] = isoStr.split('-').map(Number);
    const todayIso = getTodayIsoLocal();
    const yesterdayIso = addDaysToIso(todayIso, -1);
    const monthName = ARABIC_MONTHS[m - 1] || '';

    if (isoStr === todayIso) {
      return `اليوم — ${d} ${monthName} ${y}`;
    }
    if (isoStr === yesterdayIso) {
      return `أمس — ${d} ${monthName} ${y}`;
    }
    return `${d} ${monthName} ${y}`;
  }

  function isFutureDateIso(isoStr) {
    return isoStr > getTodayIsoLocal();
  }

  // --------------------------------------------------------------------------
  // 6. Custom Toast Notification System
  // --------------------------------------------------------------------------
  function showToast(message, type = 'success', durationMs = 3600) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast-item toast-${type}`;
    const iconSvg = type === 'success' ? getSvgIcon('safe') : getSvgIcon('danger');
    toast.innerHTML = `${iconSvg}<span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-8px)';
      toast.style.transition = 'all 0.22s ease';
      setTimeout(() => toast.remove(), 240);
    }, durationMs);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // --------------------------------------------------------------------------
  // 7. Splash Screen & Full-Width Swipeable Onboarding Carousel
  // --------------------------------------------------------------------------
  function runSplashAndStartupFlow() {
    const splash = document.getElementById('splashScreen');
    const onboardingSeen = localStorage.getItem(STORAGE_KEYS.ONBOARDING_DONE) === '1';

    setTimeout(() => {
      if (splash) {
        splash.classList.add('fade-out');
        setTimeout(() => splash.classList.add('hidden'), 380);
      }

      if (!onboardingSeen) {
        openOnboardingCarousel(false);
      } else {
        startWeatherAndLocation();
      }
    }, 1500);
  }

  function openOnboardingCarousel(isReplay = false) {
    const overlay = document.getElementById('onboardingOverlay');
    if (!overlay) return;

    overlay.dataset.isReplay = isReplay ? '1' : '0';
    overlay.classList.remove('hidden');
    goToOnboardingSlide(0, false);
  }

  function goToOnboardingSlide(index, animate = true) {
    const clamped = Math.min(2, Math.max(0, index));
    state.onboardingIndex = clamped;

    const track = document.getElementById('onboardingTrack');
    const dots = document.querySelectorAll('#onboardingDots .ob-dot');
    const nextBtn = document.getElementById('onboardingNextBtn');
    const stepLabel = document.getElementById('onboardingStepLabel');

    if (track) {
      track.style.transition = animate ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
      track.style.transform = `translateX(${clamped * 100}%)`;
    }

    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === clamped);
    });

    if (stepLabel) {
      stepLabel.textContent = `${clamped + 1} من 3`;
    }

    if (nextBtn) {
      nextBtn.querySelector('span').textContent =
        clamped === 2 ? 'ابدأ استخدام التطبيق' : 'التالي';
    }
  }

  function completeOnboarding() {
    const overlay = document.getElementById('onboardingOverlay');
    const isReplay = overlay && overlay.dataset.isReplay === '1';
    localStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, '1');
    if (overlay) overlay.classList.add('hidden');

    if (!isReplay || !state.location) {
      startWeatherAndLocation();
    }
  }

  function setupOnboardingEvents() {
    const viewport = document.getElementById('onboardingViewport');
    const nextBtn = document.getElementById('onboardingNextBtn');
    const skipBtn = document.getElementById('skipOnboardingBtn');
    const reopenBtn = document.getElementById('reopenOnboardingBtn');

    if (viewport) {
      let touchStartX = 0;
      let touchStartY = 0;

      viewport.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches && e.touches.length === 1) {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
          }
        },
        { passive: true }
      );

      viewport.addEventListener(
        'touchend',
        (e) => {
          if (!e.changedTouches || e.changedTouches.length === 0) return;
          const dx = e.changedTouches[0].clientX - touchStartX;
          const dy = e.changedTouches[0].clientY - touchStartY;

          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
            if (dx > 0 && state.onboardingIndex < 2) {
              goToOnboardingSlide(state.onboardingIndex + 1, true);
            } else if (dx < 0 && state.onboardingIndex > 0) {
              goToOnboardingSlide(state.onboardingIndex - 1, true);
            }
          }
        },
        { passive: true }
      );
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (state.onboardingIndex < 2) {
          goToOnboardingSlide(state.onboardingIndex + 1, true);
        } else {
          completeOnboarding();
        }
      });
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', completeOnboarding);
    }

    if (reopenBtn) {
      reopenBtn.addEventListener('click', () => openOnboardingCarousel(true));
    }
  }

  function startWeatherAndLocation() {
    if (state.location) {
      renderWeatherUI();
      setLocationAndFetchWeather(state.location);
    } else {
      detectGpsLocation(false);
    }
  }

  // --------------------------------------------------------------------------
  // 8. Offline Guard + Persistent IndexedDB Audio Cache + Natural Arabic TTS
  // --------------------------------------------------------------------------
  const OFFLINE_AI_MSG = 'يرجى تشغيل الإنترنت لكي تستخدم هذه الميزة';
  const ttsAudioCache = new Map();
  let activeTtsAudio = null;
  let activeTtsFetchController = null;

  function isAppOnline() {
    return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  }

  function requireOnlineForAi() {
    if (!isAppOnline()) {
      showToast(OFFLINE_AI_MSG, 'warn', 3800);
      return false;
    }
    return true;
  }

  function updateOfflineBannerUI() {
    const banner = document.getElementById('offlineBanner');
    if (!banner) return;
    banner.classList.toggle('hidden', isAppOnline());
  }

  // Persistent IndexedDB cache for TTS audio (0 API calls on replay & works offline!)
  function openTtsDb() {
    return new Promise((resolve) => {
      if (!('indexedDB' in window)) return resolve(null);
      try {
        const req = indexedDB.open('sadiq_tts_cache_db', 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('clips')) {
            db.createObjectStore('clips', { keyPath: 'key' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function idbGetTtsClip(cacheKey) {
    const db = await openTtsDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction('clips', 'readonly');
        const req = tx.objectStore('clips').get(cacheKey);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function clearTtsAudioDb() {
    try {
      ttsAudioCache.forEach((url) => {
        try { URL.revokeObjectURL(url); } catch (_) {}
      });
      ttsAudioCache.clear();
      const db = await openTtsDb();
      if (!db) return;
      const tx = db.transaction('clips', 'readwrite');
      tx.objectStore('clips').clear();
    } catch (_) {}
  }

  async function idbSaveTtsClip(cacheKey, audioBase64, mimeType) {
    const db = await openTtsDb();
    if (!db) return;
    try {
      const tx = db.transaction('clips', 'readwrite');
      const store = tx.objectStore('clips');
      const allReq = store.getAll();
      allReq.onsuccess = () => {
        try {
          const items = Array.isArray(allReq.result) ? allReq.result : [];
          if (items.length >= 10) {
            items.sort((a, b) => (a.savedAt || 0) - (b.savedAt || 0));
            const toRemove = items.slice(0, items.length - 9);
            toRemove.forEach((oldItem) => {
              if (oldItem && oldItem.key) store.delete(oldItem.key);
            });
          }
          store.put({
            key: cacheKey,
            audioBase64,
            mimeType: mimeType || 'audio/wav',
            savedAt: Date.now()
          });
        } catch (_) {}
      };
    } catch (_) {
      await clearTtsAudioDb();
    }
  }

  let browserSpeechTimer = null;
  let browserChunkWatchdog = null;
  let browserSpeechSessionToken = 0;
  let ttsSessionToken = 0;

  function resetAudioButtonUI(btnEl) {
    if (!btnEl) return;
    btnEl.classList.remove('speaking', 'loading-audio');
    btnEl.innerHTML = `${getSvgIcon('speaker')}<span>استماع للرد</span>`;
  }

  function stopActiveSpeech() {
    ttsSessionToken += 1;
    browserSpeechSessionToken += 1;
    if (browserSpeechTimer) {
      clearInterval(browserSpeechTimer);
      browserSpeechTimer = null;
    }
    if (browserChunkWatchdog) {
      clearTimeout(browserChunkWatchdog);
      browserChunkWatchdog = null;
    }
    if (activeTtsFetchController) {
      try {
        activeTtsFetchController.abort();
      } catch (_) {}
      activeTtsFetchController = null;
    }
    if (activeTtsAudio) {
      try {
        activeTtsAudio.pause();
        activeTtsAudio.currentTime = 0;
        activeTtsAudio.onended = null;
        activeTtsAudio.onerror = null;
      } catch (_) {}
      activeTtsAudio = null;
    }
    if ('speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
    }
    window.__sadiqActiveUtterance = null;
    if (state.activeSpeakingBtn) {
      resetAudioButtonUI(state.activeSpeakingBtn);
      state.activeSpeakingBtn = null;
    }
  }

  function base64ToBlobUrl(base64Str, mimeType) {
    const binary = atob(base64Str);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
    return URL.createObjectURL(blob);
  }

  function splitArabicSentencesForSpeech(text, maxChunkLen = 80) {
    const normalized = String(text || '')
      .replace(/([.!؟؛:\n]+)\s*/g, '$1|')
      .replace(/،\s+/g, '،|');
    const rawParts = normalized
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);

    const chunks = [];
    let buffer = '';

    for (const part of rawParts) {
      if (part.length > maxChunkLen) {
        if (buffer) {
          chunks.push(buffer.trim());
          buffer = '';
        }
        const words = part.split(/\s+/);
        let cur = '';
        for (const w of words) {
          if ((cur + ' ' + w).trim().length > maxChunkLen && cur) {
            chunks.push(cur.trim());
            cur = w;
          } else {
            cur = (cur + ' ' + w).trim();
          }
        }
        if (cur) chunks.push(cur.trim());
      } else if ((buffer + ' ' + part).trim().length <= maxChunkLen) {
        buffer = (buffer + ' ' + part).trim();
      } else {
        if (buffer) chunks.push(buffer.trim());
        buffer = part;
      }
    }
    if (buffer) chunks.push(buffer.trim());
    return chunks.length > 0 ? chunks : [String(text || '').trim()];
  }

  function playBrowserSpeechFallback(cleanSpeechText, buttonEl) {
    if (!('speechSynthesis' in window)) {
      resetAudioButtonUI(buttonEl);
      state.activeSpeakingBtn = null;
      showToast('تعذر تشغيل الصوت حالياً، يرجى المحاولة لاحقاً.', 'warn');
      return;
    }

    const wasBusy = window.speechSynthesis.speaking || window.speechSynthesis.pending;
    if (wasBusy) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }

    const chunks = splitArabicSentencesForSpeech(cleanSpeechText, 80);
    const token = ++browserSpeechSessionToken;

    state.activeSpeakingBtn = buttonEl;
    buttonEl.classList.remove('loading-audio');
    buttonEl.classList.add('speaking');
    buttonEl.innerHTML = `${getSvgIcon('stopSquare')}<span>إيقاف الصوت</span>`;

    // Keep Android Chrome SpeechSynthesis engine awake across long multi-chunk playback
    if (browserSpeechTimer) clearInterval(browserSpeechTimer);
    browserSpeechTimer = setInterval(() => {
      if (token !== browserSpeechSessionToken) {
        clearInterval(browserSpeechTimer);
        browserSpeechTimer = null;
        return;
      }
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch (_) {}
    }, 2500);

    let idx = 0;
    const speakNextChunk = () => {
      if (token !== browserSpeechSessionToken) return;
      if (browserChunkWatchdog) {
        clearTimeout(browserChunkWatchdog);
        browserChunkWatchdog = null;
      }
      if (idx >= chunks.length) {
        if (state.activeSpeakingBtn === buttonEl) stopActiveSpeech();
        return;
      }

      const chunkText = chunks[idx];
      idx += 1;

      const voices = window.speechSynthesis.getVoices();
      const arabicVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ar'));

      const utt = new SpeechSynthesisUtterance(chunkText);
      // Prevent V8 Garbage Collection on Android Chrome from killing onend mid-speech!
      window.__sadiqActiveUtterance = utt;
      utt.lang = 'ar-SA';
      utt.rate = 0.98;
      utt.pitch = 1.0;
      if (arabicVoice) utt.voice = arabicVoice;

      let advanced = false;
      const advanceOnce = () => {
        if (advanced || token !== browserSpeechSessionToken) return;
        advanced = true;
        if (browserChunkWatchdog) {
          clearTimeout(browserChunkWatchdog);
          browserChunkWatchdog = null;
        }
        setTimeout(speakNextChunk, 45);
      };

      utt.onend = advanceOnce;
      utt.onerror = advanceOnce;

      // Per-chunk safety watchdog in case Android TTS silently drops onend
      const maxChunkWaitMs = Math.max(4500, chunkText.length * 135);
      browserChunkWatchdog = setTimeout(() => {
        if (!advanced && token === browserSpeechSessionToken) {
          try {
            window.speechSynthesis.cancel();
          } catch (_) {}
          advanceOnce();
        }
      }, maxChunkWaitMs);

      try {
        window.speechSynthesis.speak(utt);
      } catch (_) {
        advanceOnce();
      }
    };

    setTimeout(() => {
      if (token === browserSpeechSessionToken) speakNextChunk();
    }, wasBusy ? 90 : 10);
  }

  async function fetchOrGetCachedTtsBlobUrl(chunkText, sessionToken, timeoutMs = 6500) {
    const cacheKey = chunkText.slice(0, 600);
    if (ttsAudioCache.has(cacheKey)) {
      return ttsAudioCache.get(cacheKey);
    }

    const persisted = await idbGetTtsClip(cacheKey);
    if (persisted && persisted.audioBase64) {
      const blobUrl = base64ToBlobUrl(persisted.audioBase64, persisted.mimeType || 'audio/wav');
      ttsAudioCache.set(cacheKey, blobUrl);
      return blobUrl;
    }

    if (!isAppOnline() || sessionToken !== ttsSessionToken) return null;

    const controller = new AbortController();
    activeTtsFetchController = controller;
    const tid = setTimeout(() => {
      try {
        controller.abort();
      } catch (_) {}
    }, timeoutMs);

    try {
      const resp = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          mode: 'tts',
          text: chunkText
        })
      });
      clearTimeout(tid);
      if (sessionToken !== ttsSessionToken) return null;
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.ok && data.audioBase64) {
          const mime = data.mimeType || 'audio/wav';
          const blobUrl = base64ToBlobUrl(data.audioBase64, mime);
          ttsAudioCache.set(cacheKey, blobUrl);
          idbSaveTtsClip(cacheKey, data.audioBase64, mime);
          return blobUrl;
        }
      }
    } catch (_) {
      clearTimeout(tid);
    } finally {
      if (activeTtsFetchController === controller) {
        activeTtsFetchController = null;
      }
    }
    return null;
  }

  async function toggleSpeakAiReply(rawText, buttonEl) {
    const wasSameButton = state.activeSpeakingBtn === buttonEl;
    stopActiveSpeech();
    if (wasSameButton) return;

    const cleanSpeechText = String(rawText)
      .replace(/[#*`>_~•▪●-]+/g, ' ')
      .replace(/\s*\n+\s*/g, '، ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanSpeechText) return;

    // Split into <= 340-char sentence chunks so every single line of long replies plays completely
    const apiChunks = splitArabicSentencesForSpeech(cleanSpeechText, 340);
    const sessionToken = ++ttsSessionToken;

    // Check if chunk 0 is already cached offline
    const firstKey = apiChunks[0].slice(0, 600);
    const hasFirstCached = ttsAudioCache.has(firstKey) || Boolean(await idbGetTtsClip(firstKey));
    if (!hasFirstCached && !requireOnlineForAi()) return;

    state.activeSpeakingBtn = buttonEl;
    buttonEl.classList.add('loading-audio');
    buttonEl.innerHTML = `${getSvgIcon('sparkle')}<span>جاري تجهيز الصوت...</span>`;

    // Sequential multi-chunk player with background prefetching of chunk i+1
    const prefetchedPromises = new Map();
    const getChunkPromise = (idx) => {
      if (idx >= apiChunks.length) return Promise.resolve(null);
      if (!prefetchedPromises.has(idx)) {
        prefetchedPromises.set(idx, fetchOrGetCachedTtsBlobUrl(apiChunks[idx], sessionToken, 6500));
      }
      return prefetchedPromises.get(idx);
    };

    for (let i = 0; i < apiChunks.length; i += 1) {
      if (sessionToken !== ttsSessionToken) return;

      const blobUrl = await getChunkPromise(i);
      if (sessionToken !== ttsSessionToken) return;

      if (!blobUrl) {
        // Fallback smoothly to browser speech for the remaining unread chunks!
        const remainingText = apiChunks.slice(i).join('، ');
        playBrowserSpeechFallback(remainingText, buttonEl);
        return;
      }

      // Start prefetching the NEXT chunk while current chunk plays!
      if (i + 1 < apiChunks.length) {
        getChunkPromise(i + 1);
      }

      const playedOk = await new Promise((resolvePlay) => {
        if (sessionToken !== ttsSessionToken) return resolvePlay(false);
        const audioEl = new Audio(blobUrl);
        audioEl.preload = 'auto';
        activeTtsAudio = audioEl;

        buttonEl.classList.remove('loading-audio');
        buttonEl.classList.add('speaking');
        buttonEl.innerHTML = `${getSvgIcon('stopSquare')}<span>إيقاف الصوت</span>`;

        audioEl.onended = () => resolvePlay(true);
        audioEl.onerror = () => resolvePlay(false);

        audioEl.play().catch(() => {
          if (sessionToken === ttsSessionToken && i === 0) {
            buttonEl.classList.remove('speaking', 'loading-audio');
            buttonEl.innerHTML = `${getSvgIcon('speaker')}<span>تشغيل الصوت</span>`;
            state.activeSpeakingBtn = null;
            showToast('الصوت جاهز — اضغط «تشغيل الصوت» للاستماع.', 'success', 2600);
          }
          resolvePlay(false);
        });
      });

      if (!playedOk) {
        if (sessionToken === ttsSessionToken && state.activeSpeakingBtn === buttonEl) {
          const remainingText = apiChunks.slice(i).join('، ');
          playBrowserSpeechFallback(remainingText, buttonEl);
        }
        return;
      }
    }

    if (sessionToken === ttsSessionToken && state.activeSpeakingBtn === buttonEl) {
      stopActiveSpeech();
    }
  }
  // --------------------------------------------------------------------------
  // 9. Share Case Report with Agricultural Engineer
  // --------------------------------------------------------------------------
  async function shareCaseWithEngineer(subjectTitle, detailsBody) {
    const locText = state.location ? `${state.location.name} (${state.location.zone})` : 'غير محددة';
    const weatherText = state.weather
      ? `الحرارة ${state.weather.temp}°م | الرطوبة ${state.weather.humidity}% | الرياح ${state.weather.wind} كم/س | صغرى الليلة ${state.weather.minTemp}°م (${state.weather.desc})`
      : 'غير متوفر';

    let cropText = 'لم يُحدد محصول بعد';
    if (state.crop) {
      const cLabel = state.crop.type === 'tomato' ? 'طماطم' : 'بطاطس';
      const age = calculateDaysBetween(state.crop.plantingDate);
      const stage = getCropStageDetails(state.crop.type, age).name;
      cropText = `${cLabel} (${state.crop.variety}) — العمر: ${age} يوم (${stage}) — المساحة: ${state.crop.area} لبنة — الري: ${state.crop.irrigationType}`;
    }

    const reportText = [
      'استشارة زراعية — صديق المزارع الذكي (اليمن)',
      `الموضوع: ${subjectTitle}`,
      `المنطقة: ${locText}`,
      `المحصول: ${cropText}`,
      `الطقس الحي: ${weatherText}`,
      '--- تفاصيل الحالة والتشخيص ---',
      detailsBody.trim()
    ].join('\n');

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'استشارة زراعية - صديق المزارع الذكي',
          text: reportText
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(reportText);
      showToast('تم نسخ تقرير الحالة لمشاركته مع المهندس الزراعي', 'success');
    } catch {
      showToast('تعذر النسخ التلقائي، يرجى المحاولة يدوياً', 'warn');
    }
  }

  // --------------------------------------------------------------------------
  // 10. Custom Bottom Sheets Manager + In-App Date & Option Pickers
  // --------------------------------------------------------------------------
  function openSheet(sheetId, keepParentSheet = false) {
    if (!keepParentSheet) {
      closeAllSheets(true);
    }
    const backdrop = document.getElementById('sheetBackdrop');
    const sheet = document.getElementById(sheetId);
    if (!backdrop || !sheet) return;

    backdrop.classList.remove('hidden');
    sheet.classList.remove('hidden');
    requestAnimationFrame(() => {
      backdrop.classList.add('visible');
      sheet.classList.add('open');
    });
  }

  function closeSingleSheet(sheetId) {
    const sheet = document.getElementById(sheetId);
    if (!sheet) return;
    sheet.classList.remove('open');
    setTimeout(() => {
      sheet.classList.add('hidden');
      const anyOpen = document.querySelector('.bottom-sheet.open');
      if (!anyOpen) {
        const backdrop = document.getElementById('sheetBackdrop');
        if (backdrop) {
          backdrop.classList.remove('visible');
          backdrop.classList.add('hidden');
        }
      }
    }, 260);
  }

  function closeAllSheets(immediate = false) {
    const backdrop = document.getElementById('sheetBackdrop');
    const sheets = document.querySelectorAll('.bottom-sheet');

    if (immediate) {
      if (backdrop) {
        backdrop.classList.remove('visible');
        backdrop.classList.add('hidden');
      }
      sheets.forEach((s) => {
        s.classList.remove('open');
        s.classList.add('hidden');
      });
      return;
    }

    if (backdrop) backdrop.classList.remove('visible');
    sheets.forEach((s) => s.classList.remove('open'));

    setTimeout(() => {
      if (backdrop) backdrop.classList.add('hidden');
      sheets.forEach((s) => s.classList.add('hidden'));
    }, 280);
  }

  function openConfirmSheet({ title, message, confirmLabel, onConfirm }) {
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmMessage').textContent = message;
    const actionBtn = document.getElementById('confirmActionBtn');
    actionBtn.textContent = confirmLabel || 'تأكيد';
    state.confirmCallback = onConfirm;
    openSheet('confirmSheet');
  }

  // Custom In-App Option Selector Sheet
  function openCustomOptionPicker(catalogKey) {
    const catalog = OPTION_CATALOGS[catalogKey];
    if (!catalog) return;

    const titleEl = document.getElementById('customOptionSheetTitle');
    const listEl = document.getElementById('customOptionList');
    const hiddenInput = document.getElementById(catalog.hiddenInputId);
    const displaySpan = document.getElementById(catalog.displaySpanId);

    titleEl.textContent = catalog.title;
    const currentVal = hiddenInput.value;

    listEl.innerHTML = catalog.items
      .map((itemText) => {
        const isSel = itemText === currentVal;
        return `
          <button type="button" class="option-choice-row ${isSel ? 'selected' : ''}" data-opt-val="${escapeHtml(itemText)}">
            <span>${escapeHtml(itemText)}</span>
            <span class="option-radio-dot">${isSel ? getSvgIcon('checkSmall') : ''}</span>
          </button>
        `;
      })
      .join('');

    listEl.querySelectorAll('.option-choice-row').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.optVal;
        hiddenInput.value = chosen;
        displaySpan.textContent = chosen;
        const customConfigMap = {
          fertilizer: { groupId: 'customFertilizerNameGroup', inputId: 'customFertilizerNameInput' },
          pesticide: { groupId: 'customPesticideNameGroup', inputId: 'customPesticideNameInput' },
          fieldWork: { groupId: 'customFieldWorkNameGroup', inputId: 'customFieldWorkNameInput' }
        };
        if (customConfigMap[catalogKey]) {
          const cfg = customConfigMap[catalogKey];
          const customGroup = document.getElementById(cfg.groupId);
          const customInput = document.getElementById(cfg.inputId);
          const isOther = chosen.startsWith('أخرى');
          if (customGroup) customGroup.classList.toggle('hidden', !isOther);
          if (isOther && customInput) {
            setTimeout(() => customInput.focus(), 120);
          }
        }
        closeSingleSheet('customOptionSheet');
      });
    });

    openSheet('customOptionSheet', true);
  }

  // Custom In-App Calendar Date Picker (Past & Today Only)
  function setDateFieldValue(targetKey, isoStr) {
    const safeIso = isFutureDateIso(isoStr) ? getTodayIsoLocal() : isoStr;
    if (targetKey === 'crop') {
      document.getElementById('cropDateInput').value = safeIso;
      document.getElementById('cropDateDisplay').textContent = formatArabicDateLabel(safeIso);
    } else if (targetKey === 'log') {
      document.getElementById('logDateInput').value = safeIso;
      document.getElementById('logDateDisplay').textContent = formatArabicDateLabel(safeIso);
    }
  }

  function openCustomDatePicker(targetKey) {
    state.activeDateTarget = targetKey;
    const currentIso =
      targetKey === 'crop'
        ? document.getElementById('cropDateInput').value || getTodayIsoLocal()
        : document.getElementById('logDateInput').value || getTodayIsoLocal();

    const [y, m] = currentIso.split('-').map(Number);
    state.calViewYear = y;
    state.calViewMonth = m - 1;

    renderCalendarGrid();
    openSheet('customDateSheet', true);
  }

  function renderCalendarGrid() {
    const todayIso = getTodayIsoLocal();
    const [todayY, todayM] = todayIso.split('-').map(Number);

    const selectedIso =
      state.activeDateTarget === 'crop'
        ? document.getElementById('cropDateInput').value
        : document.getElementById('logDateInput').value;

    const year = state.calViewYear;
    const month = state.calViewMonth;

    document.getElementById('calMonthYearLabel').textContent = `${ARABIC_MONTHS[month]} ${year}`;

    // Disable Next Month button if already on current year/month (prevents browsing future months)
    const nextBtn = document.getElementById('calNextMonthBtn');
    const isCurrentMonthOrLater = year > todayY || (year === todayY && month >= todayM - 1);
    nextBtn.disabled = isCurrentMonthOrLater;

    const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sunday
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const grid = document.getElementById('calDaysGrid');
    let cellsHtml = '';

    for (let blank = 0; blank < firstDayOfWeek; blank += 1) {
      cellsHtml += '<span class="cal-day-empty"></span>';
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isFuture = isFutureDateIso(iso);
      const isToday = iso === todayIso;
      const isSelected = iso === selectedIso;

      const classes = [
        'cal-day-btn',
        isToday ? 'today' : '',
        isSelected ? 'selected' : '',
        isFuture ? 'disabled-future' : ''
      ]
        .filter(Boolean)
        .join(' ');

      cellsHtml += `<button type="button" class="${classes}" data-cal-iso="${iso}" ${isFuture ? 'disabled' : ''}>${day}</button>`;
    }

    grid.innerHTML = cellsHtml;

    grid.querySelectorAll('.cal-day-btn:not(.disabled-future)').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosenIso = btn.dataset.calIso;
        setDateFieldValue(state.activeDateTarget, chosenIso);
        closeSingleSheet('customDateSheet');
      });
    });
  }

  // --------------------------------------------------------------------------
  // 11. Bottom Navigation & Sliding Active Pill
  // --------------------------------------------------------------------------
  function switchTab(tabName) {
    stopActiveSpeech();
    const tabs = document.querySelectorAll('.nav-tab');
    const views = document.querySelectorAll('.view-screen');
    const pill = document.getElementById('navActivePill');

    if (tabName !== 'alerts') {
      state.lastMainTab = tabName;
    }

    let activeIndex = 0;
    let foundNavTab = false;
    tabs.forEach((btn, idx) => {
      const isMatch = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isMatch);
      if (isMatch) {
        activeIndex = idx;
        foundNavTab = true;
      }
    });

    if (pill) {
      pill.style.opacity = foundNavTab ? '1' : '0';
      if (foundNavTab) {
        pill.style.transform = `translateX(${-activeIndex * 100}%)`;
      }
    }

    views.forEach((view) => {
      view.classList.toggle('active', view.dataset.view === tabName);
    });
    document.body.classList.toggle('chat-tab-active', tabName === 'chat');
    syncFixedBarHeights();

    if (tabName === 'chat') {
      const list = document.getElementById('chatMessagesList');
      if (list) list.scrollTop = list.scrollHeight;
    } else if (tabName === 'log') {
      renderLogScreen();
    } else if (tabName === 'alerts') {
      renderCropAndAlerts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  // --------------------------------------------------------------------------
  // 12. Explicit Geolocation Permissions & Accurate Arabic Time Periods
  // --------------------------------------------------------------------------
  function renderGovernorateGrid() {
    const grid = document.getElementById('governorateGrid');
    if (!grid) return;

    grid.innerHTML = YEMEN_GOVERNORATES.map((gov) => {
      const isSelected = state.location && state.location.id === gov.id;
      return `
        <button type="button" class="gov-card-btn ${isSelected ? 'selected' : ''}" data-gov-id="${gov.id}">
          <strong>${gov.name}</strong>
          <span>${gov.zone}</span>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('.gov-card-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gov = YEMEN_GOVERNORATES.find((g) => g.id === btn.dataset.govId);
        if (gov) {
          setLocationAndFetchWeather({
            id: gov.id,
            name: gov.name,
            zone: gov.zone,
            lat: gov.lat,
            lon: gov.lon,
            source: 'manual'
          });
          closeAllSheets();
        }
      });
    });
  }

  function findNearestGovernorate(lat, lon) {
    let closest = YEMEN_GOVERNORATES[0];
    let minDist = Infinity;

    YEMEN_GOVERNORATES.forEach((gov) => {
      const dLat = lat - gov.lat;
      const dLon = lon - gov.lon;
      const dist = dLat * dLat + dLon * dLon;
      if (dist < minDist) {
        minDist = dist;
        closest = gov;
      }
    });
    return closest;
  }

  async function reverseGeocodeExactLocation(lat, lon) {
    // 1. Primary: BigDataCloud free client reverse geocoding (Arabic, CORS-enabled, no key)
    try {
      const r = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&localityLanguage=ar`
      );
      if (r.ok) {
        const d = await r.json();
        const locality = (d.locality || d.city || '').trim();
        const admin = (d.principalSubdivision || '').trim();
        const country = (d.countryName || '').trim();
        const primaryName = locality || admin || country;
        if (primaryName) {
          const zoneLabel = [admin && admin !== primaryName ? admin : '', country].filter(Boolean).join(' • ') || 'موقعك الفعلي الدقيق';
          return { name: primaryName, zone: zoneLabel };
        }
      }
    } catch (_) {}

    // 2. Secondary: OpenStreetMap Nominatim reverse geocoding in Arabic
    try {
      const r2 = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&accept-language=ar`
      );
      if (r2.ok) {
        const d2 = await r2.json();
        const addr = d2.address || {};
        const name = addr.suburb || addr.town || addr.city || addr.county || addr.state || '';
        const zone = [addr.state, addr.country].filter(Boolean).join(' • ');
        if (name) {
          return { name, zone: zone || 'موقعك الفعلي الدقيق' };
        }
      }
    } catch (_) {}

    const nearest = findNearestGovernorate(lat, lon);
    return { name: nearest.name, zone: `إحداثيات (${Number(lat).toFixed(3)}, ${Number(lon).toFixed(3)})` };
  }

  async function detectIpLocationFallback() {
    try {
      const resp = await fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=ar');
      if (!resp.ok) return null;
      const d = await resp.json();
      if (typeof d.latitude === 'number' && typeof d.longitude === 'number') {
        const name = (d.locality || d.city || d.principalSubdivision || '').trim();
        const admin = (d.principalSubdivision || '').trim();
        const country = (d.countryName || '').trim();
        if (name) {
          return {
            id: `ip_${Math.round(d.latitude * 100)}_${Math.round(d.longitude * 100)}`,
            name,
            zone: [admin && admin !== name ? admin : '', country, 'تحديد عبر الشبكة'].filter(Boolean).join(' • '),
            lat: Number(d.latitude.toFixed(4)),
            lon: Number(d.longitude.toFixed(4)),
            source: 'ip'
          };
        }
      }
    } catch (_) {}
    return null;
  }

  function detectGpsLocation(silent = false) {
    const handleFallbackToIpOrManual = async (deniedMsg) => {
      const ipLoc = await detectIpLocationFallback();
      if (ipLoc) {
        setLocationAndFetchWeather(ipLoc);
        showToast(`تم تحديد منطقتك التقريبية: ${ipLoc.name}`, 'success');
        return;
      }
      if (!state.location) {
        document.getElementById('headerLocationName').textContent = 'اختر المنطقة';
        document.getElementById('weatherRegionTitle').textContent = 'اختر محافظتك لعرض الطقس';
        document.getElementById('weatherConditionDesc').textContent =
          'اضغط على زر الموقع بالأعلى للتحديد التلقائي أو اليدوي';
      } else {
        renderWeatherUI();
      }
      if (!silent) {
        showToast(deniedMsg, 'warn', 4500);
        renderGovernorateGrid();
        openSheet('locationSheet');
      }
    };

    if (!('geolocation' in navigator)) {
      handleFallbackToIpOrManual('تعذر التحديد المباشر للموقع — اختر منطقتك يدوياً من القائمة.');
      return;
    }

    document.getElementById('headerLocationName').textContent = 'تحديد الموقع';

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const resolved = await reverseGeocodeExactLocation(latitude, longitude);
        const locObj = {
          id: `gps_${Math.round(latitude * 1000)}_${Math.round(longitude * 1000)}`,
          name: resolved.name,
          zone: resolved.zone,
          lat: Number(latitude.toFixed(5)),
          lon: Number(longitude.toFixed(5)),
          source: 'gps'
        };
        setLocationAndFetchWeather(locObj);
        showToast(`تم تحديد موقعك بدقة في ${resolved.name}`, 'success');
      },
      (error) => {
        const msg =
          error && error.code === 1
            ? 'تم رفض صلاحية الموقع الجغرافي — تم التحويل للتحديد التلقائي عبر الشبكة أو يمكنك اختيار محافظتك يدوياً.'
            : 'تعذر قراءة إشارة الموقع المباشر — جاري التحديد البديل أو يمكنك اختيار منطقتك يدوياً.';
        handleFallbackToIpOrManual(msg);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  }

  function getArabicTimeInfo(isoTimeString, timeZone = 'Asia/Aden') {
    let hour24 = 0;
    let minute = 0;

    try {
      if (isoTimeString && isoTimeString.includes('T')) {
        const timePart = isoTimeString.split('T')[1];
        const parts = timePart.split(':');
        hour24 = parseInt(parts[0], 10);
        minute = parseInt(parts[1], 10);
      } else {
        const now = new Date();
        const tzParts = new Intl.DateTimeFormat('en-GB', {
          timeZone: timeZone || 'Asia/Aden',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).formatToParts(now);
        hour24 = parseInt(tzParts.find((p) => p.type === 'hour').value, 10);
        minute = parseInt(tzParts.find((p) => p.type === 'minute').value, 10);
      }
    } catch {
      const now = new Date();
      hour24 = now.getHours();
      minute = now.getMinutes();
    }

    let periodLabel = 'ليلاً';
    if (hour24 >= 3 && hour24 <= 5) {
      periodLabel = 'فجراً';
    } else if (hour24 >= 6 && hour24 <= 8) {
      periodLabel = 'صبحاً';
    } else if (hour24 >= 9 && hour24 <= 11) {
      periodLabel = 'صباحاً';
    } else if (hour24 >= 12 && hour24 <= 14) {
      periodLabel = 'ظهراً';
    } else if (hour24 >= 15 && hour24 <= 17) {
      periodLabel = 'عصراً';
    } else if (hour24 >= 18 && hour24 <= 20) {
      periodLabel = 'مساءً';
    } else {
      periodLabel = 'ليلاً';
    }

    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    const hh = String(hour12).padStart(2, '0');
    const mm = String(minute).padStart(2, '0');

    return {
      hour24,
      periodLabel,
      formattedTime: `${hh}:${mm} ${periodLabel}`
    };
  }

  function translateWmoWeatherCode(code, isDay, humidity = 50, hour24 = 12) {
    const isDarkPeriod = Number(isDay) === 0 || hour24 >= 21 || hour24 <= 5;

    if (code === 0) {
      return isDarkPeriod ? 'سماء صافية' : 'سماء صافية ومشمسة';
    }
    if (code === 1 || code === 2) {
      return 'غائم جزئياً';
    }
    if (code === 3) {
      return 'غائم كلياً';
    }
    if (code === 45 || code === 48 || humidity >= 88) {
      return 'ضباب / رطوبة عالية';
    }
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
      return 'زخات مطر متفرقة';
    }
    if (code >= 71 && code <= 77) {
      return 'أجواء شديدة البرودة وصقيع';
    }
    if (code >= 95) {
      return 'عاصفة رعدية محتملة';
    }
    return 'أجواء مستقرة للزراعة المكشوفة';
  }

  async function setLocationAndFetchWeather(locObj) {
    state.location = locObj;
    saveJSON(STORAGE_KEYS.LOCATION, locObj);
    renderGovernorateGrid();

    document.getElementById('headerLocationName').textContent = locObj.name;
    document.getElementById('weatherRegionTitle').textContent = `${locObj.name} — ${locObj.zone}`;
    document.getElementById('weatherConditionDesc').textContent = 'جاري جلب بيانات الطقس الحية...';

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${locObj.lat}&longitude=${locObj.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,is_day,weather_code&daily=temperature_2m_min,temperature_2m_max,precipitation_probability_max,wind_speed_10m_max,relative_humidity_2m_max&timezone=auto&forecast_days=3`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Weather API failed');

      const data = await response.json();
      const tz = data.timezone || 'Asia/Aden';
      const isDay = Number(data.current.is_day);
      const humidity = Math.round(data.current.relative_humidity_2m);
      const code = Number(data.current.weather_code);
      const timeInfo = getArabicTimeInfo(data.current.time, tz);
      const skyDesc = translateWmoWeatherCode(code, isDay, humidity, timeInfo.hour24);

      const dailyForecast = [];
      if (data.daily && Array.isArray(data.daily.time)) {
        for (let i = 0; i < data.daily.time.length; i += 1) {
          dailyForecast.push({
            date: data.daily.time[i],
            minTemp: Math.round(data.daily.temperature_2m_min[i]),
            maxTemp: Math.round(data.daily.temperature_2m_max[i]),
            precipProb: data.daily.precipitation_probability_max ? Math.round(data.daily.precipitation_probability_max[i]) : 0,
            windMax: data.daily.wind_speed_10m_max ? Math.round(data.daily.wind_speed_10m_max[i]) : 0,
            humidityMax: data.daily.relative_humidity_2m_max ? Math.round(data.daily.relative_humidity_2m_max[i]) : 0
          });
        }
      }

      const weatherObj = {
        temp: Math.round(data.current.temperature_2m),
        humidity,
        wind: Math.round(data.current.wind_speed_10m),
        isDay,
        code,
        timezone: tz,
        desc: `الساعة ${timeInfo.formattedTime} • ${skyDesc}`,
        minTemp: Math.round(data.daily.temperature_2m_min[0]),
        maxTemp: Math.round(data.daily.temperature_2m_max[0]),
        precipProb: data.daily.precipitation_probability_max ? data.daily.precipitation_probability_max[0] : 0,
        dailyForecast,
        updatedAt: new Date().toISOString()
      };

      state.weather = weatherObj;
      saveJSON(STORAGE_KEYS.WEATHER, weatherObj);
      renderWeatherUI();
      renderCropAndAlerts();
      if (state.crop) {
        fetchAiFarmInsights(false);
      }
    } catch {
      document.getElementById('weatherConditionDesc').textContent =
        state.weather ? `${state.weather.desc} (آخر قراءة محفوظة)` : 'تعذر الاتصال بخدمة الطقس حالياً';
      if (state.weather) renderWeatherUI();
    }
  }

  function renderWeatherUI() {
    if (!state.location) return;
    document.getElementById('headerLocationName').textContent = state.location.name;
    document.getElementById('weatherRegionTitle').textContent = `${state.location.name} — ${state.location.zone}`;

    if (!state.weather) return;
    document.getElementById('weatherConditionDesc').textContent = state.weather.desc;
    document.getElementById('weatherTemp').textContent = `${state.weather.temp}°`;
    document.getElementById('weatherHumidity').textContent = `${state.weather.humidity}%`;
    document.getElementById('weatherWind').textContent = `${state.weather.wind} كم/س`;
    document.getElementById('weatherMinTemp').textContent = `${state.weather.minTemp}°`;
  }

  // --------------------------------------------------------------------------
  // 13. Crop Management, Dynamic Varieties, Growth Stages, PHI & Alerts
  // --------------------------------------------------------------------------
  function renderVarietyChipsForCrop(cropType) {
    const container = document.getElementById('varietyChipsContainer');
    const input = document.getElementById('cropVarietyInput');
    if (!container) return;

    const varieties = CROP_VARIETIES[cropType] || CROP_VARIETIES.tomato;
    if (input) {
      input.placeholder =
        cropType === 'tomato' ? 'مثل: هجين 448 أو إليسا' : 'مثل: سبونتا أو أجريا';
    }

    container.innerHTML = varieties
      .map((v) => `<button type="button" class="mini-pill-btn" data-variety="${escapeHtml(v)}">${escapeHtml(v)}</button>`)
      .join('');

    container.querySelectorAll('[data-variety]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (input) input.value = btn.dataset.variety;
      });
    });
  }

  function calculateDaysBetween(startDateStr, endDate = new Date()) {
    if (!startDateStr || !startDateStr.includes('-')) return 0;
    const [y, m, d] = startDateStr.split('-').map(Number);
    const start = new Date(y, m - 1, d);
    if (Number.isNaN(start.getTime())) return 0;
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(0, 0, 0, 0);
    const diff = Math.floor((end - start) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  }

  function getCropStageDetails(cropType, ageDays) {
    if (cropType === 'tomato') {
      if (ageDays <= 20) {
        return {
          name: 'التأسيس وتجذير الشتلات',
          advice: [
            'انتظام الري الخفيف لتشجيع انتشار المجموع الجذري دون إغراق.',
            'إضافة جرعة عالي الفسفور لتنشيط الجذور في التربة.',
            'مراقبة الحفار والدودة القارضة حول سيقان الشتلات الصغيرة.'
          ]
        };
      }
      if (ageDays <= 45) {
        return {
          name: 'النمو الخضري وبداية التزهير',
          advice: [
            'توازن التسميد بالسماد المركب NPK لدعم المجموع الخضري.',
            'البدء بتربيط الدعامات وإزالة الأوراق السفلية الملامسة للتربة.',
            'الوقاية المبكرة من الذبابة البيضاء وحافرة الأنفاق.'
          ]
        };
      }
      if (ageDays <= 75) {
        return {
          name: 'التزهير وعقد الثمار',
          advice: [
            'رش الكالسيوم والبورون لتثبيت الأزهار ومنع عفن الطرف الزهري.',
            'تجنب التذبذب الحاد في الري لمنع تشقق الثمار.',
            'فحص الحقل دورياً ضد الندوة المتأخرة عند ارتفاع الرطوبة.'
          ]
        };
      }
      return {
        name: 'التحجيم والنضج والحصاد',
        advice: [
          'التركيز على سماد عالي البوتاسيوم لزيادة صلابة وجودة الثمار.',
          'الالتزام الصارم بفترة الأمان (PHI) لأي مبيد قبل القطف.',
          'جمع الثمار الناضجة صباحاً قبل اشتداد حرارة الشمس.'
        ]
      };
    }

    if (ageDays <= 25) {
      return {
        name: 'الإنبات وتأسيس المجموع الجذري',
        advice: [
          'الحفاظ على رطوبة معتدلة دون تشبع مائي لتفادي عفن التقاوي.',
          'تجهيز التربة للترديم الأول عند اكتمال الإنبات.',
          'مراقبة ديدان التربة القارضة.'
        ]
      };
    }
    if (ageDays <= 50) {
      return {
        name: 'النمو الخضري وتكوين المدادات',
        advice: [
          'تنفيذ الترديم (التحضين) الجيد لتغطية منطقة تكوّن الدرنات.',
          'التسميد بالمركب المتوازن واليوريا باعتدال لبناء عرش قوي.',
          'الرش الوقائي ضد الندوة المبكرة والمتأخرة في المرتفعات.'
        ]
      };
    }
    if (ageDays <= 85) {
      return {
        name: 'صب وتحجيم الدرنات',
        advice: [
          'التسميد بعالي البوتاسيوم لزيادة وزن وحجم الدرنات.',
          'انتظام السقيا لمنع تشوه الدرنات أو القلب الأجوف.',
          'سد أي تشققات في التربة لحماية الدرنات من فراشة البطاطس.'
        ]
      };
    }
    return {
      name: 'النضج وتصلب القشرة للحصاد',
      advice: [
        'تقليل الري تدريجياً قبل القلع بـ 10 أيام لتصلب قشرة الدرنات.',
        'التحقق من انتهاء فترة أمان المبيدات قبل الحصاد.',
        'القلع في طقس جاف وتجفيف الدرنات في الظل قبل التعبئة.'
      ]
    };
  }

  function getActivePhiStatus() {
    const pesticideLogs = state.logs.filter((item) => item.category === 'pesticide' && Number(item.phiDays) > 0);
    if (pesticideLogs.length === 0) {
      return { isBlocked: false, remainingDays: 0, pesticideName: '' };
    }

    let maxRemaining = 0;
    let activePesticide = '';

    pesticideLogs.forEach((log) => {
      const elapsed = calculateDaysBetween(log.date);
      const remaining = Number(log.phiDays) - elapsed;
      if (remaining > maxRemaining) {
        maxRemaining = remaining;
        activePesticide = log.title;
      }
    });

    return {
      isBlocked: maxRemaining > 0,
      remainingDays: maxRemaining,
      pesticideName: activePesticide
    };
  }

  function renderCropAndAlerts() {
    const emptyCard = document.getElementById('emptyCropState');
    const dashboard = document.getElementById('activeCropDashboard');

    if (!state.crop) {
      emptyCard.classList.remove('hidden');
      dashboard.classList.add('hidden');
      const topBadge = document.getElementById('topAlertsBadge');
      const topBellBtn = document.getElementById('openAlertsViewBtn');
      const alertsBadge = document.getElementById('alertsCountBadge');
      const alertsList = document.getElementById('proactiveAlertsList');
      if (topBadge) topBadge.classList.add('hidden');
      if (topBellBtn) topBellBtn.classList.remove('has-alerts');
      if (alertsBadge) alertsBadge.textContent = '0';
      if (alertsList) {
        alertsList.innerHTML = `
          <div class="alert-item">
            <div class="alert-item-body">
              <strong class="alert-item-title">لا توجد تنبيهات حالياً</strong>
              <p class="alert-item-desc">أضف محصول الطماطم أو البطاطس من شاشة «مزرعتي والطقس» ليبدأ النظام برصد الطقس وإصدار التنبيهات الاستباقية تلقائياً.</p>
            </div>
          </div>
        `;
      }
      return;
    }

    emptyCard.classList.add('hidden');
    dashboard.classList.remove('hidden');

    const phi = getActivePhiStatus();
    const phiBanner = document.getElementById('phiBanner');
    const phiIcon = document.getElementById('phiBannerIcon');
    const phiTitle = document.getElementById('phiBannerTitle');
    const phiSub = document.getElementById('phiBannerSub');

    if (phi.isBlocked) {
      phiBanner.className = 'phi-banner phi-danger';
      phiIcon.innerHTML = getSvgIcon('danger');
      phiTitle.textContent = `ممنوع القطف لمتبقي ${phi.remainingDays} ${phi.remainingDays === 1 ? 'يوم' : 'أيام'}`;
      phiSub.textContent = `بسبب رش: ${phi.pesticideName}`;
    } else {
      phiBanner.className = 'phi-banner phi-safe';
      phiIcon.innerHTML = getSvgIcon('safe');
      phiTitle.textContent = 'المحصول آمن للحصاد';
      phiSub.textContent = 'لا توجد فترة تحريم نشطة لأي مبيد مرشوش';
    }

    const cropLabel = state.crop.type === 'tomato' ? 'طماطم' : 'بطاطس';
    const ageDays = calculateDaysBetween(state.crop.plantingDate);
    const stage = getCropStageDetails(state.crop.type, ageDays);

    document.getElementById('cropIconBox').innerHTML = getSvgIcon(state.crop.type);
    document.getElementById('cropTitleText').textContent = cropLabel;
    document.getElementById('cropVarietyBadge').textContent = state.crop.variety;
    document.getElementById('cropAreaBadge').textContent = `${state.crop.area} لبنة`;
    document.getElementById('cropAgeDays').textContent = `${ageDays} يوم`;
    document.getElementById('cropStageName').textContent = stage.name;

    const tagsRow = document.getElementById('cropSoilWaterTags');
    tagsRow.innerHTML = `
      <span class="badge badge-neutral">تربة ${escapeHtml(state.crop.soilType)}</span>
      <span class="badge badge-green">ري ${escapeHtml(state.crop.irrigationType)}</span>
      <span class="badge ${state.crop.salinity ? 'badge-amber' : 'badge-neutral'}">
        ${state.crop.salinity ? 'توجد ملوحة' : 'بدون ملوحة'}
      </span>
      <span class="badge badge-neutral">زراعة: ${escapeHtml(state.crop.plantingDate)}</span>
    `;

    const adviceList = document.getElementById('cropStageAdviceList');
    adviceList.innerHTML = stage.advice.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('');

    const ctx = {
      location: state.location || { name: 'منطقتك' },
      weather: state.weather,
      crop: state.crop,
      cropLabel,
      ageDays
    };

    const matchedAlerts = AGRI_RULES.filter((rule) => {
      try {
        return rule.condition(ctx);
      } catch {
        return false;
      }
    });

    const aiBanner = document.getElementById('aiFarmSummaryBanner');
    const aiAlerts =
      state.aiInsights && Array.isArray(state.aiInsights.alerts) ? state.aiInsights.alerts : [];

    if (aiBanner) {
      if (state.aiInsightsLoading) {
        aiBanner.textContent = 'جاري تحليل بيانات حقلك والطقس وسجلاتك بالذكاء الاصطناعي...';
        aiBanner.classList.remove('hidden');
      } else if (state.aiInsights && state.aiInsights.summary) {
        aiBanner.textContent = `ملخص الذكاء الاصطناعي لحقلك اليوم: ${state.aiInsights.summary}`;
        aiBanner.classList.remove('hidden');
      } else {
        aiBanner.classList.add('hidden');
      }
    }

    const combinedAlerts = [
      ...aiAlerts.map((a) => ({
        severity: a.severity || 'medium',
        tag: a.tag || 'تنبؤ ذكي',
        title: a.title,
        desc: a.message,
        followUpPrompt: a.followUpPrompt || `اشرح لي أكثر عن: ${a.title}`,
        isAi: true
      })),
      ...matchedAlerts.map((r) => ({
        severity: r.severity,
        tag: 'رصد فوري',
        title: r.title,
        desc: r.message(ctx),
        followUpPrompt: `كيف أتعامل عملياً مع هذا التنبيه في حقلي: ${r.title}؟`,
        isAi: false
      }))
    ];

    const alertsList = document.getElementById('proactiveAlertsList');
    const alertCount = combinedAlerts.length;
    const hasHighAlert = combinedAlerts.some((a) => a.severity === 'high');

    const alertsCountBadge = document.getElementById('alertsCountBadge');
    if (alertsCountBadge) alertsCountBadge.textContent = String(alertCount);

    // Sync Top Bar Notification Bell Badge (always visible near user's eye!)
    const topBellBtn = document.getElementById('openAlertsViewBtn');
    const topBadge = document.getElementById('topAlertsBadge');
    if (topBadge && topBellBtn) {
      topBadge.textContent = String(alertCount);
      topBadge.classList.toggle('hidden', alertCount === 0);
      topBadge.classList.toggle('badge-pulse', hasHighAlert);
      topBellBtn.classList.toggle('has-alerts', alertCount > 0);
    }

    // Sync Slim 1-Line Shortcut Card on Farm Screen
    const shortcutBtn = document.getElementById('farmAlertsShortcutBtn');
    const shortcutTitle = document.getElementById('farmAlertsShortcutTitle');
    const shortcutSub = document.getElementById('farmAlertsShortcutSub');
    const shortcutCount = document.getElementById('farmAlertsShortcutCount');
    if (shortcutBtn) {
      shortcutBtn.classList.remove('hidden');
      shortcutBtn.classList.toggle('urgent', hasHighAlert);
      if (shortcutCount) shortcutCount.textContent = String(alertCount);
      if (shortcutTitle) {
        shortcutTitle.textContent =
          alertCount > 0
            ? (hasHighAlert ? `تنبيهات هامة لحقلك (${alertCount})` : `لديك ${alertCount} تنبيهات وإشعارات`)
            : 'الإشعارات والتنبؤات الذكية';
      }
      if (shortcutSub) {
        shortcutSub.textContent =
          alertCount > 0
            ? combinedAlerts[0].title
            : 'الوضع مستقر — اضغط لعرض صفحة التنبيهات';
      }
    }

    if (combinedAlerts.length === 0) {
      alertsList.innerHTML = `
        <div class="alert-item">
          <div class="alert-item-body">
            <strong class="alert-item-title">الوضع المناخي والحقلي مستقر</strong>
            <p class="alert-item-desc">لا توجد مخاطر صقيع أو رطوبة حرجة حالياً في ${escapeHtml(ctx.location.name)}. استمر بجدول المتابعة المعتاد.</p>
          </div>
        </div>
      `;
    } else {
      alertsList.innerHTML = combinedAlerts
        .map((alert) => {
          return `
            <div class="alert-item severity-${alert.severity}">
              <div class="alert-item-body">
                <div class="alert-meta-top">
                  <strong class="alert-item-title">${escapeHtml(alert.title)}</strong>
                  <span class="badge ${alert.isAi ? 'badge-green' : 'badge-amber'}">${escapeHtml(alert.tag)}</span>
                </div>
                <p class="alert-item-desc">${escapeHtml(alert.desc)}</p>
              </div>
              <div class="alert-actions-row">
                <button type="button" class="ask-alert-btn" data-ask-prompt="${escapeHtml(alert.followUpPrompt)}">
                  ${getSvgIcon('chatMini')}
                  <span>اسأل الصديق الذكي</span>
                </button>
                <button type="button" class="share-consult-btn" data-share-title="${escapeHtml(alert.title)}" data-share-body="${escapeHtml(alert.desc)}">
                  ${getSvgIcon('share')}
                  <span>مشاركة مع مهندس</span>
                </button>
              </div>
            </div>
          `;
        })
        .join('');

      alertsList.querySelectorAll('.share-consult-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          shareCaseWithEngineer(btn.dataset.shareTitle, btn.dataset.shareBody);
        });
      });

      alertsList.querySelectorAll('.ask-alert-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const prompt = btn.dataset.askPrompt;
          switchTab('chat');
          const inp = document.getElementById('chatTextInput');
          if (inp) {
            inp.value = prompt;
            detectYemeniTerms(inp.value);
            document.getElementById('chatInputForm').dispatchEvent(new Event('submit'));
          }
        });
      });
    }
  }


  function buildFarmInsightsFingerprint() {
    if (!state.crop) return '';
    const latestLogId = state.logs.length > 0 ? state.logs[0].id : 'none';
    const w = state.weather || {};
    const l = state.location || {};
    return [
      state.crop.type,
      state.crop.variety,
      state.crop.plantingDate,
      state.crop.soilType,
      state.crop.irrigationType,
      state.crop.salinity ? '1' : '0',
      l.name || '',
      w.temp ?? '',
      w.humidity ?? '',
      w.minTemp ?? '',
      state.logs.length,
      latestLogId
    ].join('|');
  }

  async function fetchAiFarmInsights(forceRefresh = false) {
    if (!state.crop) return;
    if (!isAppOnline()) {
      if (forceRefresh) showToast(OFFLINE_AI_MSG, 'warn', 3600);
      return;
    }
    const fp = buildFarmInsightsFingerprint();
    if (!forceRefresh && state.aiInsights && state.aiInsights.fingerprint === fp && Array.isArray(state.aiInsights.alerts) && state.aiInsights.alerts.length > 0) {
      return;
    }
    if (state.aiInsightsLoading) return;

    state.aiInsightsLoading = true;
    const refreshBtn = document.getElementById('refreshAiInsightsBtn');
    if (refreshBtn) refreshBtn.classList.add('loading');
    renderCropAndAlerts();

    try {
      const resp = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'farm_insights',
          sessionId: getOrCreateUserSessionId(),
          context: {
            location: state.location,
            weather: state.weather,
            crop: {
              ...state.crop,
              ageDays: calculateDaysBetween(state.crop.plantingDate)
            },
            phiStatus: getActivePhiStatus(),
            recentLogs: state.logs.slice(0, 12)
          }
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.ok && (data.summary || (Array.isArray(data.alerts) && data.alerts.length > 0))) {
          state.aiInsights = {
            fingerprint: fp,
            summary: data.summary || '',
            alerts: Array.isArray(data.alerts) ? data.alerts : [],
            updatedAt: new Date().toISOString()
          };
          saveJSON(STORAGE_KEYS.AI_INSIGHTS, state.aiInsights);
          const highAlert = state.aiInsights.alerts.find((a) => a.severity === 'high');
          if (highAlert && forceRefresh) {
            showToast(`تنبيه استباقي مهم: ${highAlert.title}`, 'warn', 4500);
          } else if (forceRefresh) {
            showToast('تم تحديث التحليل الذكي لحقلك بنجاح', 'success');
          }
        }
      }
    } catch (_) {
      if (forceRefresh) {
        showToast('تعذر تحديث التحليل الذكي حالياً، يتم عرض التنبيهات الحقلية الفورية.', 'warn');
      }
    } finally {
      state.aiInsightsLoading = false;
      if (refreshBtn) refreshBtn.classList.remove('loading');
      renderCropAndAlerts();
    }
  }

  function openCropModalForCreate() {
    state.isEditingCrop = false;
    document.getElementById('addCropSheetTitle').textContent = 'إضافة محصول للمراقبة';
    document.getElementById('saveCropBtn').querySelector('span').textContent = 'حفظ وبدء المراقبة';

    document.getElementById('cropForm').reset();
    setDateFieldValue('crop', getTodayIsoLocal());
    document.getElementById('salinityStatusLabel').textContent = 'لا توجد ملوحة ملحوظة';
    renderVarietyChipsForCrop('tomato');
    openSheet('addCropSheet');
  }

  function openCropModalForEdit() {
    if (!state.crop) return;
    state.isEditingCrop = true;
    document.getElementById('addCropSheetTitle').textContent = 'تعديل بيانات المحصول';
    document.getElementById('saveCropBtn').querySelector('span').textContent = 'حفظ التعديلات';

    const typeRadio = document.querySelector(`input[name="cropType"][value="${state.crop.type}"]`);
    if (typeRadio) typeRadio.checked = true;
    renderVarietyChipsForCrop(state.crop.type);

    document.getElementById('cropVarietyInput').value = state.crop.variety;
    setDateFieldValue('crop', state.crop.plantingDate);
    document.getElementById('cropAreaInput').value = state.crop.area;

    const soilRadio = document.querySelector(`input[name="soilType"][value="${state.crop.soilType}"]`);
    if (soilRadio) soilRadio.checked = true;

    const irrRadio = document.querySelector(`input[name="irrigationType"][value="${state.crop.irrigationType}"]`);
    if (irrRadio) irrRadio.checked = true;

    const salToggle = document.getElementById('cropSalinityToggle');
    salToggle.checked = Boolean(state.crop.salinity);
    document.getElementById('salinityStatusLabel').textContent = salToggle.checked
      ? 'نعم — توجد ملوحة في الماء أو التربة'
      : 'لا توجد ملوحة ملحوظة';

    openSheet('addCropSheet');
  }

  // --------------------------------------------------------------------------
  // 14. Screen 2: Server-Only Smart Advisor Chat, Image Compression & Progress
  // --------------------------------------------------------------------------
  const SERVER_UNAVAILABLE_MSG =
    'لا يوجد رد حالياً — تعذر الاتصال بخادم الذكاء الاصطناعي، يرجى المحاولة لاحقاً.';

  function detectYemeniTerms(text) {
    const banner = document.getElementById('dialectBanner');
    const bannerText = document.getElementById('dialectBannerText');
    if (!banner || !bannerText) return;

    const normalized = text.trim();
    if (!normalized) {
      banner.classList.add('hidden');
      return;
    }

    const found = YEMENI_DIALECT_TERMS.find((item) => item.keys.some((k) => normalized.includes(k)));
    if (found) {
      const matchedWord = found.keys.find((k) => normalized.includes(k));
      bannerText.textContent = `مصطلح محلي (${matchedWord}): ${found.scientific}`;
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  function renderChatHistory() {
    const list = document.getElementById('chatMessagesList');
    if (!list) return;

    const existingBubbles = list.querySelectorAll('.msg-bubble');
    existingBubbles.forEach((b) => b.remove());

    state.chatHistory.forEach((msg) => {
      appendMessageBubbleToDOM(msg, false);
    });
    list.scrollTop = list.scrollHeight;
  }

  function formatAiTextToHtml(text) {
    const lines = escapeHtml(text).split('\n').filter((l) => l.trim() !== '');
    let html = '';
    let inList = false;

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || /^\d+\./.test(trimmed)) {
        if (!inList) {
          html += '<ul>';
          inList = true;
        }
        const cleanItem = trimmed.replace(/^(-|\*|\d+\.)\s*/, '');
        html += `<li>${cleanItem.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</li>`;
      } else {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
          html += `<h4>${trimmed.replace(/^#+\s*/, '')}</h4>`;
        } else {
          html += `<p>${trimmed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</p>`;
        }
      }
    });

    if (inList) html += '</ul>';
    return html || `<p>${escapeHtml(text)}</p>`;
  }

  function appendMessageBubbleToDOM(msg, shouldScroll = true, withUploadOverlay = false) {
    const list = document.getElementById('chatMessagesList');
    if (!list) return null;

    const div = document.createElement('div');
    const isError = Boolean(msg.isError);
    div.className = `msg-bubble ${msg.role === 'user' ? 'msg-user' : `msg-ai${isError ? ' msg-error' : ''}`}`;

    if (msg.role === 'user') {
      let inner = '';
      if (msg.imageUrl) {
        inner += `
          <div class="msg-img-wrapper">
            <img src="${msg.imageUrl}" alt="صورة مرفقة" class="msg-attached-img" />
            ${
              withUploadOverlay
                ? `<div class="img-upload-overlay">
                     <span class="upload-percent-text">0%</span>
                     <div class="upload-progress-track">
                       <div class="upload-progress-fill"></div>
                     </div>
                   </div>`
                : ''
            }
          </div>
        `;
      }
      if (msg.text) {
        inner += `<div>${escapeHtml(msg.text)}</div>`;
      }
      div.innerHTML = inner;
    } else {
      const groundedHtml = msg.grounded
        ? `<span class="grounded-badge">${getSvgIcon('sparkle')}<span>تحليل موثّق بالقاعدة والمصادر</span></span>`
        : '';
      div.innerHTML = `${groundedHtml}<div>${formatAiTextToHtml(msg.text)}</div>`;
      if (!isError) {
        const actionsRow = document.createElement('div');
        actionsRow.className = 'msg-actions-row';

        const audioBtn = document.createElement('button');
        audioBtn.type = 'button';
        audioBtn.className = 'msg-audio-btn';
        audioBtn.setAttribute('aria-label', 'قراءة الرد صوتياً');
        audioBtn.innerHTML = `${getSvgIcon('speaker')}<span>استماع للرد</span>`;
        audioBtn.addEventListener('click', () => {
          toggleSpeakAiReply(msg.text, audioBtn);
        });

        const shareBtn = document.createElement('button');
        shareBtn.type = 'button';
        shareBtn.className = 'share-consult-btn';
        shareBtn.innerHTML = `${getSvgIcon('share')}<span>استشارة المهندس الزراعي</span>`;
        shareBtn.addEventListener('click', () => {
          shareCaseWithEngineer('تشخيص وتوصية المستشار الذكي', msg.text);
        });

        actionsRow.appendChild(audioBtn);
        actionsRow.appendChild(shareBtn);
        div.appendChild(actionsRow);

        const followUpRow = document.createElement('div');
        followUpRow.className = 'msg-followup-row';
        const followUpOptions = [
          { label: 'اشرح لي أكثر', prompt: 'اشرح لي هذا الموضوع بشكل أكثر تفصيلاً ووضوحاً.' },
          { label: 'علمني أكثر عن الوقاية', prompt: 'علمني أكثر عن طرق الوقاية والاحتياطات الحقلية لهذه الحالة.' },
          { label: 'تفاصيل العلاج والأمان', prompt: 'فصّل لي العلاج والمواد الفعالة وفترة الأمان وتنبيهات الخلط.' }
        ];
        followUpOptions.forEach((opt) => {
          const fBtn = document.createElement('button');
          fBtn.type = 'button';
          fBtn.className = 'msg-followup-btn';
          fBtn.textContent = opt.label;
          fBtn.addEventListener('click', () => {
            const inp = document.getElementById('chatTextInput');
            if (inp) {
              inp.value = opt.prompt;
              detectYemeniTerms(inp.value);
              document.getElementById('chatInputForm').dispatchEvent(new Event('submit'));
            }
          });
          followUpRow.appendChild(fBtn);
        });
        div.appendChild(followUpRow);
      }
    }

    list.appendChild(div);
    if (shouldScroll) {
      if (msg.role === 'ai') {
        requestAnimationFrame(() => {
          const topPos = Math.max(0, div.offsetTop - list.offsetTop - 10);
          list.scrollTo({ top: topPos, behavior: 'smooth' });
        });
      } else {
        list.scrollTop = list.scrollHeight;
      }
    }
    return div;
  }

  function showTypingIndicator() {
    const list = document.getElementById('chatMessagesList');
    if (!list || document.getElementById('typingIndicator')) return;

    const el = document.createElement('div');
    el.id = 'typingIndicator';
    el.className = 'typing-bubble';
    el.innerHTML = '<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>';
    list.appendChild(el);
    list.scrollTop = list.scrollHeight;
  }

  function hideTypingIndicator() {
    const el = document.getElementById('typingIndicator');
    if (el) el.remove();
  }

  function compressLeafImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('File read failed'));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error('Image load failed'));
        img.onload = () => {
          const MAX_DIM = 1280;
          let { width, height } = img;

          if (width > MAX_DIM || height > MAX_DIM) {
            if (width >= height) {
              height = Math.round((height * MAX_DIM) / width);
              width = MAX_DIM;
            } else {
              width = Math.round((width * MAX_DIM) / height);
              height = MAX_DIM;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          let quality = 0.86;
          let dataUrl = canvas.toDataURL('image/jpeg', quality);

          while (dataUrl.length * 0.75 > 360 * 1024 && quality > 0.62) {
            quality -= 0.08;
            dataUrl = canvas.toDataURL('image/jpeg', quality);
          }

          const sizeKb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
          resolve({ dataUrl, sizeKb });
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function postToGeminiServer(payloadObj, onUploadProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/gemini', true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.timeout = 45000;

      if (xhr.upload && typeof onUploadProgress === 'function') {
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable && e.total > 0) {
            const pct = Math.min(100, Math.round((e.loaded / e.total) * 100));
            onUploadProgress(pct);
          }
        };
        xhr.upload.onload = () => {
          onUploadProgress(100);
        };
      }

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const parsed = JSON.parse(xhr.responseText);
            if (parsed && parsed.reply) {
              resolve({ reply: parsed.reply, grounded: Boolean(parsed.grounded) });
            } else {
              reject(new Error('Invalid server payload'));
            }
          } catch {
            reject(new Error('JSON parse failed'));
          }
        } else {
          reject(new Error(`Server error ${xhr.status}`));
        }
      };

      xhr.onerror = () => reject(new Error('Network error'));
      xhr.ontimeout = () => reject(new Error('Request timeout'));

      xhr.send(JSON.stringify(payloadObj));
    });
  }

  async function handleChatSubmit(event) {
    event.preventDefault();
    if (state.isRecording) {
      stopVoiceModal(true);
    }

    const input = document.getElementById('chatTextInput');
    const text = input.value.trim();
    const attachedImg = state.pendingImageBase64;
    const attachedMime = state.pendingImageMime;

    if (!text && !attachedImg) {
      showToast('اكتب سؤالك أو أرفق صورة للورقة أولاً', 'warn');
      return;
    }

    if (!requireOnlineForAi()) {
      return;
    }

    const userMsg = {
      role: 'user',
      text,
      imageUrl: attachedImg || null,
      timestamp: new Date().toISOString()
    };
    state.chatHistory.push(userMsg);
    saveUserChatHistory(state.chatHistory);

    const userBubbleEl = appendMessageBubbleToDOM(userMsg, true, Boolean(attachedImg));

    input.value = '';
    input.style.height = 'auto';
    document.getElementById('dialectBanner').classList.add('hidden');
    clearAttachedImage();

    showTypingIndicator();

    const contextPayload = {
      location: state.location,
      weather: state.weather,
      crop: state.crop
        ? {
            ...state.crop,
            ageDays: calculateDaysBetween(state.crop.plantingDate)
          }
        : null,
      phiStatus: getActivePhiStatus(),
      recentLogs: state.logs.slice(0, 12)
    };

    const overlayEl = userBubbleEl ? userBubbleEl.querySelector('.img-upload-overlay') : null;
    const percentTextEl = overlayEl ? overlayEl.querySelector('.upload-percent-text') : null;
    const fillBarEl = overlayEl ? overlayEl.querySelector('.upload-progress-fill') : null;

    let replyText = '';
    let isGrounded = false;
    let isServerError = false;

    try {
      const recentTurns = state.chatHistory
        .slice(-9, -1)
        .filter((m) => !m.isError)
        .map((m) => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          text: String(m.text || '').slice(0, 800),
          hasImage: Boolean(m.imageUrl)
        }));

      const serverResp = await postToGeminiServer(
        {
          mode: 'chat',
          sessionId: getOrCreateUserSessionId(),
          message: text || 'افحص هذه الصورة بدقة: حدد أولاً هل هي طماطم أم بطاطس وما الجزء الظاهر، ثم أعطني التشخيص والعلاج المباشر باختصار.',
          imageBase64: attachedImg ? attachedImg.split(',')[1] : null,
          imageMimeType: attachedMime,
          context: {
            ...contextPayload,
            recentTurns
          }
        },
        (pct) => {
          if (percentTextEl) percentTextEl.textContent = `${pct}%`;
          if (fillBarEl) fillBarEl.style.width = `${pct}%`;
          if (pct >= 100 && overlayEl) {
            overlayEl.classList.add('upload-done');
            if (percentTextEl) percentTextEl.textContent = '100%';
          }
        }
      );
      replyText = serverResp.reply;
      isGrounded = Boolean(serverResp.grounded);
    } catch (err) {
      isServerError = true;
      replyText = `${SERVER_UNAVAILABLE_MSG} تأكد من اتصالك بالإنترنت وحاول مجدداً.`;
      if (overlayEl) {
        overlayEl.remove();
      }
    }

    if (overlayEl && !isServerError) {
      setTimeout(() => {
        overlayEl.style.opacity = '0';
        setTimeout(() => overlayEl.remove(), 300);
      }, 650);
    }

    hideTypingIndicator();

    const aiMsg = {
      role: 'ai',
      text: replyText,
      grounded: isGrounded,
      isError: isServerError,
      timestamp: new Date().toISOString()
    };

    if (!isServerError) {
      state.chatHistory.push(aiMsg);
      saveUserChatHistory(state.chatHistory);
    }

    appendMessageBubbleToDOM(aiMsg, true);
  }

  function clearAttachedImage() {
    state.pendingImageBase64 = null;
    document.getElementById('cameraInput').value = '';
    document.getElementById('imagePreviewBar').classList.add('hidden');
    document.getElementById('imagePreviewThumb').src = '';
  }

  // --------------------------------------------------------------------------
  // 15. Centered Voice Modal — Gemini Audio Transcribe API + Browser Fallback
  // --------------------------------------------------------------------------
  let mediaRecorderInstance = null;
  let mediaStreamInstance = null;
  let recordedAudioChunks = [];
  let voiceTimerInterval = null;
  let voiceElapsedSeconds = 0;
  let voiceModeActive = 'none'; // 'api' | 'browser' | 'none'

  function mergeWithoutOverlap(baseStr, additionStr) {
    const base = baseStr.replace(/\s+/g, ' ').trim();
    const add = additionStr.replace(/\s+/g, ' ').trim();
    if (!add) return base;
    if (!base) return add;

    if (base === add || base.endsWith(add)) return base;
    if (add.startsWith(base)) return add;

    const baseWords = base.split(' ');
    const addWords = add.split(' ');
    const maxCheck = Math.min(baseWords.length, addWords.length);

    let overlapCount = 0;
    for (let k = maxCheck; k >= 1; k -= 1) {
      const tail = baseWords.slice(-k).join(' ');
      const head = addWords.slice(0, k).join(' ');
      if (tail === head) {
        overlapCount = k;
        break;
      }
    }

    const uniqueRemainder = addWords.slice(overlapCount).join(' ');
    return uniqueRemainder ? `${base} ${uniqueRemainder}` : base;
  }

  function insertTranscribedTextIntoChat(finalText) {
    const clean = String(finalText || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const input = document.getElementById('chatTextInput');
    if (!input) return;
    const existing = input.value.trim();
    input.value = existing ? `${existing} ${clean}` : clean;
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
    detectYemeniTerms(input.value);
  }

  function renderVoiceTranscriptBox() {
    const box = document.getElementById('voiceTranscriptBox');
    if (!box) return;

    if (voiceModeActive === 'api') {
      const mm = String(Math.floor(voiceElapsedSeconds / 60)).padStart(2, '0');
      const ss = String(voiceElapsedSeconds % 60).padStart(2, '0');
      box.innerHTML = `
        <div class="voice-api-recording-ui">
          <div class="voice-wave-bars" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span>
          </div>
          <strong class="voice-timer-label">${mm}:${ss}</strong>
          <span class="voice-placeholder">تحدث بلهجتك بحرية، ثم اضغط «إيقاف وإدراج النص»</span>
        </div>
      `;
      return;
    }

    const combinedDisplay = mergeWithoutOverlap(state.committedText, state.livePhraseText);
    if (!combinedDisplay) {
      box.innerHTML = '<span class="voice-placeholder">ابدأ الكلام وسيظهر النص هنا مباشرة...</span>';
    } else {
      box.textContent = combinedDisplay;
      box.scrollTop = box.scrollHeight;
    }
  }

  function cleanupMediaStream() {
    if (voiceTimerInterval) {
      clearInterval(voiceTimerInterval);
      voiceTimerInterval = null;
    }
    if (mediaStreamInstance) {
      try {
        mediaStreamInstance.getTracks().forEach((t) => t.stop());
      } catch (_) {}
      mediaStreamInstance = null;
    }
    mediaRecorderInstance = null;
  }

  function blobToBase64Data(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Read audio failed'));
      reader.onloadend = () => {
        const res = String(reader.result || '');
        const idx = res.indexOf(',');
        resolve(idx !== -1 ? res.slice(idx + 1) : res);
      };
      reader.readAsDataURL(blob);
    });
  }

  async function transcribeRecordedAudioViaApi(audioBlob) {
    const modal = document.getElementById('voiceModal');
    const titleEl = document.getElementById('voiceModalTitle');
    const box = document.getElementById('voiceTranscriptBox');
    const stopBtn = document.getElementById('stopVoiceBtn');
    const cancelBtn = document.getElementById('cancelVoiceBtn');

    if (titleEl) titleEl.textContent = 'جاري تحويل صوتك إلى نص بدقة...';
    if (box) {
      box.innerHTML = '<span class="voice-placeholder">يتم الآن تفريغ التسجيل الصوتي بلهجتك عبر الذكاء الاصطناعي...</span>';
    }
    if (stopBtn) stopBtn.disabled = true;
    if (cancelBtn) cancelBtn.disabled = true;

    try {
      const base64Audio = await blobToBase64Data(audioBlob);
      const mimeType = (audioBlob.type || 'audio/webm').split(';')[0];

      const resp = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'transcribe',
          audioBase64: base64Audio,
          audioMimeType: mimeType
        })
      });

      if (resp.ok) {
        const data = await resp.json();
        if (data && data.ok && data.transcript) {
          insertTranscribedTextIntoChat(data.transcript);
          showToast('تم تحويل صوتك إلى نص بنجاح', 'success', 2400);
        } else {
          showToast('لم نلتقط كلاماً واضحاً، حاول التحدث بصوت أوضح.', 'warn', 3400);
        }
      } else {
        showToast('تعذر تفريغ الصوت الآن، حاول مرة أخرى أو اكتب سؤالك.', 'warn', 3600);
      }
    } catch (_) {
      showToast('تعذر الاتصال بخدمة التفريغ الصوتي؛ تحقق من الإنترنت.', 'warn', 3600);
    } finally {
      if (stopBtn) stopBtn.disabled = false;
      if (cancelBtn) cancelBtn.disabled = false;
      if (titleEl) titleEl.textContent = 'جاري الاستماع... تحدث بلهجتك';
      if (modal) modal.classList.add('hidden');
      voiceModeActive = 'none';
      recordedAudioChunks = [];
    }
  }

  function stopVoiceModal(applyTextToChat = true) {
    state.isRecording = false;

    if (voiceModeActive === 'api') {
      const recorder = mediaRecorderInstance;
      if (recorder && recorder.state !== 'inactive') {
        recorder.onstop = () => {
          const chunksCopy = recordedAudioChunks.slice();
          const mimeType = recorder.mimeType || 'audio/webm';
          cleanupMediaStream();
          if (applyTextToChat && chunksCopy.length > 0) {
            const audioBlob = new Blob(chunksCopy, { type: mimeType });
            if (audioBlob.size > 800) {
              transcribeRecordedAudioViaApi(audioBlob);
              return;
            }
          }
          const modal = document.getElementById('voiceModal');
          if (modal) modal.classList.add('hidden');
          voiceModeActive = 'none';
          recordedAudioChunks = [];
        };
        try {
          recorder.stop();
        } catch (_) {
          cleanupMediaStream();
          const modal = document.getElementById('voiceModal');
          if (modal) modal.classList.add('hidden');
          voiceModeActive = 'none';
        }
      } else {
        cleanupMediaStream();
        const modal = document.getElementById('voiceModal');
        if (modal) modal.classList.add('hidden');
        voiceModeActive = 'none';
      }
      return;
    }

    if (state.recognitionInstance) {
      try {
        state.recognitionInstance.onresult = null;
        state.recognitionInstance.onerror = null;
        state.recognitionInstance.onend = null;
        state.recognitionInstance.abort();
      } catch (_) {}
      state.recognitionInstance = null;
    }

    const modal = document.getElementById('voiceModal');
    if (modal) modal.classList.add('hidden');

    if (applyTextToChat) {
      const finalCombined = mergeWithoutOverlap(state.committedText, state.livePhraseText);
      if (finalCombined) {
        insertTranscribedTextIntoChat(finalCombined);
      }
    }

    state.committedText = '';
    state.livePhraseText = '';
    voiceModeActive = 'none';
  }

  function startBrowserSpeechFallback(SpeechRecognition, voiceModal) {
    voiceModeActive = 'browser';
    state.isRecording = true;
    state.committedText = '';
    state.livePhraseText = '';
    const titleEl = document.getElementById('voiceModalTitle');
    if (titleEl) titleEl.textContent = 'جاري الاستماع... تحدث بلهجتك';
    renderVoiceTranscriptBox();
    voiceModal.classList.remove('hidden');

    const spawnSingleUtteranceSession = () => {
      if (!state.isRecording) return;

      const recognition = new SpeechRecognition();
      recognition.lang = 'ar-YE';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      state.recognitionInstance = recognition;

      recognition.onresult = (event) => {
        if (!state.isRecording) return;
        const latestIdx = event.results.length - 1;
        const transcript = event.results[latestIdx][0].transcript.replace(/\s+/g, ' ').trim();
        state.livePhraseText = transcript;
        renderVoiceTranscriptBox();
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          stopVoiceModal(false);
          showToast(
            'يرجى السماح بصلاحية الميكروفون للمتصفح لاستخدام الإدخال الصوتي.',
            'error',
            4800
          );
        } else if (event.error === 'audio-capture') {
          stopVoiceModal(false);
          showToast('تعذر الوصول إلى ميكروفون الهاتف — تأكد أنه غير مستخدم في تطبيق آخر.', 'error', 4600);
        }
      };

      recognition.onend = () => {
        if (!state.isRecording) return;
        if (state.livePhraseText) {
          state.committedText = mergeWithoutOverlap(state.committedText, state.livePhraseText);
          state.livePhraseText = '';
          renderVoiceTranscriptBox();
        }
        setTimeout(() => {
          if (state.isRecording) {
            try {
              spawnSingleUtteranceSession();
            } catch (_) {
              stopVoiceModal(true);
            }
          }
        }, 90);
      };

      try {
        recognition.start();
      } catch (_) {
        stopVoiceModal(false);
        showToast('تعذر الوصول إلى ميكروفون الهاتف.', 'error', 4400);
      }
    };

    spawnSingleUtteranceSession();
  }

  function setupVoiceRecognition() {
    const micBtn = document.getElementById('micBtn');
    const stopBtn = document.getElementById('stopVoiceBtn');
    const cancelBtn = document.getElementById('cancelVoiceBtn');
    const voiceModal = document.getElementById('voiceModal');
    if (!micBtn || !voiceModal) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    micBtn.addEventListener('click', async () => {
      if (!requireOnlineForAi()) return;
      if (state.isRecording) return;
      stopActiveSpeech();

      const canUseMediaRecorder =
        navigator.mediaDevices &&
        typeof navigator.mediaDevices.getUserMedia === 'function' &&
        typeof window.MediaRecorder !== 'undefined';

      if (canUseMediaRecorder) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaStreamInstance = stream;
          recordedAudioChunks = [];

          const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
          const chosenType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || '';
          const recOptions = chosenType
            ? { mimeType: chosenType, audioBitsPerSecond: 32000 }
            : { audioBitsPerSecond: 32000 };

          const recorder = new MediaRecorder(stream, recOptions);
          mediaRecorderInstance = recorder;

          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) {
              recordedAudioChunks.push(ev.data);
            }
          };

          voiceModeActive = 'api';
          state.isRecording = true;
          voiceElapsedSeconds = 0;

          const titleEl = document.getElementById('voiceModalTitle');
          if (titleEl) titleEl.textContent = 'جاري التسجيل الصوتي... تحدث بلهجتك';
          const stopLabel = stopBtn ? stopBtn.querySelector('span') : null;
          if (stopLabel) stopLabel.textContent = 'إيقاف وإدراج النص';

          renderVoiceTranscriptBox();
          voiceModal.classList.remove('hidden');

          recorder.start(250);
          voiceTimerInterval = setInterval(() => {
            voiceElapsedSeconds += 1;
            renderVoiceTranscriptBox();
            if (voiceElapsedSeconds >= 45) {
              stopVoiceModal(true);
            }
          }, 1000);
          return;
        } catch (err) {
          cleanupMediaStream();
          if (err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
            showToast(
              'يرجى السماح بصلاحية الميكروفون للمتصفح لاستخدام الإدخال الصوتي.',
              'error',
              4800
            );
            return;
          }
          // Fall through to browser SpeechRecognition if MediaRecorder fails
        }
      }

      if (SpeechRecognition) {
        startBrowserSpeechFallback(SpeechRecognition, voiceModal);
      } else {
        showToast(
          'يرجى السماح بصلاحية الميكروفون للمتصفح أو فتح التطبيق عبر رابط آمن.',
          'warn',
          4800
        );
      }
    });

    if (stopBtn) {
      stopBtn.addEventListener('click', () => stopVoiceModal(true));
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => stopVoiceModal(false));
    }
  }

  // --------------------------------------------------------------------------
  // 16. Screen 3: Seasonal Agricultural Log (Strict Crop Prerequisite + CSV)
  // --------------------------------------------------------------------------
  function updateLogDynamicFields(category) {
    document.querySelectorAll('.dynamic-op-fields').forEach((el) => el.classList.add('hidden'));
    const target = document.getElementById(`logFields-${category}`);
    if (target) target.classList.remove('hidden');
  }

  function renderLogScreen() {
    const guardCard = document.getElementById('logNoCropGuard');
    const activeSection = document.getElementById('logActiveSection');
    const exportBtn = document.getElementById('exportCsvBtn');

    // Enforce Crop Prerequisite: User CANNOT add operations before adding a crop
    if (!state.crop) {
      if (guardCard) guardCard.classList.remove('hidden');
      if (activeSection) activeSection.classList.add('hidden');
      if (exportBtn) exportBtn.classList.add('hidden');
      return;
    }

    if (guardCard) guardCard.classList.add('hidden');
    if (activeSection) activeSection.classList.remove('hidden');
    if (exportBtn) exportBtn.classList.remove('hidden');

    const list = document.getElementById('logTimelineList');
    const totalEl = document.getElementById('totalOpsCount');
    const phiEl = document.getElementById('logPhiStatusText');

    totalEl.textContent = String(state.logs.length);

    const phi = getActivePhiStatus();
    if (phi.isBlocked) {
      phiEl.textContent = `ممنوع القطف (${phi.remainingDays} يوم)`;
      phiEl.className = 'summary-num text-red';
    } else {
      phiEl.textContent = 'آمن للحصاد';
      phiEl.className = 'summary-num text-green';
    }

    if (state.logs.length === 0) {
      list.innerHTML = `
        <div class="card empty-state-card">
          <h3 class="card-title">لا توجد عمليات مسجلة بعد</h3>
          <p class="body-text muted-text">ابدأ بتسجيل عمليات الرش والتسميد والسقيا لحساب فترة الأمان تلقائياً.</p>
        </div>
      `;
      return;
    }

    const sorted = [...state.logs].sort((a, b) => new Date(b.date) - new Date(a.date));

    const categoryLabels = {
      pesticide: 'رش مبيد',
      fertilizer: 'تسميد',
      irrigation: 'ري (سقيا)',
      field: 'عملية حقلية'
    };

    list.innerHTML = sorted
      .map((item) => {
        let phiBadgeHtml = '';
        if (item.category === 'pesticide') {
          const elapsed = calculateDaysBetween(item.date);
          const rem = Number(item.phiDays) - elapsed;
          if (rem > 0) {
            phiBadgeHtml = `<span class="badge badge-red">فترة أمان نشطة: متبقي ${rem} يوم</span>`;
          } else {
            phiBadgeHtml = `<span class="badge badge-green">انتهت فترة الأمان (${item.phiDays} يوم)</span>`;
          }
        }

        return `
          <article class="log-entry-card">
            <div class="log-cat-icon cat-${item.category}">
              ${getSvgIcon(item.category)}
            </div>
            <div class="log-entry-body">
              <div class="log-entry-top">
                <strong class="log-entry-title">${escapeHtml(item.title)}</strong>
                <button type="button" class="icon-btn-soft icon-btn-danger delete-log-btn" data-log-id="${item.id}" aria-label="حذف العملية">
                  ${getSvgIcon('trash')}
                </button>
              </div>
              <p class="log-entry-detail">${escapeHtml(item.detail)}</p>
              <div class="log-entry-meta">
                <span class="badge badge-neutral">${categoryLabels[item.category]}</span>
                <span class="badge badge-neutral">${escapeHtml(item.date)}</span>
                ${phiBadgeHtml}
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    list.querySelectorAll('.delete-log-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const logId = btn.dataset.logId;
        openConfirmSheet({
          title: 'حذف العملية الزراعية',
          message: 'سيتم حذف هذه العملية وتحديث حالة فترة الأمان الغذائي فوراً. هل تريد المتابعة؟',
          confirmLabel: 'حذف العملية',
          onConfirm: () => {
            state.logs = state.logs.filter((l) => l.id !== logId);
            saveJSON(STORAGE_KEYS.LOGS, state.logs);
            renderLogScreen();
            renderCropAndAlerts();
            fetchAiFarmInsights(false);
            showToast('تم حذف العملية من السجل', 'success');
          }
        });
      });
    });
  }

  function exportLogsToCsv() {
    if (!state.crop) {
      showToast('أضف محصولاً أولاً قبل تصدير السجل', 'warn');
      return;
    }

    if (state.logs.length === 0) {
      showToast('السجل فارغ حالياً، أضف عملية أولاً للتصدير', 'warn');
      return;
    }

    const categoryNames = {
      pesticide: 'رش مبيد',
      fertilizer: 'تسميد',
      irrigation: 'ري',
      field: 'عملية حقلية'
    };

    const headers = ['التاريخ', 'نوع العملية', 'البيان', 'التفاصيل والملاحظات', 'فترة الأمان (يوم)'];
    const rows = state.logs.map((l) => [
      l.date,
      categoryNames[l.category] || l.category,
      `"${String(l.title).replace(/"/g, '""')}"`,
      `"${String(l.detail).replace(/"/g, '""')}"`,
      l.category === 'pesticide' ? l.phiDays : '0'
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `سجل-المزرعة-${getTodayIsoLocal()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('تم تصدير السجل الزراعي بصيغة CSV', 'success');
  }

  // --------------------------------------------------------------------------
  // 17. Event Bindings & Bootstrap
  // --------------------------------------------------------------------------
  function bindEvents() {
    setupOnboardingEvents();

    // Bottom Navigation Tabs
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Header Location Capsule
    document.getElementById('locationPillBtn').addEventListener('click', () => {
      renderGovernorateGrid();
      openSheet('locationSheet');
    });

    document.getElementById('refreshWeatherBtn').addEventListener('click', () => {
      if (state.location) {
        setLocationAndFetchWeather(state.location);
        showToast('تم تحديث بيانات الطقس الحية', 'success');
      } else {
        openSheet('locationSheet');
      }
    });

    document.getElementById('detectGpsBtn').addEventListener('click', () => {
      closeAllSheets();
      detectGpsLocation(false);
    });

    // Close Bottom Sheets
    document.getElementById('sheetBackdrop').addEventListener('click', () => closeAllSheets());
    document.querySelectorAll('[data-close-sheet]').forEach((btn) => {
      btn.addEventListener('click', () => closeAllSheets());
    });

    // Nested Custom Date Picker & Custom Option Picker Sheet Controls
    document.getElementById('cropDateTriggerBtn').addEventListener('click', () => openCustomDatePicker('crop'));
    document.getElementById('logDateTriggerBtn').addEventListener('click', () => openCustomDatePicker('log'));

    document.getElementById('closeDateSheetBtn').addEventListener('click', () => closeSingleSheet('customDateSheet'));
    document.getElementById('closeOptionSheetBtn').addEventListener('click', () => closeSingleSheet('customOptionSheet'));

    document.getElementById('calPrevMonthBtn').addEventListener('click', () => {
      state.calViewMonth -= 1;
      if (state.calViewMonth < 0) {
        state.calViewMonth = 11;
        state.calViewYear -= 1;
      }
      renderCalendarGrid();
    });

    document.getElementById('calNextMonthBtn').addEventListener('click', () => {
      const [todayY, todayM] = getTodayIsoLocal().split('-').map(Number);
      if (state.calViewYear > todayY || (state.calViewYear === todayY && state.calViewMonth >= todayM - 1)) {
        return;
      }
      state.calViewMonth += 1;
      if (state.calViewMonth > 11) {
        state.calViewMonth = 0;
        state.calViewYear += 1;
      }
      renderCalendarGrid();
    });

    document.querySelectorAll('[data-date-offset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const offset = Number(btn.dataset.dateOffset) || 0;
        const targetIso = addDaysToIso(getTodayIsoLocal(), Math.min(0, offset));
        setDateFieldValue(state.activeDateTarget, targetIso);
        closeSingleSheet('customDateSheet');
      });
    });

    document.querySelectorAll('[data-open-option-picker]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openCustomOptionPicker(btn.dataset.openOptionPicker);
      });
    });

    // Add / Edit / Delete Crop Actions
    document.getElementById('openAddCropBtn').addEventListener('click', openCropModalForCreate);
    document.getElementById('logGoAddCropBtn').addEventListener('click', openCropModalForCreate);
    document.getElementById('editCropBtn').addEventListener('click', openCropModalForEdit);

    document.getElementById('deleteCropBtn').addEventListener('click', () => {
      openConfirmSheet({
        title: 'حذف المحصول المراقَب',
        message: 'هل تريد إزالة المحصول الحالي من لوحة المراقبة والعودة للشاشة الفارغة؟',
        confirmLabel: 'حذف المحصول',
        onConfirm: () => {
          state.crop = null;
          state.aiInsights = null;
          localStorage.removeItem(STORAGE_KEYS.CROP);
          localStorage.removeItem(STORAGE_KEYS.AI_INSIGHTS);
          renderCropAndAlerts();
          renderLogScreen();
          showToast('تم حذف المحصول بنجاح', 'success');
        }
      });
    });

    // Dynamic Commercial Varieties when switching Tomato / Potato
    document.querySelectorAll('input[name="cropType"]').forEach((radio) => {
      radio.addEventListener('change', (e) => {
        document.getElementById('cropVarietyInput').value = '';
        renderVarietyChipsForCrop(e.target.value);
      });
    });

    // Salinity Switch Label Toggle
    document.getElementById('cropSalinityToggle').addEventListener('change', (e) => {
      document.getElementById('salinityStatusLabel').textContent = e.target.checked
        ? 'نعم — توجد ملوحة في الماء أو التربة'
        : 'لا توجد ملوحة ملحوظة';
    });

    // Save Crop Form (Strict Past/Today Date Check)
    document.getElementById('cropForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const type = document.querySelector('input[name="cropType"]:checked').value;
      const variety = document.getElementById('cropVarietyInput').value.trim();
      const plantingDate = document.getElementById('cropDateInput').value;
      const area = Number(document.getElementById('cropAreaInput').value);
      const soilType = document.querySelector('input[name="soilType"]:checked').value;
      const irrigationType = document.querySelector('input[name="irrigationType"]:checked').value;
      const salinity = document.getElementById('cropSalinityToggle').checked;

      if (!variety || !plantingDate || !area || area <= 0) {
        showToast('يرجى إكمال جميع حقول المحصول بشكل صحيح', 'warn');
        return;
      }

      if (isFutureDateIso(plantingDate)) {
        showToast('لا يمكن اختيار تاريخ زراعة مستقبلي، اختر اليوم أو تاريخاً سابقاً', 'error');
        return;
      }

      state.crop = {
        type,
        variety,
        plantingDate,
        area,
        soilType,
        irrigationType,
        salinity
      };

      saveJSON(STORAGE_KEYS.CROP, state.crop);
      closeAllSheets();
      renderCropAndAlerts();
      renderLogScreen();
      fetchAiFarmInsights(true);
      showToast(state.isEditingCrop ? 'تم تحديث بيانات المحصول' : 'تمت إضافة المحصول وبدأت المراقبة', 'success');
    });

    // Chat Interactions
    const chatInput = document.getElementById('chatTextInput');
    chatInput.addEventListener('input', () => {
      chatInput.style.height = 'auto';
      chatInput.style.height = `${Math.min(chatInput.scrollHeight, 92)}px`;
      detectYemeniTerms(chatInput.value);
    });

    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        document.getElementById('chatInputForm').dispatchEvent(new Event('submit'));
      }
    });

    document.getElementById('chatInputForm').addEventListener('submit', handleChatSubmit);

    // Quick Question Chips
    document.querySelectorAll('.quick-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        chatInput.value = chip.dataset.prompt;
        detectYemeniTerms(chatInput.value);
        document.getElementById('chatInputForm').dispatchEvent(new Event('submit'));
      });
    });

    // Camera Leaf Upload with Permission Feedback & Canvas Compression
    const cameraInput = document.getElementById('cameraInput');
    document.getElementById('cameraBtn').addEventListener('click', () => {
      try {
        if (!cameraInput) throw new Error('Camera input missing');
        cameraInput.click();
      } catch {
        showToast(
          'تعذر الوصول إلى الكاميرا — يرجى منح إذن الكاميرا للمتصفح أو اختيار صورة من الاستوديو.',
          'error',
          4800
        );
      }
    });

    cameraInput.addEventListener('error', () => {
      showToast(
        'تعذر الوصول إلى الكاميرا — يرجى منح إذن الكاميرا للمتصفح أو اختيار صورة من الاستوديو.',
        'error',
        4800
      );
    });

    cameraInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      if (!file.type || !file.type.startsWith('image/')) {
        showToast(
          'تعذر الوصول إلى الكاميرا — يرجى منح إذن الكاميرا للمتصفح أو اختيار صورة من الاستوديو.',
          'error',
          4800
        );
        return;
      }

      try {
        const { dataUrl, sizeKb } = await compressLeafImage(file);
        state.pendingImageBase64 = dataUrl;
        state.pendingImageMime = 'image/jpeg';
        document.getElementById('imagePreviewThumb').src = dataUrl;
        document.getElementById('compressedSizeLabel').textContent = `الحجم المضغوط: ${sizeKb} كيلوبايت`;
        document.getElementById('imagePreviewBar').classList.remove('hidden');
      } catch {
        showToast(
          'تعذر الوصول إلى الكاميرا — يرجى منح إذن الكاميرا للمتصفح أو اختيار صورة من الاستوديو.',
          'error',
          4800
        );
      }
    });

    document.getElementById('removeImageBtn').addEventListener('click', clearAttachedImage);

    // Centered Deduplicated Voice Recognition
    setupVoiceRecognition();

    // Agricultural Log Screen Actions (Strict Crop Prerequisite Guard)
    document.getElementById('openAddLogBtn').addEventListener('click', () => {
      if (!state.crop) {
        showToast('يجب إضافة محصول أولاً قبل تسجيل أي عملية زراعية', 'warn');
        openCropModalForCreate();
        return;
      }

      document.getElementById('logForm').reset();
      // Reset custom option pickers to defaults
      Object.keys(OPTION_CATALOGS).forEach((key) => {
        const cat = OPTION_CATALOGS[key];
        const firstVal = cat.items[0];
        document.getElementById(cat.hiddenInputId).value = firstVal;
        document.getElementById(cat.displaySpanId).textContent = firstVal;
      });

      ['customFertilizerNameGroup', 'customPesticideNameGroup', 'customFieldWorkNameGroup'].forEach((gid) => {
        const grp = document.getElementById(gid);
        if (grp) grp.classList.add('hidden');
      });
      setDateFieldValue('log', getTodayIsoLocal());
      updateLogDynamicFields('pesticide');
      openSheet('addLogSheet');
    });

    document.querySelectorAll('input[name="opCategory"]').forEach((radio) => {
      radio.addEventListener('change', (e) => updateLogDynamicFields(e.target.value));
    });

    document.querySelectorAll('[data-phi]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('phiDaysInput').value = btn.dataset.phi;
      });
    });

    document.getElementById('logForm').addEventListener('submit', (e) => {
      e.preventDefault();

      if (!state.crop) {
        showToast('يجب إضافة محصول أولاً قبل تسجيل أي عملية زراعية', 'warn');
        closeAllSheets();
        openCropModalForCreate();
        return;
      }

      const category = document.querySelector('input[name="opCategory"]:checked').value;
      const date = document.getElementById('logDateInput').value;
      const notes = document.getElementById('logNotesInput').value.trim();

      if (!date || isFutureDateIso(date)) {
        showToast('لا يمكن تسجيل عملية بتاريخ مستقبلي، اختر اليوم أو تاريخاً سابقاً', 'error');
        return;
      }

      let title = '';
      let detail = '';
      let phiDays = 0;

      if (category === 'pesticide') {
        const selectedPest = document.getElementById('pesticideNameValue').value;
        if (selectedPest.startsWith('أخرى')) {
          const customPest = (document.getElementById('customPesticideNameInput').value || '').trim();
          if (!customPest) {
            showToast('يرجى كتابة اسم المبيد المستخدم أولاً', 'warn');
            document.getElementById('customPesticideNameInput').focus();
            return;
          }
          title = `مبيد: ${customPest}`;
        } else {
          title = selectedPest;
        }
        phiDays = Math.max(0, Number(document.getElementById('phiDaysInput').value) || 0);
        detail = `فترة الأمان المحددة: ${phiDays} يوم${notes ? ` — ${notes}` : ''}`;
      } else if (category === 'fertilizer') {
        const selectedFert = document.getElementById('fertilizerTypeValue').value;
        if (selectedFert.startsWith('أخرى')) {
          const customFert = (document.getElementById('customFertilizerNameInput').value || '').trim();
          if (!customFert) {
            showToast('يرجى كتابة اسم السماد المستخدم أولاً', 'warn');
            document.getElementById('customFertilizerNameInput').focus();
            return;
          }
          title = `سماد: ${customFert}`;
        } else {
          title = selectedFert;
        }
        const qty = document.getElementById('fertilizerQtyInput').value.trim();
        detail = `${qty ? `الكمية: ${qty}` : 'إضافة سمادية'}${notes ? ` — ${notes}` : ''}`;
      } else if (category === 'irrigation') {
        const moisture = document.querySelector('input[name="soilMoisture"]:checked').value;
        const amt = document.getElementById('irrigationAmountInput').value.trim();
        title = `سقيا حقلية (رطوبة التربة: ${moisture})`;
        detail = `${amt ? `المدة/الكمية: ${amt}` : 'ري اعتيادي'}${notes ? ` — ${notes}` : ''}`;
      } else {
        const selectedField = document.getElementById('fieldWorkValue').value;
        if (selectedField.startsWith('أخرى')) {
          const customField = (document.getElementById('customFieldWorkNameInput').value || '').trim();
          if (!customField) {
            showToast('يرجى كتابة اسم العملية الحقلية أولاً', 'warn');
            document.getElementById('customFieldWorkNameInput').focus();
            return;
          }
          title = `عملية: ${customField}`;
        } else {
          title = selectedField;
        }
        detail = notes || 'تم تنفيذ العملية الحقلية';
      }

      const newEntry = {
        id: `op_${Date.now()}`,
        category,
        title,
        detail,
        phiDays,
        date
      };

      state.logs.unshift(newEntry);
      saveJSON(STORAGE_KEYS.LOGS, state.logs);
      closeAllSheets();
      renderLogScreen();
      renderCropAndAlerts();
      fetchAiFarmInsights(false);

      if (category === 'pesticide' && phiDays > 0) {
        showToast(`تم تسجيل الرش وتفعيل منع القطف لمدة ${phiDays} يوم`, 'warn');
      } else {
        showToast('تم حفظ العملية في السجل الزراعي', 'success');
      }
    });

    document.getElementById('exportCsvBtn').addEventListener('click', exportLogsToCsv);

    const wipeAllBtn = document.getElementById('wipeAllUserDataBtn');
    if (wipeAllBtn) {
      wipeAllBtn.addEventListener('click', () => {
        openConfirmSheet({
          title: 'حذف جميع بياناتك نهائياً',
          message: 'سيتم حذف المحصول والسجل الزراعي والمحادثات والكاش من جهازك ومسح جلستك من السيرفر للبدء من جديد. هل أنت متأكد؟',
          confirmLabel: 'حذف الكل والبدء من جديد',
          onConfirm: () => {
            wipeAllUserDataEverywhere();
          }
        });
      });
    }



    // AI Insights Manual Refresh
    const refreshAiBtn = document.getElementById('refreshAiInsightsBtn');
    if (refreshAiBtn) {
      refreshAiBtn.addEventListener('click', () => fetchAiFarmInsights(true));
    }

    // Top Bar Notification Bell & Dedicated Alerts Page Navigation
    const openAlertsViewBtn = document.getElementById('openAlertsViewBtn');
    if (openAlertsViewBtn) {
      openAlertsViewBtn.addEventListener('click', () => switchTab('alerts'));
    }
    const farmAlertsShortcutBtn = document.getElementById('farmAlertsShortcutBtn');
    if (farmAlertsShortcutBtn) {
      farmAlertsShortcutBtn.addEventListener('click', () => switchTab('alerts'));
    }
    const closeAlertsViewBtn = document.getElementById('closeAlertsViewBtn');
    if (closeAlertsViewBtn) {
      closeAlertsViewBtn.addEventListener('click', () => switchTab(state.lastMainTab || 'farm'));
    }

    // Chat Archive Index, New Chat & Delete Current Chat Buttons
    const openArchiveBtn = document.getElementById('openChatArchiveBtn');
    if (openArchiveBtn) {
      openArchiveBtn.addEventListener('click', () => {
        renderChatArchiveList();
        openSheet('chatArchiveSheet');
      });
    }

    const newChatBtn = document.getElementById('newChatBtn');
    if (newChatBtn) {
      newChatBtn.addEventListener('click', () => {
        createNewChatThread(true);
      });
    }

    const archiveNewChatBtn = document.getElementById('archiveNewChatBtn');
    if (archiveNewChatBtn) {
      archiveNewChatBtn.addEventListener('click', () => {
        closeAllSheets();
        createNewChatThread(true);
      });
    }

    const deleteCurrentChatBtn = document.getElementById('deleteCurrentChatBtn');
    if (deleteCurrentChatBtn) {
      deleteCurrentChatBtn.addEventListener('click', () => {
        if (!state.chatHistory || state.chatHistory.length === 0) {
          showToast('المحادثة الحالية فارغة بالفعل', 'warn');
          return;
        }
        openConfirmSheet({
          title: 'حذف المحادثة الحالية',
          message: 'سيتم حذف جميع رسائل هذه المحادثة نهائياً من جهازك. هل تريد المتابعة؟',
          confirmLabel: 'حذف المحادثة',
          onConfirm: () => {
            deleteChatThreadById(state.activeThreadId);
            showToast('تم حذف المحادثة بالكامل', 'success');
          }
        });
      });
    }

    const archiveDeleteAllBtn = document.getElementById('archiveDeleteAllBtn');
    if (archiveDeleteAllBtn) {
      archiveDeleteAllBtn.addEventListener('click', () => {
        openConfirmSheet({
          title: 'حذف جميع المحادثات',
          message: 'سيتم حذف سجل جميع محادثاتك السابقة من هذا الجهاز مع الاحتفاظ بملف مزرعتك والسجل الزراعي. هل تريد المتابعة؟',
          confirmLabel: 'حذف الكل',
          onConfirm: () => {
            deleteAllChatThreads();
            showToast('تم مسح جميع المحادثات السابقة', 'success');
          }
        });
      });
    }

    // Floating Live Button («مباشر») & Live Studio Controls
    setupLiveStudioEvents();

    // Font Size Settings Sheet & Controls (100% -> 500% + Slider + Presets)
    document.getElementById('openFontSettingsBtn').addEventListener('click', () => {
      applyFontScalePx(getSavedFontPx());
    syncFixedBarHeights();
    window.addEventListener('resize', syncFixedBarHeights);
      openSheet('fontSizeSheet');
    });
    document.getElementById('fontIncreaseBtn').addEventListener('click', () => {
      applyFontScalePx(getSavedFontPx() + 0.675);
    });
    document.getElementById('fontDecreaseBtn').addEventListener('click', () => {
      applyFontScalePx(getSavedFontPx() - 0.675);
    });
    document.getElementById('fontResetBtn').addEventListener('click', () => {
      applyFontScalePx(13.5);
      showToast('تمت استعادة حجم الخط والأيقونات الافتراضي', 'success');
    });
    const fontRange = document.getElementById('fontRangeInput');
    if (fontRange) {
      fontRange.addEventListener('input', (e) => {
        const pct = Number(e.target.value) || 100;
        applyFontScalePx((pct / 100) * 13.5);
      });
    }
    document.querySelectorAll('.font-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pct = Number(btn.dataset.fontPct) || 100;
        applyFontScalePx((pct / 100) * 13.5);
      });
    });

    // Confirmation Sheet Buttons
    document.getElementById('cancelConfirmBtn').addEventListener('click', () => closeAllSheets());
    document.getElementById('cancelConfirmSecondaryBtn').addEventListener('click', () => closeAllSheets());
    document.getElementById('confirmActionBtn').addEventListener('click', () => {
      const fn = state.confirmCallback;
      state.confirmCallback = null;
      closeAllSheets();
      if (typeof fn === 'function') fn();
    });
  }

  // --------------------------------------------------------------------------
  // 18. App Initialization
  // --------------------------------------------------------------------------


  function getOrCreateUserSessionId() {
    try {
      let sid = localStorage.getItem(STORAGE_KEYS.SESSION_ID);
      if (!sid || typeof sid !== 'string' || sid.length < 6) {
        sid = 'farmer_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
        localStorage.setItem(STORAGE_KEYS.SESSION_ID, sid);
      }
      return sid;
    } catch (_) {
      return 'farmer_guest_session';
    }
  }

  function deriveThreadTitle(messages) {
    if (!Array.isArray(messages) || messages.length === 0) return 'محادثة جديدة';
    const firstUser = messages.find((m) => m.role === 'user' && m.text && m.text.trim());
    if (firstUser) {
      const clean = firstUser.text.replace(/\s+/g, ' ').trim();
      return clean.length > 36 ? `${clean.slice(0, 36)}...` : clean;
    }
    const hasImg = messages.some((m) => m.imageUrl);
    return hasImg ? 'فحص صورة نبات' : 'استشارة زراعية';
  }

  function persistThreadsState() {
    saveJSON(STORAGE_KEYS.THREADS, state.threads.slice(0, 40));
    try {
      if (state.activeThreadId) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_THREAD_ID, state.activeThreadId);
      }
    } catch (_) {}
    updateChatThreadsBadge();
  }

  function updateChatThreadsBadge() {
    const badge = document.getElementById('chatThreadsCountBadge');
    if (!badge) return;
    const nonEmptyCount = state.threads.filter((t) => Array.isArray(t.messages) && t.messages.length > 0).length;
    badge.textContent = String(Math.max(1, nonEmptyCount || state.threads.length));
  }

  function initChatThreadsArchive() {
    let savedThreads = loadJSON(STORAGE_KEYS.THREADS, null);
    if (!Array.isArray(savedThreads)) {
      savedThreads = [];
      // Migrate any legacy chat messages automatically
      const sid = getOrCreateUserSessionId();
      const legacyPerUser = loadJSON(`${STORAGE_KEYS.CHAT}_${sid}`, null);
      const legacyRoot = loadJSON(STORAGE_KEYS.CHAT, []);
      const migratedMsgs = Array.isArray(legacyPerUser) && legacyPerUser.length > 0 ? legacyPerUser : legacyRoot;
      if (Array.isArray(migratedMsgs) && migratedMsgs.length > 0) {
        const lastTs = migratedMsgs[migratedMsgs.length - 1].timestamp || new Date().toISOString();
        savedThreads.push({
          id: `thread_${Date.now()}`,
          title: deriveThreadTitle(migratedMsgs),
          createdAt: migratedMsgs[0].timestamp || lastTs,
          updatedAt: lastTs,
          messages: migratedMsgs.slice(-40)
        });
      }
    }

    if (savedThreads.length === 0) {
      const nowIso = new Date().toISOString();
      savedThreads.push({
        id: `thread_${Date.now()}`,
        title: 'محادثة جديدة',
        createdAt: nowIso,
        updatedAt: nowIso,
        messages: []
      });
    }

    state.threads = savedThreads;
    const savedActiveId = localStorage.getItem(STORAGE_KEYS.ACTIVE_THREAD_ID);
    const matched = state.threads.find((t) => t.id === savedActiveId) || state.threads[0];
    state.activeThreadId = matched.id;
    state.chatHistory = Array.isArray(matched.messages) ? matched.messages : [];
    persistThreadsState();
    return state.chatHistory;
  }

  function saveUserChatHistory(historyArr) {
    const trimmed = Array.isArray(historyArr) ? historyArr.slice(-40) : [];
    state.chatHistory = trimmed;
    let thread = state.threads.find((t) => t.id === state.activeThreadId);
    const nowIso = new Date().toISOString();
    if (!thread) {
      thread = {
        id: state.activeThreadId || `thread_${Date.now()}`,
        title: deriveThreadTitle(trimmed),
        createdAt: nowIso,
        updatedAt: nowIso,
        messages: trimmed
      };
      state.threads.unshift(thread);
      state.activeThreadId = thread.id;
    } else {
      thread.messages = trimmed;
      thread.title = deriveThreadTitle(trimmed);
      thread.updatedAt = nowIso;
    }
    // Keep most recently updated thread at the top
    state.threads.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    persistThreadsState();
  }

  function createNewChatThread(notify = true) {
    stopActiveSpeech();
    // If current thread is already empty, reuse it cleanly
    const current = state.threads.find((t) => t.id === state.activeThreadId);
    if (current && (!current.messages || current.messages.length === 0)) {
      if (notify) showToast('أنت بالفعل في محادثة جديدة جاهزة', 'success', 2200);
      return;
    }
    const nowIso = new Date().toISOString();
    const newThread = {
      id: `thread_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: 'محادثة جديدة',
      createdAt: nowIso,
      updatedAt: nowIso,
      messages: []
    };
    state.threads.unshift(newThread);
    state.activeThreadId = newThread.id;
    state.chatHistory = [];
    // Generate fresh backend session ID so old context never bleeds into new chat
    try {
      const newSid = 'farmer_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
      localStorage.setItem(STORAGE_KEYS.SESSION_ID, newSid);
    } catch (_) {}
    persistThreadsState();
    renderChatHistory();
    if (notify) showToast('تم إنشاء محادثة جديدة وحفظ السابقة في الفهرس', 'success', 2600);
  }

  function openChatThreadById(threadId) {
    const found = state.threads.find((t) => t.id === threadId);
    if (!found) return;
    stopActiveSpeech();
    state.activeThreadId = found.id;
    state.chatHistory = Array.isArray(found.messages) ? found.messages : [];
    persistThreadsState();
    renderChatHistory();
    closeAllSheets();
    switchTab('chat');
  }

  function deleteChatThreadById(threadId) {
    stopActiveSpeech();
    state.threads = state.threads.filter((t) => t.id !== threadId);
    if (state.threads.length === 0) {
      const nowIso = new Date().toISOString();
      state.threads.push({
        id: `thread_${Date.now()}`,
        title: 'محادثة جديدة',
        createdAt: nowIso,
        updatedAt: nowIso,
        messages: []
      });
    }
    if (!state.threads.some((t) => t.id === state.activeThreadId)) {
      state.activeThreadId = state.threads[0].id;
    }
    const active = state.threads.find((t) => t.id === state.activeThreadId);
    state.chatHistory = active && Array.isArray(active.messages) ? active.messages : [];
    persistThreadsState();
    renderChatHistory();
    renderChatArchiveList();
  }

  function deleteAllChatThreads() {
    stopActiveSpeech();
    const nowIso = new Date().toISOString();
    const fresh = {
      id: `thread_${Date.now()}`,
      title: 'محادثة جديدة',
      createdAt: nowIso,
      updatedAt: nowIso,
      messages: []
    };
    state.threads = [fresh];
    state.activeThreadId = fresh.id;
    state.chatHistory = [];
    persistThreadsState();
    renderChatHistory();
    renderChatArchiveList();
  }

  function classifyThreadDateGroup(isoStr) {
    const dt = new Date(isoStr || Date.now());
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const targetStart = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    const diffDays = Math.floor((todayStart - targetStart) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) return 'اليوم';
    if (diffDays === 1) return 'أمس';
    if (diffDays <= 7) return 'هذا الأسبوع';
    return 'أقدم';
  }

  function formatThreadTimeLabel(isoStr) {
    try {
      const dt = new Date(isoStr || Date.now());
      const d = dt.getDate();
      const m = ARABIC_MONTHS[dt.getMonth()] || '';
      const hh = dt.getHours();
      const mm = String(dt.getMinutes()).padStart(2, '0');
      const h12 = hh % 12 === 0 ? 12 : hh % 12;
      const suffix = hh >= 12 ? 'م' : 'ص';
      return `${d} ${m} • ${h12}:${mm} ${suffix}`;
    } catch {
      return '';
    }
  }

  function renderChatArchiveList() {
    const container = document.getElementById('chatArchiveList');
    if (!container) return;

    const nonEmpty = state.threads.filter((t) => Array.isArray(t.messages) && t.messages.length > 0);
    if (nonEmpty.length === 0) {
      container.innerHTML = `
        <div class="alert-item">
          <div class="alert-item-body">
            <strong class="alert-item-title">الفهرس فارغ حالياً</strong>
            <p class="alert-item-desc">عند بدء أي محادثة مع صديق المزارع الذكي، ستُحفظ هنا تلقائياً ومرتبة حسب اليوم والأمس لتصفحها حتى بدون إنترنت.</p>
          </div>
        </div>
      `;
      return;
    }

    const groupOrder = ['اليوم', 'أمس', 'هذا الأسبوع', 'أقدم'];
    const buckets = { 'اليوم': [], 'أمس': [], 'هذا الأسبوع': [], 'أقدم': [] };
    nonEmpty.forEach((t) => {
      const grp = classifyThreadDateGroup(t.updatedAt || t.createdAt);
      buckets[grp].push(t);
    });

    container.innerHTML = groupOrder
      .filter((g) => buckets[g].length > 0)
      .map((grpName) => {
        const rows = buckets[grpName]
          .map((t) => {
            const isActive = t.id === state.activeThreadId;
            const msgCount = t.messages.length;
            return `
              <div class="archive-thread-card ${isActive ? 'active-thread' : ''}">
                <button type="button" class="archive-thread-open" data-open-thread="${escapeHtml(t.id)}">
                  <span class="archive-thread-title">${escapeHtml(t.title || 'محادثة زراعية')}</span>
                  <span class="archive-thread-meta">${msgCount} رسائل • ${escapeHtml(formatThreadTimeLabel(t.updatedAt))}</span>
                </button>
                <button type="button" class="icon-btn-soft icon-btn-danger" data-del-thread="${escapeHtml(t.id)}" aria-label="حذف هذه المحادثة">
                  ${getSvgIcon('trash')}
                </button>
              </div>
            `;
          })
          .join('');
        return `
          <div class="archive-group-block">
            <h4 class="archive-group-title">${grpName}</h4>
            <div class="archive-group-list">${rows}</div>
          </div>
        `;
      })
      .join('');

    container.querySelectorAll('[data-open-thread]').forEach((btn) => {
      btn.addEventListener('click', () => openChatThreadById(btn.dataset.openThread));
    });

    container.querySelectorAll('[data-del-thread]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tid = btn.dataset.delThread;
        deleteChatThreadById(tid);
        showToast('تم حذف المحادثة من الفهرس', 'success', 2200);
      });
    });
  }

  // ==========================================================================
  // TRUE HANDS-FREE GEMINI MULTIMODAL LIVE ENGINE (BidiGenerateContent WS)
  // Automatic Server VAD + Real-Time 16kHz PCM Streaming + 24kHz Gapless Audio
  // + Continuous Live Camera Frames + Tap-to-Focus + Auto-VAD Carrier Fallback
  // ==========================================================================
  const liveState = {
    open: false,
    muted: false,
    camEnabled: false,
    facingMode: 'environment',
    camStream: null,
    micStream: null,
    captureCtx: null,
    processorNode: null,
    playbackCtx: null,
    nextPlayTime: 0,
    activeAudioSources: [],
    ws: null,
    wsReady: false,
    wsFailedAll: false,
    camFrameTimer: null,
    lockedFrame: null,
    isAiSpeaking: false,
    currentUserCaption: '',
    currentAiCaption: '',
    lastSavedTurnSig: '',
    // Automatic Hands-Free VAD fallback state (if mobile carrier blocks WSS)
    vadFallbackActive: false,
    vadRecorder: null,
    vadChunks: [],
    vadRecording: false,
    vadSpeechStartedAt: 0,
    vadLastVoiceAt: 0,
    vadProcessing: false
  };

  function cleanLiveArabicText(txt) {
    return String(txt || '')
      .replace(/<thought>[\s\S]*?<\/thought>/gi, '')
      .replace(/[A-Za-z]+(?:[-_\s/.']+[A-Za-z0-9]+)*/g, '')
      .replace(/[#*`>{}_~]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function playFocusLockSfx() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(740, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1120, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
      setTimeout(() => ctx.close().catch(() => {}), 220);
    } catch (_) {}
  }

  function setLiveUiState(phase, statusText) {
    const orb = document.getElementById('liveVoiceOrb');
    const statusEl = document.getElementById('liveStatusText');
    const muteBtn = document.getElementById('liveMuteBtn');
    const muteLabel = document.getElementById('liveMuteLabel');

    if (orb) {
      orb.classList.remove('listening', 'thinking', 'speaking');
      if (liveState.muted) {
        orb.style.transform = 'scale(1)';
      } else if (phase === 'listening' || phase === 'thinking' || phase === 'speaking') {
        orb.classList.add(phase);
      }
    }
    if (statusEl && statusText) statusEl.textContent = statusText;
    if (muteBtn && muteLabel) {
      muteBtn.classList.remove('muted', 'ai-speaking');
      if (liveState.muted) {
        muteBtn.classList.add('muted');
        muteLabel.textContent = 'مكتوم';
      } else if (phase === 'speaking') {
        muteBtn.classList.add('ai-speaking');
        muteLabel.textContent = 'يتحدث...';
      } else if (phase === 'thinking') {
        muteLabel.textContent = 'جاري الرد...';
      } else {
        muteLabel.textContent = 'يستمع';
      }
    }
  }

  function renderLiveCaptions() {
    const captionBox = document.getElementById('liveCaptionBox');
    if (!captionBox) return;
    const u = cleanLiveArabicText(liveState.currentUserCaption);
    const a = cleanLiveArabicText(liveState.currentAiCaption);
    if (!u && !a) return;

    let html = '';
    if (u) {
      html += `<div class="live-caption-user">أنت: ${escapeHtml(u)}</div>`;
    }
    if (a) {
      html += `<div class="live-caption-ai">${escapeHtml(a)}</div>`;
    }
    captionBox.innerHTML = html;
    captionBox.scrollTop = captionBox.scrollHeight;
  }

  function commitLiveTurnToArchive(userText, aiText, imageUrl = null) {
    const u = cleanLiveArabicText(userText);
    const a = cleanLiveArabicText(aiText);
    if (!a || a.length < 2) return;
    const sig = `${u}|${a}`;
    if (sig === liveState.lastSavedTurnSig) return;
    liveState.lastSavedTurnSig = sig;

    const nowIso = new Date().toISOString();
    state.chatHistory.push({
      role: 'user',
      text: `[مباشر] ${u || 'محادثة صوتية مباشرة'}`,
      imageUrl: imageUrl || null,
      timestamp: nowIso
    });
    state.chatHistory.push({
      role: 'ai',
      text: a,
      timestamp: nowIso
    });
    saveUserChatHistory(state.chatHistory);
    renderChatHistory();
  }

  // --------------------------------------------------------------------------
  // Real-Time 24kHz PCM Streaming Audio Output Queue (Gapless Playback)
  // --------------------------------------------------------------------------
  function ensurePlaybackAudioContext() {
    if (!liveState.playbackCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        liveState.playbackCtx = new AudioCtx({ sampleRate: 24000 });
      }
    }
    if (liveState.playbackCtx && liveState.playbackCtx.state === 'suspended') {
      liveState.playbackCtx.resume().catch(() => {});
    }
    return liveState.playbackCtx;
  }

  function stopLiveAudioPlayback() {
    liveState.isAiSpeaking = false;
    liveState.nextPlayTime = 0;
    if (Array.isArray(liveState.activeAudioSources)) {
      for (const src of liveState.activeAudioSources) {
        try {
          src.onended = null;
          src.stop();
        } catch (_) {}
      }
      liveState.activeAudioSources = [];
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
  }

  function enqueuePcm24kAudioChunk(base64Pcm, mimeType = 'audio/pcm;rate=24000') {
    const ctx = ensurePlaybackAudioContext();
    if (!ctx) return;

    const rateMatch = String(mimeType || '').match(/rate=(\d+)/i);
    const sampleRate = rateMatch ? Math.max(8000, Math.min(48000, parseInt(rateMatch[1], 10))) : 24000;

    const binary = atob(base64Pcm);
    const byteLen = binary.length;
    const sampleCount = Math.floor(byteLen / 2);
    if (sampleCount <= 0) return;

    const bytes = new Uint8Array(byteLen);
    for (let i = 0; i < byteLen; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const view = new DataView(bytes.buffer);
    const float32 = new Float32Array(sampleCount);
    for (let i = 0; i < sampleCount; i += 1) {
      const int16 = view.getInt16(i * 2, true);
      float32[i] = int16 / 32768.0;
    }

    const audioBuffer = ctx.createBuffer(1, sampleCount, sampleRate);
    audioBuffer.copyToChannel(float32, 0);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    if (liveState.nextPlayTime < now + 0.02) {
      liveState.nextPlayTime = now + 0.04;
    }

    liveState.isAiSpeaking = true;
    setLiveUiState('speaking', 'يتحدث الآن...');

    liveState.activeAudioSources.push(source);
    source.onended = () => {
      liveState.activeAudioSources = liveState.activeAudioSources.filter((s) => s !== source);
      if (liveState.activeAudioSources.length === 0) {
        liveState.isAiSpeaking = false;
        if (liveState.open && !liveState.muted) {
          setLiveUiState('listening', 'يستمع إليك...');
        }
      }
    };

    source.start(liveState.nextPlayTime);
    liveState.nextPlayTime += audioBuffer.duration;
  }

  // --------------------------------------------------------------------------
  // Real-Time 16kHz PCM16 Mono Microphone Streamer + Barge-In & VAD
  // --------------------------------------------------------------------------
  function downsampleFloat32ToInt16Base64(float32Input, inputSampleRate, targetRate = 16000) {
    let samples = float32Input;
    if (inputSampleRate !== targetRate && inputSampleRate > targetRate) {
      const ratio = inputSampleRate / targetRate;
      const newLength = Math.round(float32Input.length / ratio);
      const result = new Float32Array(newLength);
      let offsetResult = 0;
      let offsetBuffer = 0;
      while (offsetResult < result.length) {
        const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
        let accum = 0;
        let count = 0;
        for (let i = offsetBuffer; i < nextOffsetBuffer && i < float32Input.length; i += 1) {
          accum += float32Input[i];
          count += 1;
        }
        result[offsetResult] = count > 0 ? accum / count : 0;
        offsetResult += 1;
        offsetBuffer = nextOffsetBuffer;
      }
      samples = result;
    }

    const pcmBuffer = new ArrayBuffer(samples.length * 2);
    const view = new DataView(pcmBuffer);
    for (let i = 0; i < samples.length; i += 1) {
      const clamped = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    }

    const u8 = new Uint8Array(pcmBuffer);
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < u8.length; i += chunk) {
      binary += String.fromCharCode.apply(null, u8.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  async function startLiveMicrophonePipeline() {
    cleanupLiveMic();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('الميكروفون غير مدعوم في هذا المتصفح', 'warn');
      return false;
    }

    try {
      let stream = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          }
        });
      } catch (_) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      liveState.micStream = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const captureCtx = new AudioCtx();
      if (captureCtx.state === 'suspended') {
        await captureCtx.resume().catch(() => {});
      }
      liveState.captureCtx = captureCtx;

      const sourceNode = captureCtx.createMediaStreamSource(stream);
      const processor = captureCtx.createScriptProcessor(2048, 1, 1);
      liveState.processorNode = processor;

      // Silent sink so ScriptProcessor fires reliably across Android Chrome & iOS Safari
      const zeroGain = captureCtx.createGain();
      zeroGain.gain.value = 0;

      processor.onaudioprocess = (ev) => {
        if (!liveState.open || liveState.muted) return;
        const inputData = ev.inputBuffer.getChannelData(0);

        // Compute RMS energy for live orb animation, local barge-in, and auto-VAD fallback
        let sumSq = 0;
        for (let i = 0; i < inputData.length; i += 1) {
          sumSq += inputData[i] * inputData[i];
        }
        const rms = Math.sqrt(sumSq / inputData.length);

        const orb = document.getElementById('liveVoiceOrb');
        if (orb && !liveState.isAiSpeaking) {
          const scale = Math.min(1.22, 1 + rms * 2.4);
          orb.style.transform = `scale(${scale.toFixed(3)})`;
        }

        // Instant Local Barge-In: If farmer speaks clearly while AI is talking, cut AI audio immediately
        if (liveState.isAiSpeaking && rms > 0.048) {
          stopLiveAudioPlayback();
          liveState.currentAiCaption = '';
          setLiveUiState('listening', 'أستمع إليك...');
        }

        // 1) Primary Mode: Stream 16kHz PCM16 continuously to Gemini Multimodal Live WebSocket
        if (liveState.ws && liveState.wsReady && liveState.ws.readyState === WebSocket.OPEN) {
          const b64Pcm = downsampleFloat32ToInt16Base64(inputData, captureCtx.sampleRate, 16000);
          try {
            liveState.ws.send(
              JSON.stringify({
                realtimeInput: {
                  mediaChunks: [
                    {
                      mimeType: 'audio/pcm;rate=16000',
                      data: b64Pcm
                    }
                  ]
                }
              })
            );
          } catch (_) {}
          return;
        }

        // 2) Fallback Mode: Automatic Hands-Free RMS Voice Activity Detection (if WSS is blocked)
        if (liveState.vadFallbackActive && !liveState.vadProcessing) {
          const now = Date.now();
          if (rms > 0.026) {
            liveState.vadLastVoiceAt = now;
            if (!liveState.vadRecording) {
              startAutoVadSegment();
            }
          } else if (liveState.vadRecording) {
            const silenceMs = now - liveState.vadLastVoiceAt;
            const totalMs = now - liveState.vadSpeechStartedAt;
            if ((silenceMs > 1150 && totalMs > 650) || totalMs > 20000) {
              stopAndSendAutoVadSegment();
            }
          }
        }
      };

      sourceNode.connect(processor);
      processor.connect(zeroGain);
      zeroGain.connect(captureCtx.destination);
      return true;
    } catch (_) {
      cleanupLiveMic();
      showToast('يرجى السماح بصلاحية الميكروفون للتحدث المباشر', 'error', 4400);
      return false;
    }
  }

  function cleanupLiveMic() {
    if (liveState.vadRecorder && liveState.vadRecorder.state !== 'inactive') {
      try {
        liveState.vadRecorder.stop();
      } catch (_) {}
    }
    liveState.vadRecorder = null;
    liveState.vadRecording = false;
    liveState.vadChunks = [];

    if (liveState.processorNode) {
      try {
        liveState.processorNode.disconnect();
        liveState.processorNode.onaudioprocess = null;
      } catch (_) {}
      liveState.processorNode = null;
    }
    if (liveState.captureCtx) {
      try {
        liveState.captureCtx.close();
      } catch (_) {}
      liveState.captureCtx = null;
    }
    if (liveState.micStream) {
      try {
        liveState.micStream.getTracks().forEach((t) => t.stop());
      } catch (_) {}
      liveState.micStream = null;
    }
  }

  // --------------------------------------------------------------------------
  // Real-Time Gemini Multimodal Live WebSocket Connector
  // --------------------------------------------------------------------------
  function buildLiveSetupPayload(modelId, systemInstruction, voiceName, fullFeatures = true) {
    const setupObj = {
      model: `models/${modelId}`,
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: voiceName || 'Charon'
            }
          }
        }
      },
      systemInstruction: {
        parts: [{ text: systemInstruction }]
      }
    };

    if (fullFeatures) {
      setupObj.realtimeInputConfig = {
        automaticActivityDetection: {
          disabled: false,
          startOfSpeechSensitivity: 'START_SENSITIVITY_HIGH',
          endOfSpeechSensitivity: 'END_SENSITIVITY_HIGH',
          prefixPaddingMs: 120,
          silenceDurationMs: 550
        },
        activityHandling: 'START_OF_ACTIVITY_INTERRUPTS'
      };
      setupObj.inputAudioTranscription = {};
      setupObj.outputAudioTranscription = {};
    }

    return { setup: setupObj };
  }

  function trySingleLiveWebSocketAttempt(wsUrl, modelId, systemInstruction, voiceName, fullFeatures) {
    return new Promise((resolve) => {
      if (!liveState.open) return resolve({ connected: false });

      let opened = false;
      let setupDone = false;
      let settled = false;
      let ws = null;

      const finishAttempt = (ok) => {
        if (settled) return;
        settled = true;
        clearTimeout(handshakeTimer);
        resolve({ connected: ok, ws });
      };

      const handshakeTimer = setTimeout(() => {
        if (!setupDone) {
          try {
            if (ws) ws.close();
          } catch (_) {}
          finishAttempt(false);
        }
      }, 4200);

      try {
        ws = new WebSocket(wsUrl);
      } catch (_) {
        return finishAttempt(false);
      }

      ws.onopen = () => {
        opened = true;
        try {
          ws.send(JSON.stringify(buildLiveSetupPayload(modelId, systemInstruction, voiceName, fullFeatures)));
        } catch (_) {
          finishAttempt(false);
        }
      };

      ws.onmessage = async (ev) => {
        try {
          let rawStr = '';
          if (typeof ev.data === 'string') {
            rawStr = ev.data;
          } else if (ev.data instanceof Blob) {
            rawStr = await ev.data.text();
          } else if (ev.data instanceof ArrayBuffer) {
            rawStr = new TextDecoder('utf-8').decode(ev.data);
          }
          if (!rawStr) return;

          const msg = JSON.parse(rawStr);

          if (msg.setupComplete) {
            setupDone = true;
            liveState.ws = ws;
            liveState.wsReady = true;
            finishAttempt(true);
            return;
          }

          const sc = msg.serverContent;
          if (!sc) return;

          if (sc.interrupted) {
            stopLiveAudioPlayback();
            liveState.currentAiCaption = '';
            if (liveState.open && !liveState.muted) {
              setLiveUiState('listening', 'يستمع إليك...');
            }
            return;
          }

          if (sc.inputTranscription && typeof sc.inputTranscription.text === 'string') {
            liveState.currentUserCaption += sc.inputTranscription.text;
            renderLiveCaptions();
          }

          if (sc.outputTranscription && typeof sc.outputTranscription.text === 'string') {
            liveState.currentAiCaption += sc.outputTranscription.text;
            renderLiveCaptions();
          }

          if (sc.modelTurn && Array.isArray(sc.modelTurn.parts)) {
            for (const part of sc.modelTurn.parts) {
              if (part && part.thought) continue;
              if (part && part.inlineData && part.inlineData.data) {
                enqueuePcm24kAudioChunk(part.inlineData.data, part.inlineData.mimeType || 'audio/pcm;rate=24000');
              } else if (part && typeof part.text === 'string' && !sc.outputTranscription) {
                liveState.currentAiCaption += part.text;
                renderLiveCaptions();
              }
            }
          }

          if (sc.turnComplete || sc.generationComplete) {
            const snapUrl = liveState.lockedFrame ? liveState.lockedFrame.dataUrl : null;
            commitLiveTurnToArchive(liveState.currentUserCaption, liveState.currentAiCaption, snapUrl);
            liveState.currentUserCaption = '';
            liveState.currentAiCaption = '';
            if (!liveState.isAiSpeaking && liveState.open && !liveState.muted) {
              setLiveUiState('listening', 'يستمع إليك...');
            }
          }
        } catch (_) {}
      };

      ws.onerror = () => {
        if (!setupDone) finishAttempt(false);
      };

      ws.onclose = () => {
        if (!setupDone) {
          finishAttempt(false);
        } else if (liveState.ws === ws) {
          liveState.wsReady = false;
          liveState.ws = null;
          // Auto-reconnect seamlessly if session is still open
          if (liveState.open) {
            setLiveUiState('thinking', 'إعادة ربط البث المباشر...');
            setTimeout(() => {
              if (liveState.open) connectGeminiLiveSession();
            }, 900);
          }
        }
      };
    });
  }

  async function connectGeminiLiveSession() {
    if (!liveState.open || !requireOnlineForAi()) return;

    setLiveUiState('thinking', 'جاري الاتصال...');

    try {
      const resp = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'live_session',
          sessionId: getOrCreateUserSessionId(),
          context: {
            location: state.location,
            weather: state.weather,
            crop: state.crop
              ? { ...state.crop, ageDays: calculateDaysBetween(state.crop.plantingDate) }
              : null,
            phiStatus: getActivePhiStatus(),
            recentLogs: state.logs.slice(0, 12)
          }
        })
      });

      if (!liveState.open) return;

      const cfg = resp.ok ? await resp.json() : null;
      if (cfg && cfg.ok && Array.isArray(cfg.wsUrls) && Array.isArray(cfg.liveModels)) {
        for (const wsUrl of cfg.wsUrls) {
          for (const modelId of cfg.liveModels) {
            if (!liveState.open) return;
            // Try full bidirectional Live setup first
            let attempt = await trySingleLiveWebSocketAttempt(
              wsUrl,
              modelId,
              cfg.systemInstruction,
              cfg.voiceName || 'Charon',
              true
            );
            if (!attempt.connected && liveState.open) {
              // Retry with minimal setup payload if model ID doesn't support extra VAD flags
              attempt = await trySingleLiveWebSocketAttempt(
                wsUrl,
                modelId,
                cfg.systemInstruction,
                cfg.voiceName || 'Charon',
                false
              );
            }
            if (attempt.connected) {
              liveState.vadFallbackActive = false;
              setLiveUiState('listening', 'يستمع إليك...');
              return;
            }
          }
        }
      }
    } catch (_) {}

    // If carrier/network blocks WebSockets, seamlessly enable Hands-Free Auto-VAD Fallback!
    if (liveState.open) {
      liveState.vadFallbackActive = true;
      setLiveUiState('listening', 'يستمع إليك...');
    }
  }

  // --------------------------------------------------------------------------
  // Automatic Hands-Free RMS VAD Fallback (Zero Button Clicks if WSS Blocked)
  // --------------------------------------------------------------------------
  function startAutoVadSegment() {
    if (!liveState.micStream || liveState.vadRecording || liveState.vadProcessing || typeof window.MediaRecorder === 'undefined') {
      return;
    }
    try {
      liveState.vadChunks = [];
      const preferred = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const chosen = preferred.find((t) => MediaRecorder.isTypeSupported(t)) || '';
      const rec = new MediaRecorder(
        liveState.micStream,
        chosen ? { mimeType: chosen, audioBitsPerSecond: 32000 } : { audioBitsPerSecond: 32000 }
      );
      liveState.vadRecorder = rec;
      liveState.vadRecording = true;
      liveState.vadSpeechStartedAt = Date.now();
      liveState.vadLastVoiceAt = Date.now();

      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) liveState.vadChunks.push(ev.data);
      };
      rec.start(200);
      setLiveUiState('listening', 'يستمع إليك...');
    } catch (_) {
      liveState.vadRecording = false;
    }
  }

  function stopAndSendAutoVadSegment() {
    const rec = liveState.vadRecorder;
    if (!rec || !liveState.vadRecording) return;
    liveState.vadRecording = false;

    rec.onstop = async () => {
      const chunksCopy = liveState.vadChunks.slice();
      const mime = rec.mimeType || 'audio/webm';
      liveState.vadChunks = [];
      const blob = new Blob(chunksCopy, { type: mime });
      if (blob.size < 900 || !liveState.open) {
        if (liveState.open) setLiveUiState('listening', 'يستمع إليك...');
        return;
      }

      liveState.vadProcessing = true;
      setLiveUiState('thinking', 'جاري الرد...');

      const freshSnap = captureLiveCameraFrame();
      const lockedSnap = liveState.lockedFrame || freshSnap;
      const previewUrl = (freshSnap && freshSnap.dataUrl) || (lockedSnap && lockedSnap.dataUrl) || null;

      try {
        const audioBase64 = await blobToBase64Data(blob);
        const resp = await fetch('/api/gemini', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'live_turn',
            sessionId: getOrCreateUserSessionId(),
            audioBase64,
            audioMimeType: mime.split(';')[0],
            lockedImageBase64: lockedSnap ? lockedSnap.base64 : null,
            imageBase64: freshSnap ? freshSnap.base64 : null,
            imageMimeType: 'image/jpeg',
            context: {
              location: state.location,
              weather: state.weather,
              crop: state.crop
                ? { ...state.crop, ageDays: calculateDaysBetween(state.crop.plantingDate) }
                : null,
              phiStatus: getActivePhiStatus()
            }
          })
        });

        if (!liveState.open) return;
        const data = resp.ok ? await resp.json() : null;
        if (data && data.ok && data.reply) {
          liveState.currentUserCaption = cleanLiveArabicText(data.transcript) || 'استفسار صوتي مباشر';
          liveState.currentAiCaption = cleanLiveArabicText(data.reply);
          renderLiveCaptions();
          commitLiveTurnToArchive(liveState.currentUserCaption, liveState.currentAiCaption, previewUrl);

          if (data.audioBase64) {
            const blobUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
            const audioEl = new Audio(blobUrl);
            liveState.isAiSpeaking = true;
            setLiveUiState('speaking', 'يتحدث الآن...');
            audioEl.onended = () => {
              liveState.isAiSpeaking = false;
              if (liveState.open) setLiveUiState('listening', 'يستمع إليك...');
            };
            audioEl.onerror = () => {
              liveState.isAiSpeaking = false;
              if (liveState.open) setLiveUiState('listening', 'يستمع إليك...');
            };
            await audioEl.play().catch(() => {
              liveState.isAiSpeaking = false;
              setLiveUiState('listening', 'يستمع إليك...');
            });
          } else {
            setLiveUiState('listening', 'يستمع إليك...');
          }
        } else {
          setLiveUiState('listening', 'يستمع إليك...');
        }
      } catch (_) {
        if (liveState.open) setLiveUiState('listening', 'يستمع إليك...');
      } finally {
        liveState.vadProcessing = false;
      }
    };

    try {
      rec.stop();
    } catch (_) {
      liveState.vadRecording = false;
    }
  }

  // --------------------------------------------------------------------------
  // Live Camera Streaming (Continuous 1.5s Frames) + Tap-to-Focus Reticle
  // --------------------------------------------------------------------------
  function captureLiveCameraFrame(maxDim = 800, quality = 0.72) {
    if (!liveState.camEnabled) return null;
    const video = document.getElementById('liveCameraVideo');
    const canvas = document.getElementById('liveCaptureCanvas');
    if (!video || !canvas || !video.videoWidth || !video.videoHeight) return null;

    let w = video.videoWidth;
    let h = video.videoHeight;
    if (w > maxDim || h > maxDim) {
      if (w >= h) {
        h = Math.round((h * maxDim) / w);
        w = maxDim;
      } else {
        w = Math.round((w * maxDim) / h);
        h = maxDim;
      }
    }
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    return { dataUrl, base64: dataUrl.split(',')[1] };
  }

  function stopLiveCamera() {
    if (liveState.camFrameTimer) {
      clearInterval(liveState.camFrameTimer);
      liveState.camFrameTimer = null;
    }
    if (liveState.camStream) {
      try {
        liveState.camStream.getTracks().forEach((t) => t.stop());
      } catch (_) {}
      liveState.camStream = null;
    }
    liveState.camEnabled = false;
    liveState.lockedFrame = null;

    const video = document.getElementById('liveCameraVideo');
    const focusLayer = document.getElementById('liveFocusLayer');
    const focusPill = document.getElementById('liveFocusPill');
    const reticle = document.getElementById('liveFocusReticle');
    const orbWrap = document.getElementById('liveAudioOrbWrap');
    const camBtn = document.getElementById('liveToggleCamBtn');
    const flipBtn = document.getElementById('liveFlipCamBtn');

    if (video) {
      video.srcObject = null;
      video.classList.add('hidden');
    }
    if (focusLayer) focusLayer.classList.add('hidden');
    if (focusPill) {
      focusPill.classList.remove('locked');
      focusPill.textContent = 'انقر على النبات للتركيز والفحص المباشر';
    }
    if (reticle) {
      reticle.classList.remove('locked', 'pulse');
      reticle.style.top = '42%';
      reticle.style.left = '50%';
    }
    if (orbWrap) orbWrap.classList.remove('hidden');
    if (camBtn) camBtn.classList.remove('active');
    if (flipBtn) flipBtn.classList.add('hidden');
  }

  async function startLiveCamera(facingMode = 'environment') {
    stopLiveCamera();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('الكاميرا المباشرة غير مدعومة في هذا المتصفح', 'warn');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facingMode }, width: { ideal: 1080 }, height: { ideal: 720 } },
        audio: false
      });
      liveState.camStream = stream;
      liveState.camEnabled = true;
      liveState.facingMode = facingMode;

      const video = document.getElementById('liveCameraVideo');
      const focusLayer = document.getElementById('liveFocusLayer');
      const orbWrap = document.getElementById('liveAudioOrbWrap');
      const camBtn = document.getElementById('liveToggleCamBtn');
      const flipBtn = document.getElementById('liveFlipCamBtn');

      if (video) {
        video.srcObject = stream;
        video.classList.remove('hidden');
        video.onloadeddata = () => {
          const initialSnap = captureLiveCameraFrame(960, 0.82);
          if (initialSnap) liveState.lockedFrame = initialSnap;
        };
        try {
          await video.play();
        } catch (_) {}
      }
      if (focusLayer) focusLayer.classList.remove('hidden');
      if (orbWrap) orbWrap.classList.add('hidden');
      if (camBtn) camBtn.classList.add('active');
      if (flipBtn) flipBtn.classList.remove('hidden');

      // Continuously stream live camera frames every 1.5s to Gemini Live WebSocket!
      liveState.camFrameTimer = setInterval(() => {
        if (!liveState.open || !liveState.camEnabled) return;
        const frame = captureLiveCameraFrame(640, 0.65);
        if (!frame) return;
        liveState.lockedFrame = frame;
        if (liveState.ws && liveState.wsReady && liveState.ws.readyState === WebSocket.OPEN) {
          try {
            liveState.ws.send(
              JSON.stringify({
                realtimeInput: {
                  mediaChunks: [
                    {
                      mimeType: 'image/jpeg',
                      data: frame.base64
                    }
                  ]
                }
              })
            );
          } catch (_) {}
        }
      }, 1500);

      setLiveUiState('listening', 'الكاميرا مفتوحة — انقر على النبات أو تحدث');
    } catch (_) {
      showToast('يرجى السماح بصلاحية الكاميرا لتصوير النبات مباشرة', 'warn', 4200);
    }
  }

  // Interactive Tap-to-Focus on Live Camera: Snaps Reticle + Immediately Asks Live AI to Inspect!
  async function handleLiveCameraTap(ev) {
    if (!liveState.open || !liveState.camEnabled) return;
    if (!requireOnlineForAi()) return;

    const focusLayer = document.getElementById('liveFocusLayer');
    const reticle = document.getElementById('liveFocusReticle');
    const focusPill = document.getElementById('liveFocusPill');
    if (!focusLayer || !reticle) return;

    const rect = focusLayer.getBoundingClientRect();
    const clientX = ev.touches && ev.touches[0] ? ev.touches[0].clientX : ev.clientX;
    const clientY = ev.touches && ev.touches[0] ? ev.touches[0].clientY : ev.clientY;
    const relX = Math.max(48, Math.min(rect.width - 48, clientX - rect.left));
    const relY = Math.max(54, Math.min(rect.height - 96, clientY - rect.top));

    reticle.style.left = `${relX}px`;
    reticle.style.top = `${relY}px`;
    reticle.classList.remove('pulse');
    void reticle.offsetWidth;
    reticle.classList.add('pulse', 'locked');

    focusLayer.classList.remove('flash-capture');
    void focusLayer.offsetWidth;
    focusLayer.classList.add('flash-capture');

    playFocusLockSfx();

    if (liveState.camStream) {
      try {
        const track = liveState.camStream.getVideoTracks()[0];
        if (track && typeof track.applyConstraints === 'function') {
          await track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
        }
      } catch (_) {}
    }

    const sharpSnap = captureLiveCameraFrame(1024, 0.86);
    if (!sharpSnap) return;
    liveState.lockedFrame = sharpSnap;

    if (focusPill) {
      focusPill.classList.add('locked');
      focusPill.textContent = 'تم تثبيت التركيز ✓ — جاري فحص النبات...';
    }

    stopLiveAudioPlayback();
    liveState.currentUserCaption = 'فحص اللقطة المركّزة بالكاميرا';
    liveState.currentAiCaption = '';
    renderLiveCaptions();

    // If Gemini Live WebSocket is active, push high-res frame + prompt turn directly over WS!
    if (liveState.ws && liveState.wsReady && liveState.ws.readyState === WebSocket.OPEN) {
      setLiveUiState('thinking', 'أفحص اللقطة المركّزة الآن...');
      try {
        liveState.ws.send(
          JSON.stringify({
            clientContent: {
              turns: [
                {
                  role: 'user',
                  parts: [
                    {
                      inlineData: {
                        mimeType: 'image/jpeg',
                        data: sharpSnap.base64
                      }
                    },
                    {
                      text: 'المزارع نقر الآن على هذا الجزء من النبات في الكاميرا لتركيز العدسة عليه. ابدأ بقولك «أرى الآن في الكاميرا...» وصف باختصار ما تراه وهل توجد إصابة ثم اسأله كيف تساعده.'
                    }
                  ]
                }
              ],
              turnComplete: true
            }
          })
        );
        if (focusPill) focusPill.textContent = 'تمت رؤية النبات ✓ — تحدث للمناقشة';
        return;
      } catch (_) {}
    }

    // Fallback HTTP vision focus if WS not active
    setLiveUiState('thinking', 'أفحص اللقطة المركّزة الآن...');
    try {
      const resp = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'live_vision_focus',
          sessionId: getOrCreateUserSessionId(),
          imageBase64: sharpSnap.base64,
          imageMimeType: 'image/jpeg',
          context: {
            location: state.location,
            weather: state.weather,
            crop: state.crop
              ? { ...state.crop, ageDays: calculateDaysBetween(state.crop.plantingDate) }
              : null,
            phiStatus: getActivePhiStatus(),
            recentLogs: state.logs.slice(0, 12)
          }
        })
      });
      const data = resp.ok ? await resp.json() : null;
      if (data && data.ok && data.reply && liveState.open) {
        liveState.currentAiCaption = cleanLiveArabicText(data.reply);
        renderLiveCaptions();
        if (focusPill) focusPill.textContent = 'تمت رؤية النبات ✓ — تحدث للمناقشة';
        if (data.audioBase64) {
          const blobUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
          const aEl = new Audio(blobUrl);
          liveState.isAiSpeaking = true;
          setLiveUiState('speaking', 'يتحدث الآن...');
          aEl.onended = () => {
            liveState.isAiSpeaking = false;
            if (liveState.open) setLiveUiState('listening', 'يستمع إليك...');
          };
          await aEl.play().catch(() => {
            liveState.isAiSpeaking = false;
            setLiveUiState('listening', 'يستمع إليك...');
          });
        }
      }
    } catch (_) {
      setLiveUiState('listening', 'يستمع إليك...');
    }
  }

  // --------------------------------------------------------------------------
  // Open / Close Live Studio (Auto-Starts Mic & Live Duplex Connection)
  // --------------------------------------------------------------------------
  async function openLiveStudio() {
    if (!requireOnlineForAi()) return;
    stopActiveSpeech();
    closeAllSheets(true);

    liveState.open = true;
    liveState.muted = false;
    liveState.wsReady = false;
    liveState.vadFallbackActive = false;
    liveState.currentUserCaption = '';
    liveState.currentAiCaption = '';
    liveState.lastSavedTurnSig = '';

    const overlay = document.getElementById('liveStudioOverlay');
    const captionBox = document.getElementById('liveCaptionBox');
    if (overlay) overlay.classList.remove('hidden');
    if (captionBox) {
      captionBox.innerHTML =
        '<span class="live-caption-placeholder">تحدث الآن وسيبدأ الحوار مباشرة...</span>';
    }

    ensurePlaybackAudioContext();
    setLiveUiState('thinking', 'جاري الاتصال...');

    const micOk = await startLiveMicrophonePipeline();
    if (!micOk || !liveState.open) return;

    await connectGeminiLiveSession();
  }

  function closeLiveStudio() {
    liveState.open = false;
    liveState.wsReady = false;
    liveState.vadFallbackActive = false;

    if (liveState.ws) {
      try {
        liveState.ws.onclose = null;
        liveState.ws.onmessage = null;
        liveState.ws.close();
      } catch (_) {}
      liveState.ws = null;
    }

    stopLiveAudioPlayback();
    cleanupLiveMic();
    stopLiveCamera();

    const overlay = document.getElementById('liveStudioOverlay');
    if (overlay) overlay.classList.add('hidden');
  }

  function setupLiveStudioEvents() {
    const openBtn = document.getElementById('openLiveBtn');
    const closeBtn = document.getElementById('closeLiveStudioBtn');
    const endBtn = document.getElementById('liveEndCallBtn');
    const camBtn = document.getElementById('liveToggleCamBtn');
    const flipBtn = document.getElementById('liveFlipCamBtn');
    const muteBtn = document.getElementById('liveMuteBtn');
    const focusLayer = document.getElementById('liveFocusLayer');

    if (openBtn) openBtn.addEventListener('click', openLiveStudio);
    if (closeBtn) closeBtn.addEventListener('click', closeLiveStudio);
    if (endBtn) endBtn.addEventListener('click', closeLiveStudio);

    if (focusLayer) {
      focusLayer.addEventListener('click', handleLiveCameraTap);
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        liveState.muted = !liveState.muted;
        if (liveState.muted) {
          setLiveUiState('idle', 'الميكروفون مكتوم');
        } else {
          setLiveUiState('listening', 'يستمع إليك...');
        }
      });
    }

    if (camBtn) {
      camBtn.addEventListener('click', () => {
        if (liveState.camEnabled) {
          stopLiveCamera();
          setLiveUiState('listening', 'يستمع إليك...');
        } else {
          startLiveCamera(liveState.facingMode);
        }
      });
    }

    if (flipBtn) {
      flipBtn.addEventListener('click', () => {
        const nextMode = liveState.facingMode === 'environment' ? 'user' : 'environment';
        startLiveCamera(nextMode);
      });
    }
  }


  async function wipeAllUserDataEverywhere() {
    showToast('جاري حذف بياناتك من الجهاز والسيرفر...', 'warn', 2600);
    const sid = getOrCreateUserSessionId();
    try {
      if (isAppOnline()) {
        await fetch('/api/gemini', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'clear_server_session',
            sessionId: sid
          })
        }).catch(() => {});
      }
    } catch (_) {}

    await clearTtsAudioDb();
    try {
      localStorage.removeItem(STORAGE_KEYS.CROP);
      localStorage.removeItem(STORAGE_KEYS.LOGS);
      localStorage.removeItem(STORAGE_KEYS.CHAT);
      localStorage.removeItem(STORAGE_KEYS.AI_INSIGHTS);
      localStorage.removeItem(STORAGE_KEYS.THREADS);
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_THREAD_ID);
      localStorage.removeItem(STORAGE_KEYS.WEATHER);
      localStorage.removeItem(STORAGE_KEYS.LOCATION);
      localStorage.removeItem(STORAGE_KEYS.SESSION_ID);
    } catch (_) {}

    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch (_) {}

    state.location = null;
    state.weather = null;
    state.crop = null;
    state.logs = [];
    state.threads = [];
    state.activeThreadId = null;
    state.chatHistory = [];
    state.aiInsights = null;

    initChatThreadsArchive();
    renderCropAndAlerts();
    renderLogScreen();
    renderChatHistory();
    switchTab('farm');
    showToast('تم حذف جميع بياناتك بنجاح والبدء من جديد', 'success', 3200);
  }

  function getSavedFontPx() {
    const raw = Number(localStorage.getItem(STORAGE_KEYS.FONT_PX));
    if (!Number.isNaN(raw) && raw >= 10.8 && raw <= 27.0) {
      return raw;
    }
    return 13.5;
  }

  function applyFontScalePx(pxVal) {
    const clamped = Math.min(27.0, Math.max(10.8, Number(pxVal) || 13.5));
    const mult = Math.min(2.0, Math.max(0.8, clamped / 13.5));
    const iconMult = Math.min(2.6, Math.max(0.9, 1 + (mult - 1) * 0.42));
    const barMult = Math.min(1.4, Math.max(0.9, 1 + (mult - 1) * 0.14));
    const pct = Math.min(200, Math.max(80, Math.round((mult * 100) / 5) * 5));

    let tier = 'normal';
    if (mult >= 3.5) tier = 'huge';
    else if (mult >= 2.25) tier = 'xlarge';
    else if (mult >= 1.45) tier = 'large';

    const root = document.documentElement;
    root.style.setProperty('--app-font-scale', `${clamped}px`);
    root.style.setProperty('--text-mult', String(mult.toFixed(3)));
    root.style.setProperty('--icon-mult', String(iconMult.toFixed(3)));
    root.style.setProperty('--bar-mult', String(barMult.toFixed(3)));
    root.dataset.scaleTier = tier;
    requestAnimationFrame(syncFixedBarHeights);

    try {
      localStorage.setItem(STORAGE_KEYS.FONT_PX, String(clamped));
    } catch (_) {}

    const badge = document.getElementById('fontScaleBadge');
    if (badge) badge.textContent = `${pct}%`;

    const rangeEl = document.getElementById('fontRangeInput');
    if (rangeEl) rangeEl.value = String(Math.min(200, Math.max(80, Math.round(pct / 5) * 5)));

    document.querySelectorAll('.font-preset-btn').forEach((btn) => {
      const btnPct = Number(btn.dataset.fontPct);
      btn.classList.toggle('active', Math.abs(btnPct - pct) <= 2);
    });
  }


  function syncFixedBarHeights() {
    const topBar = document.querySelector('.top-bar');
    const bottomNav = document.querySelector('.bottom-nav');
    const root = document.documentElement;
    if (topBar) {
      const h = Math.ceil(topBar.getBoundingClientRect().height);
      if (h > 30) root.style.setProperty('--actual-topbar-h', `${h}px`);
    }
    if (bottomNav) {
      const h = Math.ceil(bottomNav.getBoundingClientRect().height);
      if (h > 30) root.style.setProperty('--actual-bottomnav-h', `${h}px`);
    }
  }


  // ==========================================================================
  // UNIVERSAL CROSS-PLATFORM PWA INSTALL & CACHE RECOVERY CONTROLLER
  // ==========================================================================
  let deferredInstallPrompt = null;

  function isRunningStandalonePwa() {
    return (
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      (window.matchMedia && window.matchMedia('(display-mode: minimal-ui)').matches) ||
      window.navigator.standalone === true
    );
  }

  function updateInstallUiVisibility() {
    const installed = isRunningStandalonePwa();
    const topBtn = document.getElementById('installAppTopBtn');
    const bannerCard = document.getElementById('pwaInstallBannerCard');
    if (topBtn) topBtn.classList.toggle('hidden', installed);
    if (bannerCard) bannerCard.classList.toggle('hidden', installed);
  }

  function renderPwaDeviceInstructions() {
    const stepsBox = document.getElementById('pwaManualStepsBox');
    const nativeBtn = document.getElementById('pwaNativePromptBtn');
    if (!stepsBox) return;

    if (nativeBtn) {
      nativeBtn.classList.toggle('hidden', !deferredInstallPrompt);
    }

    const ua = navigator.userAgent || '';
    const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);

    let steps = [];
    if (isIos) {
      steps = [
        'اضغط على زر المشاركة (مربع يخرج منه سهم للأعلى) في شريط متصفح سفاري بالأسفل أو الأعلى.',
        'مرّر القائمة واختر «إضافة إلى الصفحة الرئيسية» (Add to Home Screen).',
        'اضغط «إضافة» بالأعلى ليظهر التطبيق بأيقونته على شاشة هاتفك.'
      ];
    } else if (isAndroid) {
      steps = [
        'إذا ظهر زر «تثبيت التطبيق الآن» بالأعلى فاضغطه مباشرة للتثبيت الفوري.',
        'أو اضغط على قائمة المتصفح (⋮ الثلاث نقاط بالأعلى أو الأسفل).',
        'اختر «تثبيت التطبيق» (Install app) أو «الإضافة إلى الشاشة الرئيسية» ثم اضغط «تثبيت».'
      ];
    } else {
      steps = [
        'اضغط على زر «تثبيت التطبيق الآن» بالأعلى أو أيقونة التثبيت في شريط عنوان المتصفح.',
        'أكد التثبيت ليُضاف «صديق المزارع الذكي» إلى تطبيقات سطح المكتب وشريط المهام.'
      ];
    }

    stepsBox.innerHTML = steps
      .map(
        (txt, i) => `
          <div class="pwa-step-item">
            <span class="pwa-step-num">${i + 1}</span>
            <span>${escapeHtml(txt)}</span>
          </div>
        `
      )
      .join('');
  }

  async function triggerUniversalPwaInstall() {
    if (deferredInstallPrompt) {
      try {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          deferredInstallPrompt = null;
          closeAllSheets();
          updateInstallUiVisibility();
          showToast('جاري تثبيت التطبيق على شاشتك الرئيسية...', 'success', 4000);
          return;
        }
      } catch (_) {}
    }

    renderPwaDeviceInstructions();
    openSheet('pwaInstallSheet');
  }

  async function clearBrowserCacheAndRepairPwa() {
    showToast('جاري تفريغ الكاش القديم وتجهيز التثبيت...', 'success', 2600);
    try {
      await clearTtsAudioDb();
      localStorage.removeItem(STORAGE_KEYS.AI_INSIGHTS);
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
        await navigator.serviceWorker.register('/sw.js');
      }
      showToast('تم تنظيف الكاش بنجاح — جاري إعادة التحميل...', 'success', 2000);
      setTimeout(() => {
        window.location.reload();
      }, 900);
    } catch (_) {
      window.location.reload();
    }
  }

  function setupPwaInstallSystem() {
    updateInstallUiVisibility();

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      updateInstallUiVisibility();
      const nativeBtn = document.getElementById('pwaNativePromptBtn');
      if (nativeBtn) nativeBtn.classList.remove('hidden');
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      closeAllSheets();
      updateInstallUiVisibility();
      showToast('تم تثبيت «صديق المزارع الذكي» بنجاح على جهازك!', 'success', 4200);
    });

    const topInstallBtn = document.getElementById('installAppTopBtn');
    const bannerInstallBtn = document.getElementById('installAppBannerBtn');
    const nativePromptBtn = document.getElementById('pwaNativePromptBtn');
    const clearCacheBtn = document.getElementById('clearPwaCacheBtn');

    if (topInstallBtn) topInstallBtn.addEventListener('click', triggerUniversalPwaInstall);
    if (bannerInstallBtn) bannerInstallBtn.addEventListener('click', triggerUniversalPwaInstall);
    if (nativePromptBtn) nativePromptBtn.addEventListener('click', triggerUniversalPwaInstall);
    if (clearCacheBtn) clearCacheBtn.addEventListener('click', clearBrowserCacheAndRepairPwa);
  }

  function registerOfflineServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }

  function init() {
    registerOfflineServiceWorker();
    setupPwaInstallSystem();
    initChatThreadsArchive();
    applyFontScalePx(getSavedFontPx());
    syncFixedBarHeights();
    updateOfflineBannerUI();
    window.addEventListener('resize', syncFixedBarHeights);
    window.addEventListener('online', () => {
      updateOfflineBannerUI();
      showToast('تم استعادة الاتصال بالإنترنت — جميع ميزات الذكاء الاصطناعي جاهزة', 'success', 2800);
    });
    window.addEventListener('offline', () => {
      updateOfflineBannerUI();
      showToast('أنت الآن في وضع عدم الاتصال — يمكنك تصفح حقلك ومحادثاتك السابقة', 'warn', 3400);
    });
    bindEvents();
    renderGovernorateGrid();
    renderVarietyChipsForCrop('tomato');
    renderCropAndAlerts();
    renderLogScreen();
    renderChatHistory();

    if (state.location) {
      renderWeatherUI();
    }

    runSplashAndStartupFlow();
    if (state.crop && isAppOnline()) {
      setTimeout(() => fetchAiFarmInsights(false), 1800);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
