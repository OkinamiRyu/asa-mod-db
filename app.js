(() => {
  'use strict';

  const PAGE_SIZE = 80;
  const THEME_STORAGE_KEY = 'asa_mod_db_theme_v2';
  const PIN_STORAGE_KEY = 'asa_mod_db_pins';
  const RECENT_STORAGE_KEY = 'asa_mod_db_recent';
  const VIEW_MODE_STORAGE_KEY = 'asa_mod_db_view_mode';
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
    item: { icon: '📦', label: 'アイテム・便利ツールMOD' },
    creature: { icon: '🦖', label: '生物追加MOD' },
    cosmetic: { icon: '✨', label: 'スキン・コスチュームMOD' },
  };
  const MOD_GROUP_ORDER = ['item', 'creature', 'cosmetic'];
  const NON_CREATURE_CAT_RE =
    /(調理設備|制作設備|保存|保冷|保管|容器|樽|作業台|設備|菜園|農園|農業|漁網|建材|建築|構造物|設置物|家具|収納|彫像|置物|装飾|サドル|道具|ツール|武器|盾|防具|装備|弾薬|矢|ボルト|アタッチメント|罠|捕獲|消耗品|消費アイテム|料理|食料|食品|飲料|水筒|薬|医療|包帯|抗毒素|エサ|餌|ベリー|野菜|果物|農作物|種|卵|有精卵|受精卵|素材|資源|中間素材|トロフィー|レシピ|ノート|地図|アイテム)/;

  const state = {
    data: null,
    icons: {},
    activeTab: '', // 'ALL' | 'INSTALLED' | 'GROUP:<type>' | 'MODTYPE:<type>:<modId>' | <modSheet.id>
    searchQuery: '',
    category: '',
    filter2: '',
    filter3: '',
    quickFilter: '', // '' | 'stations' | 'item' | 'creature' | 'cosmetic' | 'pinned' | 'recent'
    mobileFiltersOpen: false,
    sortBy: 'index',
    viewMode: 'card', // 'card' | 'table'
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
  };

  let isRestoringHistory = false;
  let historyInitialized = false;

  const els = {
    brandHomeLink: document.getElementById('brandHomeLink'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    statBadge: document.getElementById('statBadge'),
    updatedBadge: document.getElementById('updatedBadge'),
    tabList: document.getElementById('tabList'),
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
    mobileFilterToggle: document.getElementById('mobileFilterToggle'),
    mobileFilterToggleText: document.getElementById('mobileFilterToggleText'),
    filterRow: document.getElementById('filterRow'),
    filterCategory: document.getElementById('filterCategory'),
    filterObtainLabel: document.getElementById('filterObtainLabel'),
    filterObtain: document.getElementById('filterObtain'),
    filterStationLabel: document.getElementById('filterStationLabel'),
    filterStation: document.getElementById('filterStation'),
    sortSelect: document.getElementById('sortSelect'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    viewCardBtn: document.getElementById('viewCardBtn'),
    viewTableBtn: document.getElementById('viewTableBtn'),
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

  function getCurrentTheme() {
    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  }

  function updateThemeButton() {
    if (!els.themeToggleBtn) return;
    const isDark = getCurrentTheme() === 'dark';
    els.themeToggleBtn.textContent = isDark ? '☀️ ライト' : '🌙 ダーク';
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

  function applyViewMode(mode, persist) {
    const validMode = mode === 'table' ? 'table' : 'card';
    state.viewMode = validMode;
    if (els.viewCardBtn) els.viewCardBtn.classList.toggle('active', validMode === 'card');
    if (els.viewTableBtn) els.viewTableBtn.classList.toggle('active', validMode === 'table');
    if (persist) {
      try {
        localStorage.setItem(VIEW_MODE_STORAGE_KEY, validMode);
      } catch {
        // Ignore storage errors
      }
    }
  }

  function applyTipsDevice(device, persist) {
    const normalized = device === 'ps5' ? 'pad' : device;
    const validDevice = normalized === 'pc' || normalized === 'pad' ? normalized : 'all';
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
  }

  function loadUserPreferences() {
    let savedViewMode = 'card';
    let savedTipsDevice = 'all';
    try {
      const vm = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
      if (vm === 'card' || vm === 'table') savedViewMode = vm;
      const td = localStorage.getItem(TIPS_DEVICE_STORAGE_KEY);
      if (td === 'ps5') savedTipsDevice = 'pad';
      else if (td === 'all' || td === 'pc' || td === 'pad') savedTipsDevice = td;
    } catch {
      // Ignore storage errors
    }
    applyViewMode(savedViewMode, false);
    applyTipsDevice(savedTipsDevice, false);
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
    btnEl.textContent = isPinned ? '★ ピン済' : '☆ ピン留め';
    btnEl.title = isPinned ? 'ピン留めを解除' : 'お気に入りにピン留め';
  }

  function syncAllPinButtons() {
    const buttons = els.itemsContainer.querySelectorAll('[data-pin-key]');
    for (const btn of buttons) {
      const isPinned = state.pinnedKeys.has(btn.dataset.pinKey);
      btn.classList.toggle('pinned', isPinned);
      btn.setAttribute('aria-pressed', String(isPinned));
      btn.textContent = isPinned ? '★' : '☆';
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
    if (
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
      if (badges.length >= 2) break;
      const val = item[field.prop];
      if (!val) continue;
      const normVal = normalizeText(val);
      const matchedTks = secondaryTokens.filter((tk) => normVal.includes(tk));
      if (matchedTks.length === 0) continue;
      const excerptHtml = extractMatchExcerpt(val, tokens);
      if (!excerptHtml) continue;
      badges.push(
        `<span class="match-hint-badge"><span class="match-hint-label">${escapeHtml(field.label)}に一致:</span><span>${excerptHtml}</span></span>`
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

  function getFilterConfig() {
    const st = getActiveSheetType();
    if (st === 'creature') {
      return {
        f2Label: 'テイム方法',
        f2Prop: 'tamingMethod',
        f3Label: '生息地・スポーン',
        f3Prop: 'habitat',
      };
    }
    if (st === 'cosmetic') {
      return {
        f2Label: '適用対象',
        f2Prop: 'applyTarget',
        f3Label: '適用方法',
        f3Prop: 'applyMethod',
      };
    }
    return {
      f2Label: '入手方法',
      f2Prop: 'obtainMethod',
      f3Label: '作る場所',
      f3Prop: 'craftStation',
    };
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
      if (textEl) textEl.textContent = `${grp.icon} ${grp.label}`;
      if (countEl) countEl.textContent = `全 ${grpItemsCount} 件`;
    } else if (modType) {
      const sheet = sheets.find((s) => s.id === modType.sheetId);
      const cnt = sheet
        ? sheet.items.filter((i) => (i._itemType || i._sheetType) === modType.key).length
        : 0;
      els.modSelectBtn.dataset.group = modType.key;
      if (textEl) textEl.textContent = sheet ? sheet.name : modType.sheetId;
      if (countEl) countEl.textContent = `${cnt}件`;
    } else if (matched) {
      const grpType = getSheetTypeOf(matched);
      els.modSelectBtn.dataset.group = grpType;
      if (textEl) textEl.textContent = matched.name;
      if (countEl) countEl.textContent = `${matched.items.length}件`;
    } else {
      els.modSelectBtn.dataset.group = 'all';
      if (textEl) textEl.textContent = 'すべてのMOD';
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
      { id: 'SEARCH', label: '🔍 アイテム検索', count: totalItems },
      { id: 'INSTALLED', label: '📋 導入中MOD一覧', count: installedCount },
      { id: 'TIPS', label: '📖 初心者設定・便利技', count: null },
      { id: 'FAQ', label: '❓ よくある質問（Q&A）', count: null },
    ];
    if (rulesCount > 0) {
      tabs.push({ id: 'RULES', label: '📜 鯖ルール・設定', count: rulesCount });
    }

    const activeTop =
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
      nativeHtml += `<optgroup label="${escapeHtml(`${grp.icon} ${grp.label}`)}">`;
      nativeHtml += `<option value="${escapeHtml(groupVal)}">${escapeHtml(`${grp.icon} ${grp.label}（すべて・全 ${grpItemCount} 件）`)}</option>`;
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
                <span class="mod-dropdown-group-icon" aria-hidden="true">${grp.icon}</span>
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
      chips.push({ id: '', label: 'すべて' });
      if (pinnedCount > 0 || state.quickFilter === 'pinned') {
        chips.push({ id: 'pinned', label: `★ ピン留め (${pinnedCount})` });
      }
      if (recentCount > 0 || state.quickFilter === 'recent') {
        chips.push({ id: 'recent', label: `🕒 最近見た (${recentCount})` });
      }
      if (practicalCount > 0) chips.push({ id: 'practical', label: `⚙ 実用のみ (${practicalCount})` });
      if (decorCount > 0) chips.push({ id: 'decor', label: `🎨 装飾・観賞用 (${decorCount})` });
      if (stationCount > 0) chips.push({ id: 'stations', label: `🛠 作業台・設備 (${stationCount})` });
      if (itemCount > 0) chips.push({ id: 'item', label: `📦 アイテム・設備 (${itemCount})` });
      if (creatureCount > 0) chips.push({ id: 'creature', label: `🦖 生物系 (${creatureCount})` });
      if (cosmeticCount > 0) chips.push({ id: 'cosmetic', label: `✨ スキン系 (${cosmeticCount})` });
    } else if (
      isSingleMixedMod ||
      stationCount > 0 ||
      (practicalCount > 0 && decorCount > 0) ||
      pinnedCount > 0 ||
      recentCount > 0 ||
      state.quickFilter === 'pinned' ||
      state.quickFilter === 'recent'
    ) {
      chips.push({ id: '', label: 'すべて' });
      if (isSingleMixedMod) {
        if (creatureCount > 0) chips.push({ id: 'creature', label: `🦖 生物のみ (${creatureCount})` });
        if (itemCount > 0) chips.push({ id: 'item', label: `📦 設備・建材・アイテム (${itemCount})` });
        if (cosmeticCount > 0) chips.push({ id: 'cosmetic', label: `✨ スキン (${cosmeticCount})` });
      }
      if (pinnedCount > 0 || state.quickFilter === 'pinned') {
        chips.push({ id: 'pinned', label: `★ ピン留め (${pinnedCount})` });
      }
      if (recentCount > 0 || state.quickFilter === 'recent') {
        chips.push({ id: 'recent', label: `🕒 最近見た (${recentCount})` });
      }
      if (practicalCount > 0 && decorCount > 0) {
        chips.push({ id: 'practical', label: `⚙ 実用のみ (${practicalCount})` });
        chips.push({ id: 'decor', label: `🎨 装飾・観賞用 (${decorCount})` });
      }
      if (stationCount > 0) {
        chips.push({ id: 'stations', label: `🛠 作業台・設備 (${stationCount})` });
      }
    }

    // 複合MODの区分表示中は、そのMOD全体へワンクリック切替できるチップを表示
    const modType = parseModTypeTab(state.activeTab);
    let jumpChipHtml = '';
    if (modType && state.data) {
      const sheet = (state.data.modSheets || []).find((s) => s.id === modType.sheetId);
      if (sheet && sheet.items.length > sourceItems.length) {
        jumpChipHtml = `<button type="button" class="quick-chip" data-jump-tab="${escapeHtml(sheet.id)}">📂 このMODのすべて（全${sheet.items.length}件）</button>`;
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
            `<button type="button" class="quick-chip ${c.id === state.quickFilter ? 'active' : ''}" data-quick="${escapeHtml(c.id)}">${escapeHtml(c.label)}</button>`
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
      msg = '💡 スキンの使い方：インベントリ画面の「コスメティック」タブから対象の建築物・収納・防具に適用できます（素材消費なしで見た目変更）。';
    } else if (st === 'creature') {
      msg = '💡 生物MODについて：野生スポーンするバイオームや特徴は、各カードをクリックした詳細画面「生息地・スポーン」で確認できます。';
    } else {
      msg = '💡 作り方のコツ：詳細画面の「英語名コピー」を押してゲーム内のエングラム検索欄に貼り付けるとすぐ見つかります。';
    }
    els.typeTipBanner.textContent = msg;
    els.typeTipBanner.classList.remove('hidden');
  }

  function updateMobileFilterToggle() {
    const activeCount = [state.category, state.filter2, state.filter3].filter(Boolean).length;
    const arrow = state.mobileFiltersOpen ? '▲' : '▼';
    const badge = activeCount > 0 ? `（${activeCount}件適用中）` : '';
    els.mobileFilterToggleText.textContent = `詳細絞り込み・並び替え${badge} ${arrow}`;
    els.mobileFilterToggle.setAttribute('aria-expanded', String(state.mobileFiltersOpen));
    els.filterRow.classList.toggle('mobile-open', state.mobileFiltersOpen);
  }

  function populateSelect(selectEl, values, currentValue) {
    const counts = new Map();
    for (const v of values) {
      if (!v) continue;
      counts.set(v, (counts.get(v) || 0) + 1);
    }
    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ja'));
    selectEl.innerHTML =
      '<option value="">すべて</option>' +
      sorted
        .map(([val, cnt]) => `<option value="${escapeHtml(val)}">${escapeHtml(val)} (${cnt})</option>`)
        .join('');
    if (currentValue && counts.has(currentValue)) {
      selectEl.value = currentValue;
    } else {
      selectEl.value = '';
    }
  }

  function getFilterValue(item, prop) {
    const raw = (item && item[prop] ? String(item[prop]) : '').trim();
    if (!raw) return '';
    if (prop === 'tamingMethod') {
      const firstLine =
        raw
          .split('\n')
          .map((l) => l.trim())
          .find((l) => l && !l.startsWith('【')) || raw.split('\n')[0].trim();
      if (/手渡しテイムまたは昏睡テイム|手渡し.*昏睡/.test(firstLine)) return '手渡し・昏睡両対応';
      if (/拾い上げテイム/.test(firstLine)) return '拾い上げテイム';
      if (/手渡しテイム/.test(firstLine)) return '手渡しテイム';
      if (/昏睡テイム/.test(firstLine)) return '昏睡テイム';
      if (/テイム不可/.test(firstLine)) return 'テイム不可';
      const cleaned = firstLine.replace(/[（(][^）)]*[）)]/g, '').trim() || firstLine;
      return cleaned.length > 24 ? `${cleaned.slice(0, 23)}…` : cleaned;
    }
    if (prop === 'obtainMethod') {
      if (/^エングラム/.test(raw) || /エングラム解放/.test(raw)) return 'エングラム解放';
      if (/エングラム不要/.test(raw)) return 'エングラム不要';
      if (/作成不要/.test(raw)) return '作成不要';
      if (/討伐ドロップ/.test(raw)) return '討伐ドロップ';
      const cleaned = raw.replace(/[（(][^）)]*[）)]/g, '').trim() || raw;
      return cleaned.length > 24 ? `${cleaned.slice(0, 23)}…` : cleaned;
    }
    if (
      prop === 'habitat' ||
      prop === 'craftStation' ||
      prop === 'applyTarget' ||
      prop === 'applyMethod'
    ) {
      const firstLine = raw.split('\n')[0].trim();
      const cleaned = firstLine.replace(/[（(][^）)]*[）)]/g, '').trim() || firstLine;
      return cleaned.length > 28 ? `${cleaned.slice(0, 27)}…` : cleaned;
    }
    return raw;
  }

  function rebuildFilterOptions() {
    const items = getActiveSourceItems();
    const cfg = getFilterConfig();

    els.filterObtainLabel.textContent = cfg.f2Label;
    els.filterStationLabel.textContent = cfg.f3Label;

    populateSelect(
      els.filterCategory,
      items.map((i) => i.category),
      state.category
    );
    state.category = els.filterCategory.value;

    populateSelect(
      els.filterObtain,
      items.map((i) => getFilterValue(i, cfg.f2Prop)),
      state.filter2
    );
    state.filter2 = els.filterObtain.value;

    populateSelect(
      els.filterStation,
      items.map((i) => getFilterValue(i, cfg.f3Prop)),
      state.filter3
    );
    state.filter3 = els.filterStation.value;
  }

  function applyFiltersAndRender() {
    const sourceItems = getActiveSourceItems();
    const cfg = getFilterConfig();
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
      if (state.category && item.category !== state.category) return false;
      if (state.filter2 && getFilterValue(item, cfg.f2Prop) !== state.filter2) return false;
      if (state.filter3 && getFilterValue(item, cfg.f3Prop) !== state.filter3) return false;
      if (tokens.length > 0) {
        for (const tk of tokens) {
          if (!item._searchBlob.includes(tk)) return false;
        }
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      switch (state.sortBy) {
        case 'jaName':
          return (a.jaName || a.enName).localeCompare(b.jaName || b.enName, 'ja');
        case 'enName':
          return (a.enName || '').localeCompare(b.enName || '', 'en');
        case 'category':
          return (a.category || 'ん').localeCompare(b.category || 'ん', 'ja') || a.index - b.index;
        default:
          if (state.quickFilter === 'recent') {
            return (recentOrder.get(getItemKey(a)) ?? 9999) - (recentOrder.get(getItemKey(b)) ?? 9999);
          }
          return a._globalIndex - b._globalIndex;
      }
    });

    state.filteredItems = list;

    const hasActiveFilter = Boolean(
      state.searchQuery.trim() || state.category || state.filter2 || state.filter3 || state.quickFilter
    );
    els.resetFiltersBtn.classList.toggle('hidden', !hasActiveFilter);
    els.clearSearchBtn.classList.toggle('hidden', !state.searchQuery);
    updateMobileFilterToggle();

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
        badge: '🚫 作成不可',
        title: '作成不可（アイランド環境）',
        reason: '他マップ限定素材が必要なため、アイランド環境では作成できません。',
      };
    }
    if (/(Extinction区分|Scorched Earth区分)/.test(blob) && /未解放|アイランドでは通常/.test(blob)) {
      return {
        badge: '🚫 作成不可（他マップ区分）',
        title: '作成不可（他マップ区分エングラム）',
        reason: '他マップ区分のエングラムのため、アイランド環境では未解放・作成不可となる場合があります。',
      };
    }
    if (/クラフト用エングラムなし|クラフト不可/.test(blob)) {
      return {
        badge: '🚫 作成不可',
        title: '作成不可（クラフト非対応）',
        reason: 'クラフト用エングラムがないため、通常クラフトでは作成できません。',
      };
    }
    if (/(討伐ドロップ|インベントリ内で入手)/.test(item.obtainMethod || '') && !/エングラム|作成/.test(item.obtainMethod || '')) {
      return {
        badge: '🚫 作成不可（ドロップ等）',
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
    const sheetType = getActiveSheetType();
    const tokens = normalizeText(state.searchQuery)
      .split(/\s+/)
      .filter(Boolean);

    if (state.viewMode === 'card') {
      els.itemsContainer.className = 'items-grid';
      els.itemsContainer.innerHTML = shown
        .map((item) => {
          const itemKey = getItemKey(item);
          const isPinned = state.pinnedKeys.has(itemKey);
          const uncraftable = getUncraftableInfo(item);
          const tags = [];
          if (item._isVanillaRef) {
            tags.push('<span class="tag tag-vanilla">バニラ基本素材</span>');
          } else if (showModBadge) {
            tags.push(`<span class="tag tag-mod">${escapeHtml(item._modName)}</span>`);
          }
          if (uncraftable) {
            tags.push(`<span class="tag tag-uncraftable" title="${escapeHtml(uncraftable.reason)}">${escapeHtml(uncraftable.badge)}</span>`);
          }
          if (item.usageType === '実用（機能あり）') {
            tags.push('<span class="tag tag-practical">⚙ 実用</span>');
          } else if (item.usageType === '装飾・観賞用') {
            tags.push('<span class="tag tag-decor">🎨 装飾・観賞用</span>');
          }
          const formatCardTag = (txt) => {
            if (!txt) return '';
            const stripped = txt.replace(/[（(][^）)]*[）)]/g, '').trim() || txt.trim();
            return stripped.length > 28 ? `${stripped.slice(0, 27)}…` : stripped;
          };
          if (item.category) tags.push(`<span class="tag tag-cat">${escapeHtml(item.category)}</span>`);
          if (item.craftStation) tags.push(`<span class="tag tag-station">${escapeHtml(formatCardTag(item.craftStation))}</span>`);
          if (item.applyTarget) tags.push(`<span class="tag tag-station" title="${escapeHtml(item.applyTarget)}">${escapeHtml(formatCardTag(item.applyTarget))}</span>`);
          if (item.tamingMethod) {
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
          if (item.obtainMethod) tags.push(`<span class="tag" title="${escapeHtml(item.obtainMethod)}">${escapeHtml(formatCardTag(item.obtainMethod))}</span>`);
          if (item.habitat) tags.push(`<span class="tag" title="${escapeHtml(item.habitat)}">${escapeHtml(formatCardTag(item.habitat))}</span>`);

          const matchHintsHtml = buildMatchHintsHtml(item, tokens);

          return `
            <article class="item-card" data-global-index="${item._globalIndex}" tabindex="0">
              <div class="item-card-top">
                <div class="item-thumb">${renderIconHtml(item)}</div>
                <div class="item-headings">
                  <h3 class="item-ja">${highlightText(item.jaName || item.enName, tokens)}</h3>
                  <div class="item-en-line">
                    <span class="item-en">${highlightText(item.enName, tokens)}</span>
                    ${
                      item.enName
                        ? `<button type="button" class="mini-copy-btn" data-copy="${escapeHtml(item.enName)}" title="英語名をコピー">コピー</button>`
                        : ''
                    }
                  </div>
                </div>
                <button type="button" class="card-pin-btn ${isPinned ? 'pinned' : ''}" data-pin-key="${escapeHtml(itemKey)}" aria-pressed="${isPinned}" aria-label="${isPinned ? 'ピン留めを解除' : 'ピン留めする'}" title="${isPinned ? 'ピン留めを解除' : 'ピン留めする'}">${isPinned ? '★' : '☆'}</button>
              </div>
              ${item.description ? `<p class="item-desc">${highlightText(formatSentenceBreaks(item.description), tokens)}</p>` : ''}
              ${matchHintsHtml}
              ${tags.length ? `<div class="item-tags">${tags.join('')}</div>` : ''}
            </article>`;
        })
        .join('');
    } else {
      els.itemsContainer.className = 'items-table-wrap';
      const shownTypes = new Set(shown.map((i) => i._itemType || sheetType));
      const isMixedShown = shownTypes.size > 1;
      const singleType = shownTypes.size === 1 ? [...shownTypes][0] : sheetType;
      const col4Header = isMixedShown
        ? 'テイム / 作る場所 / 対象'
        : singleType === 'creature'
        ? 'テイム方法'
        : singleType === 'cosmetic'
        ? '適用対象'
        : '作る場所';
      const col5Header = isMixedShown
        ? 'エサ / 必要素材 / 適用方法'
        : singleType === 'creature'
        ? '大好きなエサ'
        : singleType === 'cosmetic'
        ? '適用方法'
        : '必要素材';

      const formatTableTaming = (item) => {
        if (!item.tamingMethod) return '';
        const mode = getFilterValue(item, 'tamingMethod');
        const tempMatch = item.tamingMethod.match(/【野生の性格】([^\n（(]+)/);
        const temp = tempMatch ? tempMatch[1].trim() : '';
        return temp ? `${mode}（野生：${temp}）` : mode;
      };

      els.itemsContainer.innerHTML = `
        <table class="items-table">
          <thead>
            <tr>
              <th>画像</th>
              <th>名称（日本語 / 英語）</th>
              ${showModBadge ? '<th>MOD</th>' : ''}
              <th>分類</th>
              <th>${col4Header}</th>
              <th>${col5Header}</th>
              <th>説明</th>
            </tr>
          </thead>
          <tbody>
            ${shown
              .map((item) => {
                const itemKey = getItemKey(item);
                const isPinned = state.pinnedKeys.has(itemKey);
                const uncraftable = getUncraftableInfo(item);
                const rowType = item._itemType || sheetType;
                const col4Val =
                  rowType === 'creature'
                    ? formatTableTaming(item) || item.craftStation || item.applyTarget || '-'
                    : rowType === 'cosmetic'
                    ? item.applyTarget || item.craftStation || '-'
                    : item.craftStation || item.obtainMethod || formatTableTaming(item) || item.applyTarget || '-';
                const col5Val =
                  rowType === 'creature'
                    ? item.favoriteFood || item.materials || item.applyMethod || '-'
                    : rowType === 'cosmetic'
                    ? item.applyMethod || item.materials || '-'
                    : item.materials || item.favoriteFood || item.applyMethod || '-';
                return `
              <tr data-global-index="${item._globalIndex}">
                <td><div class="table-thumb">${renderIconHtml(item)}</div></td>
                <td>
                  <div class="table-name-row">
                    <div>
                      <div class="table-name-ja">${highlightText(item.jaName || item.enName, tokens)}</div>
                      <div class="table-name-en">${highlightText(item.enName, tokens)}</div>
                    </div>
                    <button type="button" class="card-pin-btn ${isPinned ? 'pinned' : ''}" data-pin-key="${escapeHtml(itemKey)}" aria-pressed="${isPinned}" aria-label="${isPinned ? 'ピン留めを解除' : 'ピン留めする'}" title="${isPinned ? 'ピン留めを解除' : 'ピン留めする'}">${isPinned ? '★' : '☆'}</button>
                  </div>
                </td>
                ${showModBadge ? `<td><span class="tag tag-mod">${escapeHtml(item._modName)}</span></td>` : ''}
                <td>${uncraftable ? `<span class="tag tag-uncraftable" title="${escapeHtml(uncraftable.reason)}">${escapeHtml(uncraftable.badge)}</span> ` : ''}${item.category ? `<span class="tag tag-cat">${escapeHtml(item.category)}</span>` : ''}</td>
                <td>${highlightText(col4Val, tokens)}</td>
                <td>${highlightText(col5Val, tokens)}</td>
                <td>${highlightText(formatSentenceBreaks(item.description || ''), tokens)}</td>
              </tr>`;
              })
              .join('')}
          </tbody>
        </table>`;
    }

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
      return matched ? getSheetItemTypes(matched) : ['other'];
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
        { id: '', label: `すべて (${mods.length})`, count: mods.length },
        { id: 'item', label: `📦 アイテム・設備 (${counts.item})`, count: counts.item },
        { id: 'creature', label: `🦖 生物 (${counts.creature})`, count: counts.creature },
        { id: 'cosmetic', label: `✨ スキン (${counts.cosmetic})`, count: counts.cosmetic },
        { id: 'other', label: `⚙ システム・UI (${counts.other})`, count: counts.other },
      ].filter((c) => c.id === '' || c.count > 0);

      els.modTypeFilterBar.innerHTML = chipDefs
        .map((c) => {
          const active = state.modTypeFilter === c.id;
          return `<button type="button" class="quick-chip${active ? ' active' : ''}" data-mod-type="${c.id}" aria-pressed="${active}">${escapeHtml(c.label)}</button>`;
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
      item: { cls: 'mod-type-item', label: '📦 アイテム' },
      creature: { cls: 'mod-type-creature', label: '🦖 生物' },
      cosmetic: { cls: 'mod-type-cosmetic', label: '✨ スキン' },
      other: { cls: 'mod-type-other', label: '⚙ システム・UI' },
    };

    els.modsGrid.innerHTML = filtered
      .map((m) => {
        const matchedSheet = sheetByName.get(normalizeText(m.name));
        const modTypes = getModTypes(m);
        const typeBadgeHtml = modTypes
          .map((t) => typeBadgeMap[t])
          .filter(Boolean)
          .map((b) => `<span class="mod-type-badge ${b.cls}">${b.label}</span>`)
          .join('');
        const cfBadgeHtml = m.curseForgeId
          ? `<span class="cf-badge">ID: ${escapeHtml(m.curseForgeId)}</span>`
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
              <h3 class="mod-card-title">${escapeHtml(m.name)}</h3>
              ${typeBadgeHtml || cfBadgeHtml ? `<div class="mod-card-badges">${typeBadgeHtml}${cfBadgeHtml}</div>` : ''}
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
        const wikiUrl = buildWikiSearchUrl(seg);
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

  function renderTamingMethodHtml(item) {
    const rawText = (item.tamingMethod || '').trim();
    const plan = buildTamingSteps(item);
    if (!plan) {
      return `<div class="taming-details-text">${escapeHtml(formatSentenceBreaks(rawText))}</div>`;
    }

    const stepsHtml = plan.steps
      .map(
        (step, idx) =>
          `<li class="taming-step-item"><span class="taming-step-num" aria-hidden="true">${idx + 1}</span><span class="taming-step-text">${escapeHtml(step)}</span></li>`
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
        .filter((b) => b && !/^【ボーラ】/.test(b));
      if (blocks.length > 0) {
        extraDetailsHtml = `<div class="taming-details-text">${escapeHtml(formatSentenceBreaks(blocks.join('\n')))}</div>`;
      }
    }

    return `<div class="taming-steps-card"><div class="taming-steps-header">${escapeHtml(plan.title)}</div><ol class="taming-steps-list">${stepsHtml}</ol>${noteHtml}</div>${extraDetailsHtml}`.trim();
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
        const wikiUrl = buildWikiSearchUrl(r.name);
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

    const cleanJa = (saddleItem.jaName || saddleItem.enName || '').replace(/[\r\n]+/g, ' ').trim();
    const cleanEn = (saddleItem.enName || '').replace(/[\r\n]+/g, ' ').trim();

    return `<div class="saddle-wiki-card"><div class="saddle-wiki-head"><div class="saddle-wiki-icon">${renderIconHtml(saddleItem)}</div><div class="saddle-wiki-titles"><div class="saddle-wiki-ja">${escapeHtml(cleanJa)}${uncraftBadgeHtml ? ` ${uncraftBadgeHtml}` : ''}</div>${cleanEn ? `<div class="saddle-wiki-en">${escapeHtml(cleanEn)}</div>` : ''}</div>${subBtnHtml}</div><div class="saddle-wiki-specs"><div class="saddle-wiki-spec-cell"><div class="saddle-wiki-spec-label">エングラム解放Lv</div><div class="saddle-wiki-spec-val">${escapeHtml(lv)}</div></div><div class="saddle-wiki-spec-cell"><div class="saddle-wiki-spec-label">消費EP</div><div class="saddle-wiki-spec-val">${escapeHtml(ep)}</div></div></div><div class="saddle-wiki-station-row"><span class="saddle-wiki-station-label">作る場所</span><span class="saddle-wiki-station-val">${stationHtml}</span></div><div class="saddle-wiki-mats-head">クラフトに必要な素材</div><div class="saddle-wiki-mats-body">${matsHtml}</div>${noteHtml}</div>`.trim();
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
      ['大好きなエサ', item.favoriteFood, false, true],
      ['生息地・スポーン', item.habitat, false, false],
      ['サドル・騎乗', item.saddleRide, matchedCreatureSaddles.length > 0, true],
      // コスメティック系
      ['適用対象', item.applyTarget, false, true],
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
          <div class="detail-uncraftable-title">🚫 ${escapeHtml(uncraftable.title)}</div>
          <div class="detail-uncraftable-reason">${escapeHtml(uncraftable.reason)}</div>
        </div>`;
    }
    if (item._isVanillaRef) {
      const wikiUrl = buildWikiSearchUrl(item.jaName || item.enName);
      bodyHtml += `
        <div class="vanilla-notice">
          <span>ℹ️ ARK本体の基本素材です（MOD専用アイテムではありません）</span>
          <a class="vanilla-notice-link" href="${escapeHtml(wikiUrl)}" target="_blank" rel="noopener noreferrer">ARK日本語Wikiで見る ↗</a>
        </div>`;
    }
    if (item.specialAbility) {
      const abilityTitle = buildSpecialAbilityTitle(item.specialAbility);
      bodyHtml += `
        <details class="detail-ability-box">
          <summary class="detail-ability-summary">
            <span class="detail-ability-title">${escapeHtml(abilityTitle)}</span>
          </summary>
          <div class="detail-ability-content">${escapeHtml(formatSentenceBreaks(item.specialAbility))}</div>
        </details>`;
    }
    if (item.description) {
      bodyHtml += `<div class="detail-desc-box">${escapeHtml(formatSentenceBreaks(item.description))}</div>`;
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
          } else if (label === '必要素材') {
            valHtml = renderMaterialListHtml(val, item);
          } else if (label === 'サドル・騎乗' && matchedCreatureSaddles.length > 0) {
            const noteHtml = `<div class="saddle-ride-summary">${escapeHtml(formatSentenceBreaks(val))}</div>`;
            const cardsHtml = matchedCreatureSaddles
              .map((sItem) => renderSaddleWikiCardHtml(sItem, { showSubLink: true }))
              .join('');
            valHtml = `${noteHtml}<div class="saddle-wiki-stack">${cardsHtml}</div>`;
          } else if (linkable) {
            valHtml = renderReferenceChipsHtml(val, item);
          } else {
            valHtml = escapeHtml(formatSentenceBreaks(val));
          }
          return `<div class="detail-field ${full ? 'detail-field-full' : ''}"><div class="detail-label">${escapeHtml(label)}</div><div class="detail-value">${valHtml}</div></div>`;
        })
        .join('')}</div>`;
    }

    // 逆引き①：この設備・対象で作れる／得られるもの
    const produced = state.producedByMap.get(item._globalIndex) || [];
    if (produced.length > 0) {
      const previewMax = 12;
      const extraMax = 80;
      const previewHtml = renderModItemChips(produced, previewMax);
      let extraHtml = '';
      if (produced.length > previewMax) {
        const rest = produced.slice(previewMax, previewMax + extraMax);
        const overflow = produced.length - previewMax - rest.length;
        extraHtml = `<details class="detail-sub-box" style="margin-top:8px;padding-top:8px;"><summary>残り ${produced.length - previewMax} 件を表示</summary><div style="margin-top:8px;">${renderModItemChips(rest)}${overflow > 0 ? `<p class="rule-note" style="margin-top:8px;">※ほか ${overflow} 件あります。一覧の「作る場所」絞り込みから全件確認できます。</p>` : ''}</div></details>`.trim();
      }
      bodyHtml += `<div class="detail-field detail-field-full"><div class="detail-label">この設備・対象で作れる／得られるもの（${produced.length}件）</div><div class="detail-value">${previewHtml}${extraHtml}</div></div>`;
    }

    // 逆引き②：この素材を使うアイテム
    const usedIn = state.usedInMap.get(item._globalIndex) || [];
    if (usedIn.length > 0) {
      const maxShow = 40;
      const overflow = usedIn.length - maxShow;
      bodyHtml += `
        <details class="detail-sub-box">
          <summary>この素材を使うアイテム（${usedIn.length}件）</summary>
          <div style="margin-top:8px;">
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
      const name = item.jaName || item.enName || 'アイテム';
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
    const title = item.jaName || item.enName || '';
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
      const showEn = Boolean(item.enName && item.enName !== title);
      els.imageLightboxEn.textContent = showEn ? item.enName : '';
      els.imageLightboxEn.classList.toggle('hidden', !showEn);
    }
    els.imageLightbox.classList.remove('hidden');
  }

  function closeImageLightbox() {
    if (!els.imageLightbox || els.imageLightbox.classList.contains('hidden')) return;
    els.imageLightbox.classList.add('hidden');
    if (els.imageLightboxImg) {
      els.imageLightboxImg.src = '';
    }
  }

  function openDetailModal(item) {
    state.mainItem = item;
    state.sub1Item = null;
    state.sub2Stack = [];
    recordRecentItem(item);
    renderSubPanels();

    renderModalIcon(els.modalIconWrap, item);
    els.modalModTag.textContent = item._modName;
    els.modalTitle.textContent = item.jaName || item.enName;
    els.modalEnName.textContent = item.enName || '';
    els.copyEnBtn.classList.toggle('hidden', !item.enName);
    els.copyEnBtn.dataset.copy = item.enName || '';
    updateModalPinButton(els.pinItemBtn, item);
    els.modalBody.innerHTML = buildDetailBodyHtml(item);

    els.detailModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function openSub1(item) {
    if (!item) return;
    state.sub1Item = item;
    state.sub2Stack = [];
    recordRecentItem(item);
    renderSubPanels();
    if (window.innerWidth <= 1120) {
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
    if (window.innerWidth <= 1120) {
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
    const mainName = state.mainItem ? state.mainItem.jaName || state.mainItem.enName : '';
    els.subBannerLabel.textContent = `サブ画面①（「${mainName}」の関連）`;
    renderModalIcon(els.subIconWrap, s1);
    els.subModTag.textContent = s1._modName;
    els.subTitle.textContent = s1.jaName || s1.enName;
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
    const sub1Name = s1.jaName || s1.enName;
    els.sub2BannerLabel.textContent =
      state.sub2Stack.length > 1
        ? `サブ画面②（階層 ${state.sub2Stack.length + 1}）`
        : `サブ画面②（「${sub1Name}」の関連）`;
    renderModalIcon(els.sub2IconWrap, s2);
    els.sub2ModTag.textContent = s2._modName;
    els.sub2Title.textContent = s2.jaName || s2.enName;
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
      history.replaceState(
        { page: state.activeTab || 'ALL' },
        '',
        window.location.pathname + window.location.search
      );
    }
  }

  function buildShareUrl(item) {
    const key = item.assetName || String(item.index);
    const hash = `#item=${encodeURIComponent(item._modId)}/${encodeURIComponent(key)}`;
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
      if (
        (reqDevice === 'pc' || reqDevice === 'pad') &&
        currentFilter !== 'all' &&
        currentFilter !== reqDevice
      ) {
        applyTipsDevice('all', false);
      }
    }
    const targetDetails = targetEl.tagName === 'DETAILS' ? targetEl : targetEl.closest('details');
    if (targetDetails) {
      targetDetails.open = true;
    }
    targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function openItemFromHash() {
    const hash = window.location.hash || '';
    if (hash === '#guide' || hash === '#tips') {
      switchTab('TIPS', { skipHistory: true });
      history.replaceState({ page: state.activeTab }, '', window.location.href);
      return;
    }
    if (hash.startsWith('#tips-')) {
      switchTab('TIPS', { skipHistory: true });
      history.replaceState({ page: state.activeTab }, '', window.location.href);
      scrollToTipsTarget(hash.slice(1));
      return;
    }
    if (hash === '#faq') {
      switchTab('FAQ', { skipHistory: true });
      history.replaceState({ page: state.activeTab }, '', window.location.href);
      return;
    }
    if (!hash.startsWith('#item=')) return;
    const raw = hash.slice(6);
    const slashIdx = raw.indexOf('/');
    if (slashIdx === -1) return;
    const modId = decodeURIComponent(raw.slice(0, slashIdx));
    const key = decodeURIComponent(raw.slice(slashIdx + 1));
    const sheet = (state.data.modSheets || []).find((s) => s.id === modId);
    if (!sheet) return;
    const item = sheet.items.find(
      (i) => (i.assetName && i.assetName.toLowerCase() === key.toLowerCase()) || String(i.index) === key
    );
    if (!item) return;
    switchTab(sheet.id, { skipHistory: true });
    history.replaceState({ page: state.activeTab }, '', window.location.href);
    openDetailModal(item);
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
    if (target !== 'INSTALLED' && target !== 'RULES' && target !== 'TIPS' && target !== 'FAQ') {
      state.lastModTab = target;
    }

    state.activeTab = target;
    state.visibleLimit = PAGE_SIZE;
    state.filter2 = '';
    state.filter3 = '';
    state.quickFilter = '';

    if (!opts.skipHistory && !isRestoringHistory && historyInitialized && prevTab !== target) {
      const baseUrl = window.location.pathname + window.location.search;
      history.pushState({ page: target }, '', baseUrl);
    }

    buildTabs();

    const isInstalled = target === 'INSTALLED';
    const isRules = target === 'RULES';
    const isTips = target === 'TIPS';
    const isFaq = target === 'FAQ';
    els.itemsSection.classList.toggle('hidden', isInstalled || isRules || isTips || isFaq);
    els.modsSection.classList.toggle('hidden', !isInstalled);
    els.rulesSection.classList.toggle('hidden', !isRules);
    if (els.tipsSection) {
      els.tipsSection.classList.toggle('hidden', !isTips);
    }
    if (els.faqSection) {
      els.faqSection.classList.toggle('hidden', !isFaq);
    }

    if (isInstalled) {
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
      rebuildFilterOptions();
      applyFiltersAndRender();
    }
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
    state.category = '';
    state.filter2 = '';
    state.filter3 = '';
    state.quickFilter = '';
    state.visibleLimit = PAGE_SIZE;
    els.itemSearchInput.value = '';
    els.filterCategory.value = '';
    els.filterObtain.value = '';
    els.filterStation.value = '';
    renderQuickFilters();
    rebuildFilterOptions();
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
        state.category = '';
        state.filter2 = '';
        state.filter3 = '';
        state.quickFilter = '';
        state.sortBy = 'index';
        els.sortSelect.value = 'index';
        state.modSearchQuery = '';
        state.modTypeFilter = '';
        els.modSearchInput.value = '';
        if (els.faqSearchInput) {
          els.faqSearchInput.value = '';
          applyFaqFilter();
        }
        state.visibleLimit = PAGE_SIZE;
        switchTab('ALL');
        if (window.location.hash) {
          history.replaceState({ page: 'ALL' }, '', window.location.pathname + window.location.search);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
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
        state.category = '';
        state.filter2 = '';
        state.filter3 = '';
        state.quickFilter = '';
        els.filterCategory.value = '';
        els.filterObtain.value = '';
        els.filterStation.value = '';
        state.sortBy = 'index';
        els.sortSelect.value = 'index';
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
      const prevSheetType = getActiveSheetType();
      state.quickFilter = chip.dataset.quick;
      state.visibleLimit = PAGE_SIZE;
      if (getActiveSheetType() !== prevSheetType) {
        state.filter2 = '';
        state.filter3 = '';
      }
      renderQuickFilters();
      rebuildFilterOptions();
      applyFiltersAndRender();
    });

    els.mobileFilterToggle.addEventListener('click', () => {
      state.mobileFiltersOpen = !state.mobileFiltersOpen;
      updateMobileFilterToggle();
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

    els.filterCategory.addEventListener('change', (e) => {
      state.category = e.target.value;
      state.visibleLimit = PAGE_SIZE;
      applyFiltersAndRender();
    });

    els.filterObtain.addEventListener('change', (e) => {
      state.filter2 = e.target.value;
      state.visibleLimit = PAGE_SIZE;
      applyFiltersAndRender();
    });

    els.filterStation.addEventListener('change', (e) => {
      state.filter3 = e.target.value;
      state.visibleLimit = PAGE_SIZE;
      applyFiltersAndRender();
    });

    els.sortSelect.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      applyFiltersAndRender();
    });

    els.resetFiltersBtn.addEventListener('click', resetItemFilters);
    els.emptyResetBtn.addEventListener('click', resetItemFilters);

    els.viewCardBtn.addEventListener('click', () => {
      applyViewMode('card', true);
      renderItemsList();
    });

    els.viewTableBtn.addEventListener('click', () => {
      applyViewMode('table', true);
      renderItemsList();
    });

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

    els.sub2BackBtn.addEventListener('click', () => {
      if (state.sub2Stack.length > 1) {
        state.sub2Stack.pop();
        renderSubPanels();
      }
    });

    els.subCloseBtn.addEventListener('click', closeSub1);
    els.sub2CloseBtn.addEventListener('click', closeSub2);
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
        applyTipsDevice(btn.dataset.device || 'all', true);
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
          state.category = '';
          state.filter2 = '';
          state.filter3 = '';
          state.quickFilter = '';
          els.filterCategory.value = '';
          els.filterObtain.value = '';
          els.filterStation.value = '';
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
          switchTab(jumpBtn.dataset.jumpTab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        const tocLink = e.target.closest('.tips-toc a[href^="#"]');
        if (tocLink) {
          const targetId = tocLink.getAttribute('href').slice(1);
          if (targetId && document.getElementById(targetId)) {
            e.preventDefault();
            scrollToTipsTarget(targetId);
          }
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
        const copyBtn = e.target.closest('[data-tips-copy]');
        if (copyBtn) {
          copyText(copyBtn.dataset.tipsCopy);
          return;
        }
        const jumpBtn = e.target.closest('[data-jump-tab]');
        if (jumpBtn) {
          const jumpTab = jumpBtn.dataset.jumpTab;
          const targetId = jumpBtn.dataset.jumpTarget;
          switchTab(jumpTab);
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

    window.addEventListener('popstate', (e) => {
      if (!state.data) return;
      isRestoringHistory = true;
      try {
        if (!els.detailModal.classList.contains('hidden')) {
          closeDetailModal();
        }
        const hash = window.location.hash || '';
        if (
          hash === '#guide' ||
          hash === '#tips' ||
          hash.startsWith('#tips-') ||
          hash === '#faq' ||
          hash.startsWith('#item=')
        ) {
          openItemFromHash();
        } else {
          const targetPage = e.state && e.state.page ? e.state.page : 'ALL';
          switchTab(targetPage, { skipHistory: true });
        }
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
        if (state.activeTab === 'INSTALLED') {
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

  async function init() {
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
      els.statBadge.textContent = `導入MOD ${modCount}件 / 収録 ${itemCount}件`;
      els.updatedBadge.textContent = formatDate(data.updatedAt);

      buildTabs();
      buildModSelector();
      switchTab('ALL', { skipHistory: true });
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
