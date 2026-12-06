/**
 * ASA_MOD_データベース - スプレッドシート閲覧性・編集性 一括整形スクリプト
 *
 * 【安全設計（GAS同期 100% 保護）】
 * - 既存の sync_to_github.gs（syncToGitHub / buildDatabaseJson_ 等）の同期ロジックには一切干渉しません。
 * - 既存シートのセル値・数式・列順（導入中mod一覧・鯖ルール・設定のA〜D列を含む）は1文字も変更・削除しません。
 * - 新規作成・更新する「_目次」シートは先頭が「_」のため、sync_to_github.gs 側で自動的に同期対象外になります。
 *
 * 【使い方】
 * 1. Apps Script エディタで「＋（ファイルを追加）→ スクリプト」から `format_sheet_ui` を作成し、このコードを貼り付けて保存。
 * 2. 上部関数選択で `formatSpreadsheetForReadability` を選んで「実行」（またはスプレッドシート再読み込み後に上部メニュー「DBサイト更新 → シートの見た目を一括整形（_目次更新）」をクリック）。
 */

const SHEET_UI_CONFIG = {
  TOC_SHEET_NAME: '_目次',

  // 管理シート（左側に配置・グレー #6b7280）
  MANAGEMENT_SHEETS_ORDER: ['導入中mod一覧', '鯖ルール・設定', 'AIへの指示', 'アイテム一覧'],

  // 参照・メモ・計画系シート（右端に配置・薄灰 #9ca3af）
  MEMO_SHEETS: ['情報源', '_導入予定MOD', '_恐竜の置き換え手順'],

  // sync_to_github.gs の CONFIG と整合する除外MODリスト（CONFIG未定義環境でも単体動作するようフォールバック保持）
  FALLBACK_EXCLUDED_MODS: [
    'Pulse Arcana - Roleplay Classes and Magic Mod',
    'ASACD',
    'Fall Damage Shield',
    'Der Dino Finder',
    'Shiba Inu Companion',
    'The New Legion QoL',
    'KillCam',
    'MuchStuffPack',
    'Hatzegopteryx Kukulkan',
    "Wall'n'Floor Decor",
  ],

  // タブカラー定義（5色コーディング）
  TAB_COLORS: {
    tocAndAdmin: '#6b7280', // グレー：_目次・管理シート
    activeItem: '#2563eb', // ブルー：有効アイテム・システムMOD
    activeCreature: '#16a34a', // グリーン：有効生物MOD
    activeCosmetic: '#d97706', // アンバー：有効スキンMOD
    excluded: '#dc2626', // レッド：除外済みMODシート
    memo: '#9ca3af', // ライトグレー：情報源・導入予定・手順メモ・下書き
  },

  // 見出し行（1行目）の背景色・文字色
  HEADER_COLORS: {
    publicBg: '#1e293b', // ダークスレート（通常公開列）
    metaBg: '#475569', // スレートグレー（英語原文・備考）
    commandBg: '#7f1d1d', // ダークレッド（管理者コマンド列）
    text: '#ffffff',
  },

  HEADER_ROW_HEIGHT: 34,
  DATA_ROW_HEIGHT: 42,
};

/**
 * スプレッドシート上部メニューから手動実行するラッパー（完了ダイアログ表示あり）
 */
function formatSpreadsheetForReadabilityManual() {
  const ui = SpreadsheetApp.getUi();
  try {
    const result = formatSpreadsheetForReadability();
    ui.alert(
      'シート一括整形完了',
      'スプレッドシートの見た目整形と「_目次」シートの更新が完了しました！\n\n' +
        `・有効MOD（アイテム・システム）: ${result.itemModCount} シート\n` +
        `・有効MOD（生物）: ${result.creatureModCount} シート\n` +
        `・有効MOD（スキン）: ${result.cosmeticModCount} シート\n` +
        `・管理・除外・下書き: ${result.otherSheetCount} シート\n\n` +
        '※既存シートのセルデータや列構成は一切変更していません。',
      ui.ButtonSet.OK
    );
  } catch (err) {
    ui.alert('整形エラー', String(err.message || err), ui.ButtonSet.OK);
    throw err;
  }
}

/**
 * Apps Script エディタの「実行」ボタンから直接実行できる本体関数
 */
function formatSpreadsheetForReadability() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('アクティブなスプレッドシートが見つかりません。');
  }

  // 1. _目次シートを取得または一番左（index 0）に作成
  let tocSheet = ss.getSheetByName(SHEET_UI_CONFIG.TOC_SHEET_NAME);
  if (!tocSheet) {
    tocSheet = ss.insertSheet(SHEET_UI_CONFIG.TOC_SHEET_NAME, 0);
  }

  // 2. 全シート（_目次以外）を走査して分類＆シート内フォーマット適用
  const allSheets = ss.getSheets().filter(function (s) {
    return s.getName() !== SHEET_UI_CONFIG.TOC_SHEET_NAME;
  });

  const classified = {
    management: [],
    item: [],
    creature: [],
    cosmetic: [],
    memo: [],
    excluded: [],
  };

  for (let i = 0; i < allSheets.length; i++) {
    const sheet = allSheets[i];
    const info = inspectSheetForUi_(sheet);

    // シート種別に応じて安全に見た目を整形（セル値は一切書き換えない）
    if (info.isModTable) {
      formatModTableSheet_(sheet, info.headers, info.lastRow, info.lastCol);
    } else if (
      info.name === getInstalledModsSheetName_() ||
      info.name === getServerRulesSheetName_()
    ) {
      formatManagementTableSheet_(sheet, info.headers, info.lastRow, info.lastCol);
    }

    classified[info.bucket].push(info);
  }

  // 管理シートは定義順で整列
  classified.management.sort(function (a, b) {
    const ia = SHEET_UI_CONFIG.MANAGEMENT_SHEETS_ORDER.indexOf(a.name);
    const ib = SHEET_UI_CONFIG.MANAGEMENT_SHEETS_ORDER.indexOf(b.name);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });

  // 3. _目次シートの中身を再生成
  buildTocSheet_(ss, tocSheet, classified);

  // 4. タブの並び替え ＆ 5色カラーコーディング
  reorderAndColorTabs_(ss, tocSheet, classified);

  // 最後に _目次 シートをアクティブにして先頭セルへフォーカス
  ss.setActiveSheet(tocSheet);
  tocSheet.setActiveSelection('A1');
  SpreadsheetApp.flush();

  const summary = {
    itemModCount: classified.item.length,
    creatureModCount: classified.creature.length,
    cosmeticModCount: classified.cosmetic.length,
    otherSheetCount:
      classified.management.length + classified.memo.length + classified.excluded.length,
  };
  Logger.log('formatSpreadsheetForReadability completed: ' + JSON.stringify(summary));
  return summary;
}

/**
 * 補助：現在開いているシートの折りたたみ列（英語原文・備考・コマンド）を一時的にすべて展開する
 */
function expandActiveSheetColumnGroups() {
  const sheet = SpreadsheetApp.getActiveSheet();
  if (!sheet) return;
  sheet.expandAllColumnGroups();
}

/* ============================================================================
 * 内部ヘルパー関数群（sync_to_github.gs の関数名と衝突しない専用名）
 * ========================================================================== */

function getInstalledModsSheetName_() {
  return typeof CONFIG !== 'undefined' && CONFIG.INSTALLED_MODS_SHEET
    ? CONFIG.INSTALLED_MODS_SHEET
    : '導入中mod一覧';
}

function getServerRulesSheetName_() {
  return typeof CONFIG !== 'undefined' && CONFIG.SERVER_RULES_SHEET
    ? CONFIG.SERVER_RULES_SHEET
    : '鯖ルール・設定';
}

function getExcludedModsSet_() {
  const list =
    typeof CONFIG !== 'undefined' && Array.isArray(CONFIG.EXCLUDED_MODS)
      ? CONFIG.EXCLUDED_MODS
      : SHEET_UI_CONFIG.FALLBACK_EXCLUDED_MODS;
  return new Set(list);
}

function getExcludedSheetsSet_() {
  const list =
    typeof CONFIG !== 'undefined' && Array.isArray(CONFIG.EXCLUDED_SHEETS)
      ? CONFIG.EXCLUDED_SHEETS
      : ['AIへの指示', '導入中mod一覧', '鯖ルール・設定', 'アイテム一覧', '情報源'];
  return new Set(list);
}

/**
 * シートの区分・データ行数・MODテーブル構造を判定する（読み取り専用）
 */
function inspectSheetForUi_(sheet) {
  const name = sheet.getName();
  const gid = sheet.getSheetId();
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();

  const values =
    lastRow > 0 && lastCol > 0
      ? sheet.getRange(1, 1, lastRow, lastCol).getDisplayValues()
      : [];
  const headers =
    values.length > 0
      ? values[0].map(function (h) {
          return String(h || '').trim();
        })
      : [];

  const findHeaderIdx = function (candidates) {
    for (let idx = 0; idx < headers.length; idx++) {
      const h = headers[idx];
      if (!h || h.indexOf('コマンド') !== -1) continue;
      for (let k = 0; k < candidates.length; k++) {
        if (h.indexOf(candidates[k]) !== -1) return idx;
      }
    }
    return -1;
  };

  const cEn = findHeaderIdx(['英語名']);
  const cJa = findHeaderIdx(['日本語名']);
  const cTaming = findHeaderIdx(['テイム方法']);
  const cFood = findHeaderIdx(['大好きなエサ', 'エサ', '高効率', '好物', '餌']);
  const cHabitat = findHeaderIdx(['生息地', 'スポーン']);
  const cSaddle = findHeaderIdx(['サドル', '騎乗']);
  const cApplyTarget = findHeaderIdx(['適用対象']);
  const cApplyMethod = findHeaderIdx(['適用方法']);

  const isModTable = cEn !== -1 || cJa !== -1;

  // データ行数のカウント（MODシートは英語名または日本語名が入っている行数、それ以外は非空行数）
  let dataRows = 0;
  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    if (isModTable) {
      const en = cEn >= 0 && cEn < row.length ? String(row[cEn] || '').trim() : '';
      const ja = cJa >= 0 && cJa < row.length ? String(row[cJa] || '').trim() : '';
      if (en || ja) dataRows++;
    } else {
      const hasAny = row.some(function (cell) {
        return String(cell || '').trim() !== '';
      });
      if (hasAny) dataRows++;
    }
  }

  const excludedMods = getExcludedModsSet_();
  const excludedSheets = getExcludedSheetsSet_();

  // 1. 管理シート判定
  if (SHEET_UI_CONFIG.MANAGEMENT_SHEETS_ORDER.indexOf(name) !== -1) {
    let statusNote = '管理・参照用（DB同期除外）';
    if (name === getInstalledModsSheetName_()) {
      statusNote = '同期マスタ（A〜D列構成厳守）';
    } else if (name === getServerRulesSheetName_()) {
      statusNote = '鯖ルール同期マスタ（A〜D列構成厳守）';
    }
    return {
      sheet: sheet,
      name: name,
      gid: gid,
      lastRow: lastRow,
      lastCol: lastCol,
      headers: headers,
      dataRows: dataRows,
      isModTable: false,
      bucket: 'management',
      tocCategory: '管理・除外・下書き',
      statusNote: statusNote,
    };
  }

  // 2. 除外・メモ・下書き判定（sync_to_github.gs と完全一致）
  const isExcludedName =
    excludedSheets.has(name) ||
    excludedMods.has(name) ||
    name.indexOf('_') === 0 ||
    name.indexOf('下書き') === 0;

  if (isExcludedName || !isModTable || dataRows === 0) {
    const isMemo =
      SHEET_UI_CONFIG.MEMO_SHEETS.indexOf(name) !== -1 ||
      name.indexOf('下書き') === 0 ||
      (!isModTable && name.indexOf('_除外') !== 0 && !excludedMods.has(name));
    let reason = '同期対象外';
    if (name.indexOf('_除外') === 0 || excludedMods.has(name)) {
      reason = '除外済みMOD（DB非公開）';
    } else if (name.indexOf('_') === 0) {
      reason = '管理メモ（先頭_のため同期除外）';
    } else if (name.indexOf('下書き') === 0) {
      reason = '下書き（同期除外）';
    } else if (excludedSheets.has(name)) {
      reason = '参照資料（同期除外）';
    } else if (dataRows === 0) {
      reason = 'データ0件（同期スキップ）';
    }

    return {
      sheet: sheet,
      name: name,
      gid: gid,
      lastRow: lastRow,
      lastCol: lastCol,
      headers: headers,
      dataRows: dataRows,
      isModTable: isModTable,
      bucket: isMemo ? 'memo' : 'excluded',
      tocCategory: '管理・除外・下書き',
      statusNote: reason,
    };
  }

  // 3. 有効MODシートの3区分判定（parseModItemSheet_ と同じロジック）
  let bucket = 'item';
  let tocCategory = '有効MOD：アイテム・システム';
  let statusNote = '公開同期中（アイテム・システムMOD）';

  if (cTaming !== -1 || cFood !== -1 || cHabitat !== -1 || cSaddle !== -1) {
    bucket = 'creature';
    tocCategory = '有効MOD：生物';
    statusNote = '公開同期中（生物追加MOD）';
  } else if (cApplyTarget !== -1 || cApplyMethod !== -1) {
    bucket = 'cosmetic';
    tocCategory = '有効MOD：スキン';
    statusNote = '公開同期中（スキン・コスチュームMOD）';
  }

  return {
    sheet: sheet,
    name: name,
    gid: gid,
    lastRow: lastRow,
    lastCol: lastCol,
    headers: headers,
    dataRows: dataRows,
    isModTable: true,
    bucket: bucket,
    tocCategory: tocCategory,
    statusNote: statusNote,
  };
}

/**
 * MODシートの閲覧性・列幅・見出し色・右側列グループ折りたたみを一括適用（セル値は無変更）
 */
function formatModTableSheet_(sheet, headers, lastRow, lastCol) {
  if (lastRow < 1 || lastCol < 1) return;

  // 1. 固定枠：1行目（見出し）＋ A〜C列（画像・英語名・日本語名）
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(Math.min(3, lastCol));

  // 2. 1行目ヘッダーの色分け・太字・中央揃え
  const headerRange = sheet.getRange(1, 1, 1, lastCol);
  const bgRow = [];
  const fgRow = [];

  for (let c = 0; c < lastCol; c++) {
    const h = headers[c] || '';
    if (h.indexOf('コマンド') !== -1) {
      bgRow.push(SHEET_UI_CONFIG.HEADER_COLORS.commandBg);
    } else if (h.indexOf('英語原文') !== -1 || h.indexOf('備考') !== -1) {
      bgRow.push(SHEET_UI_CONFIG.HEADER_COLORS.metaBg);
    } else {
      bgRow.push(SHEET_UI_CONFIG.HEADER_COLORS.publicBg);
    }
    fgRow.push(SHEET_UI_CONFIG.HEADER_COLORS.text);
  }

  headerRange
    .setBackgrounds([bgRow])
    .setFontColors([fgRow])
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle')
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  sheet.setRowHeight(1, SHEET_UI_CONFIG.HEADER_ROW_HEIGHT);

  // 3. 2行目以降のデータ行：テキスト切り詰め（CLIP）＆ 行高 42px 統一
  if (lastRow >= 2) {
    const numDataRows = lastRow - 1;
    const dataRange = sheet.getRange(2, 1, numDataRows, lastCol);
    dataRange
      .setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP)
      .setVerticalAlignment('middle');
    if (typeof sheet.setRowHeightsForced === 'function') {
      sheet.setRowHeightsForced(2, numDataRows, SHEET_UI_CONFIG.DATA_ROW_HEIGHT);
    } else {
      sheet.setRowHeights(2, numDataRows, SHEET_UI_CONFIG.DATA_ROW_HEIGHT);
    }
  }

  // 4. 列幅の最適化
  for (let c = 0; c < lastCol; c++) {
    const width = getRecommendedColumnWidth_(headers[c] || '');
    sheet.setColumnWidth(c + 1, width);
  }

  // 5. 右側内部列（英語原文・備考・管理者コマンド）の自動グループ化＆初期折りたたみ（重複作成防止ガード付き）
  groupAndCollapseInternalColumns_(sheet, headers, lastCol);
}

/**
 * 導入中mod一覧・鯖ルール・設定シートの安全な見た目整形（A〜D列構成・セル値は一切変更しない）
 */
function formatManagementTableSheet_(sheet, headers, lastRow, lastCol) {
  if (lastRow < 1 || lastCol < 1) return;

  sheet.setFrozenRows(1);
  const headerRange = sheet.getRange(1, 1, 1, lastCol);
  headerRange
    .setBackground(SHEET_UI_CONFIG.HEADER_COLORS.publicBg)
    .setFontColor(SHEET_UI_CONFIG.HEADER_COLORS.text)
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle')
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  sheet.setRowHeight(1, SHEET_UI_CONFIG.HEADER_ROW_HEIGHT);

  if (lastRow >= 2) {
    const numDataRows = lastRow - 1;
    sheet
      .getRange(2, 1, numDataRows, lastCol)
      .setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP)
      .setVerticalAlignment('middle');
    if (typeof sheet.setRowHeightsForced === 'function') {
      sheet.setRowHeightsForced(2, numDataRows, SHEET_UI_CONFIG.DATA_ROW_HEIGHT);
    } else {
      sheet.setRowHeights(2, numDataRows, SHEET_UI_CONFIG.DATA_ROW_HEIGHT);
    }
  }

  if (sheet.getName() === getInstalledModsSheetName_()) {
    const widths = [240, 340, 120, 260];
    for (let i = 0; i < Math.min(lastCol, widths.length); i++) {
      sheet.setColumnWidth(i + 1, widths[i]);
    }
  } else if (sheet.getName() === getServerRulesSheetName_()) {
    const widths = [160, 220, 260, 280];
    for (let i = 0; i < Math.min(lastCol, widths.length); i++) {
      sheet.setColumnWidth(i + 1, widths[i]);
    }
  }
}

/**
 * 見出し名から推奨列幅（px）を返す
 */
function getRecommendedColumnWidth_(headerText) {
  const h = String(headerText || '').trim();
  if (!h) return 120;
  if (h.indexOf('画像') !== -1) return 70;
  if (h.indexOf('英語名') !== -1 || h.indexOf('日本語名') !== -1) return 200;
  if (h.indexOf('分類') !== -1 || h.indexOf('カテゴリ') !== -1) return 115;
  if (h.indexOf('用途タイプ') !== -1 || h.indexOf('実用区分') !== -1) return 125;
  if (
    h.indexOf('説明') !== -1 ||
    h.indexOf('テイム方法') !== -1 ||
    h.indexOf('特殊能力') !== -1
  ) {
    return 300;
  }
  if (
    h.indexOf('コマンド') !== -1 ||
    h.indexOf('英語原文') !== -1 ||
    h.indexOf('備考') !== -1
  ) {
    return 180;
  }
  if (
    h.indexOf('必要素材') !== -1 ||
    h.indexOf('大好きなエサ') !== -1 ||
    h.indexOf('生息地') !== -1 ||
    h.indexOf('サドル') !== -1 ||
    h.indexOf('適用対象') !== -1 ||
    h.indexOf('適用方法') !== -1
  ) {
    return 210;
  }
  return 155;
}

/**
 * 折りたたみ対象の内部・非公開列かどうかを判定
 */
function isCollapsibleInternalHeader_(headerText) {
  const h = String(headerText || '').trim();
  if (!h) return false;
  return (
    h.indexOf('英語原文') !== -1 ||
    h.indexOf('備考') !== -1 ||
    h.indexOf('コマンド') !== -1
  );
}

/**
 * 英語原文・備考・管理者コマンド列の連続ブロックを検出し、未グループ列のみ深さ1でグループ化して折りたたむ
 */
function groupAndCollapseInternalColumns_(sheet, headers, lastCol) {
  // 固定列（A〜C列 = 1〜3列目）より右側の列のみ対象
  const ungroupedCols = [];
  let hasTargetCols = false;

  for (let col = 4; col <= lastCol; col++) {
    const h = headers[col - 1] || '';
    if (!isCollapsibleInternalHeader_(h)) continue;
    hasTargetCols = true;

    // 既にグループ化済み（depth >= 1）の列は重複作成しないガード
    const currentDepth = sheet.getColumnGroupDepth(col);
    if (currentDepth === 0) {
      ungroupedCols.push(col);
    }
  }

  if (!hasTargetCols) return;

  // 連続する未グループ列をブロック単位で shiftColumnGroupDepth(1)
  let idx = 0;
  while (idx < ungroupedCols.length) {
    const startCol = ungroupedCols[idx];
    let endCol = startCol;
    while (idx + 1 < ungroupedCols.length && ungroupedCols[idx + 1] === endCol + 1) {
      idx++;
      endCol = ungroupedCols[idx];
    }
    const numCols = endCol - startCol + 1;
    sheet.getRange(1, startCol, 1, numCols).shiftColumnGroupDepth(1);
    idx++;
  }

  try {
    sheet.setColumnGroupControlPosition(SpreadsheetApp.GroupControlTogglePosition.BEFORE);
  } catch (e) {
    // 環境により未サポートの場合は既定位置のまま続行
  }
  sheet.collapseAllColumnGroups();
}

/**
 * `_目次` シートを再生成する（先頭 `_` のため GAS 同期からは自動除外）
 */
function buildTocSheet_(ss, tocSheet, classified) {
  tocSheet.clear();
  tocSheet.clearFormats();
  tocSheet.setFrozenRows(0);
  tocSheet.setFrozenColumns(0);

  const tz = ss.getSpreadsheetTimeZone() || 'Asia/Tokyo';
  const nowStr = Utilities.formatDate(new Date(), tz, 'yyyy/MM/dd HH:mm');

  const orderedEntries = []
    .concat(classified.item)
    .concat(classified.creature)
    .concat(classified.cosmetic)
    .concat(classified.management)
    .concat(classified.memo)
    .concat(classified.excluded);

  const totalActiveMods =
    classified.item.length + classified.creature.length + classified.cosmetic.length;
  const totalActiveItems = []
    .concat(classified.item, classified.creature, classified.cosmetic)
    .reduce(function (sum, e) {
      return sum + e.dataRows;
    }, 0);

  // 上部サマリー（1〜3行目）＋ 4行目ヘッダー ＋ 5行目以降データ
  const rows = [
    [
      'ASA_MOD_データベース シート目次（閲覧・編集ナビ）',
      '',
      '',
      '',
      `最終整形: ${nowStr}`,
    ],
    [
      `有効MODシート: ${totalActiveMods} 件（アイテム・システム ${classified.item.length} / 生物 ${classified.creature.length} / スキン ${classified.cosmetic.length}）`,
      '',
      `MODシート合計行: ${totalActiveItems} 行`,
      '',
      '※この「_目次」シートは先頭が「_」のためDB同期から自動除外されます',
    ],
    ['', '', '', '', ''],
    ['区分', 'シート名', 'データ行数', 'シート移動', 'ステータス・備考'],
  ];

  const rowBgColors = [
    ['#0f172a', '#0f172a', '#0f172a', '#0f172a', '#0f172a'],
    ['#f1f5f9', '#f1f5f9', '#f1f5f9', '#f1f5f9', '#f1f5f9'],
    ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff'],
    ['#1e293b', '#1e293b', '#1e293b', '#1e293b', '#1e293b'],
  ];

  const categoryCellColors = {
    '有効MOD：アイテム・システム': { bg: '#dbeafe', fg: '#1e40af' },
    '有効MOD：生物': { bg: '#dcfce7', fg: '#166534' },
    '有効MOD：スキン': { bg: '#fef3c7', fg: '#92400e' },
    '管理・除外・下書き': { bg: '#f3f4f6', fg: '#374151' },
  };

  const formulaList = [];

  for (let i = 0; i < orderedEntries.length; i++) {
    const entry = orderedEntries[i];
    const zebraBg = i % 2 === 0 ? '#ffffff' : '#f8fafc';
    const catStyle =
      categoryCellColors[entry.tocCategory] || categoryCellColors['管理・除外・下書き'];

    rows.push([entry.tocCategory, entry.name, entry.dataRows, '', entry.statusNote]);
    rowBgColors.push([catStyle.bg, zebraBg, zebraBg, zebraBg, zebraBg]);
    formulaList.push(['=HYPERLINK("#gid=' + entry.gid + '", "開く")']);
  }

  const totalRows = rows.length;
  const fullRange = tocSheet.getRange(1, 1, totalRows, 5);
  fullRange.setValues(rows);
  fullRange.setBackgrounds(rowBgColors);
  fullRange.setVerticalAlignment('middle');
  fullRange.setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);

  // HYPERLINK 数式を一括セット
  if (formulaList.length > 0) {
    const linkRange = tocSheet.getRange(5, 4, formulaList.length, 1);
    linkRange
      .setFormulas(formulaList)
      .setHorizontalAlignment('center')
      .setFontColor('#2563eb')
      .setFontWeight('bold');
  }

  // タイトル・ヘッダー装飾
  tocSheet
    .getRange(1, 1, 1, 5)
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontSize(12);
  tocSheet.getRange(1, 5).setHorizontalAlignment('right').setFontSize(9);

  tocSheet.getRange(2, 1, 1, 5).setFontColor('#334155').setFontWeight('bold').setFontSize(9);

  tocSheet
    .getRange(4, 1, 1, 5)
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setHorizontalAlignment('center');

  if (orderedEntries.length > 0) {
    // 区分列の文字色・太字、データ行数列の右揃え
    const catFgRows = orderedEntries.map(function (e) {
      const st = categoryCellColors[e.tocCategory] || categoryCellColors['管理・除外・下書き'];
      return [st.fg];
    });
    tocSheet
      .getRange(5, 1, orderedEntries.length, 1)
      .setFontColors(catFgRows)
      .setFontWeight('bold');
    tocSheet.getRange(5, 3, orderedEntries.length, 1).setHorizontalAlignment('right');
    tocSheet
      .getRange(4, 1, orderedEntries.length + 1, 5)
      .setBorder(true, true, true, true, true, true, '#cbd5e1', SpreadsheetApp.BorderStyle.SOLID);

    if (typeof tocSheet.setRowHeightsForced === 'function') {
      tocSheet.setRowHeightsForced(5, orderedEntries.length, 32);
    } else {
      tocSheet.setRowHeights(5, orderedEntries.length, 32);
    }
  }

  tocSheet.setRowHeight(1, 38);
  tocSheet.setRowHeight(2, 28);
  tocSheet.setRowHeight(3, 10);
  tocSheet.setRowHeight(4, 34);
  tocSheet.setFrozenRows(4);

  const tocColWidths = [210, 320, 105, 100, 290];
  for (let c = 0; c < tocColWidths.length; c++) {
    tocSheet.setColumnWidth(c + 1, tocColWidths[c]);
  }
}

/**
 * タブの左→右並び替え ＆ 5色カラーコーディングを適用する
 */
function reorderAndColorTabs_(ss, tocSheet, classified) {
  const plan = [{ sheet: tocSheet, color: SHEET_UI_CONFIG.TAB_COLORS.tocAndAdmin }];

  const pushBucket = function (list, color) {
    for (let i = 0; i < list.length; i++) {
      plan.push({ sheet: list[i].sheet, color: color });
    }
  };

  // 左から：_目次・管理 → 有効アイテム/システム → 有効生物 → 有効スキン → メモ/下書き → 除外MOD
  pushBucket(classified.management, SHEET_UI_CONFIG.TAB_COLORS.tocAndAdmin);
  pushBucket(classified.item, SHEET_UI_CONFIG.TAB_COLORS.activeItem);
  pushBucket(classified.creature, SHEET_UI_CONFIG.TAB_COLORS.activeCreature);
  pushBucket(classified.cosmetic, SHEET_UI_CONFIG.TAB_COLORS.activeCosmetic);
  pushBucket(classified.memo, SHEET_UI_CONFIG.TAB_COLORS.memo);
  pushBucket(classified.excluded, SHEET_UI_CONFIG.TAB_COLORS.excluded);

  for (let idx = 0; idx < plan.length; idx++) {
    const targetSheet = plan[idx].sheet;
    targetSheet.setTabColor(plan[idx].color);
    // 現在位置と目標位置（1始まり）が異なる場合のみ移動
    if (targetSheet.getIndex() !== idx + 1) {
      ss.setActiveSheet(targetSheet);
      ss.moveActiveSheet(idx + 1);
    }
  }
}
