(() => {
  'use strict';

  const PAGE_SIZE = 80;
  const THEME_STORAGE_KEY = 'asa_mod_db_theme_v4';
  const PIN_STORAGE_KEY = 'asa_mod_db_pins';
  const RECENT_STORAGE_KEY = 'asa_mod_db_recent';
  const TIPS_DEVICE_STORAGE_KEY = 'asa_mod_db_tips_device';
  const MAX_RECENT = 20;

  const VANILLA_REF_EN_NAMES = new Set([
    'wood', 'thatch', 'fiber', 'stone', 'flint', 'hide', 'raw meat', 'spoiled meat',
    'metal', 'metal ingot', 'crystal', 'oil', 'obsidian', 'sap', 'rare flower',
    'azulberry', 'rockarrot', 'cementing paste', 'electronics', 'polymer',
    'organic polymer', 'sparkpowder', 'charcoal', 'narcotic', 'soap',
    'stone arrow', 'campfire', 'blood extractor', 'chitin or keratin', 'feces',
    'water container', 'primalitemconsumableseed',
  ]);

  const MATCH_HINT_FIELDS = [
    { prop: 'materials', label: '必要素材' },
    { prop: 'craftStation', label: '作る場所' },
    { prop: 'harvestSource', label: '採取元' },
    { prop: 'toolUsed', label: '使う道具' },
    { prop: 'dinoName', label: '恐竜名' },
    { prop: 'tamingMethod', label: 'テイム方法' },
    { prop: 'favoriteFood', label: '大好きなエサ' },
    { prop: 'habitat', label: '生息地' },
    { prop: 'saddleRide', label: 'サドル・騎乗' },
    { prop: 'specialAbility', label: '特殊能力' },
    { prop: 'applyTarget', label: '適用対象' },
    { prop: 'applyMethod', label: '適用方法' },
    { prop: 'enOriginal', label: '英語原文' },
  ];

  const MOD_GROUP_PREFIX = 'GROUP:';
  const MODTYPE_PREFIX = 'MODTYPE:';
  const MOD_GROUPS = {
    item: { iconKey: 'cube', label: 'アイテム・便利ツールMOD' },
    creature: { iconKey: 'creature', label: '生物追加MOD' },
    cosmetic: { iconKey: 'sparkles', label: 'スキン・コスチュームMOD' },
  };

  const UI_ICONS = {
    home: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-5.5h3V21H18a1 1 0 0 0 1-1V9.5"/>',
    search: '<circle cx="11" cy="11" r="7.5"/><path d="M20.5 20.5l-4.35-4.35"/>',
    layers: '<path d="M12 3L2.5 8 12 13l9.5-5L12 3z"/><path d="M2.5 12.5L12 17.5l9.5-5"/><path d="M2.5 17L12 22l9.5-5"/>',
    book: '<path d="M2 4.5h6.5a3.5 3.5 0 0 1 3.5 3.5v12.5a2.8 2.8 0 0 0-2.8-2.5H2z"/><path d="M22 4.5h-6.5A3.5 3.5 0 0 0 12 8v12.5a2.8 2.8 0 0 1 2.8-2.5H22z"/>',
    help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.4 9.2a2.7 2.7 0 1 1 4.4 2.1c-.9.7-1.8 1.2-1.8 2.5"/><circle cx="12" cy="17.2" r="0.6" fill="currentColor"/>',
    file: '<path d="M14 2.5H6.5A2 2 0 0 0 4.5 4.5v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z"/><path d="M14 2.5V8h5.5"/><path d="M8.5 13h7"/><path d="M8.5 17h5"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>',
    moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>',
    star: '<polygon points="12 2.8 14.9 8.7 21.4 9.6 16.7 14.2 17.8 20.7 12 17.6 6.2 20.7 7.3 14.2 2.6 9.6 9.1 8.7 12 2.8"/>',
    starFilled: '<polygon points="12 2.8 14.9 8.7 21.4 9.6 16.7 14.2 17.8 20.7 12 17.6 6.2 20.7 7.3 14.2 2.6 9.6 9.1 8.7 12 2.8" fill="currentColor"/>',
    clock: '<circle cx="12" cy="12" r="9.2"/><path d="M12 7v5.2l3.4 2"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1L11.2 4.7"/><path d="M14 11a5 5 0 0 0-7.1 0l-2.8 2.8a5 5 0 0 0 7.1 7.1l1.6-1.6"/>',
    shuffle: '<path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/>',
    keyboard: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M18 13h.01M9 13h6"/>',
    alert: '<path d="M10.3 3.9L1.8 18.2A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4.5"/><circle cx="12" cy="17" r="0.6" fill="currentColor"/>',
    ban: '<circle cx="12" cy="12" r="9.2"/><path d="M5.6 5.6l12.8 12.8"/>',
    info: '<circle cx="12" cy="12" r="9.2"/><path d="M12 11v5.5"/><circle cx="12" cy="7.5" r="0.6" fill="currentColor"/>',
    creature: '<circle cx="6.5" cy="9.5" r="1.8"/><circle cx="10.2" cy="6.5" r="1.8"/><circle cx="14.5" cy="6.5" r="1.8"/><circle cx="17.8" cy="10" r="1.8"/><path d="M12 11.8c-2.8 0-5.2 2.1-5.2 4.6 0 1.6 1.2 2.6 2.7 2.6 1 0 1.7-.4 2.5-.4s1.5.4 2.5.4c1.5 0 2.7-1 2.7-2.6 0-2.5-2.4-4.6-5.2-4.6z"/>',
    cube: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7L12 12l8.7-5"/><path d="M12 22V12"/>',
    sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/><path d="M5 16l.7 1.6L7.3 18.3l-1.6.7L5 20.6l-.7-1.6-1.6-.7 1.6-.7L5 16z"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    palette: '<path d="M12 2.8a9.2 9.2 0 0 0 0 18.4c1.3 0 2.2-.9 2.2-2.1 0-.5-.2-1-.5-1.4-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.2a3.8 3.8 0 0 0 3.8-3.8C21.2 6.5 17 2.8 12 2.8z"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="10.5" cy="7.2" r="1"/><circle cx="14.8" cy="7.5" r="1"/>',
    hammer: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    monitor: '<rect x="2.5" y="3.5" width="19" height="13" rx="2"/><path d="M8 20.5h8M12 16.5v4"/>',
    folder: '<path d="M3 6.5a2 2 0 0 1 2-2h4.2l2 2.2H19a2 2 0 0 1 2 2v9.8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  };

  function uiIcon(name, extraClass = '') {
    const inner = UI_ICONS[name] || '';
    if (!inner) return '';
    const cls = extraClass ? `ui-icon ${extraClass}` : 'ui-icon';
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  }
  const MOD_GROUP_ORDER = ['item', 'creature', 'cosmetic'];
  const NON_CREATURE_CAT_RE =
    /(調理設備|制作設備|保存|保冷|保管|容器|樽|作業台|設備|菜園|農園|農業|漁網|建材|建築|構造物|設置物|家具|収納|彫像|置物|装飾|サドル|道具|ツール|武器|盾|防具|装備|弾薬|矢|ボルト|アタッチメント|罠|捕獲|消耗品|消費アイテム|料理|食料|食品|飲料|水筒|薬|医療|包帯|抗毒素|エサ|餌|ベリー|野菜|果物|農作物|種|卵|有精卵|受精卵|素材|資源|中間素材|トロフィー|レシピ|ノート|地図|アイテム)/;

  const state = {
    data: null,
    icons: {},
    activeTab: '', // 'ALL' | 'INSTALLED' | 'GROUP:<type>' | 'MODTYPE:<type>:<modId>' | <modSheet.id>
    searchQuery: '',
    quickFilter: '', // '' | 'stations' | 'item' | 'creature' | 'cosmetic' | 'pinned' | 'recent'
    visibleLimit: PAGE_SIZE,
    modSearchQuery: '',
    modTypeFilter: '', // '' | 'item' | 'creature' | 'cosmetic'
    filteredItems: [],
    allItemsByGlobalIndex: new Map(),
    itemByKey: new Map(),
    lookupByEn: new Map(),
    lookupByJa: new Map(),
    producedByMap: new Map(),
    usedInMap: new Map(),
    pinnedKeys: new Set(),
    recentKeys: [],
    mainItem: null,
    sub1Item: null,
    sub2Stack: [],
    lastFeaturedIds: new Set(),
  };

  let isRestoringHistory = false;
  let historyInitialized = false;

  const els = {
    brandHomeLink: document.getElementById('brandHomeLink'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    statBadge: document.getElementById('statBadge'),
    updatedBadge: document.getElementById('updatedBadge'),
    tabList: document.getElementById('tabList'),
    homeSection: document.getElementById('homeSection'),
    homeHeroStats: document.getElementById('homeHeroStats'),
    homeHeroUpdated: document.getElementById('homeHeroUpdated'),
    homeGraveThumb: document.getElementById('homeGraveThumb'),
    homeSearchForm: document.getElementById('homeSearchForm'),
    homeSearchInput: document.getElementById('homeSearchInput'),
    homeCategoryCards: document.getElementById('homeCategoryCards'),
    homeUserBar: document.getElementById('homeUserBar'),
    homeSidebarPins: document.getElementById('homeSidebarPins'),
    homeSidebarPinCount: document.getElementById('homeSidebarPinCount'),
    homeSidebarRecents: document.getElementById('homeSidebarRecents'),
    homeSidebarMods: document.getElementById('homeSidebarMods'),
    homeSidebarModCount: document.getElementById('homeSidebarModCount'),
    homeFeaturedSection: document.getElementById('homeFeaturedSection'),
    homeFeaturedViewport: document.getElementById('homeFeaturedViewport'),
    homeFeaturedTrack: document.getElementById('homeFeaturedTrack'),
    homeFeaturedNav: document.getElementById('homeFeaturedNav'),
    featuredPrevBtn: document.getElementById('featuredPrevBtn'),
    featuredNextBtn: document.getElementById('featuredNextBtn'),
    homeFeaturedDots: document.getElementById('homeFeaturedDots'),
    shuffleFeaturedBtn: document.getElementById('shuffleFeaturedBtn'),
    homeStatsSummary: document.getElementById('homeStatsSummary'),
    homeRulesJumpBtn: document.getElementById('homeRulesJumpBtn'),
    itemsSection: document.getElementById('itemsSection'),
    modsSection: document.getElementById('modsSection'),
    rulesSection: document.getElementById('rulesSection'),
    rulesContainer: document.getElementById('rulesContainer'),
    tipsSection: document.getElementById('tipsSection'),
    tipsContent: document.getElementById('tipsContent'),
    tipsDeviceBar: document.getElementById('tipsDeviceBar'),
    shareTipsBtn: document.getElementById('shareTipsBtn'),
    faqSection: document.getElementById('faqSection'),
    shareFaqBtn: document.getElementById('shareFaqBtn'),
    faqSearchInput: document.getElementById('faqSearchInput'),
    faqList: document.getElementById('faqList'),
    faqEmptyState: document.getElementById('faqEmptyState'),
    typeTipBanner: document.getElementById('typeTipBanner'),
    modDropdown: document.getElementById('modDropdown'),
    modSelectBtn: document.getElementById('modSelectBtn'),
    modDropdownMenu: document.getElementById('modDropdownMenu'),
    modSelect: document.getElementById('modSelect'),
    resetModBtn: document.getElementById('resetModBtn'),
    itemSearchInput: document.getElementById('itemSearchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    quickFilterBar: document.getElementById('quickFilterBar'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    resultCount: document.getElementById('resultCount'),
    itemsContainer: document.getElementById('itemsContainer'),
    loadMoreWrap: document.getElementById('loadMoreWrap'),
    loadMoreBtn: document.getElementById('loadMoreBtn'),
    showAllBtn: document.getElementById('showAllBtn'),
    emptyState: document.getElementById('emptyState'),
    emptyResetBtn: document.getElementById('emptyResetBtn'),
    modSearchInput: document.getElementById('modSearchInput'),
    modTypeFilterBar: document.getElementById('modTypeFilterBar'),
    modResultCount: document.getElementById('modResultCount'),
    modsGrid: document.getElementById('modsGrid'),
    detailModal: document.getElementById('detailModal'),
    modalStage: document.getElementById('modalStage'),
    modalIconWrap: document.getElementById('modalIconWrap'),
    modalModTag: document.getElementById('modalModTag'),
    modalTitle: document.getElementById('modalTitle'),
    modalEnName: document.getElementById('modalEnName'),
    copyEnBtn: document.getElementById('copyEnBtn'),
    shareItemBtn: document.getElementById('shareItemBtn'),
    pinItemBtn: document.getElementById('pinItemBtn'),
    modalCloseBtn: document.getElementById('modalCloseBtn'),
    modalBody: document.getElementById('modalBody'),
    subModalDialog: document.getElementById('subModalDialog'),
    subBackBtn: document.getElementById('subBackBtn'),
    subBannerLabel: document.getElementById('subBannerLabel'),
    subCloseBtn: document.getElementById('subCloseBtn'),
    subIconWrap: document.getElementById('subIconWrap'),
    subModTag: document.getElementById('subModTag'),
    subTitle: document.getElementById('subTitle'),
    subEnName: document.getElementById('subEnName'),
    subCopyEnBtn: document.getElementById('subCopyEnBtn'),
    subShareItemBtn: document.getElementById('subShareItemBtn'),
    subPinItemBtn: document.getElementById('subPinItemBtn'),
    subModalBody: document.getElementById('subModalBody'),
    subModalDialog2: document.getElementById('subModalDialog2'),
    sub2BackBtn: document.getElementById('sub2BackBtn'),
    sub2BannerLabel: document.getElementById('sub2BannerLabel'),
    sub2CloseBtn: document.getElementById('sub2CloseBtn'),
    sub2IconWrap: document.getElementById('sub2IconWrap'),
    sub2ModTag: document.getElementById('sub2ModTag'),
    sub2Title: document.getElementById('sub2Title'),
    sub2EnName: document.getElementById('sub2EnName'),
    sub2CopyEnBtn: document.getElementById('sub2CopyEnBtn'),
    sub2ShareItemBtn: document.getElementById('sub2ShareItemBtn'),
    sub2PinItemBtn: document.getElementById('sub2PinItemBtn'),
    sub2ModalBody: document.getElementById('sub2ModalBody'),
    imageLightbox: document.getElementById('imageLightbox'),
    imageLightboxImg: document.getElementById('imageLightboxImg'),
    imageLightboxCloseBtn: document.getElementById('imageLightboxCloseBtn'),
    imageLightboxMod: document.getElementById('imageLightboxMod'),
    imageLightboxTitle: document.getElementById('imageLightboxTitle'),
    imageLightboxEn: document.getElementById('imageLightboxEn'),
    scrollTopBtn: document.getElementById('scrollTopBtn'),
    toast: document.getElementById('toast'),
  };

  let toastTimer = null;

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatSentenceBreaks(str) {
    if (!str) return '';
    return String(str)
      .replace(/\r\n/g, '\n')
      .replace(/。(?!\s*(?:\n|$|[）」』】]))\s*/g, '。\n');
  }

  function normalizeText(str) {
    if (!str) return '';
    return String(str)
      .normalize('NFKC')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
  }

  function normalizeKey(str) {
    return normalizeText(str).replace(/\s+/g, ' ').trim();
  }

  function cleanInlineName(value) {
    return String(value || '')
      .replace(/[\r\n]+/g, ' ')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
  }

  function isLatinLabel(str) {
    return /[A-Za-z]/.test(str) && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(str);
  }

  function englishLabelsMatch(a, b) {
    const compact = (s) => normalizeKey(s).replace(/[^a-z0-9]+/g, '');
    const left = compact(a);
    const right = compact(b);
    return Boolean(left && right && left === right);
  }

  // 表示専用。item.jaName / item.enName は書き換えない。
  function getDisplayJaName(item) {
    const ja = cleanInlineName(item && item.jaName);
    const en = cleanInlineName(item && item.enName);
    if (!ja) return en;
    if (!en || normalizeKey(ja) === normalizeKey(en)) return ja;
    const match = ja.match(/^(.*?)(?:\s*)([（(])([^（）()]+)([）)])\s*$/);
    if (!match) return ja;
    const inner = match[3].trim();
    const same =
      normalizeKey(inner) === normalizeKey(en) ||
      (isLatinLabel(inner) && englishLabelsMatch(inner, en));
    if (!same) return ja;
    const stripped = match[1].trim();
    return stripped || ja;
  }

  function omitListedEnParens(text, entries) {
    let out = String(text || '');
    for (const entry of entries || []) {
      const en = cleanInlineName(entry && entry.enName);
      if (!en) continue;
      out = out.split(`(${en})`).join('').split(`（${en}）`).join('');
    }
    return out
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\s+([、。／])/g, '$1')
      .trim();
  }

  function getCurrentTheme() {
    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  }

  function updateThemeButton() {
    if (!els.themeToggleBtn) return;
    const isDark = getCurrentTheme() === 'dark';
    els.themeToggleBtn.innerHTML = isDark
      ? `${uiIcon('sun')}<span>ライト</span>`
      : `${uiIcon('moon')}<span>ダーク</span>`;
    els.themeToggleBtn.setAttribute('aria-pressed', String(isDark));
    els.themeToggleBtn.setAttribute('aria-label', isDark ? 'ライトモードに切替' : 'ダークモードに切替');
  }

  function toggleTheme() {
    const next = getCurrentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors (e.g. private browsing)
    }
    updateThemeButton();
  }

  function normalizeTipsDevice(device) {
    if (device === 'pc' || device === 'pad-ps' || device === 'pad-xb' || device === 'all') {
      return device;
    }
    if (String(device || '').startsWith('ps') || device === 'pad') {
      return 'pad-ps';
    }
    return 'all';
  }

  function applyTipsDevice(device, persist, notify = false) {
    const validDevice = normalizeTipsDevice(device);
    if (els.tipsSection) els.tipsSection.dataset.deviceFilter = validDevice;
    if (els.tipsContent) els.tipsContent.dataset.deviceFilter = validDevice;
    if (els.tipsDeviceBar) {
      for (const b of els.tipsDeviceBar.querySelectorAll('[data-device]')) {
        const active = (b.dataset.device || 'all') === validDevice;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      }
    }
    if (persist) {
      try {
        localStorage.setItem(TIPS_DEVICE_STORAGE_KEY, validDevice);
      } catch {
        // Ignore storage errors
      }
    }
    if (notify) {
      const labelMap = {
        all: 'すべて表示に切り替えました',
        pc: 'キーマウ表示に切り替えました',
        'pad-ps': '白コン表示に切り替えました',
        'pad-xb': '黒コン表示に切り替えました',
      };
      showToast(labelMap[validDevice] || '表示を切り替えました');
    }
  }

  function loadUserPreferences() {
    let savedTipsDevice = 'all';
    try {
      const td = localStorage.getItem(TIPS_DEVICE_STORAGE_KEY);
      if (td) savedTipsDevice = normalizeTipsDevice(td);
    } catch {
      // Ignore storage errors
    }
    applyTipsDevice(savedTipsDevice, false, false);
  }

  function updateScrollTopButton() {
    if (!els.scrollTopBtn) return;
    els.scrollTopBtn.classList.toggle('hidden', window.scrollY <= 400);
  }

  function getItemKey(item) {
    if (!item) return '';
    return `${item._modId}::${item.assetName ? item.assetName.toLowerCase() : String(item.index)}`;
  }

  function loadStoredArray(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string' && v) : [];
    } catch {
      return [];
    }
  }

  function saveStoredArray(key, arr) {
    try {
      localStorage.setItem(key, JSON.stringify(arr));
    } catch {
      // Ignore storage errors
    }
  }

  function loadUserCollections() {
    state.pinnedKeys = new Set(loadStoredArray(PIN_STORAGE_KEY));
    state.recentKeys = loadStoredArray(RECENT_STORAGE_KEY).slice(0, MAX_RECENT);
  }

  function updateModalPinButton(btnEl, item) {
    if (!btnEl) return;
    if (!item) {
      btnEl.classList.add('hidden');
      return;
    }
    const key = getItemKey(item);
    const isPinned = state.pinnedKeys.has(key);
    btnEl.classList.remove('hidden');
    btnEl.classList.toggle('pinned', isPinned);
    btnEl.dataset.pinKey = key;
    btnEl.setAttribute('aria-pressed', String(isPinned));
    btnEl.innerHTML = isPinned
      ? `${uiIcon('starFilled')}<span>ピン済</span>`
      : `${uiIcon('star')}<span>ピン留め</span>`;
    btnEl.title = isPinned ? 'ピン留めを解除' : 'お気に入りにピン留め';
  }

  function syncAllPinButtons() {
    const buttons = els.itemsContainer.querySelectorAll('[data-pin-key]');
    for (const btn of buttons) {
      const isPinned = state.pinnedKeys.has(btn.dataset.pinKey);
      btn.classList.toggle('pinned', isPinned);
      btn.setAttribute('aria-pressed', String(isPinned));
      btn.innerHTML = isPinned ? uiIcon('starFilled') : uiIcon('star');
      btn.title = isPinned ? 'ピン留めを解除' : 'ピン留めする';
    }
    updateModalPinButton(els.pinItemBtn, state.mainItem);
    updateModalPinButton(els.subPinItemBtn, state.sub1Item);
    const s2 = state.sub2Stack.length > 0 ? state.sub2Stack[state.sub2Stack.length - 1] : null;
    updateModalPinButton(els.sub2PinItemBtn, s2);
  }

  function togglePinByKey(itemKey) {
    if (!itemKey) return;
    const item = state.itemByKey.get(itemKey);
    const label = item ? item.jaName || item.enName : 'アイテム';
    if (state.pinnedKeys.has(itemKey)) {
      state.pinnedKeys.delete(itemKey);
      showToast(`「${label}」のピン留めを解除しました`);
    } else {
      state.pinnedKeys.add(itemKey);
      showToast(`「${label}」をピン留めしました`);
    }
    saveStoredArray(PIN_STORAGE_KEY, [...state.pinnedKeys]);
    renderQuickFilters();
    renderHomeUserBar();
    if (state.quickFilter === 'pinned') {
      applyFiltersAndRender();
      syncAllPinButtons();
    } else {
      syncAllPinButtons();
    }
  }

  function recordRecentItem(item) {
    const key = getItemKey(item);
    if (!key) return;
    state.recentKeys = [key, ...state.recentKeys.filter((k) => k !== key)].slice(0, MAX_RECENT);
    saveStoredArray(RECENT_STORAGE_KEY, state.recentKeys);
    renderHomeUserBar();
    if (
      state.activeTab !== 'HOME' &&
      state.activeTab !== 'INSTALLED' &&
      state.activeTab !== 'RULES' &&
      state.activeTab !== 'TIPS' &&
      state.activeTab !== 'FAQ'
    ) {
      renderQuickFilters();
      if (state.quickFilter === 'recent') {
        applyFiltersAndRender();
      }
    }
  }

  function buildNormalizedCharMap(rawText) {
    const str = String(rawText || '');
    let norm = '';
    const map = [];
    let i = 0;
    while (i < str.length) {
      let end = i + 1;
      // Group combining/halfwidth dakuten or handakuten with preceding character
      if (end < str.length) {
        const nextCode = str.charCodeAt(end);
        if (nextCode === 0xff9e || nextCode === 0xff9f || nextCode === 0x3099 || nextCode === 0x309a) {
          end += 1;
        }
      }
      const piece = str.slice(i, end);
      const nPiece = piece
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
      for (let j = 0; j < nPiece.length; j++) {
        const ch = nPiece[j];
        if (/\s/.test(ch)) {
          if (norm.length > 0 && norm[norm.length - 1] !== ' ') {
            norm += ' ';
            map.push([i, end]);
          }
        } else {
          norm += ch;
          map.push([i, end]);
        }
      }
      i = end;
    }
    return { norm, map };
  }

  function highlightText(rawText, tokens) {
    if (rawText == null || rawText === '') return '';
    const str = String(rawText);
    if (!tokens || tokens.length === 0) return escapeHtml(str);

    const { norm, map } = buildNormalizedCharMap(str);
    if (!norm) return escapeHtml(str);

    const ranges = [];
    for (const tk of tokens) {
      if (!tk) continue;
      let pos = 0;
      while (pos < norm.length) {
        const idx = norm.indexOf(tk, pos);
        if (idx === -1) break;
        const endIdx = idx + tk.length - 1;
        if (idx < map.length && endIdx < map.length) {
          ranges.push([map[idx][0], map[endIdx][1]]);
        }
        pos = idx + tk.length;
      }
    }

    if (ranges.length === 0) return escapeHtml(str);

    ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const merged = [ranges[0]];
    for (let k = 1; k < ranges.length; k++) {
      const prev = merged[merged.length - 1];
      const cur = ranges[k];
      if (cur[0] <= prev[1]) {
        if (cur[1] > prev[1]) prev[1] = cur[1];
      } else {
        merged.push(cur);
      }
    }

    let out = '';
    let cursor = 0;
    for (const [start, end] of merged) {
      if (start > cursor) out += escapeHtml(str.slice(cursor, start));
      out += `<mark class="search-hit">${escapeHtml(str.slice(start, end))}</mark>`;
      cursor = end;
    }
    if (cursor < str.length) out += escapeHtml(str.slice(cursor));
    return out;
  }

  function extractMatchExcerpt(rawVal, tokens) {
    const str = String(rawVal || '').replace(/\r\n/g, '\n').trim();
    if (!str) return '';

    const segments = splitRespectingParens(str)
      .flatMap((seg) => seg.split('\n'))
      .map((s) => s.trim())
      .filter(Boolean);

    let chosen = '';
    for (const seg of segments) {
      const nSeg = normalizeText(seg);
      if (tokens.some((tk) => nSeg.includes(tk))) {
        chosen = seg;
        break;
      }
    }
    if (!chosen) chosen = str;

    if (chosen.length > 48) {
      const { norm, map } = buildNormalizedCharMap(chosen);
      let firstOrigStart = 0;
      let firstOrigEnd = 0;
      for (const tk of tokens) {
        const idx = norm.indexOf(tk);
        if (idx !== -1 && idx < map.length) {
          const endIdx = Math.min(idx + tk.length - 1, map.length - 1);
          firstOrigStart = map[idx][0];
          firstOrigEnd = map[endIdx][1];
          break;
        }
      }
      const winStart = Math.max(0, firstOrigStart - 20);
      const winEnd = Math.min(chosen.length, firstOrigEnd + 20);
      const prefix = winStart > 0 ? '…' : '';
      const suffix = winEnd < chosen.length ? '…' : '';
      chosen = `${prefix}${chosen.slice(winStart, winEnd).trim()}${suffix}`;
    }

    return highlightText(chosen, tokens);
  }

  function buildMatchHintsHtml(item, tokens) {
    if (!tokens || tokens.length === 0) return '';
    const primaryNorm = normalizeText([item.jaName, item.enName, item.description].join(' '));
    const secondaryTokens = tokens.filter((tk) => !primaryNorm.includes(tk));
    if (secondaryTokens.length === 0) return '';

    const badges = [];
    for (const field of MATCH_HINT_FIELDS) {
      if (badges.length >= 1) break;
      const val = item[field.prop];
      if (!val) continue;
      const normVal = normalizeText(val);
      const matchedTks = secondaryTokens.filter((tk) => normVal.includes(tk));
      if (matchedTks.length === 0) continue;
      const excerptHtml = extractMatchExcerpt(val, tokens);
      if (!excerptHtml) continue;
      badges.push(
        `<span class="match-hint-badge"><span class="match-hint-label">${escapeHtml(field.label)}に一致:</span><span class="match-hint-excerpt">${excerptHtml}</span></span>`
      );
    }

    if (badges.length === 0) return '';
    return `<div class="match-hint-row">${badges.join('')}</div>`;
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, 2000);
  }

  async function copyText(text, customMessage) {
    if (!text) return;
    const toastMsg = customMessage || `「${text}」をコピーしました`;
    try {
      await navigator.clipboard.writeText(text);
      showToast(toastMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(toastMsg);
    }
  }

  function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `最終更新: ${y}/${m}/${day} ${hh}:${mm}`;
  }

  function sanitizeExternalUrl(url) {
    if (typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!trimmed) return '';
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:') return parsed.href;
    } catch {
      return '';
    }
    return '';
  }

  function sanitizeImageUrl(url) {
    if (typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!trimmed) return '';
    if (/^https:\/\//i.test(trimmed)) {
      return /drive\.google\.com/i.test(trimmed) ? '' : trimmed;
    }
    if (/^(?:\.\/)?(?:icons|assets)\//i.test(trimmed) && !trimmed.includes('..') && !/[\r\n]/.test(trimmed)) {
      return trimmed;
    }
    return '';
  }

  function resolveIconUrl(item) {
    if (item.image) {
      const safeImg = sanitizeImageUrl(item.image);
      if (safeImg) return safeImg;
    }
    const modIcons = state.icons[item._modId];
    if (modIcons) {
      if (item.assetName) {
        const found = sanitizeImageUrl(modIcons[item.assetName.toLowerCase()]);
        if (found) return found;
      }
      if (item.enName) {
        const byEn = sanitizeImageUrl(modIcons[item.enName.toLowerCase()]);
        if (byEn) return byEn;
      }
      if (modIcons._default) {
        const defUrl = sanitizeImageUrl(modIcons._default);
        if (defUrl) return defUrl;
      }
    }
    return '';
  }

  function renderIconHtml(item, sizeClass) {
    const url = resolveIconUrl(item);
    if (url) {
      return `<img src="${escapeHtml(url)}" alt="${escapeHtml(item.jaName || item.enName)}" loading="lazy" decoding="async" />`;
    }
    const label = (item.category || item._modName || 'ITEM').slice(0, 4);
    return `<span class="item-thumb-placeholder ${sizeClass || ''}">${escapeHtml(label)}</span>`;
  }

  function parseGroupTab(tabId) {
    if (typeof tabId !== 'string' || !tabId.startsWith(MOD_GROUP_PREFIX)) return null;
    const key = tabId.slice(MOD_GROUP_PREFIX.length);
    return key in MOD_GROUPS ? key : null;
  }

  function isGroupTab(tabId) {
    return parseGroupTab(tabId) !== null;
  }

  function parseModTypeTab(tabId) {
    if (typeof tabId !== 'string' || !tabId.startsWith(MODTYPE_PREFIX)) return null;
    const rest = tabId.slice(MODTYPE_PREFIX.length);
    const sep = rest.indexOf(':');
    if (sep <= 0) return null;
    const key = rest.slice(0, sep);
    const sheetId = rest.slice(sep + 1);
    return key in MOD_GROUPS && sheetId ? { key, sheetId } : null;
  }

  function isModTypeTab(tabId) {
    return parseModTypeTab(tabId) !== null;
  }

  function determineItemType(item, sheetType) {
    // 1. スキン専用シートは確実に保護（Showcase Storage Skins / GliderCostumes 等）
    if (sheetType === 'cosmetic') return 'cosmetic';

    const usage = (item.usageType || '').trim();
    const cat = (item.category || '').trim();
    const an = (item.assetName || '').trim().toLowerCase();

    // 2. 他シート内の純粋スキン・コスチューム・チビペット（機能付きツールスキンを除く）
    const isFunctionalToolSkin =
      usage === '実用（機能あり）' &&
      (an === 'primalitemskin_ssp' || Boolean(item.obtainMethod || item.craftStation));
    if (
      !isFunctionalToolSkin &&
      (usage === '見た目変更（スキン）' ||
        Boolean(item.applyTarget || item.applyMethod) ||
        /(スキン|コスチューム|コスメティック|チビペット)/.test(cat) ||
        /^(primalitemskin_|primalitemcostume_|primalitemstructureskin_|skin_tsw_|tswartskinitem_)/.test(an))
    ) {
      return 'cosmetic';
    }

    // 3. 非生物アイテム・設備・建材・装備・消耗品・素材・卵
    if (cat !== '生物') {
      if (usage === '実用（機能あり）' || usage === '装飾・観賞用') return 'item';
      if (NON_CREATURE_CAT_RE.test(cat)) return 'item';
      if (
        an &&
        !/character_bp/.test(an) &&
        (/^(primalitem|weap|proj|engram|floatingseagrass_|tswstatue_|wallscarekron|archelon_saddle|dugongsaddle|krono_saddle)/.test(
          an
        ) ||
          /(_saddle|saddle|_egg|egg_|tribute)$/.test(an))
      ) {
        return 'item';
      }
      if (
        Boolean(item.obtainMethod || item.craftStation || item.materials || item.toolUsed || item.harvestSource) &&
        !item.habitat
      ) {
        return 'item';
      }
    }

    // 4. 生物判定
    if (
      cat === '生物' ||
      usage === '生物・繁殖' ||
      /character_bp/.test(an) ||
      Boolean(item.tamingMethod || item.favoriteFood || item.habitat)
    ) {
      return 'creature';
    }

    // 5. フォールバック
    return sheetType || 'item';
  }

  function getSheetItemTypes(sheet) {
    if (!sheet) return [];
    const items = sheet.items || [];
    const present = MOD_GROUP_ORDER.filter((k) => items.some((i) => (i._itemType || i._sheetType) === k));
    if (present.length > 0) return present;
    return [getSheetTypeOf(sheet)];
  }

  function getSheetTypeOf(sheet) {
    if (!sheet) return 'item';
    if (sheet.sheetType) return sheet.sheetType;
    // Fallback inference for older mods.json without sheetType
    const sample = sheet.items || [];
    if (sample.some((i) => i.tamingMethod || i.favoriteFood || i.habitat)) return 'creature';
    if (sample.some((i) => i.applyTarget || i.applyMethod)) return 'cosmetic';
    return 'item';
  }

  function getActiveSheetType() {
    if (
      state.quickFilter === 'item' ||
      state.quickFilter === 'creature' ||
      state.quickFilter === 'cosmetic'
    ) {
      return state.quickFilter;
    }
    if (!state.data || state.activeTab === 'ALL' || state.activeTab === 'INSTALLED') {
      return 'item';
    }
    const groupKey = parseGroupTab(state.activeTab);
    if (groupKey) return groupKey;
    const modType = parseModTypeTab(state.activeTab);
    if (modType) return modType.key;
    const sheet = (state.data.modSheets || []).find((s) => s.id === state.activeTab);
    return getSheetTypeOf(sheet);
  }

  function getActiveSourceItems() {
    if (!state.data) return [];
    const sheets = state.data.modSheets || [];
    if (state.activeTab === 'ALL') {
      return sheets.flatMap((s) => s.items);
    }
    const groupKey = parseGroupTab(state.activeTab);
    if (groupKey) {
      return sheets.flatMap((s) => s.items).filter((i) => (i._itemType || i._sheetType) === groupKey);
    }
    const modType = parseModTypeTab(state.activeTab);
    if (modType) {
      const sheet = sheets.find((s) => s.id === modType.sheetId);
      return sheet ? sheet.items.filter((i) => (i._itemType || i._sheetType) === modType.key) : [];
    }
    const sheet = sheets.find((s) => s.id === state.activeTab);
    return sheet ? sheet.items : [];
  }

  function isCraftingStation(item) {
    const cat = item.category || '';
    if (cat.includes('スキン')) return false;
    return /(制作設備|調理設備|作業台)/.test(cat);
  }

  function openModDropdown() {
    if (!els.modDropdownMenu || !els.modSelectBtn) return;
    els.modDropdownMenu.classList.remove('hidden');
    els.modSelectBtn.setAttribute('aria-expanded', 'true');
    const activeOpt = els.modDropdownMenu.querySelector('.mod-option-btn.active');
    if (activeOpt && typeof activeOpt.scrollIntoView === 'function') {
      activeOpt.scrollIntoView({ block: 'nearest' });
    }
  }

  function closeModDropdown(returnFocus = false) {
    if (!els.modDropdownMenu || !els.modSelectBtn) return;
    if (els.modDropdownMenu.classList.contains('hidden')) return;
    els.modDropdownMenu.classList.add('hidden');
    els.modSelectBtn.setAttribute('aria-expanded', 'false');
    if (returnFocus) {
      els.modSelectBtn.focus();
    }
  }

  function syncModDropdownUI(val) {
    const targetVal = val || 'ALL';
    const sheets = (state.data && state.data.modSheets) || [];
    const totalItems = sheets.reduce((sum, s) => sum + s.items.length, 0);
    const groupKey = parseGroupTab(targetVal);
    const modType = parseModTypeTab(targetVal);
    const matched =
      targetVal === 'ALL' || groupKey || modType ? null : sheets.find((s) => s.id === targetVal);
    const primaryOptVal = matched
      ? `${MODTYPE_PREFIX}${getSheetTypeOf(matched)}:${matched.id}`
      : targetVal;

    if (els.modSelect) {
      const hasOpt = Array.from(els.modSelect.options || []).some((o) => o.value === primaryOptVal);
      if (hasOpt) {
        els.modSelect.value = primaryOptVal;
      }
    }
    if (!els.modSelectBtn || !els.modDropdownMenu) return;

    const textEl = els.modSelectBtn.querySelector('.mod-select-btn-text');
    const countEl = els.modSelectBtn.querySelector('.mod-select-btn-count');

    if (groupKey) {
      const grp = MOD_GROUPS[groupKey];
      const grpItemsCount = sheets
        .flatMap((s) => s.items)
        .filter((i) => (i._itemType || i._sheetType) === groupKey).length;
      els.modSelectBtn.dataset.group = groupKey;
      if (textEl) textEl.innerHTML = `${uiIcon(grp.iconKey)}<span>${escapeHtml(grp.label)}</span>`;
      if (countEl) countEl.textContent = `全 ${grpItemsCount} 件`;
    } else if (modType) {
      const sheet = sheets.find((s) => s.id === modType.sheetId);
      const cnt = sheet
        ? sheet.items.filter((i) => (i._itemType || i._sheetType) === modType.key).length
        : 0;
      els.modSelectBtn.dataset.group = modType.key;
      if (textEl) textEl.innerHTML = `<span>${escapeHtml(sheet ? sheet.name : modType.sheetId)}</span>`;
      if (countEl) countEl.textContent = `${cnt}件`;
    } else if (matched) {
      const grpType = getSheetTypeOf(matched);
      els.modSelectBtn.dataset.group = grpType;
      if (textEl) textEl.innerHTML = `<span>${escapeHtml(matched.name)}</span>`;
      if (countEl) countEl.textContent = `${matched.items.length}件`;
    } else {
      els.modSelectBtn.dataset.group = 'all';
      if (textEl) textEl.innerHTML = '<span>すべてのMOD</span>';
      if (countEl) countEl.textContent = `全 ${totalItems} 件`;
    }

    for (const opt of els.modDropdownMenu.querySelectorAll('.mod-option-btn')) {
      const isSelected = opt.dataset.modValue === primaryOptVal;
      opt.classList.toggle('active', isSelected);
      opt.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    }
  }

  function buildTabs() {
    const sheets = state.data.modSheets || [];
    const installedCount = (state.data.installedMods || []).length;
    const rulesCount = (state.data.serverRules || []).length;
    const totalItems = sheets.reduce((sum, s) => sum + s.items.length, 0);

    const tabs = [
      { id: 'HOME', icon: 'home', label: 'トップ', count: null },
      { id: 'SEARCH', icon: 'search', label: 'アイテム検索', count: totalItems },
      { id: 'INSTALLED', icon: 'layers', label: '導入中MOD一覧', count: installedCount },
      { id: 'TIPS', icon: 'book', label: '初心者設定・便利技', count: null },
      { id: 'FAQ', icon: 'help', label: 'よくある質問（Q&A）', count: null },
    ];
    if (rulesCount > 0) {
      tabs.push({ id: 'RULES', icon: 'file', label: '鯖ルール・設定', count: rulesCount });
    }

    const activeTop =
      state.activeTab === 'HOME' ||
      state.activeTab === 'INSTALLED' ||
      state.activeTab === 'RULES' ||
      state.activeTab === 'TIPS' ||
      state.activeTab === 'FAQ'
        ? state.activeTab
        : 'SEARCH';

    els.tabList.innerHTML = tabs
      .map(
        (t) => `
        <button
          type="button"
          class="tab-btn ${t.id === activeTop ? 'active' : ''}"
          role="tab"
          aria-selected="${t.id === activeTop}"
          data-tab-id="${escapeHtml(t.id)}"
        >
          ${uiIcon(t.icon)}
          <span>${escapeHtml(t.label)}</span>
          ${t.count != null ? `<span class="tab-count">${t.count}</span>` : ''}
        </button>`
      )
      .join('');
  }

  function buildModSelector() {
    const sheets = state.data.modSheets || [];
    const totalItems = sheets.reduce((sum, s) => sum + s.items.length, 0);

    const groups = {};
    for (const key of MOD_GROUP_ORDER) {
      groups[key] = { ...MOD_GROUPS[key], list: [] };
    }

    for (const key of MOD_GROUP_ORDER) {
      for (const sheet of sheets) {
        const cnt = (sheet.items || []).filter((i) => (i._itemType || i._sheetType) === key).length;
        if (cnt > 0) {
          groups[key].list.push({ sheet, count: cnt });
        }
      }
    }

    let nativeHtml = `<option value="ALL">すべてのMOD（全 ${totalItems} 件）</option>`;
    for (const key of MOD_GROUP_ORDER) {
      const grp = groups[key];
      if (grp.list.length === 0) continue;
      const grpItemCount = grp.list.reduce((sum, entry) => sum + entry.count, 0);
      const groupVal = `${MOD_GROUP_PREFIX}${key}`;
      nativeHtml += `<optgroup label="${escapeHtml(grp.label)}">`;
      nativeHtml += `<option value="${escapeHtml(groupVal)}">${escapeHtml(`${grp.label}（すべて・全 ${grpItemCount} 件）`)}</option>`;
      for (const { sheet, count } of grp.list) {
        const optVal = `${MODTYPE_PREFIX}${key}:${sheet.id}`;
        nativeHtml += `<option value="${escapeHtml(optVal)}">${escapeHtml(sheet.name)}（${count}件）</option>`;
      }
      nativeHtml += '</optgroup>';
    }
    els.modSelect.innerHTML = nativeHtml;

    if (els.modDropdownMenu) {
      let menuHtml = `
        <button
          type="button"
          class="mod-option-btn mod-option-all"
          role="option"
          aria-selected="false"
          data-mod-value="ALL"
        >
          <span class="mod-option-main">
            <span class="mod-option-name">すべてのMOD</span>
          </span>
          <span class="mod-option-count">全 ${totalItems} 件</span>
        </button>`;

      for (const key of MOD_GROUP_ORDER) {
        const grp = groups[key];
        if (grp.list.length === 0) continue;
        const grpItemCount = grp.list.reduce((sum, entry) => sum + entry.count, 0);
        const groupVal = `${MOD_GROUP_PREFIX}${key}`;
        menuHtml += `
          <div class="mod-dropdown-group" data-group="${key}" role="group" aria-label="${escapeHtml(grp.label)}">
            <button
              type="button"
              class="mod-option-btn mod-dropdown-group-header"
              role="option"
              aria-selected="false"
              data-mod-value="${escapeHtml(groupVal)}"
              title="${escapeHtml(`${grp.label}のアイテムをすべて表示（全 ${grpItemCount} 件）`)}"
            >
              <span class="mod-dropdown-group-title">
                <span class="mod-dropdown-group-icon" aria-hidden="true">${uiIcon(grp.iconKey)}</span>
                <span>${escapeHtml(grp.label)}</span>
              </span>
              <span class="mod-dropdown-group-meta">
                <span class="mod-dropdown-group-badge">${grp.list.length} MOD</span>
                <span class="mod-dropdown-group-count">全 ${grpItemCount} 件</span>
              </span>
            </button>
            <div class="mod-dropdown-items">`;
        for (const { sheet, count } of grp.list) {
          const optVal = `${MODTYPE_PREFIX}${key}:${sheet.id}`;
          menuHtml += `
              <button
                type="button"
                class="mod-option-btn"
                role="option"
                aria-selected="false"
                data-mod-value="${escapeHtml(optVal)}"
              >
                <span class="mod-option-main">
                  <span class="mod-option-name">${escapeHtml(sheet.name)}</span>
                </span>
                <span class="mod-option-count">${count}件</span>
              </button>`;
        }
        menuHtml += `
            </div>
          </div>`;
      }
      els.modDropdownMenu.innerHTML = menuHtml;
    }

    const currentVal =
      state.activeTab === 'INSTALLED' ||
      state.activeTab === 'RULES' ||
      state.activeTab === 'TIPS' ||
      state.activeTab === 'FAQ' ||
      !state.activeTab
        ? 'ALL'
        : state.activeTab;
    syncModDropdownUI(currentVal);
    els.resetModBtn.classList.toggle('hidden', currentVal === 'ALL');
  }

  function renderQuickFilters() {
    const sourceItems = getActiveSourceItems();
    const stationCount = sourceItems.filter(isCraftingStation).length;
    const practicalCount = sourceItems.filter((i) => i.usageType === '実用（機能あり）').length;
    const decorCount = sourceItems.filter((i) => i.usageType === '装飾・観賞用').length;
    const itemCount = sourceItems.filter((i) => (i._itemType || i._sheetType) === 'item').length;
    const creatureCount = sourceItems.filter((i) => (i._itemType || i._sheetType) === 'creature').length;
    const cosmeticCount = sourceItems.filter((i) => (i._itemType || i._sheetType) === 'cosmetic').length;
    const distinctTypeCount = [itemCount, creatureCount, cosmeticCount].filter((n) => n > 0).length;
    const isSingleMixedMod =
      state.activeTab !== 'ALL' &&
      !isGroupTab(state.activeTab) &&
      !isModTypeTab(state.activeTab) &&
      distinctTypeCount > 1;
    const pinnedCount = sourceItems.filter((i) => state.pinnedKeys.has(getItemKey(i))).length;
    const recentSet = new Set(state.recentKeys);
    const recentCount = sourceItems.filter((i) => recentSet.has(getItemKey(i))).length;
    const chips = [];

    if (state.activeTab === 'ALL') {
      chips.push({ id: '', icon: '', label: 'すべて' });
      if (pinnedCount > 0 || state.quickFilter === 'pinned') {
        chips.push({ id: 'pinned', icon: 'starFilled', label: `ピン留め (${pinnedCount})` });
      }
      if (recentCount > 0 || state.quickFilter === 'recent') {
        chips.push({ id: 'recent', icon: 'clock', label: `最近見た (${recentCount})` });
      }
      if (practicalCount > 0) chips.push({ id: 'practical', icon: 'sliders', label: `実用のみ (${practicalCount})` });
      if (decorCount > 0) chips.push({ id: 'decor', icon: 'palette', label: `装飾・観賞用 (${decorCount})` });
      if (stationCount > 0) chips.push({ id: 'stations', icon: 'hammer', label: `作業台・設備 (${stationCount})` });
      if (itemCount > 0) chips.push({ id: 'item', icon: 'cube', label: `アイテム・設備 (${itemCount})` });
      if (creatureCount > 0) chips.push({ id: 'creature', icon: 'creature', label: `生物系 (${creatureCount})` });
      if (cosmeticCount > 0) chips.push({ id: 'cosmetic', icon: 'sparkles', label: `スキン系 (${cosmeticCount})` });
    } else if (
      isSingleMixedMod ||
      stationCount > 0 ||
      (practicalCount > 0 && decorCount > 0) ||
      pinnedCount > 0 ||
      recentCount > 0 ||
      state.quickFilter === 'pinned' ||
      state.quickFilter === 'recent'
    ) {
      chips.push({ id: '', icon: '', label: 'すべて' });
      if (isSingleMixedMod) {
        if (creatureCount > 0) chips.push({ id: 'creature', icon: 'creature', label: `生物のみ (${creatureCount})` });
        if (itemCount > 0) chips.push({ id: 'item', icon: 'cube', label: `設備・建材・アイテム (${itemCount})` });
        if (cosmeticCount > 0) chips.push({ id: 'cosmetic', icon: 'sparkles', label: `スキン (${cosmeticCount})` });
      }
      if (pinnedCount > 0 || state.quickFilter === 'pinned') {
        chips.push({ id: 'pinned', icon: 'starFilled', label: `ピン留め (${pinnedCount})` });
      }
      if (recentCount > 0 || state.quickFilter === 'recent') {
        chips.push({ id: 'recent', icon: 'clock', label: `最近見た (${recentCount})` });
      }
      if (practicalCount > 0 && decorCount > 0) {
        chips.push({ id: 'practical', icon: 'sliders', label: `実用のみ (${practicalCount})` });
        chips.push({ id: 'decor', icon: 'palette', label: `装飾・観賞用 (${decorCount})` });
      }
      if (stationCount > 0) {
        chips.push({ id: 'stations', icon: 'hammer', label: `作業台・設備 (${stationCount})` });
      }
    }

    // 複合MODの区分表示中は、そのMOD全体へワンクリック切替できるチップを表示
    const modType = parseModTypeTab(state.activeTab);
    let jumpChipHtml = '';
    if (modType && state.data) {
      const sheet = (state.data.modSheets || []).find((s) => s.id === modType.sheetId);
      if (sheet && sheet.items.length > sourceItems.length) {
        jumpChipHtml = `<button type="button" class="quick-chip" data-jump-tab="${escapeHtml(sheet.id)}">${uiIcon('folder')}<span>このMODのすべて（全${sheet.items.length}件）</span></button>`;
      }
    }

    if (chips.length === 0 && !jumpChipHtml) {
      els.quickFilterBar.classList.add('hidden');
      els.quickFilterBar.innerHTML = '';
      state.quickFilter = '';
      return;
    }

    if (!chips.some((c) => c.id === state.quickFilter)) {
      state.quickFilter = '';
    }

    els.quickFilterBar.classList.remove('hidden');
    els.quickFilterBar.innerHTML =
      chips
        .map(
          (c) =>
            `<button type="button" class="quick-chip ${c.id === state.quickFilter ? 'active' : ''}" data-quick="${escapeHtml(c.id)}">${c.icon ? uiIcon(c.icon) : ''}<span>${escapeHtml(c.label)}</span></button>`
        )
        .join('') + jumpChipHtml;
  }

  function updateTypeTipBanner() {
    if (state.activeTab === 'ALL' || state.activeTab === 'INSTALLED') {
      els.typeTipBanner.classList.add('hidden');
      return;
    }
    const st = getActiveSheetType();
    let msg = '';
    if (st === 'cosmetic') {
      msg = 'スキンの使い方：インベントリ画面の「装飾品」タブから対象の建築物・収納・防具に適用できます（素材消費なしで見た目変更）。';
    } else if (st === 'creature') {
      msg = '生物MODについて：野生スポーンするバイオームや特徴は、各カードをクリックした詳細画面「生息地・スポーン」で確認できます。';
    } else {
      msg = '作り方のコツ：詳細画面の「英語名コピー」を押してゲーム内のエングラム検索欄に貼り付けるとすぐ見つかります。';
    }
    els.typeTipBanner.innerHTML = `${uiIcon('info')}<span>${escapeHtml(msg)}</span>`;
    els.typeTipBanner.classList.remove('hidden');
  }

  function applyFiltersAndRender() {
    const sourceItems = getActiveSourceItems();
    const tokens = normalizeText(state.searchQuery)
      .split(/\s+/)
      .filter(Boolean);
    const recentOrder = new Map(state.recentKeys.map((k, idx) => [k, idx]));

    let list = sourceItems.filter((item) => {
      if (state.quickFilter === 'pinned' && !state.pinnedKeys.has(getItemKey(item))) return false;
      if (state.quickFilter === 'recent' && !recentOrder.has(getItemKey(item))) return false;
      if (state.quickFilter === 'stations' && !isCraftingStation(item)) return false;
      if (state.quickFilter === 'practical' && item.usageType !== '実用（機能あり）') return false;
      if (state.quickFilter === 'decor' && item.usageType !== '装飾・観賞用') return false;
      if (
        (state.quickFilter === 'item' || state.quickFilter === 'creature' || state.quickFilter === 'cosmetic') &&
        (item._itemType || item._sheetType) !== state.quickFilter
      ) {
        return false;
      }
      if (tokens.length > 0) {
        for (const tk of tokens) {
          if (!item._searchBlob.includes(tk)) return false;
        }
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (state.quickFilter === 'recent') {
        return (recentOrder.get(getItemKey(a)) ?? 9999) - (recentOrder.get(getItemKey(b)) ?? 9999);
      }
      return a._globalIndex - b._globalIndex;
    });

    state.filteredItems = list;

    const hasActiveFilter = Boolean(state.searchQuery.trim() || state.quickFilter);
    els.resetFiltersBtn.classList.toggle('hidden', !hasActiveFilter);
    els.clearSearchBtn.classList.toggle('hidden', !state.searchQuery);

    els.resultCount.textContent = `${sourceItems.length} 件中 ${list.length} 件を表示`;

    if (list.length === 0) {
      els.itemsContainer.innerHTML = '';
      els.loadMoreWrap.classList.add('hidden');
      els.emptyState.classList.remove('hidden');
      return;
    }

    els.emptyState.classList.add('hidden');
    renderItemsList();
  }

  function getUncraftableInfo(item) {
    if (!item || item._isVanillaRef || item.category === '生物') return null;
    const blob = [item.description, item.obtainMethod, item.specialAbility, item.notes]
      .filter(Boolean)
      .join('\n');
    if (!blob) return null;

    if (/アイランド作成不可|作成不可[（(]|アイランド環境[^。\n]*では作成不可/.test(blob)) {
      return {
        badge: '作成不可',
        title: '作成不可（アイランド環境）',
        reason: '他マップ限定素材が必要なため、アイランド環境では作成できません。',
      };
    }
    if (/(Extinction区分|Scorched Earth区分)/.test(blob) && /未解放|アイランドでは通常/.test(blob)) {
      return {
        badge: '作成不可（他マップ区分）',
        title: '作成不可（他マップ区分エングラム）',
        reason: '他マップ区分のエングラムのため、アイランド環境では未解放・作成不可となる場合があります。',
      };
    }
    if (/クラフト用エングラムなし|クラフト不可/.test(blob)) {
      return {
        badge: '作成不可',
        title: '作成不可（クラフト非対応）',
        reason: 'クラフト用エングラムがないため、通常クラフトでは作成できません。',
      };
    }
    if (/(討伐ドロップ|インベントリ内で入手)/.test(item.obtainMethod || '') && !/エングラム|作成/.test(item.obtainMethod || '')) {
      return {
        badge: '作成不可（ドロップ等）',
        title: '作成不可（ドロップ・採取等で入手）',
        reason: 'クラフト不可のアイテムです。討伐ドロップや恐竜インベントリ等から入手してください。',
      };
    }
    return null;
  }

  function renderItemsList() {
    const list = state.filteredItems;
    const shown = list.slice(0, state.visibleLimit);
    const showModBadge = state.activeTab === 'ALL' || isGroupTab(state.activeTab);
    const tokens = normalizeText(state.searchQuery)
      .split(/\s+/)
      .filter(Boolean);

    const formatCardTag = (txt) => {
      if (!txt) return '';
      const stripped = txt.replace(/[（(][^）)]*[）)]/g, '').trim() || txt.trim();
      return stripped.length > 26 ? `${stripped.slice(0, 25)}…` : stripped;
    };

    els.itemsContainer.className = 'items-grid';
    els.itemsContainer.innerHTML = shown
        .map((item) => {
          const itemKey = getItemKey(item);
          const isPinned = state.pinnedKeys.has(itemKey);
          const uncraftable = getUncraftableInfo(item);
          const tags = [];

          // 1. 最優先：警告（作成不可）または野生の性格バッジ
          if (uncraftable) {
            tags.push(
              `<span class="tag tag-uncraftable" title="${escapeHtml(uncraftable.reason)}">${uiIcon('ban')}<span>${escapeHtml(uncraftable.badge)}</span></span>`
            );
          } else if (item.tamingMethod) {
            const tempMatch = item.tamingMethod.match(/【野生の性格】([^\n]+)/);
            if (tempMatch) {
              const tv = tempMatch[1].trim();
              if (tv.startsWith('攻撃的')) {
                tags.push('<span class="tag tag-temp-aggro">野生：攻撃的</span>');
              } else if (tv.startsWith('中立')) {
                tags.push('<span class="tag tag-temp-neutral">野生：中立</span>');
              } else if (tv.startsWith('臆病')) {
                tags.push('<span class="tag tag-temp-skittish">野生：臆病</span>');
              } else if (tv.startsWith('非攻撃的')) {
                tags.push('<span class="tag tag-temp-passive">野生：非攻撃的</span>');
              }
            }
          }

          // 2. MOD名（全MOD・グループ表示時）またはバニラ基本素材
          if (item._isVanillaRef) {
            tags.push('<span class="tag tag-vanilla">バニラ基本素材</span>');
          } else if (showModBadge) {
            tags.push(`<span class="tag tag-mod">${escapeHtml(item._modName)}</span>`);
          }

          // 3. 分類（item.category）
          if (item.category) {
            tags.push(`<span class="tag tag-cat">${escapeHtml(item.category)}</span>`);
          }

          // 4. 補助1点（craftStation > applyTarget > habitat > obtainMethod の優先順で1つだけ）
          if (item.craftStation) {
            tags.push(`<span class="tag tag-station">${escapeHtml(formatCardTag(item.craftStation))}</span>`);
          } else if (item.applyTarget) {
            tags.push(`<span class="tag tag-station" title="${escapeHtml(item.applyTarget)}">${escapeHtml(formatCardTag(item.applyTarget))}</span>`);
          } else if (item.habitat) {
            tags.push(`<span class="tag" title="${escapeHtml(item.habitat)}">${escapeHtml(formatCardTag(item.habitat))}</span>`);
          } else if (item.obtainMethod) {
            tags.push(`<span class="tag" title="${escapeHtml(item.obtainMethod)}">${escapeHtml(formatCardTag(item.obtainMethod))}</span>`);
          }

          const matchHintsHtml = buildMatchHintsHtml(item, tokens);

          return `
            <article class="item-card" data-global-index="${item._globalIndex}" tabindex="0">
              <div class="item-card-top">
                <div class="item-thumb">${renderIconHtml(item)}</div>
                <div class="item-headings">
                  <h3 class="item-ja">${highlightText(getDisplayJaName(item), tokens)}</h3>
                  <div class="item-en-line">
                    <span class="item-en">${highlightText(item.enName, tokens)}</span>
                    ${
                      item.enName
                        ? `<button type="button" class="mini-copy-btn" data-copy="${escapeHtml(item.enName)}" title="英語名をコピー">コピー</button>`
                        : ''
                    }
                  </div>
                </div>
                <button type="button" class="card-pin-btn ${isPinned ? 'pinned' : ''}" data-pin-key="${escapeHtml(itemKey)}" aria-pressed="${isPinned}" aria-label="${isPinned ? 'ピン留めを解除' : 'ピン留めする'}" title="${isPinned ? 'ピン留めを解除' : 'ピン留めする'}">${isPinned ? uiIcon('starFilled') : uiIcon('star')}</button>
              </div>
              ${item.description ? `<p class="item-desc">${highlightText(formatSentenceBreaks(item.description), tokens)}</p>` : ''}
              ${matchHintsHtml}
              ${tags.length ? `<div class="item-tags">${tags.join('')}</div>` : ''}
            </article>`;
        })
        .join('');
    const remaining = list.length - shown.length;
    if (remaining > 0) {
      els.loadMoreBtn.textContent = `さらに表示（残り ${remaining} 件）`;
      els.loadMoreWrap.classList.remove('hidden');
    } else {
      els.loadMoreWrap.classList.add('hidden');
    }
  }

  function renderInstalledMods() {
    const mods = state.data.installedMods || [];
    const tokens = normalizeText(state.modSearchQuery)
      .split(/\s+/)
      .filter(Boolean);

    const sheetByName = new Map(
      (state.data.modSheets || []).map((s) => [normalizeText(s.name), s])
    );

    const getModTypes = (mod) => {
      const matched = sheetByName.get(normalizeText(mod.name));
      if (!matched) return ['other'];
      const items = matched.items || [];
      const utilityOnly =
        items.length > 0 &&
        items.every(
          (item) =>
            /^widget/i.test(item.assetName || '') &&
            (item.category || '').trim() === 'ツール' &&
            !item.craftStation &&
            !item.materials
        );
      if (utilityOnly) return ['other'];
      return getSheetItemTypes(matched);
    };

    const counts = { item: 0, creature: 0, cosmetic: 0, other: 0 };
    for (const m of mods) {
      for (const t of getModTypes(m)) {
        if (t in counts) counts[t]++;
        else counts.other++;
      }
    }

    if (els.modTypeFilterBar) {
      const chipDefs = [
        { id: '', icon: '', label: `すべて (${mods.length})`, count: mods.length },
        { id: 'item', icon: 'cube', label: `アイテム・設備 (${counts.item})`, count: counts.item },
        { id: 'creature', icon: 'creature', label: `生物 (${counts.creature})`, count: counts.creature },
        { id: 'cosmetic', icon: 'sparkles', label: `スキン (${counts.cosmetic})`, count: counts.cosmetic },
        { id: 'other', icon: 'monitor', label: `システム・UI (${counts.other})`, count: counts.other },
      ].filter((c) => c.id === '' || c.count > 0);

      els.modTypeFilterBar.innerHTML = chipDefs
        .map((c) => {
          const active = state.modTypeFilter === c.id;
          return `<button type="button" class="quick-chip${active ? ' active' : ''}" data-mod-type="${c.id}" aria-pressed="${active}">${c.icon ? uiIcon(c.icon) : ''}<span>${escapeHtml(c.label)}</span></button>`;
        })
        .join('');
    }

    const filtered = mods.filter((m) => {
      if (state.modTypeFilter && !getModTypes(m).includes(state.modTypeFilter)) {
        return false;
      }
      if (tokens.length === 0) return true;
      const blob = normalizeText(`${m.name} ${m.description} ${m.curseForgeId}`);
      return tokens.every((tk) => blob.includes(tk));
    });

    els.modResultCount.textContent = `導入中MOD ${mods.length} 件中 ${filtered.length} 件を表示`;

    const typeBadgeMap = {
      item: { cls: 'mod-type-item', icon: 'cube', label: 'アイテム' },
      creature: { cls: 'mod-type-creature', icon: 'creature', label: '生物' },
      cosmetic: { cls: 'mod-type-cosmetic', icon: 'sparkles', label: 'スキン' },
      other: { cls: 'mod-type-other', icon: 'monitor', label: 'システム・UI' },
    };

    els.modsGrid.innerHTML = filtered
      .map((m) => {
        const matchedSheet = sheetByName.get(normalizeText(m.name));
        const modTypes = getModTypes(m);
        const typeBadgeHtml = modTypes
          .map((t) => typeBadgeMap[t])
          .filter(Boolean)
          .map((b) => `<span class="mod-type-badge ${b.cls}">${uiIcon(b.icon)}<span>${b.label}</span></span>`)
          .join('');
        const cfMetaHtml = m.curseForgeId
          ? `<div class="mod-cf-meta">CurseForge ID: <span>${escapeHtml(m.curseForgeId)}</span></div>`
          : '';
        let jumpBtnHtml = '';
        if (matchedSheet) {
          if (state.modTypeFilter && state.modTypeFilter in MOD_GROUPS && modTypes.length > 1) {
            const subCount = matchedSheet.items.filter(
              (i) => (i._itemType || i._sheetType) === state.modTypeFilter
            ).length;
            const jumpVal = `${MODTYPE_PREFIX}${state.modTypeFilter}:${matchedSheet.id}`;
            jumpBtnHtml = `<button type="button" class="btn btn-primary jump-mod-btn" data-jump-tab="${escapeHtml(jumpVal)}">該当区分を見る（${subCount}件）→</button>`;
          } else {
            jumpBtnHtml = `<button type="button" class="btn btn-primary jump-mod-btn" data-jump-tab="${escapeHtml(matchedSheet.id)}">一覧を見る（${matchedSheet.items.length}件）→</button>`;
          }
        }
        const safeCfUrl = sanitizeExternalUrl(m.curseForgeUrl);
        return `
          <article class="mod-card">
            <div class="mod-card-head">
              <div class="mod-card-title-group">
                <h3 class="mod-card-title">${escapeHtml(m.name)}</h3>
                ${cfMetaHtml}
              </div>
              ${typeBadgeHtml ? `<div class="mod-card-badges">${typeBadgeHtml}</div>` : ''}
            </div>
            ${m.description ? `<p class="mod-card-desc">${escapeHtml(formatSentenceBreaks(m.description))}</p>` : ''}
            <div class="mod-card-actions">
              ${jumpBtnHtml}
              ${
                safeCfUrl
                  ? `<a class="cf-link" href="${escapeHtml(safeCfUrl)}" target="_blank" rel="noopener noreferrer">CurseForge を開く ↗</a>`
                  : ''
              }
            </div>
          </article>`;
      })
      .join('');
  }

  // --- Reference linking (MOD sub-panel & Vanilla ASA Wiki) ---

  function splitRespectingParens(text) {
    const result = [];
    let current = '';
    let depth = 0;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '(' || ch === '（') depth++;
      else if ((ch === ')' || ch === '）') && depth > 0) depth--;

      if (depth === 0 && (ch === '、' || ch === ',' || ch === '\n' || ch === '／' || ch === '/')) {
        if (current.trim()) result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    if (current.trim()) result.push(current.trim());
    return result;
  }

  function pickPreferredItem(candidates, preferredModId, excludeGlobalIndex) {
    if (!candidates || candidates.length === 0) return null;
    const filtered = candidates.filter((c) => c._globalIndex !== excludeGlobalIndex);
    if (filtered.length === 0) return null;
    const sameMod = filtered.find((c) => c._modId === preferredModId);
    return sameMod || filtered[0];
  }

  function findReferencedModItem(rawSegment, preferredModId, excludeGlobalIndex) {
    // Strip trailing quantity like ×150, x 1, ×1個
    const cleaned = rawSegment.replace(/\s*[×xX]\s*\d+[^\s]*$/u, '').trim();
    if (!cleaned) return null;

    // 1. Try matching ALL parenthesized substrings first (e.g., "通常の炭鉱（Coal Mine）（ファイル説明）")
    for (const m of cleaned.matchAll(/[（(]([^）)]+)[）)]/g)) {
      const inner = m[1].trim();
      if (!inner) continue;
      const kInner = normalizeKey(inner);
      const hitInner =
        pickPreferredItem(state.lookupByEn.get(kInner), preferredModId, excludeGlobalIndex) ||
        pickPreferredItem(state.lookupByJa.get(kInner), preferredModId, excludeGlobalIndex);
      if (hitInner) return hitInner;
    }

    // 2. Try matching full cleaned string against enName or jaName
    const kFull = normalizeKey(cleaned);
    let hit =
      pickPreferredItem(state.lookupByEn.get(kFull), preferredModId, excludeGlobalIndex) ||
      pickPreferredItem(state.lookupByJa.get(kFull), preferredModId, excludeGlobalIndex);
    if (hit) return hit;

    // 3. Try matching outer text before first parenthesis
    const outerPart = cleaned.replace(/\s*[（(][^）)]+[）)]/g, '').trim();
    if (outerPart && outerPart !== cleaned) {
      const kOuter = normalizeKey(outerPart);
      hit =
        pickPreferredItem(state.lookupByJa.get(kOuter), preferredModId, excludeGlobalIndex) ||
        pickPreferredItem(state.lookupByEn.get(kOuter), preferredModId, excludeGlobalIndex);
      if (hit) return hit;
    }

    return null;
  }

  function isNonLinkablePhrase(rawSegment) {
    const s = rawSegment.trim();
    if (/^(インベントリ|なし|-|ー|—|不明|不要|作成|採取|コスメティック|エングラム|スポーン|クラス切替|アビリティ|および|または|そのほか|その他|肉食|草食|雑食|肩乗せ|騎乗|サドルなし|小型|大型|水中|水産|資源|プレイヤー防具|防具|チビペット)/.test(s)) {
      return true;
    }
    const base = s.replace(/\s*[（(][^）)]+[）)]/g, '').trim();
    if (base.length > 22 || /(攻撃|ダメージ|コンポーネント|ファイル|参照|使用|装着|装備|可能|不可|ペット|対応|テスト|→)/.test(base)) {
      return true;
    }
    return false;
  }

  function buildWikiSearchUrl(rawSegment) {
    const cleaned = rawSegment
      .replace(/\s*[×xX]\s*\d+[^\s]*$/u, '')
      .replace(/\s*[（(][^）)]+[）)]/g, '')
      .replace(/等$/u, '')
      .trim();
    const query = cleaned || rawSegment.trim();
    return `https://ark.wiki.gg/ja/wiki/Special:Search?search=${encodeURIComponent(query)}&go=Go`;
  }

  function renderChipLabelHtml(labelText) {
    const raw = String(labelText || '').trim();
    if (!raw) return '';
    const openIdx = raw.search(/[（(]/);
    if (openIdx <= 0) {
      return `<span class="ref-chip-text"><span class="ref-chip-main">${escapeHtml(raw)}</span></span>`;
    }
    let mainPart = raw.slice(0, openIdx).trim();
    let rest = raw.slice(openIdx).trim();
    const qtyMatch = rest.match(/^([\s\S]*[）)])\s*([×xX＊*]\s*\d+[^\s]*|\d+個)$/);
    if (qtyMatch) {
      rest = qtyMatch[1].trim();
      mainPart = `${mainPart} ${qtyMatch[2].trim()}`;
    }
    const subNormalized = rest.replace(/（/g, '(').replace(/）/g, ')');
    return `<span class="ref-chip-text"><span class="ref-chip-main">${escapeHtml(mainPart)}</span><span class="ref-chip-sub">${escapeHtml(subNormalized)}</span></span>`;
  }

  function renderReferenceChipsHtml(rawText, item) {
    const segments = splitRespectingParens(rawText);
    if (segments.length === 0) return escapeHtml(rawText);

    return `<div class="ref-chips">${segments
      .map((seg) => {
        const modMatch = findReferencedModItem(seg, item._modId, item._globalIndex);
        if (modMatch) {
          return `<button type="button" class="ref-chip ref-chip-mod" data-open-sub="${modMatch._globalIndex}" title="${escapeHtml(modMatch.jaName || modMatch.enName)} をサブ画面で開く">${renderChipLabelHtml(seg)}<span class="ref-badge">MOD詳細</span></button>`;
        }
        if (isNonLinkablePhrase(seg)) {
          return `<span class="ref-chip ref-chip-plain">${renderChipLabelHtml(seg)}</span>`;
        }
        const wikiUrl = sanitizeExternalUrl(buildWikiSearchUrl(seg));
        if (!wikiUrl) {
          return `<span class="ref-chip ref-chip-plain">${renderChipLabelHtml(seg)}</span>`;
        }
        return `<a class="ref-chip ref-chip-wiki" href="${escapeHtml(wikiUrl)}" target="_blank" rel="noopener noreferrer" title="ARK日本語Wikiで開く">${renderChipLabelHtml(seg)}<span class="ref-badge">Wiki ↗</span></a>`;
      })
      .join('')}</div>`;
  }

  function renderModItemChips(items, limit) {
    const shown = limit ? items.slice(0, limit) : items;
    return `<div class="ref-chips">${shown
      .map(
        (it) =>
          `<button type="button" class="ref-chip ref-chip-mod" data-open-sub="${it._globalIndex}" title="${escapeHtml(it.jaName || it.enName)} をサブ画面で開く">${renderChipLabelHtml(it.jaName || it.enName)}<span class="ref-badge">MOD詳細</span></button>`
      )
      .join('')}</div>`;
  }

  function buildSpecialAbilityTitle(text) {
    const base = '特殊能力・用途';
    const trimmed = String(text || '').trim();
    if (!trimmed) return base;
    const firstLine = trimmed.split(/\r?\n/, 1)[0].trim();
    const match = firstLine.match(/^【([^】]+)】/);
    if (!match) return base;
    let inner = match[1].trim();
    if (/[（(]/.test(inner)) {
      inner = inner.replace(/[（(][^）)]*[）)]/g, '').trim();
    }
    if (!inner) return `${base}【操作・メニュー】`;
    const tag = `【${inner}】`;
    if (tag.length > 18) return base;
    return `${base}${tag}`;
  }

  function buildTamingSteps(item) {
    const tm = String(item.tamingMethod || '').trim();
    if (!tm || /^テイム不可|^採取|^交配/.test(tm)) return null;

    const shortName = (item.jaName || item.enName || '').replace(/[（(][^）)]*[）)]/g, '').trim() || 'この生物';
    const lines = tm.split(/\r?\n/);
    const firstLine = lines[0] || '';
    const bolaLine = lines.find((l) => l.includes('【ボーラ】')) || '';
    const bolaHead = bolaLine.split('※')[0];
    const landBolaValid = /ボーラ有効/.test(bolaHead) && !/使用不可|無効|不可/.test(bolaHead);
    const trappingNetValid = /Trapping Net/.test(tm);
    const lvMatch = tm.match(/プレイヤーLv(\d+)以上必要/);
    const lvNote = lvMatch ? `（プレイヤーLv${lvMatch[1]}以上必要）` : '';

    let steps = [];
    let note = '';

    if (/拾い上げテイム/.test(firstLine)) {
      steps = [
        `水中で野生の${shortName}に近づく（餌・麻酔不要）。`,
        'インタラクト長押しメニューから「Grab Bubblefish」で拾い上げる。',
        '拾い上げた時点で即座にテイム完了。',
      ];
    } else if (/ミニゲーム式の手渡しテイム/.test(firstLine)) {
      steps = [
        '専用エサ「プライマルスロップ(Primal Slop)」をショートバー右端（0キー／コントローラー：十字キー割当）に入れて手渡す。',
        '仰向けに寝たら近づいてお腹をなでる（Eキー）／二本足で威嚇したらすぐ伏せる（Xキー）を繰り返す。',
        'テイムゲージが100%に到達するとテイム完了。',
      ];
      note = '※ボーラで拘束中はミニゲーム・手渡しテイム不可のため、テイム時は使用しないでください。';
    } else if (/ランダム要求式の手渡しテイム/.test(firstLine)) {
      steps = [
        `4種の肉（羊肉・霜降り肉・生肉・腐った肉）を用意して近づく${lvNote}。`,
        '頭上に表示された要求エサをショートバー右端（0キー／コントローラー：十字キー割当）に入れて手渡す。',
        'テイムゲージが100%に到達するとテイム完了。',
      ];
      note = '※ボーラで拘束中は手渡しテイムができないため、テイム時は使用しないでください。';
    } else if (/信頼度（Trust）/.test(firstLine)) {
      steps = [
        '攻撃せずに群れの周囲を一緒に泳いで信頼度（Trust）を30%以上まで高める。',
        '信頼度が溜まった状態でショートバー右端（0キー／コントローラー：十字キー割当）の餌を手渡す。',
        '信頼度を維持しながら手渡しを繰り返し、テイムゲージが100%に到達するとテイム完了。',
      ];
    } else if (/死んだ魚の手渡しテイム/.test(firstLine)) {
      steps = [
        `${shortName}の周囲の安全を確保する（安全に手渡しできる場所へ誘導・移動）。`,
        '倒した魚の死体を掴んで持ち、近づいて手渡す（大きな魚やサーモンほど効率が高い）。',
        'テイムゲージが100%に到達するとテイム完了。',
      ];
      note = '※ボーラで拘束中は手渡しテイムができないため、テイム時は使用しないでください。';
    } else if (/手渡しテイムまたは昏睡テイム/.test(firstLine)) {
      steps = [
        'ショートバー右端（0キー／コントローラー：十字キー割当）に餌を入れて近づき手渡す（または麻酔矢等で昏睡させてインベントリに餌を入れる）。',
        'テイムゲージが100%に到達するとテイム完了。',
      ];
    } else if (/手渡しテイム/.test(firstLine)) {
      if (/ギリースーツ.*しゃがみ|ギリー着用＋しゃがみ/.test(tm)) {
        steps = [
          `ギリースーツを着用し、しゃがみ状態で気づかれないように近づく${lvNote}。`,
          'ショートバー右端（0キー／コントローラー：十字キー割当）にセットした餌を手渡す。',
          'テイムゲージが100%に到達するとテイム完了。',
        ];
      } else if (/ギリー|サメよけペースト/.test(firstLine)) {
        steps = [
          `ギリースーツやサメよけペースト等を活用し、敵対されないよう慎重に近づく${lvNote}。`,
          'ショートバー右端（0キー／コントローラー：十字キー割当）にセットした餌を手渡す。',
          'テイムゲージが100%に到達するとテイム完了。',
        ];
      } else if (/しゃがみ接近/.test(firstLine)) {
        steps = [
          `逃げられないようしゃがみ状態でゆっくり近づく${lvNote}。`,
          'ショートバー右端（0キー／コントローラー：十字キー割当）にセットした餌を手渡す。',
          'テイムゲージが100%に到達するとテイム完了。',
        ];
      } else {
        steps = [
          `ショートバー右端（0キー／コントローラー：十字キー割当）に餌をセットして近づく${lvNote}。`,
          '近づいて餌を手渡す。',
          'テイムゲージが100%に到達するとテイム完了。',
        ];
      }
      if (landBolaValid) {
        note = '※ボーラで拘束中は手渡しテイムができないため、テイム時は使用しないでください。';
      }
    } else if (/昏睡テイム/.test(firstLine)) {
      const isWater = /ハープーン/.test(firstLine);
      const isLowHp = /棍棒|HPが非常に低い/.test(firstLine);
      const isFuelTame = /テルミット/.test(firstLine);
      if (landBolaValid) {
        steps.push(`${shortName}をボーラで拘束する。`);
      }
      if (isWater) {
        steps.push(
          trappingNetValid
            ? '麻酔矢やハープーン麻酔矢で昏睡させる（水中用ボーラ「Trapping Net」で足止め可）。'
            : '麻酔矢やハープーン麻酔矢で昏睡させる。'
        );
      } else if (isLowHp) {
        steps.push('棍棒・麻酔矢・麻酔弾などで慎重に昏睡させる。');
      } else {
        steps.push('クロスボウと麻酔矢（または麻酔弾）で昏睡させる。');
      }
      steps.push(
        isFuelTame
          ? `${shortName}のインベントリにテルミット・ガソリン・発火粉を入れる（※肉・キブルは不可）。`
          : `${shortName}のインベントリに餌を入れる。`
      );
      steps.push('テイムゲージが100%に到達するとテイム完了。');
    } else {
      return null;
    }

    return {
      title: `${shortName}のテイム手順`,
      steps,
      note,
    };
  }

  function parseCreatureTamingMeta(item) {
    if (!item || (item._itemType || item._sheetType) !== 'creature') {
      return { temperament: '', breeding: '' };
    }
    const rawText = (item.tamingMethod || '').trim();
    if (!rawText) return { temperament: '', breeding: '' };
    const firstHeadingIdx = rawText.search(/^\s*【/m);
    if (firstHeadingIdx < 0) return { temperament: '', breeding: '' };
    const blocks = rawText
      .slice(firstHeadingIdx)
      .split(/(?=^\s*【)/m)
      .map((b) => b.trim())
      .filter(Boolean);
    let temperament = '';
    let breeding = '';
    for (const b of blocks) {
      if (/^【野生の性格】/.test(b)) {
        temperament = b.replace(/^【野生の性格】\s*/, '').trim();
      } else if (/^【繁殖・ブリーディング】/.test(b)) {
        breeding = b.replace(/^【繁殖・ブリーディング】\s*/, '').trim();
      }
    }
    return { temperament, breeding };
  }

  function renderTemperamentFieldHtml(tempText) {
    const tv = (tempText || '').trim();
    const specs = [
      { label: '攻撃的', cls: 'tag-temp-aggro' },
      { label: '中立', cls: 'tag-temp-neutral' },
      { label: '臆病', cls: 'tag-temp-skittish' },
      { label: '非攻撃的', cls: 'tag-temp-passive' },
    ];
    const matched = specs.find((s) => tv.startsWith(s.label));
    if (!matched) {
      return `<div class="detail-temp-wrap"><div>${escapeHtml(formatSentenceBreaks(tv))}</div></div>`;
    }

    const badgeHtml = `<span class="tag ${matched.cls}">${escapeHtml(matched.label)}</span>`;
    let rest = tv.slice(matched.label.length).trim();

    if (rest.startsWith('（') || rest.startsWith('(')) {
      const openCh = rest[0];
      const closeCh = openCh === '（' ? '）' : ')';
      let depth = 0;
      let closeIdx = -1;
      for (let i = 0; i < rest.length; i++) {
        if (rest[i] === openCh) depth++;
        else if (rest[i] === closeCh) {
          depth--;
          if (depth === 0) {
            closeIdx = i;
            break;
          }
        }
      }
      if (closeIdx > 0) {
        const inner = rest.slice(1, closeIdx).trim();
        const after = rest.slice(closeIdx + 1).trim();
        rest = after ? `${inner}\n${after}` : inner;
      }
    }

    if (!rest) {
      return `<div class="detail-temp-wrap">${badgeHtml}</div>`;
    }
    const formattedRest = rest.replace(/([^\n（(])[ \t\u3000]*※/g, '$1\n※');
    const linesHtml = formattedRest
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const cls = line.startsWith('※') ? 'detail-temp-note' : 'detail-temp-body';
        return `<div class="${cls}">${escapeHtml(formatSentenceBreaks(line))}</div>`;
      })
      .join('');
    return `<div class="detail-temp-wrap">${badgeHtml}<div class="detail-temp-lines">${linesHtml}</div></div>`;
  }

  function buildPadLegendHtml() {
    const psIcon = sanitizeImageUrl('icons/icon_pad_ps.png');
    const xbIcon = sanitizeImageUrl('icons/icon_pad_xb.png');
    return (
      '<div class="pad-legend" aria-label="コントローラー表記の見方">' +
      `<span class="pad-legend-item"><img src="${escapeHtml(psIcon)}" alt="" class="pad-img-icon pad-img-icon--ps" aria-hidden="true" /> 左側</span>` +
      '<span class="pad-legend-sep">／</span>' +
      `<span class="pad-legend-item"><img src="${escapeHtml(xbIcon)}" alt="" class="pad-img-icon pad-img-icon--xb" aria-hidden="true" /> 右側</span>` +
      '</div>'
    );
  }

  function ctrlMouseHtml(kind) {
    const labelMap = {
      left: '左クリック',
      right: '右クリック',
      wheel: 'マウスホイール',
    };
    const label = labelMap[kind] || 'マウス操作';
    const leftFill = kind === 'left' ? '#ffffff' : '#2c3442';
    const rightFill = kind === 'right' ? '#ffffff' : '#2c3442';
    const wheelFill = kind === 'wheel' ? '#ffffff' : '#94a3b8';
    return (
      `<span class="ctrl-mouse ctrl-mouse--${kind}" role="img" aria-label="${label}" title="${label}">` +
      '<svg viewBox="0 0 20 28" fill="none" aria-hidden="true">' +
      '<rect x="1.5" y="1.5" width="17" height="25" rx="8.5" fill="#181c24" stroke="#64748b" stroke-width="1.4"/>' +
      `<path d="M2.2 10.5V9.5C2.2 5.4 5.5 2.2 9.4 2.2V10.5H2.2Z" fill="${leftFill}"/>` +
      `<path d="M10.6 2.2C14.5 2.2 17.8 5.4 17.8 9.5V10.5H10.6V2.2Z" fill="${rightFill}"/>` +
      '<line x1="2.2" y1="11.2" x2="17.8" y2="11.2" stroke="#64748b" stroke-width="1.1"/>' +
      '<line x1="10" y1="2.2" x2="10" y2="11.2" stroke="#64748b" stroke-width="1.1"/>' +
      `<rect x="8.6" y="4.6" width="2.8" height="5.4" rx="1.4" fill="${wheelFill}" stroke="#181c24" stroke-width="0.7"/>` +
      '</svg></span>'
    );
  }

  function ctrlKeyHtml(label) {
    const text = String(label || '').trim();
    const wide = text.length > 2 ? ' ctrl-key--wide' : '';
    return `<kbd class="ctrl-key${wide}">${escapeHtml(text)}</kbd>`;
  }

  function ctrlPsBtnHtml(kind) {
    switch (kind) {
      case 'triangle':
        return '<span class="ps-btn ps-triangle" role="img" aria-label="△ボタン" title="△"><svg class="pad-shape-svg" viewBox="0 0 18 18" fill="none" aria-hidden="true"><polygon points="9,3.2 15,14 3,14" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/></svg></span>';
      case 'circle':
        return '<span class="ps-btn ps-circle" role="img" aria-label="○ボタン" title="○"><svg class="pad-shape-svg" viewBox="0 0 18 18" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="5.3" stroke="currentColor" stroke-width="2.1"/></svg></span>';
      case 'square':
        return '<span class="ps-btn ps-square" role="img" aria-label="□ボタン" title="□"><svg class="pad-shape-svg" viewBox="0 0 18 18" fill="none" aria-hidden="true"><rect x="4" y="4" width="10" height="10" rx="1" stroke="currentColor" stroke-width="2.1"/></svg></span>';
      case 'cross':
        return '<span class="ps-btn ps-cross" role="img" aria-label="×ボタン" title="×"><svg class="pad-shape-svg" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></span>';
      case 'L1':
      case 'R1':
        return `<span class="ps-btn ps-bumper" title="${kind}">${kind}</span>`;
      case 'L2':
      case 'R2':
        return `<span class="ps-btn ps-trigger" title="${kind}">${kind}</span>`;
      case 'L3':
      case 'R3': {
        const side = kind === 'L3' ? 'L' : 'R';
        const title = kind === 'L3' ? '左スティック押し込み (L3)' : '右スティック押し込み (R3)';
        return (
          `<span class="ps-btn ps-stick" role="img" aria-label="${title}" title="${title}">` +
          '<svg viewBox="0 0 26 26" fill="none" aria-hidden="true">' +
          '<circle cx="13" cy="13" r="11.5" fill="#232833" stroke="#64748b" stroke-width="1.5"/>' +
          '<circle cx="13" cy="13" r="8.2" fill="#323a49" stroke="#94a3b8" stroke-width="1.3"/>' +
          `<text x="13" y="16.8" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="800" font-family="system-ui, sans-serif">${side}</text>` +
          '</svg></span>'
        );
      }
      case 'touchpad':
        return '<span class="ps-btn ps-pad">タッチパッド</span>';
      default:
        return `<span class="ps-btn ps-pad">${escapeHtml(kind)}</span>`;
    }
  }

  function ctrlXbBtnHtml(kind) {
    switch (kind) {
      case 'A':
        return '<span class="xb-btn xb-a" title="A">A</span>';
      case 'B':
        return '<span class="xb-btn xb-b" title="B">B</span>';
      case 'X':
        return '<span class="xb-btn xb-x" title="X">X</span>';
      case 'Y':
        return '<span class="xb-btn xb-y" title="Y">Y</span>';
      case 'LB':
      case 'RB':
        return `<span class="xb-btn xb-bumper" title="${kind}">${kind}</span>`;
      case 'LT':
      case 'RT':
        return `<span class="xb-btn xb-trigger" title="${kind}">${kind}</span>`;
      case 'LS':
      case 'RS': {
        const side = kind === 'LS' ? 'L' : 'R';
        const title = kind === 'LS' ? '左スティック押し込み (LS)' : '右スティック押し込み (RS)';
        return (
          `<span class="xb-btn xb-stick" role="img" aria-label="${title}" title="${title}">` +
          '<svg viewBox="0 0 26 26" fill="none" aria-hidden="true">' +
          '<circle cx="13" cy="13" r="11.5" fill="#12151a" stroke="#5d6d85" stroke-width="1.5"/>' +
          '<circle cx="13" cy="13" r="8.2" fill="#1e232c" stroke="#e2e8f0" stroke-width="1.4"/>' +
          `<text x="13" y="16.8" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="800" font-family="system-ui, sans-serif">${side}</text>` +
          '</svg></span>'
        );
      }
      case 'view':
        return '<span class="xb-btn xb-pad">ビュー</span>';
      default:
        return `<span class="xb-btn xb-pad">${escapeHtml(kind)}</span>`;
    }
  }

  function replaceOutsideHtmlTags(html, transformText) {
    return String(html || '')
      .split(/(<[^>]+>)/g)
      .map((part, idx) => (idx % 2 === 1 ? part : transformText(part)))
      .join('');
  }

  function formatInlinePcInputsHtml(html) {
    return replaceOutsideHtmlTags(html, (txt) =>
      txt.replace(
        /Ctrl\s*[＋+]\s*右クリック|Ctrl\s*[＋+]\s*左クリック|左クリック|右クリック|ホイールクリック|Spaceキー|Ctrlキー等?|Shiftキー|(?<![A-Za-z0-9])([A-Z0-9])キー/g,
        (match, singleKey) => {
          if (/^Ctrl\s*[＋+]\s*右クリック$/.test(match)) {
            return `${ctrlKeyHtml('Ctrl')}<span class="ctrl-plus">+</span>${ctrlMouseHtml('right')}`;
          }
          if (/^Ctrl\s*[＋+]\s*左クリック$/.test(match)) {
            return `${ctrlKeyHtml('Ctrl')}<span class="ctrl-plus">+</span>${ctrlMouseHtml('left')}`;
          }
          if (match === '左クリック') return ctrlMouseHtml('left');
          if (match === '右クリック') return ctrlMouseHtml('right');
          if (match === 'ホイールクリック') return ctrlMouseHtml('wheel');
          if (match === 'Spaceキー') return ctrlKeyHtml('Space');
          if (match.startsWith('Ctrlキー')) return ctrlKeyHtml('Ctrl');
          if (match === 'Shiftキー') return ctrlKeyHtml('Shift');
          if (singleKey) return ctrlKeyHtml(singleKey);
          return match;
        }
      )
    );
  }

  function buildPadPairHtml(psInnerHtml, xbInnerHtml) {
    return (
      `<span class="pad-group" data-pad-type="ps">${psInnerHtml}</span>` +
      `<span class="pad-sep" data-pad-sep>/</span>` +
      `<span class="pad-group" data-pad-type="xb">${xbInnerHtml}</span>`
    );
  }

  function formatPadButtonsHtml(escapedHtml, opts = {}) {
    if (!escapedHtml) return '';
    let out = String(escapedHtml);
    let converted = 0;
    const track = (html) => {
      converted++;
      return html;
    };

    // Compound controller combinations first
    out = out.replace(
      /L1\s*[＋+]\s*L2\s*\/\s*LB\s*[＋+]\s*LT/g,
      () =>
        track(
          buildPadPairHtml(
            `${ctrlPsBtnHtml('L1')}<span class="ctrl-plus">+</span>${ctrlPsBtnHtml('L2')}`,
            `${ctrlXbBtnHtml('LB')}<span class="ctrl-plus">+</span>${ctrlXbBtnHtml('LT')}`
          )
        )
    );
    out = out.replace(
      /L1\s*\/\s*LB\s*[＋+]\s*R3\s*\/\s*RS/g,
      () =>
        track(
          buildPadPairHtml(
            `${ctrlPsBtnHtml('L1')}<span class="ctrl-plus">+</span>${ctrlPsBtnHtml('R3')}`,
            `${ctrlXbBtnHtml('LB')}<span class="ctrl-plus">+</span>${ctrlXbBtnHtml('RS')}`
          )
        )
    );

    // Simple button pairs (supports both PS/XB and XB/PS order)
    const pairs = [
      [/△\s*\/\s*Y/g, ctrlPsBtnHtml('triangle'), ctrlXbBtnHtml('Y')],
      [/○\s*\/\s*B/g, ctrlPsBtnHtml('circle'), ctrlXbBtnHtml('B')],
      [/×\s*\/\s*A/g, ctrlPsBtnHtml('cross'), ctrlXbBtnHtml('A')],
      [/□\s*\/\s*X/g, ctrlPsBtnHtml('square'), ctrlXbBtnHtml('X')],
      [/(?:L1\s*\/\s*LB|LB\s*\/\s*L1)/g, ctrlPsBtnHtml('L1'), ctrlXbBtnHtml('LB')],
      [/(?:R1\s*\/\s*RB|RB\s*\/\s*R1)/g, ctrlPsBtnHtml('R1'), ctrlXbBtnHtml('RB')],
      [/(?:L2\s*\/\s*LT|LT\s*\/\s*L2)/g, ctrlPsBtnHtml('L2'), ctrlXbBtnHtml('LT')],
      [/(?:R2\s*\/\s*RT|RT\s*\/\s*R2)/g, ctrlPsBtnHtml('R2'), ctrlXbBtnHtml('RT')],
      [/(?:R3\s*\/\s*RS|RS\s*\/\s*R3)/g, ctrlPsBtnHtml('R3'), ctrlXbBtnHtml('RS')],
      [/(?:L3\s*\/\s*LS|LS\s*\/\s*L3)/g, ctrlPsBtnHtml('L3'), ctrlXbBtnHtml('LS')],
    ];
    for (const [re, psBtn, xbBtn] of pairs) {
      out = out.replace(re, () => track(buildPadPairHtml(psBtn, xbBtn)));
    }
    if (!opts.skipPcIcons) {
      out = formatInlinePcInputsHtml(out);
    }
    if (opts.withLegend && converted > 0) {
      return `${buildPadLegendHtml()}<div>${out}</div>`;
    }
    return out;
  }

  function parseSingleControlSegment(segText) {
    const clean = String(segText || '').replace(/^[・•\-]\s*/, '').trim();
    const m = clean.match(/^(.+?)（コントローラー：((?:[^（）]|（[^）]*）)+)）：(.+)$/);
    if (!m) return null;
    let pcPart = m[1].trim();
    const padRaw = m[2].trim();
    const descPart = m[3].trim();
    let cond = '';

    // Extract optional condition prefix like "掴み中に左クリック"
    const condMatch = pcPart.match(/^(.+?に)(左クリック|右クリック|Ctrl[＋+]右クリック|Ctrl[＋+]左クリック|Spaceキー|[A-Z0-9]キー.*)$/);
    if (condMatch) {
      cond = condMatch[1].replace(/に$/, '');
      pcPart = condMatch[2].trim();
    }

    // Build PC input icon(s)
    const pcHold = /長押し/.test(pcPart);
    const pcDouble = /2回押し/.test(pcPart);
    const pcCore = pcPart.replace(/長押し|2回押し/g, '').trim();
    const pcIconHtml = formatInlinePcInputsHtml(escapeHtml(pcCore));

    // Build PS / XB input icon(s) from padRaw
    let psHtml = '';
    let xbHtml = '';
    if (/L1\s*[＋+]\s*L2\s*\/\s*LB\s*[＋+]\s*LT/.test(padRaw)) {
      psHtml = `${ctrlPsBtnHtml('L1')}<span class="ctrl-plus">+</span>${ctrlPsBtnHtml('L2')}`;
      xbHtml = `${ctrlXbBtnHtml('LB')}<span class="ctrl-plus">+</span>${ctrlXbBtnHtml('LT')}`;
    } else if (/L1\s*\/\s*LB\s*[＋+]\s*R3\s*\/\s*RS/.test(padRaw)) {
      psHtml = `${ctrlPsBtnHtml('L1')}<span class="ctrl-plus">+</span>${ctrlPsBtnHtml('R3')}`;
      xbHtml = `${ctrlXbBtnHtml('LB')}<span class="ctrl-plus">+</span>${ctrlXbBtnHtml('RS')}`;
    } else {
      const padLookup = [
        [/△\s*\/\s*Y/, 'triangle', 'Y'],
        [/○\s*\/\s*B/, 'circle', 'B'],
        [/×\s*\/\s*A/, 'cross', 'A'],
        [/□\s*\/\s*X/, 'square', 'X'],
        [/(?:L1\s*\/\s*LB|LB\s*\/\s*L1)/, 'L1', 'LB'],
        [/(?:R1\s*\/\s*RB|RB\s*\/\s*R1)/, 'R1', 'RB'],
        [/(?:L2\s*\/\s*LT|LT\s*\/\s*L2)/, 'L2', 'LT'],
        [/(?:R2\s*\/\s*RT|RT\s*\/\s*R2)/, 'R2', 'RT'],
        [/(?:R3\s*\/\s*RS|RS\s*\/\s*R3)/, 'R3', 'RS'],
        [/(?:L3\s*\/\s*LS|LS\s*\/\s*L3)/, 'L3', 'LS'],
      ];
      for (const [re, psKey, xbKey] of padLookup) {
        if (re.test(padRaw)) {
          psHtml = ctrlPsBtnHtml(psKey);
          xbHtml = ctrlXbBtnHtml(xbKey);
          break;
        }
      }
    }
    if (!psHtml && !xbHtml) return null;

    let modBadge = '';
    if (pcHold || /長押し対応/.test(padRaw)) {
      modBadge = /長押し対応/.test(padRaw) ? '長押し可' : '長押し';
    } else if (pcDouble || /2回押し/.test(padRaw)) {
      modBadge = '2回押し';
    }

    return { pcIconHtml, psHtml, xbHtml, modBadge, cond, descPart };
  }

  function buildWikiCtrlTableHtml(rows) {
    const psIcon = sanitizeImageUrl('icons/icon_pad_ps.png');
    const xbIcon = sanitizeImageUrl('icons/icon_pad_xb.png');
    const headerInputs =
      '<span class="wiki-ctrl-th-inner">' +
      '<span data-device-only="pc">キーマウ</span>' +
      '<span class="ctrl-dev-sep" data-device-only="both-sep">/</span>' +
      '<span class="ctrl-pad-wrap" data-device-only="pad">' +
      `<span class="pad-group" data-pad-type="ps"><img src="${escapeHtml(psIcon)}" alt="白コントローラー" class="pad-img-icon pad-img-icon--ps" /></span>` +
      '<span class="pad-sep" data-pad-sep>/</span>' +
      `<span class="pad-group" data-pad-type="xb"><img src="${escapeHtml(xbIcon)}" alt="黒コントローラー" class="pad-img-icon pad-img-icon--xb" /></span>` +
      '</span></span>';
    const bodyRows = rows
      .map((r) => {
        const modHtml = r.modBadge ? `<span class="ctrl-mod-tag">${escapeHtml(r.modBadge)}</span>` : '';
        const inputsCell =
          '<div class="wiki-ctrl-inputs-inner">' +
          `<span class="ctrl-pc-group" data-device-only="pc">${r.pcIconHtml}</span>` +
          '<span class="ctrl-dev-sep" data-device-only="both-sep">/</span>' +
          '<span class="ctrl-pad-wrap" data-device-only="pad">' +
          `<span class="pad-group" data-pad-type="ps">${r.psHtml}</span>` +
          '<span class="pad-sep" data-pad-sep>/</span>' +
          `<span class="pad-group" data-pad-type="xb">${r.xbHtml}</span>` +
          '</span>' +
          modHtml +
          '</div>';
        const condHtml = r.cond ? `<span class="wiki-ctrl-cond">${escapeHtml(r.cond)}</span>` : '';
        const descHtml = formatPadButtonsHtml(escapeHtml(formatSentenceBreaks(r.descPart)));
        return `<tr><td class="wiki-ctrl-inputs">${inputsCell}</td><td class="wiki-ctrl-desc">${condHtml}${descHtml}</td></tr>`;
      })
      .join('');
    return (
      '<div class="wiki-ctrl-table-wrap">' +
      '<table class="wiki-ctrl-table">' +
      `<thead><tr><th class="wiki-ctrl-col-inputs">${headerInputs}</th><th class="wiki-ctrl-col-desc">操作内容</th></tr></thead>` +
      `<tbody>${bodyRows}</tbody>` +
      '</table></div>'
    );
  }

  function renderSpecialAbilityHtml(rawText) {
    const text = String(rawText || '').replace(/\r\n/g, '\n').trim();
    if (!text) return '';
    const rawLines = text.split('\n');
    const blocks = [];
    let currentRows = [];
    let hasTable = false;
    let hasNonTablePad = false;

    const flushTable = () => {
      if (currentRows.length > 0) {
        hasTable = true;
        blocks.push(buildWikiCtrlTableHtml(currentRows));
        currentRows = [];
      }
    };

    for (const rawLine of rawLines) {
      const line = rawLine.trim();
      if (!line) continue;

      // Support dual controls on a single line separated by " ／ "
      const candidateParts = line.includes(' ／ ') && (line.match(/（コントローラー：/g) || []).length >= 2
        ? line.split(/\s*／\s*/)
        : [line];
      const parsedParts = candidateParts.map(parseSingleControlSegment);
      if (parsedParts.every(Boolean)) {
        currentRows.push(...parsedParts);
        continue;
      }

      flushTable();
      if (/コントローラー：|[△○×□]\s*\/\s*[YBAX]|(?:L[123]|R[123])\s*\/\s*(?:LB|RB|LT|RT|LS|RS)/.test(line)) {
        hasNonTablePad = true;
      }
      const formatted = formatPadButtonsHtml(escapeHtml(formatSentenceBreaks(line)));
      if (/^【[^】]+】$/.test(line)) {
        blocks.push(`<div class="ability-block-heading">${formatted}</div>`);
      } else {
        blocks.push(`<div class="ability-block-line">${formatted}</div>`);
      }
    }
    flushTable();

    const legend = !hasTable && hasNonTablePad ? buildPadLegendHtml() : '';
    return `${legend}${blocks.join('')}`;
  }

  function renderTextWithParenNoteHtml(rawText, opts = {}) {
    const lineClass = opts.lineClass || 'detail-desc-line';
    const noteClass = opts.noteClass || 'detail-desc-note';
    const formatPad = Boolean(opts.formatPad);
    const raw = formatSentenceBreaks(rawText || '');
    if (!raw) return '';
    const jpCharRe = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/;
    const rows = [];

    for (const rawLine of raw.split('\n')) {
      const line = rawLine.trim();
      if (!line) continue;

      let work = line;
      let hasTrailingPeriod = false;
      if (work.endsWith('。')) {
        hasTrailingPeriod = true;
        work = work.slice(0, -1).trimEnd();
      }

      let splitDone = false;
      if (work.endsWith('）') || work.endsWith(')')) {
        const closeCh = work[work.length - 1];
        const openCh = closeCh === '）' ? '（' : '(';
        let depth = 0;
        let openIdx = -1;
        for (let i = work.length - 1; i >= 0; i--) {
          if (work[i] === closeCh) depth++;
          else if (work[i] === openCh) {
            depth--;
            if (depth === 0) {
              openIdx = i;
              break;
            }
          }
        }
        if (openIdx > 0) {
          const before = work.slice(0, openIdx).trimEnd();
          const parenPart = work.slice(openIdx);
          const inner = parenPart.slice(1, -1);
          if (before && jpCharRe.test(inner)) {
            const firstLine = hasTrailingPeriod && !before.endsWith('。') ? `${before}。` : before;
            rows.push({ isNote: false, text: firstLine });
            rows.push({ isNote: true, text: parenPart });
            splitDone = true;
          }
        }
      }

      if (!splitDone) {
        const isWholeNote =
          (line.startsWith('（') && line.endsWith('）')) ||
          (line.startsWith('(') && line.endsWith(')'));
        rows.push({ isNote: isWholeNote, text: line });
      }
    }

    const bodyHtml = rows
      .map((r) => {
        const cls = r.isNote ? noteClass : lineClass;
        const inner = formatPad ? formatPadButtonsHtml(escapeHtml(r.text)) : escapeHtml(r.text);
        return `<div class="${cls}">${inner}</div>`;
      })
      .join('');
    if (formatPad && bodyHtml.includes('data-pad-type="ps"')) {
      return `${buildPadLegendHtml()}${bodyHtml}`;
    }
    return bodyHtml;
  }

  function renderDetailDescHtml(descText) {
    return renderTextWithParenNoteHtml(descText, {
      lineClass: 'detail-desc-line',
      noteClass: 'detail-desc-note',
      formatPad: true,
    });
  }

  function renderHabitatHtml(habitatText) {
    return renderTextWithParenNoteHtml(habitatText, {
      lineClass: 'detail-sub-line',
      noteClass: 'detail-sub-note',
      formatPad: false,
    });
  }

  const STRUCTURE_SKIN_TIER_MODS = new Set([
    'Modern Structure Skin Compendium',
    'DaniTech Concrete Style Structure Skin',
    'Scifitest',
    'WoodBornTribes : Structure Skin (WoodElf, Forest Fairy)',
  ]);

  function splitRespectingParensWithNakaguro(text) {
    const out = [];
    let buf = '';
    let depth = 0;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '(' || ch === '（') {
        depth++;
        buf += ch;
      } else if (ch === ')' || ch === '）') {
        depth = Math.max(0, depth - 1);
        buf += ch;
      } else if (depth === 0 && (ch === '・' || ch === '、' || ch === ',' || ch === '\n' || ch === '／' || ch === '/')) {
        if (buf.trim()) out.push(buf.trim());
        buf = '';
      } else {
        buf += ch;
      }
    }
    if (buf.trim()) out.push(buf.trim());
    return out;
  }

  function parseApplyTargetData(rawText) {
    const src = String(rawText || '').trim();
    if (!src) return { parts: [], note: '', leadLabel: '' };

    // Extract trailing ※ note if present
    let main = src;
    let note = '';
    const noteIdx = main.indexOf('※');
    if (noteIdx >= 0) {
      note = main.slice(noteIdx).trim();
      main = main.slice(0, noteIdx).trim();
    }

    // If wrapped like "バニラ建築パーツ全般（土台・天井・...）" where the first '(' closes at the very end, unwrap inner list
    let leadLabel = '';
    const openPos = main.search(/[（(]/);
    if (openPos > 0 && (main.endsWith('）') || main.endsWith(')'))) {
      const openCh = main[openPos];
      const closeCh = openCh === '（' ? '）' : ')';
      let depth = 0;
      let matchingClose = -1;
      for (let i = openPos; i < main.length; i++) {
        if (main[i] === openCh) depth++;
        else if (main[i] === closeCh) {
          depth--;
          if (depth === 0) {
            matchingClose = i;
            break;
          }
        }
      }
      if (matchingClose === main.length - 1) {
        const inner = main.slice(openPos + 1, -1).trim();
        if (inner.includes('・') && !/^(?:小|中|大|通常|正方形)/.test(inner)) {
          leadLabel = main.slice(0, openPos).trim();
          main = inner;
        }
      }
    }

    // Check if the entire main text is a known single-phrase vanilla target (e.g. "床・土台", "柱・梁", "家具・装飾", "屋根・スロープのみ")
    const van = (state.icons && state.icons._vanilla) || {};
    const mainLow = main.normalize('NFKC').toLowerCase();
    const parts = van[mainLow] ? [main] : splitRespectingParensWithNakaguro(main);
    return { parts, note, leadLabel };
  }

  function renderApplyTargetHtml(rawText, item) {
    const { parts, note, leadLabel } = parseApplyTargetData(rawText);
    if (parts.length === 0) return '-';

    const showTierBar =
      STRUCTURE_SKIN_TIER_MODS.has(item._modName || '') &&
      !(parts.length === 1 && parts[0] === '家具・装飾');

    let html = '';
    if (showTierBar) {
      html +=
        '<div class="apply-target-tier-note">' +
        '<span class="apply-target-tier-main">対応材質：わら / 木 / アドベ / 石 / 金属 / TEK</span>' +
        '<span class="apply-target-tier-sub">※アイコンは代表例です</span>' +
        '</div>';
    }
    if (leadLabel) {
      html += `<div class="apply-target-lead">${escapeHtml(leadLabel)}</div>`;
    }

    const cardsHtml = parts
      .map((part) => {
        const iconUrl = resolveMaterialIcon(part, item._modId, item._globalIndex);
        const wikiSearch = part.replace(/[（(][^）)]*[）)]/g, '').trim() || part;
        const wikiUrl = sanitizeExternalUrl(buildWikiSearchUrl(wikiSearch));
        const iconHtml = iconUrl
          ? `<span class="apply-target-icon"><img src="${escapeHtml(iconUrl)}" alt="" loading="lazy" /></span>`
          : `<span class="apply-target-icon apply-target-icon--empty" aria-hidden="true">${uiIcon('cube')}</span>`;
        const inner = `${iconHtml}<span class="apply-target-name">${escapeHtml(part)}</span>`;
        if (wikiUrl) {
          return `<a class="apply-target-chip" href="${escapeHtml(wikiUrl)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(part)} をARK日本語Wikiで検索">${inner}<span class="apply-target-ext" aria-hidden="true">↗</span></a>`;
        }
        return `<span class="apply-target-chip">${inner}</span>`;
      })
      .join('');

    html += `<div class="apply-target-grid">${cardsHtml}</div>`;
    if (note) {
      html += `<div class="detail-sub-note">${escapeHtml(formatSentenceBreaks(note))}</div>`;
    }
    return html;
  }

  function renderTamingMethodHtml(item) {
    const rawText = (item.tamingMethod || '').trim();
    const isCreature = (item._itemType || item._sheetType) === 'creature';
    const excludedHeadingRe = isCreature
      ? /^【(?:ボーラ|野生の性格|繁殖・ブリーディング)】/
      : /^【ボーラ】/;
    const plan = buildTamingSteps(item);
    if (!plan) {
      if (!isCreature) {
        return `<div class="taming-details-text">${formatPadButtonsHtml(escapeHtml(formatSentenceBreaks(rawText)), { withLegend: true })}</div>`;
      }
      const firstHeadingIdx = rawText.search(/^\s*【/m);
      if (firstHeadingIdx < 0) {
        return `<div class="taming-details-text">${formatPadButtonsHtml(escapeHtml(formatSentenceBreaks(rawText)), { withLegend: true })}</div>`;
      }
      const lead = rawText.slice(0, firstHeadingIdx).trim();
      const keptBlocks = rawText
        .slice(firstHeadingIdx)
        .split(/(?=^\s*【)/m)
        .map((b) => b.trim())
        .filter((b) => b && !excludedHeadingRe.test(b));
      const parts = [];
      if (lead) parts.push(lead);
      if (keptBlocks.length > 0) parts.push(keptBlocks.join('\n'));
      const display = parts.join('\n') || rawText;
      return `<div class="taming-details-text">${formatPadButtonsHtml(escapeHtml(formatSentenceBreaks(display)), { withLegend: true })}</div>`;
    }

    const stepsHtml = plan.steps
      .map(
        (step, idx) =>
          `<li class="taming-step-item"><span class="taming-step-num" aria-hidden="true">${idx + 1}</span><span class="taming-step-text">${formatPadButtonsHtml(escapeHtml(step))}</span></li>`
      )
      .join('');

    const noteHtml = plan.note
      ? `<div class="taming-steps-note">${escapeHtml(plan.note)}</div>`
      : '';

    let extraDetailsHtml = '';
    const firstHeadingIdx = rawText.search(/^\s*【/m);
    if (firstHeadingIdx >= 0) {
      const blocks = rawText
        .slice(firstHeadingIdx)
        .split(/(?=^\s*【)/m)
        .map((b) => b.trim())
        .filter((b) => b && !excludedHeadingRe.test(b));
      if (blocks.length > 0) {
        extraDetailsHtml = `<div class="taming-details-text">${formatPadButtonsHtml(escapeHtml(formatSentenceBreaks(blocks.join('\n'))))}</div>`;
      }
    }

    const combined = `<div class="taming-steps-card"><div class="taming-steps-header">${escapeHtml(plan.title)}</div><ol class="taming-steps-list">${stepsHtml}</ol>${noteHtml}</div>${extraDetailsHtml}`.trim();
    const hasPad = combined.includes('data-pad-type="ps"');
    return hasPad ? `${buildPadLegendHtml()}${combined}` : combined;
  }

  function resolveMaterialIcon(matName, modId, excludeGlobalIndex) {
    if (!matName) return '';
    const foundMod = findReferencedModItem(matName, modId, excludeGlobalIndex);
    if (foundMod) {
      const modUrl = resolveIconUrl(foundMod);
      if (modUrl) return modUrl;
    }
    const van = (state.icons && state.icons._vanilla) || null;
    if (!van) return '';
    const trimmed = matName.trim();
    const low = trimmed.normalize('NFKC').toLowerCase();
    if (van[low]) return sanitizeImageUrl(van[low]);
    const base = trimmed.replace(/[（(][^）)]*[）)]/g, '').trim().normalize('NFKC').toLowerCase();
    if (base && van[base]) return sanitizeImageUrl(van[base]);
    const parenMatch = trimmed.match(/[（(]([^）)]+)[）)]/);
    if (parenMatch) {
      const inner = parenMatch[1].trim().normalize('NFKC').toLowerCase();
      if (van[inner]) return sanitizeImageUrl(van[inner]);
    }
    return '';
  }

  function renderMaterialListHtml(materialsText, item) {
    if (!materialsText) return '-';
    const trimmed = materialsText.trim();
    if (trimmed === '不要' || trimmed === '-') {
      return `<span class="mat-none-text">${escapeHtml(trimmed)}</span>`;
    }
    const noteMatches = [];
    const cleaned = trimmed.replace(/[（(]※([^）)]*)[）)]/g, (_, body) => {
      noteMatches.push(`※${body.trim()}`);
      return '';
    });

    const segments = splitRespectingParens(cleaned);
    const rows = [];
    for (const rawSeg of segments) {
      let seg = rawSeg.trim();
      if (!seg) continue;
      let groupPrefix = '';
      const grpMatch = seg.match(/^([^：:×]+)[：:]\s*(.+)$/);
      if (grpMatch && /×/.test(grpMatch[2])) {
        groupPrefix = grpMatch[1].trim();
        seg = grpMatch[2].trim();
      }
      const subParts = seg.split(/[＋+]/).map((p) => p.trim()).filter(Boolean);
      for (let si = 0; si < subParts.length; si++) {
        const sub = subParts[si];
        const m = sub.match(/^(.+?)\s*[×x]\s*([\d〜～\-,]+(?:\s*[^\s]*)?)$/);
        if (!m) {
          rows.push({ isRaw: true, text: (si === 0 && groupPrefix ? `${groupPrefix}：` : '') + sub });
          continue;
        }
        const matName = m[1].trim();
        const qty = m[2].trim();
        rows.push({
          isRaw: false,
          groupPrefix: si === 0 ? groupPrefix : '',
          name: matName,
          qty,
        });
      }
    }

    if (rows.length === 0 || rows.every((r) => r.isRaw)) {
      return renderReferenceChipsHtml(materialsText, item);
    }

    const htmlRows = rows
      .map((r) => {
        if (r.isRaw) {
          return `<div class="mat-row mat-row-plain"><span class="mat-item-name">${escapeHtml(r.text)}</span></div>`;
        }
        const foundMod = findReferencedModItem(r.name, item._modId, item._globalIndex);
        const iconUrl = resolveMaterialIcon(r.name, item._modId, item._globalIndex);
        const iconHtml = iconUrl
          ? `<span class="mat-icon-wrap"><img src="${escapeHtml(iconUrl)}" alt="${escapeHtml(r.name)}" loading="lazy" decoding="async" /></span>`
          : '<span class="mat-icon-wrap mat-icon-fallback"><span class="mat-icon-dot" aria-hidden="true"></span></span>';
        const prefixHtml = r.groupPrefix
          ? `<span class="mat-group-tag">${escapeHtml(r.groupPrefix)}</span>`
          : '';
        const innerHtml = `${iconHtml}<span class="mat-item-main">${prefixHtml}<span class="mat-item-name">${escapeHtml(r.name)}</span><span class="mat-item-qty">×${escapeHtml(r.qty)}</span></span>`;
        if (foundMod) {
          return `<button type="button" class="mat-row mat-row-mod" data-open-sub="${foundMod._globalIndex}" title="${escapeHtml(`${foundMod.jaName || foundMod.enName}の詳細を開く`)}">${innerHtml}<span class="mat-row-badge">MOD詳細</span></button>`;
        }
        const wikiUrl = sanitizeExternalUrl(buildWikiSearchUrl(r.name));
        if (!wikiUrl) {
          return `<div class="mat-row mat-row-plain">${innerHtml}</div>`;
        }
        return `<a class="mat-row mat-row-wiki" href="${escapeHtml(wikiUrl)}" target="_blank" rel="noopener noreferrer" title="ARK日本語Wikiで開く">${innerHtml}<span class="mat-row-badge">Wiki ↗</span></a>`;
      })
      .join('');

    const notesHtml = noteMatches.length
      ? `<div class="mat-notes">${noteMatches.map((n) => `<div>${escapeHtml(n)}</div>`).join('')}</div>`
      : '';
    return `<div class="mat-icon-list">${htmlRows}</div>${notesHtml}`;
  }

  function parseSaddleSpecs(saddleItem) {
    const obt = `${saddleItem.obtainMethod || ''} ${saddleItem.description || ''}`;
    let lv = '-';
    let ep = '-';
    const lvMatch = obt.match(/Lv\s*(\d+)/i);
    if (lvMatch) {
      lv = `Lv ${lvMatch[1]}`;
    } else if (/作成不要|初期装備|エングラム不要/.test(obt)) {
      lv = '不要';
    }
    const epMatch = obt.match(/消費EP\s*(\d+)|(\d+)\s*EP/i);
    if (epMatch) {
      ep = `${epMatch[1] || epMatch[2]} EP`;
    } else if (/作成不要|初期装備|エングラム不要/.test(obt)) {
      ep = '不要';
    }
    return { lv, ep };
  }

  function renderSaddleWikiCardHtml(saddleItem, opts = {}) {
    const { showSubLink = false } = opts;
    const { lv, ep } = parseSaddleSpecs(saddleItem);
    const uncraftable = getUncraftableInfo(saddleItem);
    const stationHtml = saddleItem.craftStation
      ? renderReferenceChipsHtml(saddleItem.craftStation, saddleItem)
      : '<span>-</span>';
    const matsHtml = renderMaterialListHtml(saddleItem.materials || '不要', saddleItem);
    const subBtnHtml = showSubLink
      ? `<button type="button" class="saddle-wiki-sub-btn" data-open-sub="${saddleItem._globalIndex}">MOD詳細</button>`
      : '';
    const uncraftBadgeHtml = uncraftable
      ? `<span class="tag tag-uncraftable" title="${escapeHtml(uncraftable.reason)}">${escapeHtml(uncraftable.badge)}</span>`
      : '';
    const effectParts = [];
    if (saddleItem.specialAbility) {
      effectParts.push(saddleItem.specialAbility.replace(/^【サドル機能・効果】\s*/, '').trim());
    }
    if (uncraftable && uncraftable.reason) {
      effectParts.push(`※${uncraftable.reason}`);
    }
    const noteHtml = effectParts.length
      ? `<div class="saddle-wiki-note">${escapeHtml(effectParts.join('\n'))}</div>`
      : '';

    const displayJa = getDisplayJaName(saddleItem);
    const cleanEn = cleanInlineName(saddleItem.enName);
    const showEn = Boolean(cleanEn && normalizeKey(cleanEn) !== normalizeKey(displayJa));

    return `<div class="saddle-wiki-card"><div class="saddle-wiki-head"><div class="saddle-wiki-icon">${renderIconHtml(saddleItem)}</div><div class="saddle-wiki-titles"><div class="saddle-wiki-ja">${escapeHtml(displayJa)}${uncraftBadgeHtml ? ` ${uncraftBadgeHtml}` : ''}</div>${showEn ? `<div class="saddle-wiki-en">${escapeHtml(cleanEn)}</div>` : ''}</div>${subBtnHtml}</div><div class="saddle-wiki-specs"><div class="saddle-wiki-spec-cell"><div class="saddle-wiki-spec-label">エングラム解放Lv</div><div class="saddle-wiki-spec-val">${escapeHtml(lv)}</div></div><div class="saddle-wiki-spec-cell"><div class="saddle-wiki-spec-label">消費EP</div><div class="saddle-wiki-spec-val">${escapeHtml(ep)}</div></div></div><div class="saddle-wiki-station-row"><span class="saddle-wiki-station-label">作る場所</span><span class="saddle-wiki-station-val">${stationHtml}</span></div><div class="saddle-wiki-mats-head">クラフトに必要な素材</div><div class="saddle-wiki-mats-body">${matsHtml}</div>${noteHtml}</div>`.trim();
  }

  function stripVariantPrefix(name) {
    if (!name) return '';
    return name
      .replace(/^(?:トゥイーの|アベラント[・\s]*|スコーチド[・\s]*|洞窟[・\s]*|変種[・\s]*|パレオ[・\s]*|tweee['’]s\s+|aberrant\s+|scorched\s+|cave\s+|paleo\s+)/i, '')
      .trim();
  }

  function findSaddlesForCreature(creatureItem) {
    if (!creatureItem || creatureItem.category !== '生物') return [];
    const sr = (creatureItem.saddleRide || '').trim();
    // 騎乗不可（肩乗せペット・アルファ個体等）やサドル不要のみの生物は除外
    if (/騎乗不可/.test(sr)) return [];
    if (/サドル不要/.test(sr) && !/サドル[^不]/.test(sr)) return [];

    const sheet = (state.data && state.data.modSheets || []).find((s) => s.id === creatureItem._modId);
    const modSaddles = sheet ? sheet.items.filter((i) => i.category === 'サドル') : [];
    if (modSaddles.length === 0) return [];

    const found = [];
    const seen = new Set();
    const pushSaddle = (s) => {
      if (s && s.category === 'サドル' && !seen.has(s._globalIndex)) {
        seen.add(s._globalIndex);
        found.push(s);
      }
    };

    const cJa = (creatureItem.jaName || '').replace(/[（(][^）)]*[）)]/g, '').trim();
    const cEn = (creatureItem.enName || '').trim();
    const cKeys = new Set([normalizeKey(creatureItem.jaName), normalizeKey(cJa), normalizeKey(cEn)].filter(Boolean));

    // Tier 1: 同MOD内サドルの dinoName / saddleRide に当該生物名が明記されているもの
    for (const s of modSaddles) {
      const targetText = s.dinoName || s.saddleRide || '';
      if (!targetText) continue;
      for (const seg of splitRespectingParens(targetText)) {
        const segBase = seg.replace(/[（(][^）)]*[）)]/g, '').trim();
        const segKeys = [normalizeKey(seg), normalizeKey(segBase)];
        for (const pm of seg.matchAll(/[（(]([^）)]+)[）)]/g)) {
          segKeys.push(normalizeKey(pm[1]));
        }
        if (segKeys.some((k) => k && cKeys.has(k))) {
          pushSaddle(s);
          break;
        }
      }
    }

    // Tier 2: 当該生物の saddleRide から直接サドル名がヒットするもの
    if (sr) {
      for (const seg of splitRespectingParens(sr)) {
        const cleaned = seg.replace(/^[^：:]+[：:]/, '').trim();
        const parts = [seg, cleaned];
        for (const pm of seg.matchAll(/[（(]([^）)]+)[）)]/g)) {
          parts.push(pm[1].trim());
        }
        for (const cand of parts) {
          const ref = findReferencedModItem(cand, creatureItem._modId, creatureItem._globalIndex);
          if (ref && ref.category === 'サドル') {
            pushSaddle(ref);
          }
        }
      }
    }

    // Tier 3: 亜種・変種フォールバック（ベース種族名で同MOD内サドルと照合）
    if (found.length === 0) {
      const baseJa = normalizeKey(stripVariantPrefix(cJa));
      const baseEn = normalizeKey(stripVariantPrefix(cEn));
      const baseKeys = [baseJa, baseEn].filter((k) => k && k.length >= 3);
      if (baseKeys.length > 0) {
        for (const s of modSaddles) {
          const blob = normalizeKey(`${s.dinoName || ''} ${s.jaName || ''} ${s.enName || ''}`);
          if (baseKeys.some((bk) => blob.includes(bk))) {
            pushSaddle(s);
          }
        }
      }
    }

    return found;
  }

  function buildDetailBodyHtml(item) {
    const isStandaloneSaddle = item.category === 'サドル';
    const matchedCreatureSaddles = !isStandaloneSaddle ? findSaddlesForCreature(item) : [];
    const tamingMeta = parseCreatureTamingMeta(item);
    const applyTargetPartsCount = item.applyTarget ? parseApplyTargetData(item.applyTarget).parts.length : 0;
    const isApplyTargetWide =
      applyTargetPartsCount >= 3 ||
      (Boolean(item.applyTarget) && STRUCTURE_SKIN_TIER_MODS.has(item._modName || ''));

    // [label, value, isFullWidth, enableRefLinks]
    const fields = [
      ['用途タイプ', item.usageType, false, false],
      ['分類', item.category, false, false],
      ['入手方法', isStandaloneSaddle ? '' : item.obtainMethod, false, false],
      ['作る場所', isStandaloneSaddle ? '' : item.craftStation, false, true],
      ['使う道具', item.toolUsed, false, true],
      ['採取元（木・石など）', item.harvestSource, false, true],
      ['恐竜名', item.dinoName, false, true],
      ['必要素材', isStandaloneSaddle ? '' : item.materials, true, true],
      // 生物系
      ['テイム方法', item.tamingMethod, true, false],
      ['野生の性格', tamingMeta.temperament, false, false],
      ['繁殖・ブリーディング', tamingMeta.breeding, false, false],
      ['大好きなエサ', item.favoriteFood, false, true],
      ['生息地・スポーン', item.habitat, false, false],
      ['サドル・騎乗', item.saddleRide, matchedCreatureSaddles.length > 0, true],
      // コスメティック系
      ['適用対象', item.applyTarget, isApplyTargetWide, false],
      ['適用方法', item.applyMethod, false, false],
    ].filter(([, val]) => Boolean(val));

    // 2列グリッドで単独になった1列項目を自動的に全幅（detail-field-full）へ昇格し右側空白を解消
    let col = 0;
    for (let i = 0; i < fields.length; i++) {
      if (fields[i][2]) {
        col = 0;
      } else if (col === 0) {
        const next = fields[i + 1];
        if (!next || next[2]) {
          fields[i][2] = true;
          col = 0;
        } else {
          col = 1;
        }
      } else {
        col = 0;
      }
    }

    let bodyHtml = '';
    const uncraftable = getUncraftableInfo(item);
    if (uncraftable) {
      bodyHtml += `
        <div class="detail-uncraftable-banner" role="status">
          <div class="detail-uncraftable-title">${uiIcon('ban')}<span>${escapeHtml(uncraftable.title)}</span></div>
          <div class="detail-uncraftable-reason">${escapeHtml(uncraftable.reason)}</div>
        </div>`;
    }
    if (item._isVanillaRef) {
      const wikiUrl = sanitizeExternalUrl(buildWikiSearchUrl(item.jaName || item.enName));
      bodyHtml += `
        <div class="vanilla-notice">
          <span class="vanilla-notice-text">${uiIcon('info')}<span>ARK本体の基本素材です（MOD専用アイテムではありません）</span></span>
          ${wikiUrl ? `<a class="vanilla-notice-link" href="${escapeHtml(wikiUrl)}" target="_blank" rel="noopener noreferrer">ARK日本語Wikiで見る ↗</a>` : ''}
        </div>`;
    }
    if (item.specialAbility) {
      const abilityTitle = buildSpecialAbilityTitle(item.specialAbility);
      bodyHtml += `
        <details class="detail-ability-box">
          <summary class="detail-ability-summary">
            <span class="detail-ability-title">${escapeHtml(abilityTitle)}</span>
          </summary>
          <div class="detail-ability-content">${renderSpecialAbilityHtml(item.specialAbility)}</div>
        </details>`;
    }
    if (item.description) {
      bodyHtml += `<div class="detail-desc-box">${renderDetailDescHtml(item.description)}</div>`;
    }
    if (isStandaloneSaddle) {
      bodyHtml += renderSaddleWikiCardHtml(item, { showSubLink: false });
    }
    if (fields.length) {
      bodyHtml += `<div class="detail-grid">${fields
        .map(([label, val, full, linkable]) => {
          let valHtml;
          if (label === 'テイム方法') {
            valHtml = renderTamingMethodHtml(item);
          } else if (label === '野生の性格') {
            valHtml = renderTemperamentFieldHtml(val);
          } else if (label === '生息地・スポーン') {
            valHtml = renderHabitatHtml(val);
          } else if (label === '適用対象') {
            valHtml = renderApplyTargetHtml(val, item);
          } else if (label === '必要素材') {
            valHtml = renderMaterialListHtml(val, item);
          } else if (label === 'サドル・騎乗' && matchedCreatureSaddles.length > 0) {
            const summaryText = omitListedEnParens(val, matchedCreatureSaddles);
            const noteHtml = `<div class="saddle-ride-summary">${formatPadButtonsHtml(escapeHtml(formatSentenceBreaks(summaryText)), { withLegend: true })}</div>`;
            const cardsHtml = matchedCreatureSaddles
              .map((sItem) => renderSaddleWikiCardHtml(sItem, { showSubLink: true }))
              .join('');
            valHtml = `${noteHtml}<div class="saddle-wiki-stack">${cardsHtml}</div>`;
          } else if (linkable) {
            valHtml = renderReferenceChipsHtml(val, item);
          } else {
            valHtml = formatPadButtonsHtml(escapeHtml(formatSentenceBreaks(val)), { withLegend: true });
          }
          return `<div class="detail-field ${full ? 'detail-field-full' : ''}"><div class="detail-label">${escapeHtml(label)}</div><div class="detail-value">${valHtml}</div></div>`;
        })
        .join('')}</div>`;
    }

    // 逆引き①：この設備・対象で作れる／得られるもの（初期閉じの折りたたみ）
    const produced = state.producedByMap.get(item._globalIndex) || [];
    if (produced.length > 0) {
      const maxShow = 60;
      const overflow = produced.length - maxShow;
      bodyHtml += `
        <details class="detail-sub-box">
          <summary>この設備・対象で作れる／得られるもの（${produced.length}件）</summary>
          <div class="detail-sub-chips-wrap">
            ${renderModItemChips(produced, maxShow)}
            ${overflow > 0 ? `<p class="rule-note" style="margin-top:8px;">※ほか ${overflow} 件あります。検索欄に設備名を入力すると全件確認できます。</p>` : ''}
          </div>
        </details>`;
    }

    // 逆引き②：この素材を使うアイテム
    const usedIn = state.usedInMap.get(item._globalIndex) || [];
    if (usedIn.length > 0) {
      const maxShow = 40;
      const overflow = usedIn.length - maxShow;
      bodyHtml += `
        <details class="detail-sub-box">
          <summary>この素材を使うアイテム（${usedIn.length}件）</summary>
          <div class="detail-sub-chips-wrap">
            ${renderModItemChips(usedIn, maxShow)}
            ${overflow > 0 ? `<p class="rule-note" style="margin-top:8px;">※ほか ${overflow} 件あります。検索欄に「${escapeHtml(item.jaName || item.enName)}」と入力すると全件見られます。</p>` : ''}
          </div>
        </details>`;
    }

    if (item.enOriginal) {
      bodyHtml += `
        <details class="detail-sub-box">
          <summary>英語原文（ゲーム内表記）を見る</summary>
          <div class="detail-sub-content">
            <div>${escapeHtml(item.enOriginal)}</div>
          </div>
        </details>`;
    }
    return bodyHtml;
  }

  function renderModalIcon(wrapEl, item) {
    if (!wrapEl) return;
    const url = resolveIconUrl(item);
    wrapEl.innerHTML =
      renderIconHtml(item) +
      (url
        ? '<span class="modal-icon-zoom-hint" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg></span>'
        : '');
    const hasImg = Boolean(url);
    wrapEl.classList.toggle('is-zoomable', hasImg);
    if (hasImg) {
      const name = getDisplayJaName(item) || 'アイテム';
      wrapEl.setAttribute('role', 'button');
      wrapEl.setAttribute('tabindex', '0');
      wrapEl.setAttribute('aria-label', `${name}の画像を拡大表示`);
      wrapEl.setAttribute('title', 'クリックで画像を拡大');
    } else {
      wrapEl.removeAttribute('role');
      wrapEl.removeAttribute('tabindex');
      wrapEl.removeAttribute('aria-label');
      wrapEl.removeAttribute('title');
    }
  }

  function openImageLightbox(item) {
    if (!item || !els.imageLightbox || !els.imageLightboxImg) return;
    const url = resolveIconUrl(item);
    if (!url) return;
    const title = getDisplayJaName(item) || '';
    const cardEl = els.imageLightbox.querySelector('.image-lightbox-card');
    if (cardEl) cardEl.classList.remove('is-wide');
    const stageEl = els.imageLightboxImg.parentElement;
    const updateStageSize = () => {
      if (!stageEl) return;
      const maxDim = Math.max(els.imageLightboxImg.naturalWidth || 0, els.imageLightboxImg.naturalHeight || 0);
      stageEl.classList.toggle('is-compact', maxDim > 0 && maxDim <= 160);
    };
    if (stageEl) stageEl.classList.remove('is-compact');
    els.imageLightboxImg.onload = updateStageSize;
    els.imageLightboxImg.src = url;
    els.imageLightboxImg.alt = title;
    if (els.imageLightboxImg.complete && els.imageLightboxImg.naturalWidth > 0) {
      updateStageSize();
    }
    if (els.imageLightboxMod) {
      els.imageLightboxMod.textContent = item._modName || '';
      els.imageLightboxMod.classList.toggle('hidden', !item._modName);
    }
    if (els.imageLightboxTitle) {
      els.imageLightboxTitle.textContent = title;
    }
    if (els.imageLightboxEn) {
      const showEn = Boolean(item.enName && normalizeKey(item.enName) !== normalizeKey(title));
      els.imageLightboxEn.textContent = showEn ? item.enName : '';
      els.imageLightboxEn.classList.toggle('hidden', !showEn);
    }
    els.imageLightbox.classList.remove('hidden');
    syncFeaturedAutoplay();
  }

  function openGuideImageLightbox(imgEl) {
    if (!imgEl || !els.imageLightbox || !els.imageLightboxImg) return;
    const safeUrl = sanitizeImageUrl(imgEl.getAttribute('src') || '');
    if (!safeUrl) return;
    const caption = (imgEl.getAttribute('alt') || '').trim() || '解説画像';
    const cardEl = els.imageLightbox.querySelector('.image-lightbox-card');
    if (cardEl) cardEl.classList.add('is-wide');
    const stageEl = els.imageLightboxImg.parentElement;
    if (stageEl) stageEl.classList.remove('is-compact');
    els.imageLightboxImg.onload = null;
    els.imageLightboxImg.src = safeUrl;
    els.imageLightboxImg.alt = caption;
    if (els.imageLightboxMod) {
      els.imageLightboxMod.textContent = '';
      els.imageLightboxMod.classList.add('hidden');
    }
    if (els.imageLightboxTitle) {
      els.imageLightboxTitle.textContent = caption;
    }
    if (els.imageLightboxEn) {
      els.imageLightboxEn.textContent = '';
      els.imageLightboxEn.classList.add('hidden');
    }
    els.imageLightbox.classList.remove('hidden');
    syncFeaturedAutoplay();
  }

  function closeImageLightbox() {
    if (!els.imageLightbox || els.imageLightbox.classList.contains('hidden')) return;
    els.imageLightbox.classList.add('hidden');
    const cardEl = els.imageLightbox.querySelector('.image-lightbox-card');
    if (cardEl) cardEl.classList.remove('is-wide');
    if (els.imageLightboxImg) {
      els.imageLightboxImg.src = '';
    }
    syncFeaturedAutoplay();
  }

  function openDetailModal(item, opts = {}) {
    state.mainItem = item;
    state.sub1Item = null;
    state.sub2Stack = [];
    recordRecentItem(item);
    renderSubPanels();

    renderModalIcon(els.modalIconWrap, item);
    els.modalModTag.textContent = item._modName;
    els.modalTitle.textContent = getDisplayJaName(item);
    els.modalEnName.textContent = item.enName || '';
    els.copyEnBtn.classList.toggle('hidden', !item.enName);
    els.copyEnBtn.dataset.copy = item.enName || '';
    updateModalPinButton(els.pinItemBtn, item);
    els.modalBody.innerHTML = buildDetailBodyHtml(item);

    els.detailModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (!opts.skipHistory && !isRestoringHistory && historyInitialized) {
      const itemHash = buildItemHash(item);
      if (window.location.hash !== itemHash) {
        history.pushState(
          { page: state.activeTab || 'HOME', itemHash },
          '',
          buildRouteUrl(itemHash)
        );
      }
    }
    syncFeaturedAutoplay();
  }

  function openSub1(item) {
    if (!item) return;
    state.sub1Item = item;
    state.sub2Stack = [];
    recordRecentItem(item);
    renderSubPanels();
    if (window.innerWidth <= 720 && !isRestoringHistory) {
      history.pushState({ page: state.activeTab || 'ALL', modalSub: 1 }, '', window.location.href);
    } else if (window.innerWidth <= 1120) {
      els.subModalDialog.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function openSub2(item, pushHistory) {
    if (!item) return;
    if (pushHistory && state.sub2Stack.length > 0) {
      const top = state.sub2Stack[state.sub2Stack.length - 1];
      if (top._globalIndex === item._globalIndex) return;
      state.sub2Stack.push(item);
    } else {
      state.sub2Stack = [item];
    }
    recordRecentItem(item);
    renderSubPanels();
    if (window.innerWidth <= 720 && !isRestoringHistory) {
      history.pushState({ page: state.activeTab || 'ALL', modalSub: 2 }, '', window.location.href);
    } else if (window.innerWidth <= 1120) {
      els.subModalDialog2.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderSubPanels() {
    const hasSub1 = Boolean(state.sub1Item);
    const hasSub2 = hasSub1 && state.sub2Stack.length > 0;

    els.modalStage.classList.toggle('has-sub', hasSub1 && !hasSub2);
    els.modalStage.classList.toggle('has-sub2', hasSub2);

    if (!hasSub1) {
      els.subModalDialog.classList.add('hidden');
      els.subModalDialog2.classList.add('hidden');
      return;
    }

    // Render Sub1
    const s1 = state.sub1Item;
    els.subModalDialog.classList.remove('hidden');
    const mainName = state.mainItem ? getDisplayJaName(state.mainItem) : '';
    els.subBannerLabel.textContent = `サブ画面①（「${mainName}」の関連）`;
    renderModalIcon(els.subIconWrap, s1);
    els.subModTag.textContent = s1._modName;
    els.subTitle.textContent = getDisplayJaName(s1);
    els.subEnName.textContent = s1.enName || '';
    els.subCopyEnBtn.classList.toggle('hidden', !s1.enName);
    els.subCopyEnBtn.dataset.copy = s1.enName || '';
    updateModalPinButton(els.subPinItemBtn, s1);
    els.subModalBody.innerHTML = buildDetailBodyHtml(s1);
    els.subModalBody.scrollTop = 0;

    // Render Sub2
    if (!hasSub2) {
      els.subModalDialog2.classList.add('hidden');
      return;
    }

    const s2 = state.sub2Stack[state.sub2Stack.length - 1];
    els.subModalDialog2.classList.remove('hidden');
    els.sub2BackBtn.classList.toggle('hidden', state.sub2Stack.length <= 1);
    const sub1Name = getDisplayJaName(s1);
    els.sub2BannerLabel.textContent =
      state.sub2Stack.length > 1
        ? `サブ画面②（階層 ${state.sub2Stack.length + 1}）`
        : `サブ画面②（「${sub1Name}」の関連）`;
    renderModalIcon(els.sub2IconWrap, s2);
    els.sub2ModTag.textContent = s2._modName;
    els.sub2Title.textContent = getDisplayJaName(s2);
    els.sub2EnName.textContent = s2.enName || '';
    els.sub2CopyEnBtn.classList.toggle('hidden', !s2.enName);
    els.sub2CopyEnBtn.dataset.copy = s2.enName || '';
    updateModalPinButton(els.sub2PinItemBtn, s2);
    els.sub2ModalBody.innerHTML = buildDetailBodyHtml(s2);
    els.sub2ModalBody.scrollTop = 0;
  }

  function closeSub1() {
    if (state.sub2Stack.length > 0) {
      // Promote Sub2 into Sub1 so user doesn't lose Sub2
      state.sub1Item = state.sub2Stack[state.sub2Stack.length - 1];
      state.sub2Stack = [];
    } else {
      state.sub1Item = null;
    }
    renderSubPanels();
  }

  function closeSub2() {
    state.sub2Stack = [];
    renderSubPanels();
  }

  function closeDetailModal() {
    closeImageLightbox();
    state.mainItem = null;
    state.sub1Item = null;
    state.sub2Stack = [];
    renderSubPanels();
    els.detailModal.classList.add('hidden');
    document.body.style.overflow = '';
    if (!isRestoringHistory && window.location.hash.startsWith('#item=')) {
      const tabHash = buildTabHash(state.activeTab || 'HOME');
      history.replaceState(
        { page: state.activeTab || 'HOME', hash: tabHash },
        '',
        buildRouteUrl(tabHash)
      );
    }
    syncFeaturedAutoplay();
  }

  function buildTabHash(tabId) {
    if (!tabId || tabId === 'HOME') return '';
    if (tabId === 'ALL') return '#items';
    if (tabId === 'INSTALLED') return '#mods';
    if (tabId === 'TIPS') return '#guide';
    if (tabId === 'FAQ') return '#faq';
    if (tabId === 'RULES') return '#rules';
    if (isGroupTab(tabId)) {
      return `#group/${encodeURIComponent(getGroupTypeFromTab(tabId))}`;
    }
    const modTypeParsed = parseModTypeTab(tabId);
    if (modTypeParsed) {
      return `#mod/${encodeURIComponent(modTypeParsed.type)}/${encodeURIComponent(modTypeParsed.sheetId)}`;
    }
    return `#mod/${encodeURIComponent(tabId)}`;
  }

  function buildRouteUrl(hash) {
    return `${window.location.pathname}${window.location.search}${hash || ''}`;
  }

  function buildItemHash(item) {
    const key = item.assetName || String(item.index);
    return `#item=${encodeURIComponent(item._modId)}/${encodeURIComponent(key)}`;
  }

  function buildShareUrl(item) {
    const hash = buildItemHash(item);
    return `${window.location.origin}${window.location.pathname}${hash}`;
  }

  function scrollToTipsTarget(targetId) {
    const targetEl = targetId ? document.getElementById(targetId) : null;
    if (!targetEl) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (els.tipsContent) {
      const deviceHolder = targetEl.closest('.tips-section-card[data-device-only], [data-device-only]') || targetEl;
      const reqDevice = deviceHolder.dataset ? deviceHolder.dataset.deviceOnly : '';
      const currentFilter = els.tipsContent.dataset.deviceFilter || 'all';
      const isPadFilter = currentFilter === 'pad' || currentFilter === 'pad-ps' || currentFilter === 'pad-xb';
      if (
        (reqDevice === 'pc' && currentFilter !== 'all' && currentFilter !== 'pc') ||
        (reqDevice === 'pad' && currentFilter !== 'all' && !isPadFilter)
      ) {
        applyTipsDevice('all', false, false);
      }
    }
    const targetDetails = targetEl.tagName === 'DETAILS' ? targetEl : targetEl.closest('details');
    if (targetDetails) {
      targetDetails.open = true;
    }
    targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function scrollToFaqTarget(targetId) {
    if (els.faqSearchInput && els.faqSearchInput.value) {
      els.faqSearchInput.value = '';
      applyFaqFilter();
    }
    const ids = String(targetId || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (ids.length === 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    let firstValidEl = null;
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) continue;
      if (!firstValidEl) firstValidEl = el;
      const details = el.tagName === 'DETAILS' ? el : el.closest('details.faq-item');
      if (details) {
        details.open = true;
      }
    }
    if (firstValidEl) {
      firstValidEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function safeDecodeHashPart(str) {
    try {
      return decodeURIComponent(str);
    } catch {
      return '';
    }
  }

  function fallbackToHomeOnInvalidRoute(message) {
    if (!els.detailModal.classList.contains('hidden')) {
      closeDetailModal();
    }
    switchTab('HOME', { skipHistory: true });
    history.replaceState({ page: 'HOME', hash: '' }, '', buildRouteUrl(''));
    if (message) {
      showToast(message);
    }
  }

  function openItemFromHash() {
    const hash = window.location.hash || '';
    if (!hash || hash === '#' || hash === '#home') {
      if (!els.detailModal.classList.contains('hidden')) closeDetailModal();
      switchTab('HOME', { skipHistory: true });
      history.replaceState({ page: 'HOME', hash: '' }, '', buildRouteUrl(''));
      return;
    }
    if (hash === '#items') {
      if (!els.detailModal.classList.contains('hidden')) closeDetailModal();
      switchTab('ALL', { skipHistory: true });
      history.replaceState({ page: 'ALL', hash: '#items' }, '', buildRouteUrl('#items'));
      return;
    }
    if (hash === '#mods') {
      if (!els.detailModal.classList.contains('hidden')) closeDetailModal();
      switchTab('INSTALLED', { skipHistory: true });
      history.replaceState({ page: 'INSTALLED', hash: '#mods' }, '', buildRouteUrl('#mods'));
      return;
    }
    if (hash === '#rules') {
      if ((state.data.serverRules || []).length === 0) {
        fallbackToHomeOnInvalidRoute('現在このページは公開されていません');
        return;
      }
      if (!els.detailModal.classList.contains('hidden')) closeDetailModal();
      switchTab('RULES', { skipHistory: true });
      history.replaceState({ page: 'RULES', hash: '#rules' }, '', buildRouteUrl('#rules'));
      return;
    }
    if (hash === '#guide' || hash === '#tips') {
      if (!els.detailModal.classList.contains('hidden')) closeDetailModal();
      switchTab('TIPS', { skipHistory: true });
      history.replaceState({ page: 'TIPS', hash }, '', buildRouteUrl(hash));
      return;
    }
    if (hash.startsWith('#tips-')) {
      if (!els.detailModal.classList.contains('hidden')) closeDetailModal();
      switchTab('TIPS', { skipHistory: true });
      history.replaceState({ page: 'TIPS', hash }, '', buildRouteUrl(hash));
      scrollToTipsTarget(hash.slice(1));
      return;
    }
    if (hash === '#faq') {
      if (!els.detailModal.classList.contains('hidden')) closeDetailModal();
      switchTab('FAQ', { skipHistory: true });
      history.replaceState({ page: 'FAQ', hash: '#faq' }, '', buildRouteUrl('#faq'));
      return;
    }
    if (hash.startsWith('#faq-')) {
      if (!els.detailModal.classList.contains('hidden')) closeDetailModal();
      switchTab('FAQ', { skipHistory: true });
      history.replaceState({ page: 'FAQ', hash }, '', buildRouteUrl(hash));
      scrollToFaqTarget(hash.slice(1));
      return;
    }
    if (hash.startsWith('#group/')) {
      const groupType = safeDecodeHashPart(hash.slice(7));
      if (!groupType || !MOD_GROUPS[groupType]) {
        fallbackToHomeOnInvalidRoute('指定されたカテゴリが見つかりませんでした');
        return;
      }
      if (!els.detailModal.classList.contains('hidden')) closeDetailModal();
      const targetTab = `${MOD_GROUP_PREFIX}${groupType}`;
      switchTab(targetTab, { skipHistory: true });
      history.replaceState({ page: targetTab, hash }, '', buildRouteUrl(hash));
      return;
    }
    if (hash.startsWith('#mod/')) {
      const rest = hash.slice(5);
      const slashIdx = rest.indexOf('/');
      let targetTab = '';
      if (slashIdx !== -1) {
        const type = safeDecodeHashPart(rest.slice(0, slashIdx));
        const sheetId = safeDecodeHashPart(rest.slice(slashIdx + 1));
        if (MOD_GROUPS[type] && (state.data.modSheets || []).some((s) => s.id === sheetId)) {
          targetTab = `${MODTYPE_PREFIX}${type}:${sheetId}`;
        }
      } else {
        const sheetId = safeDecodeHashPart(rest);
        if ((state.data.modSheets || []).some((s) => s.id === sheetId)) {
          targetTab = sheetId;
        }
      }
      if (!targetTab) {
        fallbackToHomeOnInvalidRoute('指定されたMODページが見つかりませんでした');
        return;
      }
      if (!els.detailModal.classList.contains('hidden')) closeDetailModal();
      switchTab(targetTab, { skipHistory: true });
      history.replaceState({ page: targetTab, hash }, '', buildRouteUrl(hash));
      return;
    }
    if (hash.startsWith('#item=')) {
      const raw = hash.slice(6);
      const slashIdx = raw.indexOf('/');
      if (slashIdx === -1) {
        fallbackToHomeOnInvalidRoute('指定されたアイテムが見つかりませんでした');
        return;
      }
      const modId = safeDecodeHashPart(raw.slice(0, slashIdx));
      const key = safeDecodeHashPart(raw.slice(slashIdx + 1));
      const sheet = (state.data.modSheets || []).find((s) => s.id === modId);
      if (!sheet) {
        fallbackToHomeOnInvalidRoute('指定されたアイテムが見つかりませんでした（非公開または存在しないページです）');
        return;
      }
      const item = sheet.items.find(
        (i) => (i.assetName && i.assetName.toLowerCase() === key.toLowerCase()) || String(i.index) === key
      );
      if (!item) {
        fallbackToHomeOnInvalidRoute('指定されたアイテムが見つかりませんでした（非公開または存在しないページです）');
        return;
      }
      switchTab(sheet.id, { skipHistory: true });
      history.replaceState({ page: state.activeTab, itemHash: hash }, '', buildRouteUrl(hash));
      openDetailModal(item, { skipHistory: true });
      return;
    }
    fallbackToHomeOnInvalidRoute('指定されたページが見つかりませんでした');
  }

  function renderHomeUserBar() {
    if (!state.data) return;
    const allPinned = [...state.pinnedKeys]
      .map((k) => state.itemByKey.get(k))
      .filter(Boolean);
    const pinnedItems = allPinned.slice(0, 6);
    const recentItems = (state.recentKeys || [])
      .map((k) => state.itemByKey.get(k))
      .filter(Boolean)
      .slice(0, 5);

    if (els.homeSidebarPinCount) {
      els.homeSidebarPinCount.textContent = `${allPinned.length}件`;
    }
    if (els.homeSidebarPins) {
      if (pinnedItems.length === 0) {
        els.homeSidebarPins.className = 'sidebar-recents-list';
        els.homeSidebarPins.innerHTML = '<p class="sidebar-empty">詳細画面の「ピン留め」でよく見る生物やレシピを固定できます。</p>';
      } else {
        els.homeSidebarPins.className = 'sidebar-pins-grid';
        els.homeSidebarPins.innerHTML = pinnedItems
          .map((item) => {
            const iconUrl = sanitizeImageUrl(resolveIconUrl(item) || '');
            const name = getDisplayJaName(item) || item.enName || '';
            return `
              <button type="button" class="sidebar-pin-item" data-home-item-idx="${item._globalIndex}" title="${escapeHtml(name)}">
                ${iconUrl ? `<img src="${escapeHtml(iconUrl)}" alt="" loading="lazy" />` : ''}
                <span class="sidebar-pin-name">${escapeHtml(name)}</span>
              </button>`;
          })
          .join('');
      }
    }

    if (els.homeSidebarRecents) {
      if (recentItems.length === 0) {
        els.homeSidebarRecents.innerHTML = '<p class="sidebar-empty">アイテム詳細を開くと履歴がここに並びます。</p>';
      } else {
        els.homeSidebarRecents.innerHTML = recentItems
          .map((item) => {
            const iconUrl = sanitizeImageUrl(resolveIconUrl(item) || '');
            const name = getDisplayJaName(item) || item.enName || '';
            return `
              <button type="button" class="sidebar-recent-item" data-home-item-idx="${item._globalIndex}" title="${escapeHtml(name)}">
                ${iconUrl ? `<img src="${escapeHtml(iconUrl)}" alt="" loading="lazy" />` : ''}
                <span class="sidebar-pin-name">${escapeHtml(name)}</span>
              </button>`;
          })
          .join('');
      }
    }
  }

  function renderHomeSidebarMods() {
    if (!state.data || !els.homeSidebarMods) return;
    const installed = state.data.installedMods || [];
    const sheets = state.data.modSheets || [];
    if (els.homeSidebarModCount) {
      els.homeSidebarModCount.textContent = `${installed.length}件`;
    }
    const tiles = [];
    const usedUrls = new Set();
    for (const sheet of sheets) {
      const items = sheet.items || [];
      let repUrl = '';
      for (const it of items) {
        const u = sanitizeImageUrl(resolveIconUrl(it) || '');
        if (u && !usedUrls.has(u)) {
          repUrl = u;
          break;
        }
      }
      if (!repUrl && state.icons && state.icons[sheet.name] && state.icons[sheet.name]._default) {
        repUrl = sanitizeImageUrl(state.icons[sheet.name]._default);
      }
      if (!repUrl) continue;
      usedUrls.add(repUrl);
      tiles.push(`
        <button type="button" class="sidebar-mod-tile" data-jump-tab="${escapeHtml(sheet.id)}" title="${escapeHtml(sheet.name)}（${items.length}件）">
          <img src="${escapeHtml(repUrl)}" alt="${escapeHtml(sheet.name)}" loading="lazy" />
        </button>`);
    }
    els.homeSidebarMods.innerHTML = tiles.join('');
  }

  function extractFeaturedPoint(item) {
    const raw = String(item.description || item.specialAbility || item.category || item._modName || '')
      .replace(/【[^】]+】/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!raw) return '';

    // 最初の1文（「。」まで）を抽出
    const periodIdx = raw.indexOf('。');
    let firstSentence = periodIdx >= 0 ? raw.slice(0, periodIdx + 1).trim() : raw;
    if (firstSentence.length <= 36) {
      return firstSentence;
    }

    // 長い場合は括弧補足を省いて1文が自然に収まるか試す
    const withoutParens = firstSentence
      .replace(/\s*[（(][^）)]*[）)]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (withoutParens.length >= 8 && withoutParens.length <= 36) {
      return withoutParens;
    }

    const base = withoutParens.length >= 12 ? withoutParens : firstSentence;
    const head = base.slice(0, 36);
    const naturalBreak = Math.max(head.lastIndexOf('、'), head.lastIndexOf('／'));
    if (naturalBreak >= 12) {
      return `${base.slice(0, naturalBreak)}…`;
    }
    return `${base.slice(0, 35)}…`;
  }

  function renderHomeVisuals() {
    if (!state.data) return;
    const allItems = [...state.allItemsByGlobalIndex.values()];
    const getSafeIcon = (item) => sanitizeImageUrl(resolveIconUrl(item) || '');
    const findWithIcon = (predicate) => allItems.find((it) => getSafeIcon(it) && predicate(it));

    // 1. STEP 3: A Personal Grave real MOD icon
    if (els.homeGraveThumb) {
      const graveItem = findWithIcon(
        (it) =>
          /personal\s*grave/i.test(it.enName || '') ||
          /grave/i.test(it.assetName || '') ||
          (it.jaName || '').includes('個人用の墓石')
      );
      const graveIcon = graveItem ? getSafeIcon(graveItem) : '';
      if (graveIcon) {
        els.homeGraveThumb.className = 'home-step-thumb home-step-thumb--icon';
        els.homeGraveThumb.innerHTML = `<img src="${escapeHtml(graveIcon)}" alt="" loading="lazy" />`;
      }
    }

    // 2. 3-Category Visual Cards (4 real MOD icons each, resilient fallback across distinct MODs)
    if (els.homeCategoryCards) {
      const pickFourIcons = (typeKey, preferredMatchers) => {
        const rawPool = allItems.filter(
          (it) =>
            !it._isVanillaRef &&
            !/^widget/i.test(it.assetName || '') &&
            (it._itemType || it._sheetType) === typeKey &&
            Boolean(getSafeIcon(it))
        );
        // 見栄えの良い代表アイテム（卵・トロフィー・ミーム画像等を後回し）を優先リスト化
        const primaryPool = rawPool.filter(
          (it) => !/(_egg|egg_|tribute|ichthyornis)$/i.test(it.assetName || '') && !/ichthyornis/i.test(it.enName || '')
        );
        const pool = primaryPool.length >= 4 ? primaryPool : rawPool;

        const chosen = [];
        const usedIdx = new Set();
        const usedMods = new Set();
        const usedUrls = new Set();

        const addCandidate = (it) => {
          const url = getSafeIcon(it);
          if (!url || usedIdx.has(it._globalIndex) || usedUrls.has(url)) return false;
          chosen.push(it);
          usedIdx.add(it._globalIndex);
          usedMods.add(it._modId);
          usedUrls.add(url);
          return true;
        };

        for (const matcher of preferredMatchers) {
          const hit = pool.find((it) => !usedIdx.has(it._globalIndex) && matcher(it));
          if (hit) addCandidate(hit);
          if (chosen.length >= 4) break;
        }
        // 別MODから優先的に自動補充
        for (const it of pool) {
          if (chosen.length >= 4) break;
          if (!usedMods.has(it._modId)) {
            addCandidate(it);
          }
        }
        // それでも4件未満なら同カテゴリ内の実画像ありアイテムから補充
        for (const it of rawPool) {
          if (chosen.length >= 4) break;
          addCandidate(it);
        }
        return chosen;
      };

      const categories = [
        {
          typeKey: 'creature',
          iconKey: 'creature',
          quick: 'GROUP:creature',
          cls: 'home-cat-card--creature',
          title: '生物追加MOD',
          desc: '肩乗せペット・水中酸素・大型空輸マウントなど',
          matchers: [
            (it) => /^red panda$/i.test(it.enName || '') || /redpanda/i.test(it.assetName || '') || (it.jaName || '').includes('レッサーパンダ'),
            (it) => /bubblefish/i.test(it.enName || '') || /bubblefish/i.test(it.assetName || ''),
            (it) => /wyvern/i.test(it.enName || '') || /hatzegopteryx/i.test(it.enName || ''),
            (it) => /fox/i.test(it.enName || '') || /otter/i.test(it.enName || ''),
          ],
        },
        {
          typeKey: 'item',
          iconKey: 'cube',
          quick: 'GROUP:item',
          cls: 'home-cat-card--item',
          title: 'アイテム・便利ツール',
          desc: '高性能望遠鏡・荷物回収の墓石・調理設備・拡張マップなど',
          matchers: [
            (it) => /super spyglass plus$/i.test(it.enName || '') || /superspyglassplus/i.test(it.assetName || ''),
            (it) => /personal\s*grave/i.test(it.enName || '') || /grave/i.test(it.assetName || ''),
            (it) => /rotisserie/i.test(it.enName || '') || (it.jaName || '').includes('ロティサリー'),
            (it) => /ama\s*map/i.test(it.enName || '') || /arknav/i.test(it.assetName || ''),
          ],
        },
        {
          typeKey: 'cosmetic',
          iconKey: 'sparkles',
          quick: 'GROUP:cosmetic',
          cls: 'home-cat-card--cosmetic',
          title: 'スキン・着ぐるみ',
          desc: '着ぐるみコスチューム・グライダー・建築＆収納スキンなど',
          matchers: [
            (it) => /spino/i.test(it.enName || '') || /spino/i.test(it.assetName || ''),
            (it) => /bear skin/i.test(it.enName || '') || /bearskin/i.test(it.assetName || ''),
            (it) => /otter\s*suit/i.test(it.enName || '') || /otter_suit/i.test(it.assetName || ''),
            (it) => /glider/i.test(it.enName || '') || /maewing/i.test(it.enName || ''),
          ],
        },
      ];

      els.homeCategoryCards.innerHTML = categories
        .map((cat) => {
          const totalInCat = allItems.filter((it) => (it._itemType || it._sheetType) === cat.typeKey).length;
          const icons4 = pickFourIcons(cat.typeKey, cat.matchers);
          const iconsHtml = icons4
            .map((it) => {
              const url = getSafeIcon(it);
              const alt = getDisplayJaName(it) || it.enName || '';
              return `<span class="home-cat-icon-box" title="${escapeHtml(alt)}"><img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}" loading="lazy" /></span>`;
            })
            .join('');
          return `
            <button type="button" class="home-cat-card ${cat.cls}" data-home-quick="${escapeHtml(cat.quick)}">
              <div class="home-cat-head">
                <span class="home-cat-title">${uiIcon(cat.iconKey)}<span>${escapeHtml(cat.title)}</span></span>
                <span class="home-cat-count">${totalInCat}件</span>
              </div>
              <div class="home-cat-icons">${iconsHtml}</div>
              <span class="home-cat-desc">${escapeHtml(cat.desc)}</span>
            </button>`;
        })
        .join('');
    }

    // 3. Random 18 Showcase Cards (6 items x 3 slides)
    renderRandomFeatured();

    // 4. Right Sidebar: Pinned, Recent, and Installed MODs grid
    renderHomeUserBar();
    renderHomeSidebarMods();
  }

  function shuffleArray(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  const FEATURED_SLIDE_COUNT = 3;
  const FEATURED_PER_SLIDE = 6;
  const FEATURED_AUTOPLAY_MS = 5000;
  const FEATURED_TRANSITION = 'transform 420ms cubic-bezier(0.23, 1, 0.32, 1)';

  const featuredCarousel = {
    slideCount: FEATURED_SLIDE_COUNT,
    index: 0, // 0..slideCount-1, or slideCount when sliding into trailing clone of slide 1
    timerId: null,
    fallbackResetTimerId: null,
    isHovered: false,
    isTouching: false,
    isFocused: false,
    suppressClickUntil: 0,
  };

  function isFeaturedReducedMotion() {
    try {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch {
      return false;
    }
  }

  function isFeaturedOverlayOpen() {
    const modalOpen = Boolean(els.detailModal && !els.detailModal.classList.contains('hidden'));
    const lightboxOpen = Boolean(els.imageLightbox && !els.imageLightbox.classList.contains('hidden'));
    return modalOpen || lightboxOpen;
  }

  function canAutoAdvanceFeatured() {
    if (featuredCarousel.slideCount <= 1) return false;
    if (!els.homeFeaturedSection || els.homeFeaturedSection.classList.contains('hidden')) return false;
    if (!els.homeFeaturedTrack) return false;
    if (state.activeTab !== 'HOME') return false;
    if (isFeaturedOverlayOpen()) return false;
    if (document.hidden) return false;
    if (isFeaturedReducedMotion()) return false;
    if (featuredCarousel.isHovered || featuredCarousel.isTouching || featuredCarousel.isFocused) return false;
    return true;
  }

  function stopFeaturedAutoplay() {
    if (featuredCarousel.timerId !== null) {
      clearInterval(featuredCarousel.timerId);
      featuredCarousel.timerId = null;
    }
  }

  function clearFeaturedFallbackReset() {
    if (featuredCarousel.fallbackResetTimerId !== null) {
      clearTimeout(featuredCarousel.fallbackResetTimerId);
      featuredCarousel.fallbackResetTimerId = null;
    }
  }

  function updateFeaturedDots(trackIndex) {
    const count = Math.max(1, featuredCarousel.slideCount);
    const activeDot = ((trackIndex % count) + count) % count;
    if (els.homeFeaturedTrack) {
      els.homeFeaturedTrack.dataset.trackIndex = String(trackIndex);
      els.homeFeaturedTrack.dataset.activeSlide = String(activeDot);
    }
    if (!els.homeFeaturedDots) return;
    for (const dot of els.homeFeaturedDots.querySelectorAll('[data-featured-dot]')) {
      const idx = Number(dot.dataset.featuredDot);
      const active = idx === activeDot;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', active ? 'true' : 'false');
    }
  }

  function applyFeaturedTrackPosition(trackIndex, animate) {
    if (!els.homeFeaturedTrack) return;
    const useAnim = Boolean(animate) && !isFeaturedReducedMotion();
    els.homeFeaturedTrack.style.transition = useAnim ? FEATURED_TRANSITION : 'none';
    els.homeFeaturedTrack.style.transform =
      trackIndex === 0 ? 'translateX(0%)' : `translateX(-${trackIndex * 100}%)`;
    if (!useAnim) {
      void els.homeFeaturedTrack.offsetWidth;
    }
  }

  function resetCloneToFirstIfNeeded() {
    clearFeaturedFallbackReset();
    if (featuredCarousel.index === featuredCarousel.slideCount) {
      featuredCarousel.index = 0;
      applyFeaturedTrackPosition(0, false);
      updateFeaturedDots(0);
    }
  }

  function syncFeaturedAutoplay() {
    if (!canAutoAdvanceFeatured()) {
      stopFeaturedAutoplay();
      return;
    }
    if (featuredCarousel.timerId === null) {
      featuredCarousel.timerId = setInterval(() => {
        if (!canAutoAdvanceFeatured()) {
          stopFeaturedAutoplay();
          return;
        }
        stepFeaturedSlide(1, { resetTimer: false });
      }, FEATURED_AUTOPLAY_MS);
    }
  }

  function restartFeaturedAutoplay() {
    stopFeaturedAutoplay();
    syncFeaturedAutoplay();
  }

  function goToFeaturedSlide(targetIndex, opts = {}) {
    const { animate = true, resetTimer = true } = opts;
    const count = featuredCarousel.slideCount;
    if (count <= 1 || !els.homeFeaturedTrack) return;

    if (featuredCarousel.index === count) {
      resetCloneToFirstIfNeeded();
    }

    clearFeaturedFallbackReset();

    if (isFeaturedReducedMotion()) {
      const normalized = ((targetIndex % count) + count) % count;
      featuredCarousel.index = normalized;
      applyFeaturedTrackPosition(normalized, false);
      updateFeaturedDots(normalized);
      if (resetTimer) restartFeaturedAutoplay();
      return;
    }

    if (targetIndex < 0) {
      // Seamless backward wrap from slide 1 -> trailing clone -> slide 3
      applyFeaturedTrackPosition(count, false);
      const wrapTarget = count - 1;
      featuredCarousel.index = wrapTarget;
      applyFeaturedTrackPosition(wrapTarget, animate);
      updateFeaturedDots(wrapTarget);
    } else if (targetIndex >= count) {
      // Seamless forward wrap from slide 3 -> trailing clone of slide 1 -> instant reset to 0
      featuredCarousel.index = count;
      applyFeaturedTrackPosition(count, animate);
      updateFeaturedDots(count);
      if (animate) {
        featuredCarousel.fallbackResetTimerId = setTimeout(() => {
          resetCloneToFirstIfNeeded();
        }, 520);
      } else {
        resetCloneToFirstIfNeeded();
      }
    } else {
      featuredCarousel.index = targetIndex;
      applyFeaturedTrackPosition(targetIndex, animate);
      updateFeaturedDots(targetIndex);
    }

    if (resetTimer) {
      restartFeaturedAutoplay();
    }
  }

  function stepFeaturedSlide(delta, opts = {}) {
    const count = featuredCarousel.slideCount;
    if (count <= 1) return;
    if (featuredCarousel.index === count) {
      resetCloneToFirstIfNeeded();
    }
    const nextIdx = featuredCarousel.index + delta;
    goToFeaturedSlide(nextIdx, opts);
  }

  function bindFeaturedCarouselEvents() {
    if (els.homeFeaturedTrack) {
      els.homeFeaturedTrack.addEventListener('transitionend', (e) => {
        if (e.target !== els.homeFeaturedTrack || e.propertyName !== 'transform') return;
        resetCloneToFirstIfNeeded();
      });
    }

    if (els.featuredPrevBtn) {
      els.featuredPrevBtn.addEventListener('click', () => {
        stepFeaturedSlide(-1, { animate: true, resetTimer: true });
      });
    }

    if (els.featuredNextBtn) {
      els.featuredNextBtn.addEventListener('click', () => {
        stepFeaturedSlide(1, { animate: true, resetTimer: true });
      });
    }

    if (els.homeFeaturedDots) {
      els.homeFeaturedDots.addEventListener('click', (e) => {
        const dot = e.target.closest('[data-featured-dot]');
        if (!dot) return;
        const targetIdx = Number(dot.dataset.featuredDot);
        if (Number.isFinite(targetIdx)) {
          goToFeaturedSlide(targetIdx, { animate: true, resetTimer: true });
        }
      });
    }

    if (els.homeFeaturedSection) {
      els.homeFeaturedSection.addEventListener('mouseenter', () => {
        featuredCarousel.isHovered = true;
        stopFeaturedAutoplay();
      });
      els.homeFeaturedSection.addEventListener('mouseleave', () => {
        featuredCarousel.isHovered = false;
        syncFeaturedAutoplay();
      });
      els.homeFeaturedSection.addEventListener(
        'touchstart',
        () => {
          featuredCarousel.isTouching = true;
          stopFeaturedAutoplay();
        },
        { passive: true }
      );
      const endSectionTouch = () => {
        featuredCarousel.isTouching = false;
        syncFeaturedAutoplay();
      };
      els.homeFeaturedSection.addEventListener('touchend', endSectionTouch, { passive: true });
      els.homeFeaturedSection.addEventListener('touchcancel', endSectionTouch, { passive: true });
      els.homeFeaturedSection.addEventListener('focusin', (e) => {
        let isKeyboardFocus = true;
        try {
          if (e.target && typeof e.target.matches === 'function') {
            isKeyboardFocus = e.target.matches(':focus-visible');
          }
        } catch {
          isKeyboardFocus = true;
        }
        if (isKeyboardFocus) {
          featuredCarousel.isFocused = true;
          stopFeaturedAutoplay();
        }
      });
      els.homeFeaturedSection.addEventListener('focusout', (e) => {
        if (!els.homeFeaturedSection.contains(e.relatedTarget)) {
          featuredCarousel.isFocused = false;
          syncFeaturedAutoplay();
        }
      });
    }

    if (els.homeFeaturedViewport) {
      let swipeStartX = 0;
      let swipeStartY = 0;
      let swipeLocked = null;
      let swipeDx = 0;

      els.homeFeaturedViewport.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches.length !== 1) return;
          const t = e.touches[0];
          swipeStartX = t.clientX;
          swipeStartY = t.clientY;
          swipeLocked = null;
          swipeDx = 0;
        },
        { passive: true }
      );

      els.homeFeaturedViewport.addEventListener(
        'touchmove',
        (e) => {
          if (e.touches.length !== 1) return;
          const t = e.touches[0];
          const dx = t.clientX - swipeStartX;
          const dy = t.clientY - swipeStartY;
          if (!swipeLocked && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
            swipeLocked = Math.abs(dx) > Math.abs(dy) * 1.15 ? 'x' : 'y';
          }
          if (swipeLocked === 'x') {
            swipeDx = dx;
            if (e.cancelable) e.preventDefault();
          }
        },
        { passive: false }
      );

      const finishSwipe = () => {
        if (swipeLocked === 'x' && Math.abs(swipeDx) >= 40) {
          featuredCarousel.suppressClickUntil = Date.now() + 350;
          stepFeaturedSlide(swipeDx < 0 ? 1 : -1, { animate: true, resetTimer: true });
        }
        swipeLocked = null;
        swipeDx = 0;
      };

      els.homeFeaturedViewport.addEventListener('touchend', finishSwipe, { passive: true });
      els.homeFeaturedViewport.addEventListener('touchcancel', () => {
        swipeLocked = null;
        swipeDx = 0;
      }, { passive: true });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopFeaturedAutoplay();
        resetCloneToFirstIfNeeded();
      } else {
        syncFeaturedAutoplay();
      }
    });

    if (window.matchMedia) {
      try {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const onMotionChange = () => {
          resetCloneToFirstIfNeeded();
          syncFeaturedAutoplay();
        };
        if (typeof mq.addEventListener === 'function') {
          mq.addEventListener('change', onMotionChange);
        } else if (typeof mq.addListener === 'function') {
          mq.addListener(onMotionChange);
        }
      } catch {
        // Ignore older media query listeners
      }
    }
  }

  function renderRandomFeatured() {
    if (!state.data || !els.homeFeaturedSection || !els.homeFeaturedTrack) return;
    const allItems = [...state.allItemsByGlobalIndex.values()];
    const getSafeIcon = (item) => sanitizeImageUrl(resolveIconUrl(item) || '');

    const eligible = allItems.filter(
      (it) =>
        !it._isVanillaRef &&
        !/^widget/i.test(it.assetName || '') &&
        Boolean(getSafeIcon(it))
    );
    if (eligible.length === 0) return;

    const prevIds = state.lastFeaturedIds || new Set();
    const usedIdx = new Set();
    const slides = [];

    for (let s = 0; s < FEATURED_SLIDE_COUNT; s++) {
      const slideChosen = [];
      const slideMods = new Set();

      const pickFromBucket = (typeKey, quota) => {
        const bucket = shuffleArray(
          eligible.filter((it) => (it._itemType || it._sheetType) === typeKey)
        );
        const passes = [
          (it) => !usedIdx.has(it._globalIndex) && !slideMods.has(it._modId) && !prevIds.has(it._globalIndex),
          (it) => !usedIdx.has(it._globalIndex) && !slideMods.has(it._modId),
          (it) => !usedIdx.has(it._globalIndex) && !prevIds.has(it._globalIndex),
          (it) => !usedIdx.has(it._globalIndex),
        ];
        let pickedCount = 0;
        for (const pred of passes) {
          if (pickedCount >= quota || slideChosen.length >= FEATURED_PER_SLIDE) break;
          for (const it of bucket) {
            if (pickedCount >= quota || slideChosen.length >= FEATURED_PER_SLIDE) break;
            if (pred(it)) {
              slideChosen.push(it);
              usedIdx.add(it._globalIndex);
              slideMods.add(it._modId);
              pickedCount++;
            }
          }
        }
      };

      pickFromBucket('creature', 3);
      pickFromBucket('item', 2);
      pickFromBucket('cosmetic', 1);

      if (slideChosen.length < FEATURED_PER_SLIDE) {
        const fallbackPool = shuffleArray(eligible);
        const fallbackPasses = [
          (it) => !usedIdx.has(it._globalIndex) && !slideMods.has(it._modId) && !prevIds.has(it._globalIndex),
          (it) => !usedIdx.has(it._globalIndex) && !prevIds.has(it._globalIndex),
          (it) => !usedIdx.has(it._globalIndex),
        ];
        for (const pred of fallbackPasses) {
          if (slideChosen.length >= FEATURED_PER_SLIDE) break;
          for (const it of fallbackPool) {
            if (slideChosen.length >= FEATURED_PER_SLIDE) break;
            if (pred(it)) {
              slideChosen.push(it);
              usedIdx.add(it._globalIndex);
              slideMods.add(it._modId);
            }
          }
        }
      }

      if (slideChosen.length > 0) {
        slides.push(shuffleArray(slideChosen).slice(0, FEATURED_PER_SLIDE));
      }
    }

    if (slides.length === 0) return;

    state.lastFeaturedIds = new Set(slides.flat().map((it) => it._globalIndex));
    featuredCarousel.slideCount = slides.length;

    const typeMetaMap = {
      creature: { label: '生物', cls: 'portal-pickup-tag--creature' },
      item: { label: 'アイテム', cls: 'portal-pickup-tag--item' },
      cosmetic: { label: 'スキン', cls: 'portal-pickup-tag--cosmetic' },
    };

    const renderCard = (item, isClone) => {
      const iconUrl = getSafeIcon(item);
      const title = getDisplayJaName(item) || item.enName || '';
      const point = extractFeaturedPoint(item);
      const tabAttr = isClone ? ' tabindex="-1"' : '';
      return `
        <button type="button" class="portal-pickup-card" data-home-item-idx="${item._globalIndex}"${tabAttr}>
          <span class="portal-pickup-media">
            <img src="${escapeHtml(iconUrl)}" alt="${escapeHtml(title)}" decoding="async" />
          </span>
          <span class="portal-pickup-body">
            <span class="portal-pickup-title">${escapeHtml(title)}</span>
            <span class="portal-pickup-mod">${escapeHtml(item._modName || '')}</span>
            <span class="portal-pickup-desc">${escapeHtml(point)}</span>
          </span>
        </button>`;
    };

    const realPagesHtml = slides
      .map(
        (slideItems, slideIdx) => `
          <div class="home-featured-page" data-slide-index="${slideIdx}">
            <div class="home-featured-grid">
              ${slideItems.map((item) => renderCard(item, false)).join('')}
            </div>
          </div>`
      )
      .join('');

    const clonePageHtml =
      slides.length > 1
        ? `
          <div class="home-featured-page is-clone" data-slide-index="0" data-slide-clone="true" aria-hidden="true">
            <div class="home-featured-grid">
              ${slides[0].map((item) => renderCard(item, true)).join('')}
            </div>
          </div>`
        : '';

    els.homeFeaturedTrack.innerHTML = realPagesHtml + clonePageHtml;

    if (els.homeFeaturedNav) {
      els.homeFeaturedNav.classList.toggle('hidden', slides.length <= 1);
    }
    if (els.homeFeaturedDots) {
      els.homeFeaturedDots.innerHTML = slides
        .map(
          (_, idx) =>
            `<button type="button" class="home-featured-dot${idx === 0 ? ' is-active' : ''}" data-featured-dot="${idx}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" aria-label="スライド ${idx + 1}"></button>`
        )
        .join('');
    }

    clearFeaturedFallbackReset();
    featuredCarousel.index = 0;
    applyFeaturedTrackPosition(0, false);
    updateFeaturedDots(0);
    els.homeFeaturedSection.classList.remove('hidden');
    restartFeaturedAutoplay();
  }

  function renderServerRules() {
    const rules = state.data.serverRules || [];
    const groups = new Map();
    for (const r of rules) {
      const cat = r.category || 'その他';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(r);
    }

    els.rulesContainer.innerHTML = [...groups.entries()]
      .map(
        ([cat, rows]) => `
        <div class="rules-group">
          <h3 class="rules-group-title">${escapeHtml(cat)}</h3>
          <div class="rules-list">
            ${rows
              .map(
                (r) => `
              <div class="rule-row">
                <div class="rule-key">${escapeHtml(r.item)}</div>
                <div>
                  <div class="rule-val">${escapeHtml(formatSentenceBreaks(r.value))}</div>
                  ${r.note ? `<div class="rule-note">${escapeHtml(formatSentenceBreaks(r.note))}</div>` : ''}
                </div>
              </div>`
              )
              .join('')}
          </div>
        </div>`
      )
      .join('');
  }

  function switchTab(tabId, opts = {}) {
    const prevTab = state.activeTab;
    let target = tabId;
    if (target === 'SEARCH') {
      target = state.lastModTab || 'ALL';
    }
    const modTypeParsed = parseModTypeTab(target);
    if (
      target !== 'HOME' &&
      target !== 'ALL' &&
      target !== 'INSTALLED' &&
      target !== 'RULES' &&
      target !== 'TIPS' &&
      target !== 'FAQ' &&
      !isGroupTab(target) &&
      state.data &&
      !(modTypeParsed && (state.data.modSheets || []).some((s) => s.id === modTypeParsed.sheetId)) &&
      !(state.data.modSheets || []).some((s) => s.id === target)
    ) {
      target = 'ALL';
    }
    if (target !== 'HOME' && target !== 'INSTALLED' && target !== 'RULES' && target !== 'TIPS' && target !== 'FAQ') {
      state.lastModTab = target;
    }

    state.activeTab = target;
    state.visibleLimit = PAGE_SIZE;
    state.quickFilter = '';

    if (!opts.skipHistory && !isRestoringHistory && historyInitialized) {
      const targetHash = opts.hashOverride !== undefined ? opts.hashOverride : buildTabHash(target);
      if (prevTab !== target || window.location.hash !== targetHash) {
        history.pushState({ page: target, hash: targetHash }, '', buildRouteUrl(targetHash));
      }
    }

    buildTabs();

    const isHome = target === 'HOME';
    const isInstalled = target === 'INSTALLED';
    const isRules = target === 'RULES';
    const isTips = target === 'TIPS';
    const isFaq = target === 'FAQ';
    if (els.homeSection) {
      els.homeSection.classList.toggle('hidden', !isHome);
    }
    els.itemsSection.classList.toggle('hidden', isHome || isInstalled || isRules || isTips || isFaq);
    els.modsSection.classList.toggle('hidden', !isInstalled);
    els.rulesSection.classList.toggle('hidden', !isRules);
    if (els.tipsSection) {
      els.tipsSection.classList.toggle('hidden', !isTips);
    }
    if (els.faqSection) {
      els.faqSection.classList.toggle('hidden', !isFaq);
    }

    if (isHome) {
      els.typeTipBanner.classList.add('hidden');
      renderHomeUserBar();
    } else if (isInstalled) {
      els.typeTipBanner.classList.add('hidden');
      renderInstalledMods();
    } else if (isRules) {
      els.typeTipBanner.classList.add('hidden');
      renderServerRules();
    } else if (isTips) {
      els.typeTipBanner.classList.add('hidden');
    } else if (isFaq) {
      els.typeTipBanner.classList.add('hidden');
      applyFaqFilter();
    } else {
      syncModDropdownUI(target);
      closeModDropdown();
      els.resetModBtn.classList.toggle('hidden', target === 'ALL');
      updateTypeTipBanner();
      renderQuickFilters();
      applyFiltersAndRender();
    }

    syncFeaturedAutoplay();
  }

  function applyFaqFilter() {
    if (!els.faqSearchInput || !els.faqList) return;
    const tokens = normalizeText(els.faqSearchInput.value).split(/\s+/).filter(Boolean);
    if (tokens.length === 0) {
      for (const grp of els.faqList.querySelectorAll('[data-faq-group]')) {
        grp.classList.remove('hidden');
        for (const item of grp.querySelectorAll('.faq-item')) {
          item.classList.remove('hidden');
        }
      }
      if (els.faqEmptyState) {
        els.faqEmptyState.classList.add('hidden');
      }
      return;
    }

    let visibleTotal = 0;
    for (const grp of els.faqList.querySelectorAll('[data-faq-group]')) {
      let visibleInGroup = 0;
      for (const item of grp.querySelectorAll('.faq-item')) {
        const blob = normalizeText(item.textContent || '');
        const matched = tokens.every((tk) => blob.includes(tk));
        item.classList.toggle('hidden', !matched);
        if (matched) {
          visibleInGroup++;
          item.open = true;
        }
      }
      grp.classList.toggle('hidden', visibleInGroup === 0);
      visibleTotal += visibleInGroup;
    }
    if (els.faqEmptyState) {
      els.faqEmptyState.classList.toggle('hidden', visibleTotal > 0);
    }
  }

  function resetItemFilters() {
    state.searchQuery = '';
    state.quickFilter = '';
    state.visibleLimit = PAGE_SIZE;
    els.itemSearchInput.value = '';
    renderQuickFilters();
    applyFiltersAndRender();
  }

  function bindEvents() {
    if (els.brandHomeLink) {
      els.brandHomeLink.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        if (!els.detailModal.classList.contains('hidden')) {
          closeDetailModal();
        }
        state.searchQuery = '';
        els.itemSearchInput.value = '';
        state.quickFilter = '';
        state.modSearchQuery = '';
        state.modTypeFilter = '';
        els.modSearchInput.value = '';
        if (els.faqSearchInput) {
          els.faqSearchInput.value = '';
          applyFaqFilter();
        }
        state.visibleLimit = PAGE_SIZE;
        switchTab('HOME');
        if (window.location.hash) {
          history.replaceState({ page: 'HOME' }, '', window.location.pathname + window.location.search);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (els.homeSearchForm && els.homeSearchInput) {
      els.homeSearchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = (els.homeSearchInput.value || '').trim();
        state.lastModTab = 'ALL';
        state.searchQuery = q;
        els.itemSearchInput.value = q;
        els.clearSearchBtn.classList.toggle('hidden', !q);
        state.quickFilter = '';
        state.visibleLimit = PAGE_SIZE;
        switchTab('ALL');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (els.shuffleFeaturedBtn) {
      els.shuffleFeaturedBtn.addEventListener('click', () => {
        renderRandomFeatured();
      });
    }

    bindFeaturedCarouselEvents();

    if (els.homeSection) {
      els.homeSection.addEventListener('click', (e) => {
        const itemBtn = e.target.closest('[data-home-item-idx]');
        if (itemBtn) {
          if (Date.now() < featuredCarousel.suppressClickUntil) {
            e.preventDefault();
            return;
          }
          const idx = Number(itemBtn.dataset.homeItemIdx);
          const item = state.allItemsByGlobalIndex.get(idx);
          if (item) {
            openDetailModal(item);
          }
          return;
        }
        const quickBtn = e.target.closest('[data-home-quick]');
        if (quickBtn) {
          const val = quickBtn.dataset.homeQuick || '';
          state.searchQuery = '';
          els.itemSearchInput.value = '';
          els.clearSearchBtn.classList.add('hidden');
          state.visibleLimit = PAGE_SIZE;
          if (isGroupTab(val)) {
            switchTab(val);
          } else {
            switchTab('ALL');
            if (val) {
              state.quickFilter = val;
              renderQuickFilters();
              applyFiltersAndRender();
            }
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        const jumpBtn = e.target.closest('[data-jump-tab]');
        if (jumpBtn) {
          const jumpTab = jumpBtn.dataset.jumpTab;
          const targetId = jumpBtn.dataset.jumpTarget;
          if (jumpTab === 'ALL') {
            state.lastModTab = 'ALL';
            state.searchQuery = '';
            els.itemSearchInput.value = '';
            els.clearSearchBtn.classList.add('hidden');
          }
          const jumpHash =
            (jumpTab === 'TIPS' || jumpTab === 'FAQ') && targetId ? `#${targetId}` : undefined;
          switchTab(jumpTab, jumpHash ? { hashOverride: jumpHash } : {});
          if (jumpTab === 'TIPS' && targetId) {
            scrollToTipsTarget(targetId);
          } else if (jumpTab === 'FAQ' && targetId) {
            scrollToFaqTarget(targetId);
          } else if (targetId) {
            const targetEl = document.getElementById(targetId);
            if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            else window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
      });
    }

    els.tabList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tab-id]');
      if (!btn) return;
      const tabId = btn.dataset.tabId;
      if (tabId === 'SEARCH') {
        state.lastModTab = 'ALL';
        state.searchQuery = '';
        els.itemSearchInput.value = '';
        els.clearSearchBtn.classList.add('hidden');
        state.quickFilter = '';
        state.visibleLimit = PAGE_SIZE;
        switchTab('ALL');
        return;
      }
      switchTab(tabId);
    });

    els.modSelect.addEventListener('change', (e) => {
      switchTab(e.target.value);
    });

    if (els.modSelectBtn && els.modDropdownMenu && els.modDropdown) {
      els.modSelectBtn.addEventListener('click', () => {
        if (els.modDropdownMenu.classList.contains('hidden')) {
          openModDropdown();
        } else {
          closeModDropdown();
        }
      });

      els.modSelectBtn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModDropdown();
          const first = els.modDropdownMenu.querySelector('.mod-option-btn.active') || els.modDropdownMenu.querySelector('.mod-option-btn');
          if (first) first.focus();
        } else if (e.key === 'Escape') {
          closeModDropdown();
        }
      });

      els.modDropdownMenu.addEventListener('click', (e) => {
        const opt = e.target.closest('.mod-option-btn');
        if (!opt) return;
        const val = opt.dataset.modValue;
        closeModDropdown(true);
        if (val) switchTab(val);
      });

      els.modDropdownMenu.addEventListener('keydown', (e) => {
        const opts = Array.from(els.modDropdownMenu.querySelectorAll('.mod-option-btn'));
        const idx = opts.indexOf(document.activeElement);
        if (e.key === 'Escape') {
          e.preventDefault();
          closeModDropdown(true);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          const next = opts[(idx + 1) % opts.length];
          if (next) next.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = opts[(idx - 1 + opts.length) % opts.length];
          if (prev) prev.focus();
        } else if (e.key === 'Home') {
          e.preventDefault();
          if (opts[0]) opts[0].focus();
        } else if (e.key === 'End') {
          e.preventDefault();
          if (opts[opts.length - 1]) opts[opts.length - 1].focus();
        }
      });

      document.addEventListener('click', (e) => {
        if (!els.modDropdown.contains(e.target)) {
          closeModDropdown();
        }
      });
    }

    els.resetModBtn.addEventListener('click', () => {
      switchTab('ALL');
    });

    els.quickFilterBar.addEventListener('click', (e) => {
      const jumpChip = e.target.closest('[data-jump-tab]');
      if (jumpChip) {
        switchTab(jumpChip.dataset.jumpTab);
        return;
      }
      const chip = e.target.closest('[data-quick]');
      if (!chip) return;
      state.quickFilter = chip.dataset.quick;
      state.visibleLimit = PAGE_SIZE;
      renderQuickFilters();
      applyFiltersAndRender();
    });

    let searchDebounceTimer = null;
    let isSearchComposing = false;

    const runSearchNow = (val) => {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = null;
      state.searchQuery = val;
      state.visibleLimit = PAGE_SIZE;
      applyFiltersAndRender();
    };

    els.itemSearchInput.addEventListener('compositionstart', () => {
      isSearchComposing = true;
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = null;
    });

    els.itemSearchInput.addEventListener('compositionend', (e) => {
      isSearchComposing = false;
      runSearchNow(e.target.value);
    });

    els.itemSearchInput.addEventListener('input', (e) => {
      const val = e.target.value;
      els.clearSearchBtn.classList.toggle('hidden', !val);
      if (isSearchComposing || e.isComposing) return;
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        runSearchNow(val);
      }, 150);
    });

    els.clearSearchBtn.addEventListener('click', () => {
      els.itemSearchInput.value = '';
      els.itemSearchInput.focus();
      runSearchNow('');
    });

    els.resetFiltersBtn.addEventListener('click', resetItemFilters);
    els.emptyResetBtn.addEventListener('click', resetItemFilters);

    els.loadMoreBtn.addEventListener('click', () => {
      state.visibleLimit += PAGE_SIZE;
      renderItemsList();
    });

    els.showAllBtn.addEventListener('click', () => {
      state.visibleLimit = state.filteredItems.length;
      renderItemsList();
    });

    els.itemsContainer.addEventListener('click', (e) => {
      const pinBtn = e.target.closest('[data-pin-key]');
      if (pinBtn) {
        e.stopPropagation();
        togglePinByKey(pinBtn.dataset.pinKey);
        return;
      }
      const copyBtn = e.target.closest('[data-copy]');
      if (copyBtn) {
        e.stopPropagation();
        copyText(copyBtn.dataset.copy);
        return;
      }
      const target = e.target.closest('[data-global-index]');
      if (!target) return;
      const gIdx = Number(target.dataset.globalIndex);
      const item = state.allItemsByGlobalIndex.get(gIdx);
      if (item) openDetailModal(item);
    });

    els.itemsContainer.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (e.target.closest('button')) return;
      const card = e.target.closest('.item-card[data-global-index]');
      if (!card) return;
      e.preventDefault();
      const item = state.allItemsByGlobalIndex.get(Number(card.dataset.globalIndex));
      if (item) openDetailModal(item);
    });

    if (els.themeToggleBtn) {
      els.themeToggleBtn.addEventListener('click', toggleTheme);
    }

    els.modSearchInput.addEventListener('input', (e) => {
      state.modSearchQuery = e.target.value;
      renderInstalledMods();
    });

    if (els.modTypeFilterBar) {
      els.modTypeFilterBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-mod-type]');
        if (!btn) return;
        const nextType = btn.dataset.modType || '';
        state.modTypeFilter = state.modTypeFilter === nextType && nextType !== '' ? '' : nextType;
        renderInstalledMods();
      });
    }

    els.modsGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-jump-tab]');
      if (!btn) return;
      switchTab(btn.dataset.jumpTab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    els.copyEnBtn.addEventListener('click', () => {
      copyText(els.copyEnBtn.dataset.copy);
    });

    els.subCopyEnBtn.addEventListener('click', () => {
      copyText(els.subCopyEnBtn.dataset.copy);
    });

    els.sub2CopyEnBtn.addEventListener('click', () => {
      copyText(els.sub2CopyEnBtn.dataset.copy);
    });

    els.shareItemBtn.addEventListener('click', () => {
      if (!state.mainItem) return;
      copyText(buildShareUrl(state.mainItem), 'このアイテムの共有URLをコピーしました');
    });

    els.subShareItemBtn.addEventListener('click', () => {
      if (!state.sub1Item) return;
      copyText(buildShareUrl(state.sub1Item), 'サブ画面①の共有URLをコピーしました');
    });

    els.sub2ShareItemBtn.addEventListener('click', () => {
      if (state.sub2Stack.length === 0) return;
      const item = state.sub2Stack[state.sub2Stack.length - 1];
      copyText(buildShareUrl(item), 'サブ画面②の共有URLをコピーしました');
    });

    if (els.pinItemBtn) {
      els.pinItemBtn.addEventListener('click', () => {
        if (!state.mainItem) return;
        togglePinByKey(getItemKey(state.mainItem));
      });
    }

    if (els.subPinItemBtn) {
      els.subPinItemBtn.addEventListener('click', () => {
        if (!state.sub1Item) return;
        togglePinByKey(getItemKey(state.sub1Item));
      });
    }

    if (els.sub2PinItemBtn) {
      els.sub2PinItemBtn.addEventListener('click', () => {
        if (state.sub2Stack.length === 0) return;
        const item = state.sub2Stack[state.sub2Stack.length - 1];
        togglePinByKey(getItemKey(item));
      });
    }

    // Open Sub1 from Main
    els.modalBody.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-sub]');
      if (!btn) return;
      const item = state.allItemsByGlobalIndex.get(Number(btn.dataset.openSub));
      if (item) openSub1(item);
    });

    // Open Sub2 from Sub1 (keeping Main & Sub1 open!)
    els.subModalBody.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-sub]');
      if (!btn) return;
      const item = state.allItemsByGlobalIndex.get(Number(btn.dataset.openSub));
      if (item) openSub2(item, false);
    });

    // Navigate deeper inside Sub2 (with history stack)
    els.sub2ModalBody.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-sub]');
      if (!btn) return;
      const item = state.allItemsByGlobalIndex.get(Number(btn.dataset.openSub));
      if (item) openSub2(item, true);
    });

    if (els.subBackBtn) {
      els.subBackBtn.addEventListener('click', closeSub1);
    }

    els.sub2BackBtn.addEventListener('click', () => {
      if (state.sub2Stack.length > 1) {
        state.sub2Stack.pop();
        renderSubPanels();
      } else {
        closeSub2();
      }
    });

    els.subCloseBtn.addEventListener('click', () => {
      if (window.innerWidth <= 720) closeDetailModal();
      else closeSub1();
    });
    els.sub2CloseBtn.addEventListener('click', () => {
      if (window.innerWidth <= 720) closeDetailModal();
      else closeSub2();
    });
    els.modalCloseBtn.addEventListener('click', closeDetailModal);
    els.detailModal.addEventListener('click', (e) => {
      if (e.target === els.detailModal || e.target === els.modalStage) {
        closeDetailModal();
      }
    });

    const bindModalIconZoom = (wrapEl, getItem) => {
      if (!wrapEl) return;
      wrapEl.addEventListener('click', () => {
        if (!wrapEl.classList.contains('is-zoomable')) return;
        openImageLightbox(getItem());
      });
      wrapEl.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && wrapEl.classList.contains('is-zoomable')) {
          e.preventDefault();
          openImageLightbox(getItem());
        }
      });
    };
    bindModalIconZoom(els.modalIconWrap, () => state.mainItem);
    bindModalIconZoom(els.subIconWrap, () => state.sub1Item);
    bindModalIconZoom(els.sub2IconWrap, () =>
      state.sub2Stack.length > 0 ? state.sub2Stack[state.sub2Stack.length - 1] : null
    );

    if (els.imageLightboxCloseBtn) {
      els.imageLightboxCloseBtn.addEventListener('click', closeImageLightbox);
    }
    if (els.imageLightbox) {
      els.imageLightbox.addEventListener('click', (e) => {
        if (e.target === els.imageLightbox || e.target === els.imageLightboxImg) {
          closeImageLightbox();
        }
      });
    }

    if (els.shareTipsBtn) {
      els.shareTipsBtn.addEventListener('click', () => {
        const guideUrl = `${window.location.origin}${window.location.pathname}#guide`;
        copyText(guideUrl, '初心者設定・便利技ページのURLをコピーしました');
      });
    }

    if (els.tipsDeviceBar && els.tipsContent) {
      els.tipsDeviceBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-device]');
        if (!btn) return;
        applyTipsDevice(btn.dataset.device || 'all', true, true);
      });
    }

    if (els.tipsSection) {
      els.tipsSection.addEventListener('click', (e) => {
        const copyBtn = e.target.closest('[data-tips-copy]');
        if (copyBtn) {
          if (copyBtn.closest('summary')) {
            e.preventDefault();
            e.stopPropagation();
          }
          copyText(copyBtn.dataset.tipsCopy);
          return;
        }
        const searchJumpBtn = e.target.closest('[data-search-jump]');
        if (searchJumpBtn) {
          const query = (searchJumpBtn.dataset.searchJump || '').trim();
          state.quickFilter = '';
          state.searchQuery = query;
          els.itemSearchInput.value = query;
          state.visibleLimit = PAGE_SIZE;
          switchTab('ALL');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          showToast(`「${query}」で検索しました`);
          return;
        }
        const jumpBtn = e.target.closest('[data-jump-tab]');
        if (jumpBtn) {
          const jumpTab = jumpBtn.dataset.jumpTab;
          const targetId = jumpBtn.dataset.jumpTarget;
          if (jumpTab === 'ALL') {
            state.lastModTab = 'ALL';
            state.searchQuery = '';
            els.itemSearchInput.value = '';
            els.clearSearchBtn.classList.add('hidden');
          }
          const jumpHash =
            (jumpTab === 'TIPS' || jumpTab === 'FAQ') && targetId ? `#${targetId}` : undefined;
          switchTab(jumpTab, jumpHash ? { hashOverride: jumpHash } : {});
          if (jumpTab === 'TIPS' && targetId) {
            scrollToTipsTarget(targetId);
          } else if (jumpTab === 'FAQ' && targetId) {
            scrollToFaqTarget(targetId);
          } else if (targetId) {
            const targetEl = document.getElementById(targetId);
            if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            else window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          return;
        }
        const tocLink = e.target.closest('.tips-toc a[href^="#"]');
        if (tocLink) {
          const targetId = tocLink.getAttribute('href').slice(1);
          if (targetId && document.getElementById(targetId)) {
            e.preventDefault();
            const targetHash = `#${targetId}`;
            if (window.location.hash !== targetHash) {
              history.pushState({ page: 'TIPS', hash: targetHash }, '', buildRouteUrl(targetHash));
            }
            scrollToTipsTarget(targetId);
          }
          return;
        }
        const guideImg = e.target.closest('img.tips-guide-img');
        if (guideImg) {
          openGuideImageLightbox(guideImg);
        }
      });
    }

    if (els.shareFaqBtn) {
      els.shareFaqBtn.addEventListener('click', () => {
        const faqUrl = `${window.location.origin}${window.location.pathname}#faq`;
        copyText(faqUrl, 'よくある質問（Q&A）ページのURLをコピーしました');
      });
    }

    if (els.faqSection) {
      els.faqSection.addEventListener('click', (e) => {
        const guideImg = e.target.closest('img.tips-guide-img');
        if (guideImg) {
          openGuideImageLightbox(guideImg);
          return;
        }
        const copyBtn = e.target.closest('[data-tips-copy]');
        if (copyBtn) {
          copyText(copyBtn.dataset.tipsCopy);
          return;
        }
        const jumpBtn = e.target.closest('[data-jump-tab]');
        if (jumpBtn) {
          const jumpTab = jumpBtn.dataset.jumpTab;
          const targetId = jumpBtn.dataset.jumpTarget;
          const jumpHash =
            (jumpTab === 'TIPS' || jumpTab === 'FAQ') && targetId ? `#${targetId}` : undefined;
          switchTab(jumpTab, jumpHash ? { hashOverride: jumpHash } : {});
          if (jumpTab === 'TIPS' && targetId) {
            scrollToTipsTarget(targetId);
          } else if (targetId) {
            const targetEl = document.getElementById(targetId);
            if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            else window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
      });
    }

    if (els.faqSearchInput && els.faqList) {
      els.faqSearchInput.addEventListener('input', applyFaqFilter);
      els.faqSearchInput.addEventListener('search', applyFaqFilter);
    }

    if (els.scrollTopBtn) {
      els.scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    window.addEventListener('scroll', updateScrollTopButton, { passive: true });

    window.addEventListener('hashchange', () => {
      if (state.data && !isRestoringHistory) openItemFromHash();
    });

    window.addEventListener('popstate', () => {
      if (!state.data) return;
      isRestoringHistory = true;
      try {
        if (window.innerWidth <= 720 && !els.detailModal.classList.contains('hidden')) {
          if (state.sub2Stack.length > 1) {
            state.sub2Stack.pop();
            renderSubPanels();
            return;
          }
          if (state.sub2Stack.length === 1) {
            closeSub2();
            return;
          }
          if (state.sub1Item) {
            closeSub1();
            return;
          }
        }
        openItemFromHash();
      } finally {
        isRestoringHistory = false;
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && els.imageLightbox && !els.imageLightbox.classList.contains('hidden')) {
        closeImageLightbox();
        return;
      }
      if (e.key === 'Escape' && !els.detailModal.classList.contains('hidden')) {
        if (state.sub2Stack.length > 0) {
          closeSub2();
        } else if (state.sub1Item) {
          closeSub1();
        } else {
          closeDetailModal();
        }
      } else if (
        e.key === '/' &&
        document.activeElement.tagName !== 'INPUT' &&
        document.activeElement.tagName !== 'TEXTAREA' &&
        els.detailModal.classList.contains('hidden')
      ) {
        e.preventDefault();
        if (state.activeTab === 'HOME' && els.homeSearchInput) {
          els.homeSearchInput.focus();
        } else if (state.activeTab === 'INSTALLED') {
          els.modSearchInput.focus();
        } else if (state.activeTab === 'FAQ' && els.faqSearchInput) {
          els.faqSearchInput.focus();
        } else {
          if (state.activeTab === 'TIPS' || state.activeTab === 'RULES') {
            switchTab('ALL');
          }
          els.itemSearchInput.focus();
        }
      }
    });
  }

  function addLookup(map, rawKey, item) {
    const k = normalizeKey(rawKey);
    if (!k) return;
    if (!map.has(k)) map.set(k, []);
    const arr = map.get(k);
    if (!arr.includes(item)) arr.push(item);
  }

  function enhanceStaticControlIcons() {
    const roots = [els.tipsSection, els.faqSection].filter(Boolean);
    for (const root of roots) {
      root.querySelectorAll('[data-mouse]').forEach((el) => {
        const kind = el.dataset.mouse;
        if (kind === 'left' || kind === 'right' || kind === 'wheel') {
          el.outerHTML = ctrlMouseHtml(kind);
        }
      });
      root.querySelectorAll('.ps-btn').forEach((el) => {
        const txt = (el.textContent || '').trim();
        let html = '';
        if (txt === '△') html = ctrlPsBtnHtml('triangle');
        else if (txt === '○') html = ctrlPsBtnHtml('circle');
        else if (txt === '□') html = ctrlPsBtnHtml('square');
        else if (txt === '×') html = ctrlPsBtnHtml('cross');
        else if (txt === 'L1' || txt === 'R1') html = ctrlPsBtnHtml(txt);
        else if (txt === 'L2' || txt === 'R2') html = ctrlPsBtnHtml(txt);
        else if (txt === 'L3' || txt === 'R3') html = ctrlPsBtnHtml(txt);
        if (html) el.outerHTML = html;
      });
      root.querySelectorAll('.xb-btn').forEach((el) => {
        const txt = (el.textContent || '').trim();
        let html = '';
        if (txt === 'A' || txt === 'B' || txt === 'X' || txt === 'Y') html = ctrlXbBtnHtml(txt);
        else if (txt === 'LB' || txt === 'RB') html = ctrlXbBtnHtml(txt);
        else if (txt === 'LT' || txt === 'RT') html = ctrlXbBtnHtml(txt);
        else if (txt === 'LS' || txt === 'RS') html = ctrlXbBtnHtml(txt);
        if (html) el.outerHTML = html;
      });
    }
  }

  async function init() {
    enhanceStaticControlIcons();
    updateThemeButton();
    loadUserCollections();
    loadUserPreferences();
    updateScrollTopButton();
    bindEvents();
    try {
      const cacheBust = `?v=${Date.now()}`;
      const [modsRes, iconsRes] = await Promise.all([
        fetch(`data/mods.json${cacheBust}`, { cache: 'no-store' }),
        fetch(`data/icons.json${cacheBust}`, { cache: 'no-store' }).catch(() => null),
      ]);

      if (!modsRes.ok) {
        throw new Error(`データの読み込みに失敗しました (HTTP ${modsRes.status})`);
      }

      const data = await modsRes.json();
      const icons = iconsRes && iconsRes.ok ? await iconsRes.json() : {};

      const EXCLUDED_MODS = new Set([
        'Pulse Arcana - Roleplay Classes and Magic Mod',
        'ASACD',
        'Fall Damage Shield',
        'Der Dino Finder',
        'Shiba Inu Companion',
        'The New Legion QoL',
        'KillCam',
        'MuchStuffPack',
        "Wall'n'Floor Decor",
        'Hatzegopteryx Kukulkan',
      ]);
      data.installedMods = (data.installedMods || []).filter((mod) => !EXCLUDED_MODS.has(mod.name));
      data.modSheets = (data.modSheets || []).filter(
        (sheet) => !EXCLUDED_MODS.has(sheet.name) && !EXCLUDED_MODS.has(sheet.id)
      );

      const HIDDEN_PUBLIC_ASSETS = new Set([
        'primalitem_admintool',
        'primalitemstructure_wafabox',
        'primalitemconsumable_shibainucompanionconversiontreat',
        'brachyura',
        'primalitemcostume_bonehatzeg',
        'primalitemcostume_ghosthatzeg',
        'primalitemstructureskin_woodborn_30_petdisplay_fairy',
        'primalitemstructureskin_woodborn_31_petdisplay_birch',
        'primalitemstructureskin_woodborn_32_petdisplay_oldtree',
        'primalitemstructureskin_copypaste',
      ]);
      const USAGE_TYPE_VALUES = new Set([
        '実用（機能あり）',
        '装飾・観賞用',
        '見た目変更（スキン）',
        '生物・繁殖',
      ]);

      // Hide template-only serverRules until real server values are filled in
      if (Array.isArray(data.serverRules)) {
        const hasOnlyTemplates = data.serverRules.every(
          (r) => !r.value || /[（(](ここに|例：)/.test(r.value) || r.category === '初心者向け案内' || r.category === 'プレイ上のルール'
        );
        if (hasOnlyTemplates && data.serverRules.some((r) => /[（(](ここに|例：)/.test(r.value || ''))) {
          data.serverRules = [];
        }
      }

      const allMap = new Map();
      const byKey = new Map();
      const byEn = new Map();
      const byJa = new Map();
      let gIdx = 0;

      for (const sheet of data.modSheets || []) {
        const sType = sheet.sheetType || 'item';
        sheet.items = (sheet.items || []).filter((item) => {
          const an = (item.assetName || '').trim().toLowerCase();
          return !HIDDEN_PUBLIC_ASSETS.has(an);
        });
        sheet.itemCount = sheet.items.length;

        for (const item of sheet.items) {
          item._modId = sheet.id;
          item._modName = sheet.name;
          item._sheetType = sType;
          // Recover usageType if GAS mapped 用途タイプ into specialAbility
          if (!item.usageType && item.specialAbility && USAGE_TYPE_VALUES.has(item.specialAbility)) {
            item.usageType = item.specialAbility;
            item.specialAbility = '';
          }
          item._itemType = determineItemType(item, sType);
          if (!item.usageType) {
            if (item._itemType === 'creature') item.usageType = '生物・繁殖';
            else if (item._itemType === 'cosmetic') item.usageType = '見た目変更（スキン）';
          }
          if (item._itemType === 'item' && item.specialAbility) {
            if (!item.craftStation) {
              const mStation = item.specialAbility.match(/【作る場所】([^\n]+)/);
              if (mStation) item.craftStation = mStation[1].trim();
            }
            if (!item.materials) {
              const mMat = item.specialAbility.match(/【必要素材】([^\n]+)/);
              if (mMat) item.materials = mMat[1].trim();
            }
            if (!item.obtainMethod) {
              const mObt = item.specialAbility.match(/【(?:解放レベル・入手方法|入手方法|解放レベル・必要EP)】([^\n]+)/);
              if (mObt) item.obtainMethod = mObt[1].trim();
            }
          }
          item._isVanillaRef =
            !item.assetName && VANILLA_REF_EN_NAMES.has((item.enName || '').trim().toLowerCase());
          item._globalIndex = gIdx++;
          item._searchBlob = normalizeText(
            [
              item.jaName,
              item.enName,
              item.description,
              item.category,
              item.usageType,
              item.obtainMethod,
              item.dinoName,
              item.craftStation,
              item.toolUsed,
              item.harvestSource,
              item.materials,
              item.tamingMethod,
              item.favoriteFood,
              item.habitat,
              item.saddleRide,
              item.specialAbility,
              item.applyTarget,
              item.applyMethod,
              item.enOriginal,
              sheet.name,
            ].join(' ')
          );
          allMap.set(item._globalIndex, item);
          byKey.set(getItemKey(item), item);

          if (!item._isVanillaRef) {
            if (item.enName) addLookup(byEn, item.enName, item);
            if (item.jaName) {
              addLookup(byJa, item.jaName, item);
              const m = item.jaName.match(/^(.+?)\s*[（(]([^）)]+)[）)]$/);
              if (m) {
                addLookup(byJa, m[1], item);
                addLookup(byEn, m[2], item);
              }
            }
          }
        }
      }

      state.data = data;
      state.icons = icons;
      state.allItemsByGlobalIndex = allMap;
      state.itemByKey = byKey;
      state.lookupByEn = byEn;
      state.lookupByJa = byJa;

      // Build reverse-lookup maps: station/source -> produced items, material -> items using it
      const producedBy = new Map();
      const usedIn = new Map();
      const pushUnique = (map, targetId, srcItem) => {
        if (!map.has(targetId)) map.set(targetId, []);
        const arr = map.get(targetId);
        if (!arr.includes(srcItem)) arr.push(srcItem);
      };

      for (const item of allMap.values()) {
        for (const srcText of [item.craftStation, item.harvestSource]) {
          if (!srcText) continue;
          for (const seg of splitRespectingParens(srcText)) {
            const station = findReferencedModItem(seg, item._modId, item._globalIndex);
            if (station) pushUnique(producedBy, station._globalIndex, item);
          }
        }
        if (item.materials) {
          for (const seg of splitRespectingParens(item.materials)) {
            const mat = findReferencedModItem(seg, item._modId, item._globalIndex);
            if (mat) pushUnique(usedIn, mat._globalIndex, item);
          }
        }
      }

      state.producedByMap = producedBy;
      state.usedInMap = usedIn;

      const modCount = (data.installedMods || []).length;
      const itemCount = allMap.size;
      const statsLabel = `導入MOD ${modCount}件 / 収録 ${itemCount}件`;
      const updatedLabel = formatDate(data.updatedAt);
      els.statBadge.textContent = statsLabel;
      els.updatedBadge.textContent = updatedLabel;
      if (els.homeHeroStats) {
        els.homeHeroStats.textContent = statsLabel;
      }
      if (els.homeHeroUpdated) {
        els.homeHeroUpdated.textContent = updatedLabel;
      }
      if (els.homeStatsSummary) {
        els.homeStatsSummary.textContent = statsLabel;
      }
      if (els.homeRulesJumpBtn) {
        els.homeRulesJumpBtn.classList.toggle('hidden', (data.serverRules || []).length === 0);
      }

      buildTabs();
      buildModSelector();
      renderHomeVisuals();
      switchTab('HOME', { skipHistory: true });
      openItemFromHash();
      history.replaceState({ page: state.activeTab }, '', window.location.href);
      historyInitialized = true;
    } catch (err) {
      els.statBadge.textContent = '読み込みエラー';
      els.itemsContainer.innerHTML = `<div class="empty-state"><p class="empty-title">データを読み込めませんでした</p><p class="empty-desc">${escapeHtml(err.message)}</p></div>`;
    }
  }

  init();
})();
