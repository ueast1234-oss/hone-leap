/* =========================================================
   HONE - Main Application Script (app.js)
   英単語LEAP 全2,300語 学習PWA（0msオフライン即起動＆バックグラウンド同期）
   ========================================================= */

// Firebase SDK は起動を一切ブロックしないよう、オンライン時に動的 import で遅延読み込みする
let initializeApp;
let getAuth;
let onAuthStateChanged;
let signInWithEmailAndPassword;
let createUserWithEmailAndPassword;
let sendPasswordResetEmail;
let EmailAuthProvider;
let reauthenticateWithCredential;
let verifyBeforeUpdateEmail;
let signOut;
let updateProfile;
let getFirestore;
let doc;
let getDoc;
let setDoc;
let updateDoc;
let deleteField;
let collection;
let addDoc;
let query;
let where;
let getDocs;
let onSnapshot;
let serverTimestamp;

/* =========================================================
   定数・設定
   ========================================================= */
const STORAGE_KEYS = {
  STATE: "hone_state_v2",
  LEGACY_STATE: "hone_state_v1",
  PREFS: "hone_prefs_v2",
  LEGACY_PREFS: "hone_prefs_v1",
  CACHE_WORDS: "hone_words_cache_v2",
  CACHE_EXAMPLES: "hone_examples_cache_v3",
  CACHE_DERIVATIVES: "hone_derivatives_cache_v3",
  CACHE_BOOKS: "hone_books_catalog_v1",
  CACHE_BOOK_PREFIX: "hone_book_csv_v1_",
  GUEST_MODE: "hone_guest_mode_v1",
  DISMISS_RECOVERY: "hone_dismiss_recovery_v1",
  ONBOARDING_SEEN: "hone_onboarding_seen_v1",
  WRONG_HISTORY: "hone_wrong_history_v1",
  LAST_SEEN_VERSION: "hone_last_seen_version",
  DISMISSED_NOTICE: "hone_dismissed_notice_v1"
};

const APP_VERSION = "1.8.6";

const RELEASE_NOTES = [
  {
    version: "1.8.6",
    date: "2026-12-29",
    items: [
      "管理者画面（admin.html）の管理者UID設定を反映しました"
    ]
  },
  {
    version: "1.8.5",
    date: "2026-12-29",
    items: [
      "学習データ（例文・派生語・解説メモ CSV）を Google ドライブの最新データへ更新しました",
      "更新時の Google ドライブ自動連携ルール（CSV 差分反映・バージョン更新・最新コード同期）を整備しました"
    ]
  },
  {
    version: "1.8.4",
    date: "2026-12-29",
    items: [
      "運用管理用の管理者画面（admin.html）を新設しました",
      "オンライン起動時の遠隔お知らせバナー・メンテナンス案内表示に対応しました（オフライン時は影響なく通常起動します）",
      "設定画面および単語詳細から「誤字・不具合を報告」を送信できるようになりました"
    ]
  },
  {
    version: "1.8.3",
    date: "2026-12-22",
    items: [
      "ホーム・単語帳・学習・フレンド・記録の各トップ画面先頭に、スクロール連動の非固定・中央タイトルヘッダー（背景帯・影なし）を統一配置しました",
      "ホーム上部は「左：単語帳切替（長い場合は省略）／中央：HONE／右：設定ボタン」を3列グリッドで厳密に中央揃えにしました"
    ]
  },
  {
    version: "1.8.2",
    date: "2026-12-22",
    items: [
      "上部余白の二重適用を解消しました（トップ階層はセーフエリア＋12px、ヘッダーあり2階層目はセーフエリア＋6pxに整理し、ノッチなし端末でも自然に収まるように調整）",
      "単語帳の上部を元のフィルターカード構成（範囲入力・件数バッジ・習熟度チップ・折りたたみ「絞り込み」・折りたたみ「リスニング」）に戻しました（単語の縦積み＋意味の段分け・赤シートはそのまま維持）"
    ]
  },
  {
    version: "1.8.1",
    date: "2026-12-22",
    items: [
      "ライトミスト／ナイトチャコール／セージミスト／ダスティローズの元の落ち着いた配色・グラス調カード、ホームの2×2アクション配置、設定画面のカードデザインを復元しました",
      "単語帳は1単語ごとのカード枠＆下部赤シートバー（英／日ラベル付き）に戻しつつ、上段（単語・品詞・番号）＋下段（意味を1つずつ改行して縦に段分け）の見やすい縦積みレイアウトを維持・強化しました（派生語モードでも複数の意味を段分け表示）",
      "全タブの固定ヘッダー帯廃止・上部余白 +40px・設定画面の右上歯車非表示・ボタン折り返し防止など、操作性の改善はそのまま引き継いでいます"
    ]
  },
  {
    version: "1.8.0",
    date: "2026-12-22",
    items: [
      "カラー設計を面3段階（背景#E5E5EA・カード#FFFFFF・サブ面#F2F2F7）＆文字3段階に刷新し、品詞バッジもさりげなく色分けしました",
      "単語帳画面を全面整理：下部の赤シートバーを上部「英／日」トグルに統合し、1つの白いグループリスト＋縦積みレイアウトで見やすくしました",
      "全画面の上部余白を +40px に拡張してiPhone上端との被りを防ぎ、各タブに太字ページタイトルとアクセント付きアイコンを追加しました"
    ]
  },
  {
    version: "1.7.5",
    date: "2026-12-22",
    items: [
      "ライトテーマの配色を刷新し、アプリ背景を純白（#FFFFFF）・カードやリストを薄グレー（#F2F2F7）に反転してすっきり見やすくしました",
      "ホーム画面のドーナツグラフ・凡例・学習統計を白背景へ直接配置し、下部4アクションを1つのグループリストにまとめました",
      "全画面の上部にステータスバーとの干渉を防ぐ余白を一律確保し、ヘッダー背景も完全不透明に統一しました"
    ]
  },
  {
    version: "1.7.4",
    date: "2026-12-22",
    items: [
      "画面上端のすりガラスぼかしを撤去し、トップ階層・設定ヘッダーともにくっきり表示されるように改善しました",
      "設定画面のプルダウン矢印を単色細線のSVGアイコンへ変更し、アカウント欄「変更」ボタンの折り返しを修正しました"
    ]
  },
  {
    version: "1.7.3",
    date: "2026-12-22",
    items: [
      "全タブの固定ヘッダー帯を廃止し、ホーム上部は単語帳切替（ボトムシート）と設定アイコンのみのiOSネイティブデザインに刷新しました",
      "設定画面をiOS標準のグループリスト＆トグルスイッチに統一しました",
      "テストで間違えた単語を翌日まとめて復習できる「昨日の復習」機能を追加しました",
      "アップデート内容を自動でお知らせする更新履歴機能を追加しました"
    ]
  },
  {
    version: "1.7.0",
    date: "2026-12-16",
    items: [
      "確認テスト・リアルタイム対戦で、文字タップ・◀/▶ボタン・矢印キーによる途中カーソル修正と、1文字ごとの色分け判定に対応しました",
      "待機室からのワンタップ・フレンド招待バナーを追加しました",
      "『システム英単語』を追加し、単語帳をまたいだ見出し語の習熟度自動同期に対応しました"
    ]
  }
];

const DEFAULT_BOOKS_CATALOG = [
  {
    id: "leap",
    title: "英単語LEAP",
    wordsCsv: "./data/words.csv",
    examplesCsv: "./data/examples.csv",
    derivativesCsv: "./data/derivatives.csv",
    parts: [
      { label: "Part 1 (1〜400)", start: 1, end: 400 },
      { label: "Part 2 (401〜1000)", start: 401, end: 1000 },
      { label: "Part 3 (1001〜1400)", start: 1001, end: 1400 },
      { label: "Part 4 (1401〜2000)", start: 1401, end: 2000 },
      { label: "＋α (2001〜2300)", start: 2001, end: 2300 }
    ]
  }
];

const SYNTHETIC_EMAIL_DOMAINS = [
  "hone.local",
  "hone-app.local",
  "hone-app-beed6.firebaseapp.com"
];

const THEME_COLORS = {
  "mist": "#edf3f8",
  "night-charcoal": "#1b1f27",
  "sage-mist": "#eff5f2",
  "dusty-rose": "#f9f1f4"
};

const VIEW_TITLES = {
  home: "HONE",
  vocab: "単語帳",
  study: "学習",
  battle: "フレンド",
  progress: "記録",
  settings: "設定"
};

const DEFAULT_PREFS = {
  bookId: "leap",
  bookGoals: {}, // { [bookId]: { min, max } }
  homeChartMode: "all", // "all" | "main" | "deriv" | "example"
  goalMin: 1,
  goalMax: 100,
  voiceAccent: "en-US",
  autoAudio: true,
  keepPosOnRed: true,
  showFirstChar: true,
  hideOnScreenKeyboard: false,
  fontSize: "md",
  fontFamily: "sans",
  theme: "mist"
};

const DEFAULT_STATE = {
  ownerUid: "",
  loginId: "",
  recoveryEmail: "",
  nickname: "",
  friendId: "",
  levels: {}, // { [no]: 0 | 1 | 2 | 3 } 見出し語の習熟度（LEAP互換）
  streaks: {}, // { [no]: number } 見出し語の確認テストでの連続正解数（LEAP互換）
  wordLevels: {}, // { [normalizedWord]: 0 | 1 | 2 | 3 } 全単語帳共通の見出し語習熟度
  wordStreaks: {}, // { [normalizedWord]: number } 全単語帳共通の連続正解数
  derivLevels: {}, // { [dKey]: 0 | 1 | 2 | 3 } 派生語・関連語の独立した習熟度
  derivStreaks: {}, // { [dKey]: number } 派生語・関連語の連続正解数
  exampleLevels: {}, // { [exKey]: 0 | 1 | 2 | 3 } 例文の独立した習熟度
  exampleStreaks: {}, // { [exKey]: number } 例文の連続正解数
  studyLog: {}, // { [YYYY-MM-DD]: number } 日別学習単語数（カレンダー用）
  studiedIdsToday: [],
  studiedDate: "",
  streakDays: 0,
  lastStudyDate: "",
  friends: [], // [{ uid, nickname, friendId }] 相互承認済みフレンド
  friendUids: [], // 承認済みフレンドのUID一覧
  outgoingFriendUids: [], // 自分が申請送信中の相手UID一覧
  outgoingFriends: [], // [{ uid, nickname, friendId }] 承認待ち表示用
  updatedAt: 0
};

const STREAK_TO_PROMOTE = 3;

const LEVEL_FILTERS = [
  { level: "all", label: "すべて" },
  { level: "0", label: "未学習" },
  { level: "1", label: "苦手" },
  { level: "2", label: "うろ覚え" },
  { level: "3", label: "定着" }
];

const PART_RANGES = [
  { label: "Part 1 (1〜400)", start: 1, end: 400 },
  { label: "Part 2 (401〜1000)", start: 401, end: 1000 },
  { label: "Part 3 (1001〜1400)", start: 1001, end: 1400 },
  { label: "Part 4 (1401〜2000)", start: 1401, end: 2000 },
  { label: "＋α (2001〜2300)", start: 2001, end: 2300 }
];

/* =========================================================
   アプリケーション状態
   ========================================================= */
let auth = null;
let db = null;
let firebaseReady = false;
let firebaseInitPromise = null;
let authListenersBound = false;
let justSignedUpInteractive = false;
let currentUser = null;
let cloudUnsubscribe = null;
let friendReqUnsubscribe = null;
let friendUsersReqUnsubscribe = null;
let syncTimer = null;
let lastSyncTimeStr = "";
let skipRecoveryThisSession = false;

let booksCatalog = structuredClone(DEFAULT_BOOKS_CATALOG);
let currentBookId = "leap";
let wordsData = [];
let wordsByNo = new Map();
let examplesMap = new Map(); // no -> [{ rawEn, en, ja, exKey }]
let derivativesMap = new Map(); // no -> [{ no, word, pos, meaning, dKey }]

let state = structuredClone(DEFAULT_STATE);
let prefs = structuredClone(DEFAULT_PREFS);
let activeTab = "home";

// カレンダー表示状態
const _initNow = new Date();
let calYear = _initNow.getFullYear();
let calMonth = _initNow.getMonth();
let calSelectedDate = "";

// 単語帳状態
let vocabMin = 1;
let vocabMax = 100;
let vocabSelectedLevels = new Set(); // 空の場合は「すべて」、それ以外は "0","1","2","3" の複数選択
let vocabContentType = "main"; // "main" | "deriv" | "antonym" | "idiom" | "all-deriv" | "example"
let vocabSearchQuery = "";
let vocabTypeFoldOpen = false;
let vocabListenFoldOpen = false;
let redEnActive = false;
let redJaActive = false;

const VOCAB_TYPE_LABELS = {
  "main": "見出し語",
  "deriv": "派生語",
  "antonym": "対義語・類義語",
  "idiom": "熟語・関連語",
  "all-deriv": "派生・関連すべて",
  "example": "例文"
};

// 学習セットアップ状態
let currentStudyMode = "flashcard"; // "flashcard" | "quiz" | "paper" | "listen"
let studySelectedLevels = new Set(); // 空の場合は「すべて」、それ以外は "0","1","2","3" の複数選択

// フラッシュカード状態
let fcQueue = [];
let fcIndex = 0;
let fcFlipped = false;
let fcFormat = "en-ja";

// 確認テスト状態
let quizQueue = [];
let quizIndex = 0;
let quizFormat = "ja-en-type"; // "ja-en-type" | "en-ja" | "example-type" | "derivative-type"
let quizShowFirstChar = true;
let quizAnswers = {}; // { [key]: { correct: boolean, level: number } }
let quizIsRetest = false;
let singleJudged = false;

// タイピング入力状態（文字数非表示・先頭1文字表示切替・途中カーソル修正対応）
let spellFirstChar = "";
let spellTypedRest = "";
let spellCursorPos = 0;
let spellAcceptedNormalized = []; // 小文字英字のみに正規化した許容正解リスト
let spellDisplayAnswer = "";
let spellAudioTargetWord = "";
let spellJudged = false;

// 筆記テスト状態（テスト用紙形式・タイマー・採点）
let paperQueue = [];
let paperFormat = "en-ja";
let paperGradingMode = false;
let paperMarks = {}; // { [no]: boolean } true=○, false=×
let paperTimerId = null;
let paperTimeLeftSec = 0;
let paperConfiguredTimerSec = 300;

// 聞き流し状態（デフォルト: 1.0x / 1.4秒 = 1400ms）
let listenState = {
  active: false,
  playing: false,
  loop: true,
  speed: 1.0,
  intervalMs: 1400,
  queue: [],
  index: 0,
  timerId: null,
  utteranceToken: 0
};

// 対戦状態（スペリング早打ち：日本語→英語・例文・派生語 ＆ 1文字目表示切替対応）
let battleRoomUnsub = null;
let battleUsersUnsub = null;
let battleInvitesUnsub = null;
let activeBattleInvite = null;
let dismissedBattleInviteIds = new Set();
let sentBattleInviteUids = new Set();
let battleAuthChecking = false;
let battleRemoteRoomDoc = null;
let battleRemoteUsersMap = new Map();
let battleHostSeenOnce = false;
let battleTimerId = null;
let battleSpellFirstChar = "";
let battleSpellTypedRest = "";
let battleSpellCursorPos = 0;
let battleSpellAccepted = [];
let battleSpellDisplayAns = "";
let battleSession = {
  roomCode: "",
  sessionId: "",
  hostId: "",
  status: "waiting",
  isHost: false,
  localOnly: false,
  format: "ja-en",
  showFirstChar: true,
  minNo: 1,
  maxNo: 100,
  count: 10,
  questions: [],
  currentIndex: 0,
  answeredCurrent: false,
  timeLeft: 15,
  players: {}
};

// 学習中ロック制御（下部ナビ・ヘッダーアイコンを隠す）
function setStudyLockMode(locked) {
  document.body.classList.toggle("study-locked", Boolean(locked));
}

// フレンド詳細モーダル対象
let selectedFriend = null;

/* =========================================================
   DOM ヘルパー＆共通ユーティリティ
   ========================================================= */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function yesterdayKey() {
  const d = new Date(Date.now() - 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function showToast(msg) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2400);
}

function generateCode(len = 6) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function ensureFriendId(existing) {
  if (existing && /^HN-[A-Z0-9]{6}$/.test(existing)) return existing;
  if (existing && /^[A-Z0-9]{6}$/.test(existing)) return `HN-${existing}`;
  return `HN-${generateCode(6)}`;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* =========================================================
   設定・ローカル状態の読み書き
   ========================================================= */
function loadLocalPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PREFS) || localStorage.getItem(STORAGE_KEYS.LEGACY_PREFS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (!THEME_COLORS[parsed.theme]) parsed.theme = "mist";
      prefs = {
        ...DEFAULT_PREFS,
        ...parsed,
        bookGoals: (parsed.bookGoals && typeof parsed.bookGoals === "object") ? parsed.bookGoals : {}
      };
    }
  } catch (_) {}
  currentBookId = prefs.bookId || "leap";
  const savedGoal = prefs.bookGoals?.[currentBookId];
  if (savedGoal && savedGoal.min && savedGoal.max) {
    prefs.goalMin = Number(savedGoal.min);
    prefs.goalMax = Number(savedGoal.max);
  }
  vocabMin = prefs.goalMin || 1;
  vocabMax = prefs.goalMax || 100;
  applyPrefsToDom();
}

function saveLocalPrefs() {
  try {
    localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(prefs));
  } catch (_) {}
}

function applyPrefsToDom() {
  const theme = THEME_COLORS[prefs.theme] ? prefs.theme : "mist";
  document.documentElement.setAttribute("data-theme", theme);
  document.body.setAttribute("data-theme", theme);
  document.body.setAttribute("data-font", prefs.fontFamily || "sans");
  document.body.setAttribute("data-size", prefs.fontSize || "md");

  const metaTheme = $("#metaThemeColor");
  if (metaTheme) metaTheme.setAttribute("content", THEME_COLORS[theme] || "#edf3f8");

  const hideKbd = Boolean(prefs.hideOnScreenKeyboard);
  document.body.classList.toggle("kbd-hidden", hideKbd);
  $$("[data-toggle-kbd]").forEach((btn) => {
    btn.textContent = hideKbd ? "画面キーボードを表示" : "画面キーボードを隠す";
  });

  updateRedSheetClasses();
}

function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STATE) || localStorage.getItem(STORAGE_KEYS.LEGACY_STATE);
    if (raw) {
      const parsed = JSON.parse(raw);
      const normalizedLevels = extractNormalizedLevelsMap(parsed);
      const normalizedWordLevels = extractNormalizedWordLevelsMap(parsed);
      const normalizedDerivLevels = extractNormalizedDerivLevelsMap(parsed);
      const normalizedExampleLevels = extractNormalizedExampleLevelsMap(parsed);
      state = {
        ...DEFAULT_STATE,
        ...parsed,
        levels: Object.keys(normalizedLevels).length > 0 ? normalizedLevels : (parsed.levels || {}),
        wordLevels: Object.keys(normalizedWordLevels).length > 0 ? normalizedWordLevels : (parsed.wordLevels || {}),
        wordStreaks: (parsed.wordStreaks && typeof parsed.wordStreaks === "object") ? parsed.wordStreaks : {},
        derivLevels: Object.keys(normalizedDerivLevels).length > 0 ? normalizedDerivLevels : (parsed.derivLevels || {}),
        derivStreaks: (parsed.derivStreaks && typeof parsed.derivStreaks === "object") ? parsed.derivStreaks : {},
        exampleLevels: Object.keys(normalizedExampleLevels).length > 0 ? normalizedExampleLevels : (parsed.exampleLevels || {}),
        exampleStreaks: (parsed.exampleStreaks && typeof parsed.exampleStreaks === "object") ? parsed.exampleStreaks : {},
        friendId: ensureFriendId(parsed.friendId || parsed.friendCode)
      };
    } else {
      state.friendId = ensureFriendId("");
    }
  } catch (_) {
    state.friendId = ensureFriendId("");
  }
  normalizeDailyState();
}

function saveLocalState(markUpdated = true) {
  if (markUpdated) state.updatedAt = Date.now();
  try {
    const toStore = {
      ...state,
      ratings: state.levels || {},
      wordLevels: state.wordLevels || {},
      wordStreaks: state.wordStreaks || {},
      derivLevels: state.derivLevels || {},
      derivStreaks: state.derivStreaks || {},
      exampleLevels: state.exampleLevels || {},
      exampleStreaks: state.exampleStreaks || {}
    };
    localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(toStore));
  } catch (_) {}
  if (markUpdated && firebaseReady && currentUser) {
    scheduleCloudSync();
  }
}

function normalizeDailyState() {
  const today = todayKey();
  if (!state.studyLog || typeof state.studyLog !== "object") state.studyLog = {};
  if (state.studiedDate !== today) {
    state.studiedDate = today;
    state.studiedIdsToday = [];
  } else if (Array.isArray(state.studiedIdsToday) && state.studiedIdsToday.length > 0) {
    state.studyLog[today] = Math.max(Number(state.studyLog[today] || 0), state.studiedIdsToday.length);
  }
  if (state.lastStudyDate && state.lastStudyDate !== today && state.lastStudyDate !== yesterdayKey()) {
    state.streakDays = 0;
  }
  if (!calSelectedDate) calSelectedDate = today;
}

function makeDerivKey(no, word) {
  return `${Number(no)}::${String(word || "").trim()}`;
}

function getDerivLevel(dKey) {
  if (!dKey) return 0;
  return Math.max(0, Math.min(3, Number(state.derivLevels?.[dKey] || 0)));
}

function makeExampleKey(no, rawEn) {
  return `${Number(no)}::${String(rawEn || "").trim()}`;
}

function getExampleLevel(exKey) {
  if (!exKey) return 0;
  return Math.max(0, Math.min(3, Number(state.exampleLevels?.[exKey] || 0)));
}

function recordStudiedItemToday(studyKey) {
  normalizeDailyState();
  const today = todayKey();
  if (!Array.isArray(state.studiedIdsToday)) state.studiedIdsToday = [];
  if (!state.studiedIdsToday.includes(studyKey)) {
    state.studiedIdsToday.push(studyKey);
    if (state.lastStudyDate !== today) {
      state.streakDays = state.lastStudyDate === yesterdayKey() ? (state.streakDays || 0) + 1 : 1;
      state.lastStudyDate = today;
    }
  }
  state.studyLog[today] = Math.max(Number(state.studyLog[today] || 0), state.studiedIdsToday.length);
}

function normalizeWordKey(word) {
  return String(word || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function getWordLevel(no, wordObj = null) {
  const w = wordObj || wordsByNo.get(Number(no));
  const wKey = w ? normalizeWordKey(w.word) : "";
  if (wKey && state.wordLevels && state.wordLevels[wKey] !== undefined) {
    return Math.max(0, Math.min(3, Number(state.wordLevels[wKey] || 0)));
  }
  if (currentBookId === "leap" && state.levels && state.levels[String(no)] !== undefined) {
    return Math.max(0, Math.min(3, Number(state.levels[String(no)] || 0)));
  }
  return 0;
}

function migrateLegacyLevelsToWordLevels() {
  if (currentBookId !== "leap" || !wordsData.length) return;
  if (!state.levels || typeof state.levels !== "object") state.levels = {};
  if (!state.wordLevels || typeof state.wordLevels !== "object") state.wordLevels = {};
  if (!state.streaks || typeof state.streaks !== "object") state.streaks = {};
  if (!state.wordStreaks || typeof state.wordStreaks !== "object") state.wordStreaks = {};

  let changed = false;
  wordsData.forEach((w) => {
    const wKey = normalizeWordKey(w.word);
    if (!wKey) return;
    const noKey = String(w.no);
    const hasWordLv = state.wordLevels[wKey] !== undefined;
    const hasNoLv = state.levels[noKey] !== undefined;

    if (hasWordLv) {
      const wLv = Math.max(0, Math.min(3, Number(state.wordLevels[wKey] || 0)));
      if (Number(state.levels[noKey] || 0) !== wLv) {
        state.levels[noKey] = wLv;
        changed = true;
      }
    } else if (hasNoLv) {
      const nLv = Math.max(0, Math.min(3, Number(state.levels[noKey] || 0)));
      if (nLv > 0) {
        state.wordLevels[wKey] = nLv;
        changed = true;
      }
    }

    if (state.wordStreaks[wKey] === undefined && Number(state.streaks[noKey] || 0) > 0) {
      state.wordStreaks[wKey] = Number(state.streaks[noKey] || 0);
      changed = true;
    }
  });
  if (changed) {
    saveLocalState(false);
  }
}

function setWordLevel(no, lv) {
  const clamped = Math.max(0, Math.min(3, Number(lv) || 0));
  if (!state.wordLevels || typeof state.wordLevels !== "object") state.wordLevels = {};
  const w = wordsByNo.get(Number(no));
  const wKey = w ? normalizeWordKey(w.word) : "";
  if (wKey) {
    state.wordLevels[wKey] = clamped;
  }
  if (currentBookId === "leap") {
    if (!state.levels || typeof state.levels !== "object") state.levels = {};
    state.levels[String(no)] = clamped;
  }
  recordStudiedItemToday(wKey ? `w:${wKey}` : String(no));
  saveLocalState(true);
}

function setDerivLevel(dKey, lv) {
  if (!dKey) return;
  const clamped = Math.max(0, Math.min(3, Number(lv) || 0));
  if (!state.derivLevels || typeof state.derivLevels !== "object") state.derivLevels = {};
  state.derivLevels[String(dKey)] = clamped;
  recordStudiedItemToday(`d:${dKey}`);
  saveLocalState(true);
}

function setExampleLevel(exKey, lv) {
  if (!exKey) return;
  const clamped = Math.max(0, Math.min(3, Number(lv) || 0));
  if (!state.exampleLevels || typeof state.exampleLevels !== "object") state.exampleLevels = {};
  state.exampleLevels[String(exKey)] = clamped;
  recordStudiedItemToday(`e:${exKey}`);
  saveLocalState(true);
}

/* =========================================================
   CSV 読み込み＆パース（日本語ヘッダー＆英語ヘッダー両対応）
   ========================================================= */
function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let cur = "";
  let inQuotes = false;
  const cleaned = String(text || "").replace(/^\uFEFF/, "");

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch === '"') {
      if (inQuotes && cleaned[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      row.push(cur.trim());
      cur = "";
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (ch === "\r" && cleaned[i + 1] === "\n") i++;
      row.push(cur.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      cur = "";
    } else {
      cur += ch;
    }
  }
  row.push(cur.trim());
  if (row.some((cell) => cell.length > 0)) rows.push(row);

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.replace(/^\uFEFF/, "").trim());
  return rows.slice(1).map((cols) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? "";
    });
    return obj;
  });
}

function splitMeanings(raw) {
  const text = String(raw || "").trim();
  if (!text) return ["—"];
  // ①②③ などの丸数字区切りがある場合は丸数字の手前で分割
  if (/[①②③④⑤⑥⑦⑧⑨⑩]/.test(text)) {
    const parts = text
      .split(/\s*(?=[①②③④⑤⑥⑦⑧⑨⑩])/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length) return parts;
  }
  const parts = text
    .split(/[／/|;；\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length ? parts : [text];
}

function buildExamplesMap(rows) {
  examplesMap.clear();
  rows.forEach((r) => {
    const no = Number(r["単語番号"] || r.no || r.id || 0);
    if (!no) return;
    const rawEn = (r["例文"] || r.example_en || r.en || r.example || "").trim();
    const ja = (r["日本語訳"] || r.example_ja || r.ja || r.translation || "").trim();
    if (!rawEn) return;
    const cleanEn = rawEn.replace(/\[\[([^\]]+)\]\]/g, "$1");
    if (!examplesMap.has(no)) examplesMap.set(no, []);
    examplesMap.get(no).push({ rawEn, en: cleanEn, ja, exKey: makeExampleKey(no, rawEn) });
  });
}

function buildDerivativesMap(rows) {
  derivativesMap.clear();
  rows.forEach((r) => {
    const no = Number(r["単語番号"] || r.no || r.id || 0);
    const word = (r["派生語"] || r.derivative || r.word || r.en || "").trim();
    const pos = (r["品詞"] || r.pos || r.part_of_speech || "").trim();
    const meaning = (r["意味"] || r["主な意味"] || r.meaning || r.ja || r.jp || "").trim();
    // 意味が空欄の派生語も補完せずそのまま単語帳表示用に保持する
    if (!no || !word) return;
    if (!derivativesMap.has(no)) derivativesMap.set(no, []);
    derivativesMap.get(no).push({ no, word, pos, meaning, dKey: makeDerivKey(no, word) });
  });
}

function syncMaxRangeInputs() {
  const maxNo = wordsData.length ? wordsData[wordsData.length - 1].no : 2300;
  ["#homeGoalMin", "#homeGoalMax", "#vocabMin", "#vocabMax", "#studyMin", "#studyMax", "#battleMin", "#battleMax", "#fcLimitInput"].forEach((sel) => {
    const el = $(sel);
    if (el) el.max = String(maxNo);
  });
}

function getCurrentBookMeta() {
  return booksCatalog.find((b) => b.id === currentBookId) || booksCatalog[0] || DEFAULT_BOOKS_CATALOG[0];
}

function getBookCsvCacheKey(bookId, kind) {
  if (bookId === "leap") {
    if (kind === "words") return STORAGE_KEYS.CACHE_WORDS;
    if (kind === "examples") return STORAGE_KEYS.CACHE_EXAMPLES;
    if (kind === "derivatives") return STORAGE_KEYS.CACHE_DERIVATIVES;
  }
  return `${STORAGE_KEYS.CACHE_BOOK_PREFIX}${bookId}_${kind}`;
}

function loadCachedBooksCatalogSync() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CACHE_BOOKS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        booksCatalog = parsed;
      }
    }
  } catch (_) {}
  if (!booksCatalog.some((b) => b.id === currentBookId)) {
    currentBookId = booksCatalog[0]?.id || "leap";
  }
}

async function fetchBooksCatalog() {
  try {
    const res = await fetch("./data/books.json");
    if (res && res.ok) {
      const parsed = await res.json();
      if (Array.isArray(parsed) && parsed.length > 0) {
        booksCatalog = parsed;
        try { localStorage.setItem(STORAGE_KEYS.CACHE_BOOKS, JSON.stringify(parsed)); } catch (_) {}
      }
    }
  } catch (_) {}
  if (!booksCatalog.some((b) => b.id === currentBookId)) {
    currentBookId = booksCatalog[0]?.id || "leap";
    prefs.bookId = currentBookId;
    saveLocalPrefs();
  }
}

// 起動0ms用：localStorage に保存済みのCSVキャッシュを同期読み込み
function loadCachedVocabularySync() {
  loadCachedBooksCatalogSync();
  const book = getCurrentBookMeta();
  examplesMap.clear();
  derivativesMap.clear();
  try {
    const cachedE = book.examplesCsv ? localStorage.getItem(getBookCsvCacheKey(book.id, "examples")) : "";
    const cachedD = book.derivativesCsv ? localStorage.getItem(getBookCsvCacheKey(book.id, "derivatives")) : "";
    const cachedW = localStorage.getItem(getBookCsvCacheKey(book.id, "words"));
    if (cachedE) buildExamplesMap(parseCsvRows(cachedE));
    if (cachedD) buildDerivativesMap(parseCsvRows(cachedD));
    if (cachedW) {
      const parsed = normalizeWords(parseCsvRows(cachedW));
      if (parsed.length) wordsData = parsed;
    }
  } catch (_) {}
  migrateLegacyLevelsToWordLevels();
  syncMaxRangeInputs();
}

function normalizeWords(rows) {
  const list = rows
    .map((r, idx) => {
      const no = Number(r["単語番号"] || r.no || r.id || idx + 1);
      const word = (r["英単語"] || r.word || r.en || "").trim();
      const unit = (r["単元"] || r.unit || "").trim();
      const pos = (r["品詞"] || r.pos || r.part_of_speech || "").trim();
      const rawMeaning = (r["主な意味"] || r.meanings || r.meaning || r.jp || "").trim();
      const phonetic = (r["発音記号"] || r.phonetic || r.ipa || "").trim();
      const core = (r["コア・解説"] || r.note || r.memo || "").trim();
      const inlinePhrase = (r["フレーズ・例文"] || "").trim();

      if (inlinePhrase && !examplesMap.has(no)) {
        examplesMap.set(no, [{
          rawEn: inlinePhrase,
          en: inlinePhrase.replace(/\[\[([^\]]+)\]\]/g, "$1"),
          ja: "",
          exKey: makeExampleKey(no, inlinePhrase)
        }]);
      }

      return {
        no,
        unit,
        word,
        pos,
        rawMeaning,
        meanings: splitMeanings(rawMeaning),
        phonetic,
        note: core
      };
    })
    .filter((w) => w.no > 0 && w.word)
    .sort((a, b) => a.no - b.no);

  wordsByNo.clear();
  list.forEach((w) => wordsByNo.set(w.no, w));
  return list;
}

async function loadVocabularyData(skipCatalogFetch = false) {
  if (!skipCatalogFetch) {
    await fetchBooksCatalog();
  }
  const book = getCurrentBookMeta();
  try {
    const [wRes, eRes, dRes] = await Promise.all([
      fetch(book.wordsCsv || "./data/words.csv"),
      book.examplesCsv ? fetch(book.examplesCsv).catch(() => null) : Promise.resolve(null),
      book.derivativesCsv ? fetch(book.derivativesCsv).catch(() => null) : Promise.resolve(null)
    ]);
    if (!wRes || !wRes.ok) throw new Error("words.csv fetch failed");
    const wText = await wRes.text();

    examplesMap.clear();
    if (eRes && eRes.ok) {
      const eText = await eRes.text();
      try { localStorage.setItem(getBookCsvCacheKey(book.id, "examples"), eText); } catch (_) {}
      buildExamplesMap(parseCsvRows(eText));
    }

    derivativesMap.clear();
    if (dRes && dRes.ok) {
      const dText = await dRes.text();
      try { localStorage.setItem(getBookCsvCacheKey(book.id, "derivatives"), dText); } catch (_) {}
      buildDerivativesMap(parseCsvRows(dText));
    }

    const parsedWords = normalizeWords(parseCsvRows(wText));
    if (!parsedWords.length) throw new Error("words.csv parsed 0 words");
    wordsData = parsedWords;
    try { localStorage.setItem(getBookCsvCacheKey(book.id, "words"), wText); } catch (_) {}
  } catch (err) {
    console.warn("Using cached CSV fallback:", err);
    loadCachedVocabularySync();
  }

  migrateLegacyLevelsToWordLevels();
  syncMaxRangeInputs();
  syncBookFeatureVisibility();
}

async function switchBook(nextBookId) {
  const target = booksCatalog.find((b) => b.id === nextBookId);
  if (!target || target.id === currentBookId) return;

  // 現在の単語帳の目標範囲を保存
  if (!prefs.bookGoals || typeof prefs.bookGoals !== "object") prefs.bookGoals = {};
  prefs.bookGoals[currentBookId] = { min: prefs.goalMin || 1, max: prefs.goalMax || 100 };

  currentBookId = target.id;
  prefs.bookId = currentBookId;

  // 切り替え先のキャッシュがあれば即座に反映（0ms体感）
  wordsData = [];
  wordsByNo.clear();
  examplesMap.clear();
  derivativesMap.clear();
  loadCachedVocabularySync();

  const applySavedGoalForCurrentBook = () => {
    const maxNo = wordsData.length ? wordsData[wordsData.length - 1].no : 100;
    const saved = prefs.bookGoals?.[currentBookId];
    prefs.goalMin = saved?.min ? Math.max(1, Math.min(maxNo, Number(saved.min))) : 1;
    prefs.goalMax = saved?.max ? Math.max(prefs.goalMin, Math.min(maxNo, Number(saved.max))) : Math.min(100, maxNo);
    vocabMin = prefs.goalMin;
    vocabMax = prefs.goalMax;
    ["#studyMin", "#studyMax", "#battleMin", "#battleMax"].forEach((sel) => {
      const el = $(sel);
      if (el) delete el.dataset.touched;
    });
    if ($("#studyMin")) $("#studyMin").value = String(prefs.goalMin);
    if ($("#studyMax")) $("#studyMax").value = String(prefs.goalMax);
    if ($("#battleMin")) $("#battleMin").value = String(prefs.goalMin);
    if ($("#battleMax")) $("#battleMax").value = String(prefs.goalMax);
    saveLocalPrefs();
  };

  if (wordsData.length) {
    applySavedGoalForCurrentBook();
    syncBookFeatureVisibility();
    renderAll();
  }

  await loadVocabularyData(true);
  applySavedGoalForCurrentBook();
  syncBookFeatureVisibility();
  renderAll();
  showToast(`「${target.title}」に切り替えました`);
}

function formatExampleHighlightedHtml(rawEn) {
  const escaped = escapeHtml(rawEn);
  return escaped.replace(/\[\[([^\]]+)\]\]/g, '<span class="ex-highlight">$1</span>');
}

function formatExampleClozeHtml(rawEn, targetWord) {
  const escaped = escapeHtml(rawEn);
  if (/\[\[([^\]]+)\]\]/.test(escaped)) {
    return escaped.replace(/\[\[([^\]]+)\]\]/g, '<span class="cloze-blank">（　　）</span>');
  }
  if (targetWord) {
    const re = new RegExp(`\\b${targetWord.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    return escaped.replace(re, '<span class="cloze-blank">（　　）</span>');
  }
  return escaped;
}

/* =========================================================
   Firebase 初期化・認証・クラウド同期（オンライン時のみ非同期ロード）
   ========================================================= */
async function initFirebaseIfAvailable() {
  if (firebaseReady && auth && db) return true;
  if (navigator.onLine === false) return false;
  if (firebaseInitPromise) return firebaseInitPromise;

  firebaseInitPromise = (async () => {
    try {
      const [cfgModule, appMod, authMod, fsMod] = await Promise.all([
        import("./firebase-config.js"),
        import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
        import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js"),
        import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js")
      ]);
      const firebaseConfig = cfgModule.firebaseConfig || cfgModule.default;
      if (!firebaseConfig || !firebaseConfig.apiKey) return false;

      initializeApp = appMod.initializeApp;
      getAuth = authMod.getAuth;
      onAuthStateChanged = authMod.onAuthStateChanged;
      signInWithEmailAndPassword = authMod.signInWithEmailAndPassword;
      createUserWithEmailAndPassword = authMod.createUserWithEmailAndPassword;
      sendPasswordResetEmail = authMod.sendPasswordResetEmail;
      EmailAuthProvider = authMod.EmailAuthProvider;
      reauthenticateWithCredential = authMod.reauthenticateWithCredential;
      verifyBeforeUpdateEmail = authMod.verifyBeforeUpdateEmail;
      signOut = authMod.signOut;
      updateProfile = authMod.updateProfile;

      getFirestore = fsMod.getFirestore;
      doc = fsMod.doc;
      getDoc = fsMod.getDoc;
      setDoc = fsMod.setDoc;
      updateDoc = fsMod.updateDoc;
      deleteField = fsMod.deleteField;
      collection = fsMod.collection;
      addDoc = fsMod.addDoc;
      query = fsMod.query;
      where = fsMod.where;
      getDocs = fsMod.getDocs;
      onSnapshot = fsMod.onSnapshot;
      serverTimestamp = fsMod.serverTimestamp;

      const app = initializeApp(firebaseConfig);
      auth = getAuth(app);
      db = getFirestore(app);
      firebaseReady = true;
      return true;
    } catch (err) {
      console.warn("Firebase unavailable (silent offline fallback):", err);
      firebaseInitPromise = null;
      return false;
    }
  })();

  return firebaseInitPromise;
}

let authInitialResolved = false;
let authInitialResolveFn = null;
const authInitialPromise = new Promise((resolve) => {
  authInitialResolveFn = resolve;
});

async function startBackgroundFirebaseSync() {
  if (navigator.onLine === false) return false;
  try {
    const ok = await initFirebaseIfAvailable();
    if (!ok) return false;
    setupAuthListeners();
    fetchRemoteAppConfig().catch(() => {});
    return true;
  } catch (_) {
    return false;
  }
}

let currentRemoteNoticeSig = "";

async function fetchRemoteAppConfig() {
  if (navigator.onLine === false || !firebaseReady || !db || !getDoc || !doc) return;
  try {
    const snap = await getDoc(doc(db, "appConfig", "global"));
    if (!snap.exists()) return;
    const cfg = snap.data() || {};

    const maintEl = $("#maintenanceOverlay");
    const maintMsgEl = $("#maintenanceMessage");
    if (cfg.maintenanceEnabled === true) {
      if (maintMsgEl) {
        maintMsgEl.textContent = (cfg.maintenanceMessage || "").trim() || "現在メンテナンス中です。しばらく経ってから再度お試しください。";
      }
      maintEl?.classList.remove("hidden");
    } else {
      maintEl?.classList.add("hidden");
    }

    const bannerEl = $("#remoteNoticeBanner");
    const titleEl = $("#remoteNoticeTitle");
    const textEl = $("#remoteNoticeText");
    const title = (cfg.noticeTitle || "").trim();
    const body = (cfg.noticeBody || "").trim();
    if (cfg.noticeEnabled === true && (title || body)) {
      const sig = `${cfg.updatedAtMs || ""}_${title}_${body}`;
      currentRemoteNoticeSig = sig;
      let dismissedSig = "";
      try { dismissedSig = localStorage.getItem(STORAGE_KEYS.DISMISSED_NOTICE) || ""; } catch (_) {}
      if (dismissedSig !== sig && bannerEl) {
        if (titleEl) {
          titleEl.textContent = title;
          titleEl.classList.toggle("hidden", !title);
        }
        if (textEl) {
          textEl.textContent = body;
          textEl.classList.toggle("hidden", !body);
        }
        bannerEl.classList.toggle("warning", cfg.noticeType === "warning");
        bannerEl.classList.remove("hidden");
      }
    } else {
      bannerEl?.classList.add("hidden");
    }
  } catch (_) {
    // オフライン・権限エラー時は何も出さず通常動作させる
  }
}

function openReportModal(prefillNo = "", prefillWord = "") {
  const modal = $("#reportModal");
  if (!modal) return;
  if ($("#reportWordNo")) $("#reportWordNo").value = prefillNo ? String(prefillNo) : "";
  if ($("#reportWord")) $("#reportWord").value = prefillWord ? String(prefillWord) : "";
  if ($("#reportMessage")) $("#reportMessage").value = "";
  if ($("#reportStatusMsg")) {
    $("#reportStatusMsg").textContent = "";
    $("#reportStatusMsg").style.color = "";
  }
  modal.classList.remove("hidden");
}

function closeReportModal() {
  $("#reportModal")?.classList.add("hidden");
}

async function submitUserReport(e) {
  e.preventDefault();
  const statusEl = $("#reportStatusMsg");
  const btn = $("#btnSubmitReport");
  const message = ($("#reportMessage")?.value || "").trim();
  const wordNo = ($("#reportWordNo")?.value || "").trim();
  const word = ($("#reportWord")?.value || "").trim();

  if (!message) {
    if (statusEl) {
      statusEl.style.color = "#e05252";
      statusEl.textContent = "報告内容を入力してください。";
    }
    return;
  }
  if (navigator.onLine === false) {
    if (statusEl) {
      statusEl.style.color = "#e05252";
      statusEl.textContent = "オフラインのため送信できません。通信環境のある場所で再度お試しください。";
    }
    return;
  }

  if (btn) btn.disabled = true;
  if (statusEl) {
    statusEl.style.color = "var(--text-sub)";
    statusEl.textContent = "送信中...";
  }
  try {
    const ok = await initFirebaseIfAvailable();
    if (!ok || !db || !addDoc || !collection) {
      throw new Error("Firebase unavailable");
    }
    const book = getActiveBookMeta();
    await addDoc(collection(db, "reports"), {
      bookId: book?.id || prefs.bookId || "leap",
      bookTitle: book?.title || "",
      wordNo,
      word,
      message,
      uid: currentUser?.uid || "guest",
      loginId: state.loginId || "",
      nickname: state.nickname || "",
      appVersion: APP_VERSION,
      status: "open",
      createdAtMs: Date.now(),
      createdAt: serverTimestamp()
    });
    if (statusEl) {
      statusEl.style.color = "var(--lv-3)";
      statusEl.textContent = "送信しました。ご報告ありがとうございます！";
    }
    setTimeout(() => {
      closeReportModal();
    }, 900);
  } catch (err) {
    console.warn("Submit report failed:", err);
    if (statusEl) {
      statusEl.style.color = "#e05252";
      statusEl.textContent = "送信に失敗しました。時間をおいて再度お試しください。";
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function ensureFirebaseAndAuthReady(timeoutMs = 3500) {
  if (navigator.onLine === false) return false;
  const ok = await startBackgroundFirebaseSync();
  if (!ok || !firebaseReady || !db || !auth) return false;
  if (!authInitialResolved) {
    if (typeof auth.authStateReady === "function") {
      try {
        await Promise.race([
          auth.authStateReady(),
          new Promise((r) => setTimeout(r, timeoutMs))
        ]);
      } catch (_) {}
    } else {
      await Promise.race([
        authInitialPromise,
        new Promise((r) => setTimeout(r, timeoutMs))
      ]);
    }
  }
  if (!currentUser && auth.currentUser) {
    currentUser = auth.currentUser;
  }
  return Boolean(firebaseReady && db && currentUser);
}

function isRealEmail(email) {
  if (!email || !email.includes("@")) return false;
  return !SYNTHETIC_EMAIL_DOMAINS.some((d) => email.toLowerCase().endsWith(`@${d}`));
}

function extractLoginIdFromEmail(email) {
  if (!email) return "";
  for (const domain of SYNTHETIC_EMAIL_DOMAINS) {
    const suffix = `@${domain}`;
    if (email.toLowerCase().endsWith(suffix)) {
      return email.slice(0, -suffix.length);
    }
  }
  return email;
}

async function resolveLoginEmail(rawInput) {
  const trimmed = rawInput.trim();
  if (trimmed.includes("@")) return [trimmed];

  const cleanId = trimmed.toLowerCase();
  const candidates = [];

  if (firebaseReady && db) {
    try {
      const mapSnap = await getDoc(doc(db, "usernames", cleanId));
      if (mapSnap.exists() && mapSnap.data()?.email) {
        candidates.push(mapSnap.data().email);
      }
    } catch (_) {}
  }

  SYNTHETIC_EMAIL_DOMAINS.forEach((d) => {
    const addr = `${cleanId}@${d}`;
    if (!candidates.includes(addr)) candidates.push(addr);
  });
  return candidates;
}

function updateSyncUi() {
  const dot = $("#syncDot");
  const statusText = $("#syncStatusText");
  const loginIdEl = $("#authCurrentLoginId");
  const friendIdEl = $("#authFriendId");
  const friendMyIdEl = $("#friendMyIdDisplay");
  const recoveryStatusEl = $("#authRecoveryStatus");
  const logoutBtn = $("#btnLogout");

  state.friendId = ensureFriendId(state.friendId);
  if (friendIdEl) friendIdEl.textContent = state.friendId;
  if (friendMyIdEl) friendMyIdEl.textContent = state.friendId;

  if (firebaseReady && currentUser) {
    dot?.classList.add("online");
    const dispId = state.loginId || extractLoginIdFromEmail(currentUser.email || "");
    const timeSuffix = lastSyncTimeStr ? ` ・ ${lastSyncTimeStr}` : "";
    if (statusText) statusText.textContent = `クラウド同期中（${state.nickname || dispId || "ログイン済み"}）${timeSuffix}`;
    if (loginIdEl) loginIdEl.textContent = dispId || "ログイン済み";

    const realMail = isRealEmail(currentUser.email) ? currentUser.email : state.recoveryEmail;
    if (recoveryStatusEl) {
      recoveryStatusEl.textContent = realMail ? `登録済み (${realMail})` : "未登録";
    }
    if (logoutBtn) {
      logoutBtn.textContent = "ログアウト";
      logoutBtn.style.color = "var(--lv-1)";
    }
  } else {
    dot?.classList.remove("online");
    if (statusText) statusText.textContent = "ゲスト利用中（この端末に自動保存）";
    if (loginIdEl) loginIdEl.textContent = "未ログイン";
    if (recoveryStatusEl) recoveryStatusEl.textContent = "ログイン後に設定可能";
    if (logoutBtn) {
      logoutBtn.textContent = "ログイン / 新規登録";
      logoutBtn.style.color = "var(--accent-strong)";
    }
  }
}

function buildMasterySummary() {
  const stats = computeStats(wordsData);
  return {
    total: stats.total,
    lv0: stats.lv0,
    lv1: stats.lv1,
    lv2: stats.lv2,
    lv3: stats.lv3,
    pct: stats.pct
  };
}

function nowTimeHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function extractNormalizedLevelsMap(remote) {
  const out = {};
  if (remote?.ratings && typeof remote.ratings === "object") {
    for (const [k, v] of Object.entries(remote.ratings)) {
      const n = Number(v);
      if (!Number.isNaN(n)) out[k] = Math.max(0, Math.min(3, n));
    }
  }
  if (remote?.levels && typeof remote.levels === "object") {
    for (const [k, v] of Object.entries(remote.levels)) {
      const n = Number(v);
      if (!Number.isNaN(n)) out[k] = Math.max(0, Math.min(3, n));
    }
  }
  return out;
}

function extractNormalizedWordLevelsMap(remote) {
  const out = {};
  if (remote?.wordLevels && typeof remote.wordLevels === "object") {
    for (const [k, v] of Object.entries(remote.wordLevels)) {
      const n = Number(v);
      const nk = normalizeWordKey(k);
      if (nk && !Number.isNaN(n)) out[nk] = Math.max(0, Math.min(3, n));
    }
  }
  return out;
}

function extractNormalizedDerivLevelsMap(remote) {
  const out = {};
  if (remote?.derivLevels && typeof remote.derivLevels === "object") {
    for (const [k, v] of Object.entries(remote.derivLevels)) {
      const n = Number(v);
      if (!Number.isNaN(n)) out[k] = Math.max(0, Math.min(3, n));
    }
  }
  return out;
}

function extractNormalizedExampleLevelsMap(remote) {
  const out = {};
  if (remote?.exampleLevels && typeof remote.exampleLevels === "object") {
    for (const [k, v] of Object.entries(remote.exampleLevels)) {
      const n = Number(v);
      if (!Number.isNaN(n)) out[k] = Math.max(0, Math.min(3, n));
    }
  }
  return out;
}

function applyRemoteSnapshotToState(remote, uid, isInitialLogin = false) {
  const sameOwner = !state.ownerUid || state.ownerUid === uid;
  const baseLocal = sameOwner ? state : structuredClone(DEFAULT_STATE);
  const remoteCombinedLevels = extractNormalizedLevelsMap(remote);
  const remoteWordLevels = extractNormalizedWordLevelsMap(remote);
  const remoteDerivLevels = extractNormalizedDerivLevelsMap(remote);
  const remoteExampleLevels = extractNormalizedExampleLevelsMap(remote);
  const localUpdated = Number(baseLocal.updatedAt || 0);
  const remoteUpdated = Number(remote.updatedAt || 0);
  const preferLocalOnConflict = sameOwner && localUpdated > remoteUpdated;

  const mergedLevels = preferLocalOnConflict
    ? { ...remoteCombinedLevels, ...(baseLocal.levels || {}) }
    : { ...(baseLocal.levels || {}), ...remoteCombinedLevels };

  const mergedStreaks = preferLocalOnConflict
    ? { ...(remote.streaks || {}), ...(baseLocal.streaks || {}) }
    : { ...(baseLocal.streaks || {}), ...(remote.streaks || {}) };

  const mergedWordLevels = preferLocalOnConflict
    ? { ...remoteWordLevels, ...(baseLocal.wordLevels || {}) }
    : { ...(baseLocal.wordLevels || {}), ...remoteWordLevels };

  const mergedWordStreaks = preferLocalOnConflict
    ? { ...(remote.wordStreaks || {}), ...(baseLocal.wordStreaks || {}) }
    : { ...(baseLocal.wordStreaks || {}), ...(remote.wordStreaks || {}) };

  const mergedDerivLevels = preferLocalOnConflict
    ? { ...remoteDerivLevels, ...(baseLocal.derivLevels || {}) }
    : { ...(baseLocal.derivLevels || {}), ...remoteDerivLevels };

  const mergedDerivStreaks = preferLocalOnConflict
    ? { ...(remote.derivStreaks || {}), ...(baseLocal.derivStreaks || {}) }
    : { ...(baseLocal.derivStreaks || {}), ...(remote.derivStreaks || {}) };

  const mergedExampleLevels = preferLocalOnConflict
    ? { ...remoteExampleLevels, ...(baseLocal.exampleLevels || {}) }
    : { ...(baseLocal.exampleLevels || {}), ...remoteExampleLevels };

  const mergedExampleStreaks = preferLocalOnConflict
    ? { ...(remote.exampleStreaks || {}), ...(baseLocal.exampleStreaks || {}) }
    : { ...(baseLocal.exampleStreaks || {}), ...(remote.exampleStreaks || {}) };

  const mergedLog = { ...(baseLocal.studyLog || {}), ...(remote.studyLog || {}) };
  Object.keys(mergedLog).forEach((k) => {
    mergedLog[k] = Math.max(Number(baseLocal.studyLog?.[k] || 0), Number(remote.studyLog?.[k] || 0));
  });

  const remoteFriends = Array.isArray(remote.friends) ? remote.friends : (baseLocal.friends || []);
  const remoteFriendUids = Array.isArray(remote.friendUids)
    ? remote.friendUids
    : remoteFriends.map((f) => f.uid).filter(Boolean);

  state = {
    ...structuredClone(DEFAULT_STATE),
    ownerUid: uid,
    loginId: remote.loginId || baseLocal.loginId || extractLoginIdFromEmail(currentUser?.email || ""),
    recoveryEmail: remote.recoveryEmail || baseLocal.recoveryEmail || "",
    nickname: remote.nickname || baseLocal.nickname || currentUser?.displayName || "",
    friendId: ensureFriendId(remote.friendId || remote.friendCode || baseLocal.friendId),
    levels: mergedLevels,
    streaks: mergedStreaks,
    wordLevels: mergedWordLevels,
    wordStreaks: mergedWordStreaks,
    derivLevels: mergedDerivLevels,
    derivStreaks: mergedDerivStreaks,
    exampleLevels: mergedExampleLevels,
    exampleStreaks: mergedExampleStreaks,
    studyLog: mergedLog,
    studiedIdsToday: remote.studiedDate === todayKey()
      ? Array.from(new Set([...(baseLocal.studiedDate === todayKey() ? baseLocal.studiedIdsToday || [] : []), ...(remote.studiedIdsToday || [])]))
      : (baseLocal.studiedDate === todayKey() ? baseLocal.studiedIdsToday || [] : []),
    studiedDate: todayKey(),
    streakDays: Math.max(Number(remote.streakDays || 0), Number(baseLocal.streakDays || 0)),
    lastStudyDate: preferLocalOnConflict
      ? (baseLocal.lastStudyDate || remote.lastStudyDate || "")
      : (remote.lastStudyDate || baseLocal.lastStudyDate || ""),
    friends: remoteFriends,
    friendUids: remoteFriendUids,
    outgoingFriendUids: Array.isArray(remote.outgoingFriendUids) ? remote.outgoingFriendUids : (baseLocal.outgoingFriendUids || []),
    outgoingFriends: Array.isArray(remote.outgoingFriends) ? remote.outgoingFriends : (baseLocal.outgoingFriends || []),
    updatedAt: Math.max(localUpdated, remoteUpdated, Date.now())
  };

  if (!preferLocalOnConflict && remote.goalMin && remote.goalMax) {
    prefs.goalMin = Number(remote.goalMin);
    prefs.goalMax = Number(remote.goalMax);
    vocabMin = prefs.goalMin;
    vocabMax = prefs.goalMax;
    saveLocalPrefs();
  }

  normalizeDailyState();
  migrateLegacyLevelsToWordLevels();
  saveLocalState(false);
}

async function pushCloudStateNow() {
  if (!firebaseReady || !db || !currentUser) return false;
  try {
    state.ownerUid = currentUser.uid;
    state.friendId = ensureFriendId(state.friendId);
    state.friendUids = Array.from(new Set([
      ...(state.friendUids || []),
      ...(state.friends || []).map((f) => f.uid).filter(Boolean)
    ]));
    const payload = {
      uid: currentUser.uid,
      loginId: state.loginId || extractLoginIdFromEmail(currentUser.email || ""),
      recoveryEmail: isRealEmail(currentUser.email) ? currentUser.email : (state.recoveryEmail || ""),
      nickname: state.nickname || currentUser.displayName || "",
      friendId: state.friendId,
      friendCode: state.friendId,
      goalMin: prefs.goalMin || 1,
      goalMax: prefs.goalMax || 100,
      levels: state.levels || {},
      ratings: state.levels || {},
      streaks: state.streaks || {},
      wordLevels: state.wordLevels || {},
      wordStreaks: state.wordStreaks || {},
      derivLevels: state.derivLevels || {},
      derivStreaks: state.derivStreaks || {},
      exampleLevels: state.exampleLevels || {},
      exampleStreaks: state.exampleStreaks || {},
      studyLog: state.studyLog || {},
      studiedIdsToday: state.studiedIdsToday || [],
      studiedDate: state.studiedDate || todayKey(),
      streakDays: state.streakDays || 0,
      lastStudyDate: state.lastStudyDate || "",
      friends: state.friends || [],
      friendUids: state.friendUids || [],
      outgoingFriendUids: state.outgoingFriendUids || [],
      outgoingFriends: state.outgoingFriends || [],
      summary: buildMasterySummary(),
      updatedAt: Date.now(),
      serverUpdatedAt: serverTimestamp()
    };
    await setDoc(doc(db, "users", currentUser.uid), payload, { merge: true });
    if (payload.loginId && !payload.loginId.includes("@")) {
      try {
        await setDoc(doc(db, "usernames", payload.loginId.toLowerCase()), {
          uid: currentUser.uid,
          email: currentUser.email || `${payload.loginId.toLowerCase()}@${SYNTHETIC_EMAIL_DOMAINS[0]}`,
          friendId: state.friendId,
          updatedAt: serverTimestamp()
        }, { merge: true });
      } catch (_) {}
    }
    lastSyncTimeStr = nowTimeHHMM();
    updateSyncUi();
    return true;
  } catch (err) {
    console.warn("Cloud sync failed:", err);
    return false;
  }
}

async function syncBidirectionalNow() {
  if (!firebaseReady || !db || !currentUser) return false;
  try {
    const snap = await getDoc(doc(db, "users", currentUser.uid));
    if (snap.exists()) {
      const remote = snap.data();
      const remoteCombinedLevels = extractNormalizedLevelsMap(remote);
      const remoteWordLevels = extractNormalizedWordLevelsMap(remote);
      const remoteDerivLevels = extractNormalizedDerivLevelsMap(remote);
      const remoteExampleLevels = extractNormalizedExampleLevelsMap(remote);
      const mergedLevels = { ...remoteCombinedLevels, ...(state.levels || {}) };
      const mergedStreaks = { ...(remote.streaks || {}), ...(state.streaks || {}) };
      const mergedWordLevels = { ...remoteWordLevels, ...(state.wordLevels || {}) };
      const mergedWordStreaks = { ...(remote.wordStreaks || {}), ...(state.wordStreaks || {}) };
      const mergedDerivLevels = { ...remoteDerivLevels, ...(state.derivLevels || {}) };
      const mergedDerivStreaks = { ...(remote.derivStreaks || {}), ...(state.derivStreaks || {}) };
      const mergedExampleLevels = { ...remoteExampleLevels, ...(state.exampleLevels || {}) };
      const mergedExampleStreaks = { ...(remote.exampleStreaks || {}), ...(state.exampleStreaks || {}) };
      const mergedLog = { ...(remote.studyLog || {}), ...(state.studyLog || {}) };
      Object.keys(mergedLog).forEach((k) => {
        mergedLog[k] = Math.max(Number(remote.studyLog?.[k] || 0), Number(state.studyLog?.[k] || 0));
      });
      state.levels = mergedLevels;
      state.streaks = mergedStreaks;
      state.wordLevels = mergedWordLevels;
      state.wordStreaks = mergedWordStreaks;
      state.derivLevels = mergedDerivLevels;
      state.derivStreaks = mergedDerivStreaks;
      state.exampleLevels = mergedExampleLevels;
      state.exampleStreaks = mergedExampleStreaks;
      state.studyLog = mergedLog;
      migrateLegacyLevelsToWordLevels();
      if (!state.nickname && remote.nickname) state.nickname = remote.nickname;
      if (remote.friendId) state.friendId = ensureFriendId(remote.friendId);
    }
    const ok = await pushCloudStateNow();
    await checkOutgoingFriendApprovals();
    renderAll();
    return ok;
  } catch (err) {
    console.warn("Bidirectional sync error:", err);
    return false;
  }
}

function scheduleCloudSync() {
  if (!firebaseReady || !currentUser) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    pushCloudStateNow();
  }, 400);
}

function subscribeUserDoc(uid) {
  if (cloudUnsubscribe) {
    cloudUnsubscribe();
    cloudUnsubscribe = null;
  }
  if (!firebaseReady || !db || !uid) return;
  cloudUnsubscribe = onSnapshot(doc(db, "users", uid), (snap) => {
    if (!snap.exists()) return;
    if (snap.metadata.hasPendingWrites) return;
    const remote = snap.data();
    // 対戦専用の battleState 更新のみで学習データの updatedAt が変化していない場合は対戦中UI再描画を抑制
    const isPlayingBattle = activeTab === "battle" && !$("#battlePlayStage")?.classList.contains("hidden");
    if (isPlayingBattle && Number(remote.updatedAt || 0) <= Number(state.updatedAt || 0)) {
      return;
    }
    applyRemoteSnapshotToState(remote, uid, false);
    lastSyncTimeStr = nowTimeHHMM();
    renderAll();
  }, (err) => {
    console.warn("User snapshot listener error:", err);
  });
}

let incomingFromUsersReqs = [];
let incomingFromCollectionReqs = [];

function mergeAndRenderIncomingRequests() {
  const approvedSet = new Set([
    ...(state.friendUids || []),
    ...(state.friends || []).map((f) => f.uid).filter(Boolean)
  ]);
  const byUid = new Map();
  [...incomingFromUsersReqs, ...incomingFromCollectionReqs].forEach((r) => {
    if (!r.fromUid || r.fromUid === currentUser?.uid) return;
    if (approvedSet.has(r.fromUid)) return;
    byUid.set(r.fromUid, r);
  });
  renderFriendRequests(Array.from(byUid.values()));
}

function subscribeFriendRequests(uid) {
  if (friendReqUnsubscribe) { friendReqUnsubscribe(); friendReqUnsubscribe = null; }
  if (friendUsersReqUnsubscribe) { friendUsersReqUnsubscribe(); friendUsersReqUnsubscribe = null; }
  incomingFromUsersReqs = [];
  incomingFromCollectionReqs = [];
  if (!firebaseReady || !db || !uid) return;

  try {
    const uq = query(collection(db, "users"), where("outgoingFriendUids", "array-contains", uid));
    friendUsersReqUnsubscribe = onSnapshot(uq, (snap) => {
      const arr = [];
      snap.forEach((d) => {
        const data = d.data();
        arr.push({
          id: `user_${d.id}`,
          reqDocId: "",
          fromUid: d.id,
          fromName: data.nickname || data.loginId || "ユーザー",
          fromFriendId: data.friendId || data.friendCode || ""
        });
      });
      incomingFromUsersReqs = arr;
      mergeAndRenderIncomingRequests();
    }, () => {});
  } catch (_) {}

  try {
    const fq = query(collection(db, "friendRequests"), where("toUid", "==", uid));
    friendReqUnsubscribe = onSnapshot(fq, (snap) => {
      const arr = [];
      snap.forEach((d) => {
        const data = d.data();
        if (data.status === "pending") {
          arr.push({
            id: d.id,
            reqDocId: d.id,
            fromUid: data.fromUid || "",
            fromName: data.fromName || "ユーザー",
            fromFriendId: data.fromFriendId || ""
          });
        }
      });
      incomingFromCollectionReqs = arr;
      mergeAndRenderIncomingRequests();
    }, () => {});
  } catch (_) {}
}

function setupAuthListeners() {
  if (!firebaseReady || !auth || authListenersBound) return;
  authListenersBound = true;
  onAuthStateChanged(auth, async (user) => {
    currentUser = user;
    if (!authInitialResolved) {
      authInitialResolved = true;
      if (authInitialResolveFn) authInitialResolveFn(user);
    }
    if (user) {
      if (state.ownerUid && state.ownerUid !== user.uid) {
        state = structuredClone(DEFAULT_STATE);
      }
      state.ownerUid = user.uid;
      if (!state.loginId) {
        state.loginId = extractLoginIdFromEmail(user.email || "");
      }
      if (!state.nickname && user.displayName) {
        state.nickname = user.displayName;
      }
      saveLocalState(false);

      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists()) {
          applyRemoteSnapshotToState(snap.data(), user.uid, true);
          await pushCloudStateNow();
        } else {
          await pushCloudStateNow();
        }
        await checkOutgoingFriendApprovals();
      } catch (err) {
        // バックグラウンド同期失敗時もエラー画面は出さず静かに終了
        console.warn("Background auth sync skipped:", err);
      }

      subscribeUserDoc(user.uid);
      subscribeFriendRequests(user.uid);
      subscribeBattleInvites(user.uid);
      $("#authGate")?.classList.add("hidden");

      if (!state.nickname && justSignedUpInteractive) {
        justSignedUpInteractive = false;
        $("#usernameModal")?.classList.remove("hidden");
      }
      renderAll();
    } else {
      if (cloudUnsubscribe) { cloudUnsubscribe(); cloudUnsubscribe = null; }
      if (friendReqUnsubscribe) { friendReqUnsubscribe(); friendReqUnsubscribe = null; }
      if (friendUsersReqUnsubscribe) { friendUsersReqUnsubscribe(); friendUsersReqUnsubscribe = null; }
      if (battleInvitesUnsub) { battleInvitesUnsub(); battleInvitesUnsub = null; }
      activeBattleInvite = null;
      renderBattleInviteBanner();
      lastSyncTimeStr = "";
      updateSyncUi();
      renderHomeView();
    }
  });
}

function maybePromptRecoveryEmail() {
  if (!currentUser) return;
  if (skipRecoveryThisSession) return;
  if (localStorage.getItem(STORAGE_KEYS.DISMISS_RECOVERY) === "1") return;
  const hasReal = isRealEmail(currentUser.email) || Boolean(state.recoveryEmail);
  if (!hasReal && $("#splashScreen")?.classList.contains("hidden")) {
    $("#recoveryPromptModal")?.classList.remove("hidden");
  }
}

/* =========================================================
   画面切り替え＆ヘッダー制御
   ========================================================= */
function updateBackButtonVisibility() {
  const backBtn = $("#btnBack");
  if (!backBtn) return;

  let showBack = false;
  if (activeTab === "settings") {
    showBack = true;
  } else if (activeTab === "study") {
    const onPicker = !$("#studyPickerPanel")?.classList.contains("hidden");
    showBack = !onPicker;
  } else if (activeTab === "battle") {
    const onPicker = !$("#battlePickerPanel")?.classList.contains("hidden");
    showBack = !onPicker;
  }
  backBtn.classList.toggle("is-hidden", !showBack);
  document.body.classList.toggle("subpage-header-visible", showBack);
}

const tabScrollPositions = {};
let uiAudioCtx = null;

function playUiSound(kind = "tap") {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!uiAudioCtx) uiAudioCtx = new AudioCtx();
    if (uiAudioCtx.state === "suspended") uiAudioCtx.resume().catch(() => {});
    const now = uiAudioCtx.currentTime;
    const osc = uiAudioCtx.createOscillator();
    const gain = uiAudioCtx.createGain();
    osc.connect(gain);
    gain.connect(uiAudioCtx.destination);

    if (kind === "ok") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(990, now + 0.09);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (kind === "ng") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(170, now + 0.12);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (kind === "flip") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.045);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.07);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(580, now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.06);
    }
  } catch (_) {}
}

function triggerIosSlideIn(el) {
  if (!el) return;
  el.classList.remove("ios-slide-in");
  void el.offsetWidth;
  el.classList.add("ios-slide-in");
}

function switchTab(tabName) {
  if (activeTab) {
    tabScrollPositions[activeTab] = window.scrollY || document.documentElement.scrollTop || 0;
  }
  activeTab = tabName;
  document.body.setAttribute("data-tab", tabName);
  $$(".view").forEach((v) => v.classList.remove("active"));
  const viewEl = $(`#view-${tabName}`);
  if (viewEl) viewEl.classList.add("active");

  $$(".nav-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });

  const titleEl = $("#headerTitle");
  if (titleEl) titleEl.textContent = VIEW_TITLES[tabName] || "";

  const redBar = $("#floatingRedBar");
  if (redBar) redBar.classList.toggle("hidden", tabName !== "vocab");

  if (tabName === "home") renderHomeView();
  else if (tabName === "vocab") renderVocabView();
  else if (tabName === "study") openStudyPicker();
  else if (tabName === "battle") openBattlePicker();
  else if (tabName === "progress") renderProgressView();
  else if (tabName === "settings") renderSettingsView();

  updateBackButtonVisibility();
  const savedY = tabScrollPositions[tabName] || 0;
  requestAnimationFrame(() => window.scrollTo(0, savedY));
}

/* =========================================================
   ドーナツチャート＆統計描画（ホーム・進捗・フレンド詳細共通）
   ========================================================= */
function getCurrentBookParts() {
  const book = getCurrentBookMeta();
  if (Array.isArray(book?.parts) && book.parts.length > 0) return book.parts;
  const maxNo = wordsData.length ? wordsData[wordsData.length - 1].no : 0;
  if (!maxNo) return [];
  const step = maxNo <= 500 ? 100 : 200;
  const parts = [];
  for (let start = 1; start <= maxNo; start += step) {
    const end = Math.min(maxNo, start + step - 1);
    parts.push({ label: `No.${start}〜${end}`, start, end });
  }
  return parts;
}

function openBookSheet() {
  renderBookSwitcher();
  $("#bookSheetBackdrop")?.classList.remove("hidden");
  document.body.classList.add("sheet-open");
}

function closeBookSheet() {
  $("#bookSheetBackdrop")?.classList.add("hidden");
  document.body.classList.remove("sheet-open");
}

function renderBookSwitcher() {
  const book = getCurrentBookMeta();
  const titleEl = $("#homeBookTitleText");
  if (titleEl && book) {
    titleEl.textContent = book.title || "英単語LEAP";
  }
  const countEl = $("#homeBookWordCount");
  if (countEl) {
    countEl.textContent = `全 ${wordsData.length.toLocaleString()} 語`;
  }
  const sheetList = $("#bookSheetList");
  if (sheetList) {
    sheetList.innerHTML = booksCatalog
      .map((b) => {
        const isActive = b.id === currentBookId;
        return `
          <button type="button" class="sheet-book-item${isActive ? " active" : ""}" data-sheet-book="${escapeHtml(b.id)}">
            <span>${escapeHtml(b.title)}</span>
            ${isActive ? '<span class="sheet-book-check" aria-hidden="true">✓</span>' : ""}
          </button>
        `;
      })
      .join("");
    sheetList.querySelectorAll("[data-sheet-book]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextId = btn.dataset.sheetBook;
        closeBookSheet();
        if (nextId && nextId !== currentBookId) {
          switchBook(nextId);
        }
      });
    });
  }
}

function syncBookFeatureVisibility() {
  const hasDerivs = derivativesMap.size > 0;
  const hasExamples = examplesMap.size > 0;

  // 単語帳の絞り込みチップ
  $$("#vocabTypeChips [data-vtype]").forEach((btn) => {
    const t = btn.dataset.vtype;
    if (t === "example") {
      btn.classList.toggle("hidden", !hasExamples);
    } else if (t !== "main") {
      btn.classList.toggle("hidden", !hasDerivs);
    }
  });
  $("#vocabTypeChips")?.classList.toggle("hidden", !hasDerivs && !hasExamples);

  if (
    (vocabContentType === "example" && !hasExamples) ||
    (vocabContentType !== "main" && vocabContentType !== "example" && !hasDerivs)
  ) {
    vocabContentType = "main";
    $$("#vocabTypeChips [data-vtype]").forEach((b) => {
      b.classList.toggle("active", b.dataset.vtype === "main");
    });
  }

  // 学習・対戦の出題形式セレクト
  const toggleSelectOption = (selectSel, val, show, fallbackVal) => {
    const sel = $(selectSel);
    if (!sel) return;
    const opt = sel.querySelector(`option[value="${val}"]`);
    if (opt) {
      opt.hidden = !show;
      opt.disabled = !show;
    }
    if (!show && sel.value === val) {
      sel.value = fallbackVal;
    }
  };

  toggleSelectOption("#fcFormatSelect", "example", hasExamples, "en-ja");
  toggleSelectOption("#fcFormatSelect", "deriv-en-ja", hasDerivs, "en-ja");
  toggleSelectOption("#fcFormatSelect", "deriv-ja-en", hasDerivs, "en-ja");

  toggleSelectOption("#quizFormatSelect", "example-type", hasExamples, "ja-en-type");
  toggleSelectOption("#quizFormatSelect", "derivative-type", hasDerivs, "ja-en-type");

  toggleSelectOption("#paperFormatSelect", "example", hasExamples, "en-ja");
  toggleSelectOption("#paperFormatSelect", "derivative", hasDerivs, "en-ja");

  toggleSelectOption("#battleFormat", "example", hasExamples, "ja-en");
  toggleSelectOption("#battleFormat", "derivative", hasDerivs, "ja-en");

  // 記録画面の派生語・例文カード
  $("#progDerivCard")?.classList.toggle("hidden", !hasDerivs);
  $("#progExampleCard")?.classList.toggle("hidden", !hasExamples);

  // ホーム画面のグラフ切替タブ（見出し語のみの単語帳では自動で非表示）
  $("#homeChartTabs")?.classList.toggle("hidden", !hasDerivs && !hasExamples);
  $$("#homeChartTabs [data-home-chart]").forEach((btn) => {
    const mode = btn.dataset.homeChart;
    if (mode === "deriv") btn.classList.toggle("hidden", !hasDerivs);
    else if (mode === "example") btn.classList.toggle("hidden", !hasExamples);
  });
}

function computeStats(list = wordsData) {
  const total = list.length;
  let lv0 = 0, lv1 = 0, lv2 = 0, lv3 = 0;
  list.forEach((w) => {
    const lv = getWordLevel(w.no, w);
    if (lv === 3) lv3++;
    else if (lv === 2) lv2++;
    else if (lv === 1) lv1++;
    else lv0++;
  });
  const pct = total > 0 ? Math.round((lv3 / total) * 100) : 0;
  return { total, lv0, lv1, lv2, lv3, pct };
}

function renderDonutAndLegend(svgSel, pctSel, legendSel, stats) {
  const svg = $(svgSel);
  const pctEl = $(pctSel);
  const legendEl = $(legendSel);

  if (pctEl) pctEl.textContent = `${stats.pct}%`;

  if (svg) {
    const total = Math.max(1, stats.total);
    const r = 46;
    const c = 2 * Math.PI * r;
    const s3 = c * (stats.lv3 / total);
    const s2 = c * (stats.lv2 / total);
    const s1 = c * (stats.lv1 / total);

    svg.innerHTML = `
      <circle cx="60" cy="60" r="${r}" fill="none" stroke="rgba(148, 163, 184, 0.25)" stroke-width="14"></circle>
      <circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--lv-3)" stroke-width="14"
        stroke-dasharray="${s3} ${c}" stroke-dashoffset="0"></circle>
      <circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--lv-2)" stroke-width="14"
        stroke-dasharray="${s2} ${c}" stroke-dashoffset="${-s3}"></circle>
      <circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--lv-1)" stroke-width="14"
        stroke-dasharray="${s1} ${c}" stroke-dashoffset="${-(s3 + s2)}"></circle>
    `;
  }

  if (legendEl) {
    legendEl.innerHTML = `
      <span class="legend-item"><span class="dot lv-3"></span>定着 ${stats.lv3}</span>
      <span class="legend-item"><span class="dot lv-2"></span>うろ覚え ${stats.lv2}</span>
      <span class="legend-item"><span class="dot lv-1"></span>苦手 ${stats.lv1}</span>
      <span class="legend-item"><span class="dot lv-0"></span>未学習 ${stats.lv0}</span>
    `;
  }
}

function renderUnitBarsInto(containerSel, levelsMap = null) {
  const container = $(containerSel);
  if (!container) return;

  const isOwnProgress = !levelsMap || levelsMap === state.levels;
  const parts = isOwnProgress ? getCurrentBookParts() : PART_RANGES;

  container.innerHTML = parts.map((part) => {
    const sub = wordsData.filter((w) => w.no >= part.start && w.no <= part.end);
    if (!sub.length) return "";
    let lv0 = 0, lv1 = 0, lv2 = 0, lv3 = 0;
    sub.forEach((w) => {
      const lv = isOwnProgress ? getWordLevel(w.no, w) : Number(levelsMap?.[w.no] || 0);
      if (lv === 3) lv3++;
      else if (lv === 2) lv2++;
      else if (lv === 1) lv1++;
      else lv0++;
    });
    const total = sub.length;
    const pct = Math.round((lv3 / total) * 100);
    const w3 = (lv3 / total) * 100;
    const w2 = (lv2 / total) * 100;
    const w1 = (lv1 / total) * 100;
    const w0 = Math.max(0, 100 - w3 - w2 - w1);
    return `
      <div class="unit-bar-item">
        <div class="unit-bar-head">
          <span>${escapeHtml(part.label)}</span>
          <span>定着 ${pct}% (${lv3}/${total})</span>
        </div>
        <div class="unit-bar-track">
          <div class="unit-bar-seg lv-3" style="width:${w3}%"></div>
          <div class="unit-bar-seg lv-2" style="width:${w2}%"></div>
          <div class="unit-bar-seg lv-1" style="width:${w1}%"></div>
          <div class="unit-bar-seg lv-0" style="width:${w0}%"></div>
        </div>
      </div>
    `;
  }).join("");
}

function computeHomeGoalStats(goalWords, mode = "all") {
  let total = 0, lv0 = 0, lv1 = 0, lv2 = 0, lv3 = 0;
  const tally = (lv) => {
    total++;
    if (lv === 3) lv3++;
    else if (lv === 2) lv2++;
    else if (lv === 1) lv1++;
    else lv0++;
  };

  const includeMain = mode === "all" || mode === "main";
  const includeDeriv = mode === "all" || mode === "deriv";
  const includeExample = mode === "all" || mode === "example";

  goalWords.forEach((w) => {
    if (includeMain) {
      tally(getWordLevel(w.no, w));
    }
    if (includeDeriv) {
      (derivativesMap.get(w.no) || []).forEach((d) => {
        tally(getDerivLevel(d.dKey));
      });
    }
    if (includeExample) {
      (examplesMap.get(w.no) || []).forEach((ex) => {
        tally(getExampleLevel(ex.exKey));
      });
    }
  });

  const pct = total > 0 ? Math.round((lv3 / total) * 100) : 0;
  return { total, lv0, lv1, lv2, lv3, pct };
}

/* ---------- 前日の間違えた問題（ローカル保存・直近7日分保持） ---------- */
function loadWrongHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WRONG_HISTORY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return (parsed && typeof parsed === "object") ? parsed : {};
  } catch (_) {
    return {};
  }
}

function saveWrongHistory(hist) {
  try {
    // 直近7日分だけ残して古い履歴を自動削除
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 7);
    const cutoffKey = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, "0")}-${String(cutoff.getDate()).padStart(2, "0")}`;
    const pruned = {};
    for (const [dateKey, byBook] of Object.entries(hist || {})) {
      if (dateKey >= cutoffKey && byBook && typeof byBook === "object") {
        pruned[dateKey] = byBook;
      }
    }
    localStorage.setItem(STORAGE_KEYS.WRONG_HISTORY, JSON.stringify(pruned));
  } catch (_) {}
}

function recordWrongHistoryToday(no) {
  const num = Number(no);
  if (!num) return;
  const dateKey = todayKey();
  const bookId = currentBookId || "leap";
  const hist = loadWrongHistory();
  if (!hist[dateKey] || typeof hist[dateKey] !== "object") hist[dateKey] = {};
  if (!Array.isArray(hist[dateKey][bookId])) hist[dateKey][bookId] = [];
  if (!hist[dateKey][bookId].includes(num)) {
    hist[dateKey][bookId].push(num);
    saveWrongHistory(hist);
  }
}

function getYesterdayWrongWords() {
  const hist = loadWrongHistory();
  const yKey = yesterdayKey();
  const bookId = currentBookId || "leap";
  const nos = Array.isArray(hist?.[yKey]?.[bookId]) ? hist[yKey][bookId] : [];
  const list = [];
  nos.forEach((n) => {
    const w = wordsByNo.get(Number(n));
    if (w) list.push(w);
  });
  return list;
}

function openYesterdaySheet() {
  const words = getYesterdayWrongWords();
  if (!words.length) {
    showToast("昨日間違えた問題はありません");
    return;
  }
  if ($("#yesterdaySheetCount")) $("#yesterdaySheetCount").textContent = String(words.length);
  $("#yesterdaySheetBackdrop")?.classList.remove("hidden");
  document.body.classList.add("sheet-open");
}

function closeYesterdaySheet() {
  $("#yesterdaySheetBackdrop")?.classList.add("hidden");
  document.body.classList.remove("sheet-open");
}

function startYesterdayReview(mode) {
  const words = getYesterdayWrongWords();
  closeYesterdaySheet();
  if (!words.length) {
    showToast("昨日間違えた問題はありません");
    return;
  }
  const picked = shuffleArray(words);
  switchTab("study");

  if (mode === "flashcard") {
    currentStudyMode = "flashcard";
    fcQueue = picked;
    fcIndex = 0;
    fcFlipped = false;
    fcFormat = "en-ja";
    $("#studyPickerPanel")?.classList.add("hidden");
    $("#studySetupPanel")?.classList.add("hidden");
    $("#quizStage")?.classList.add("hidden");
    $("#paperStage")?.classList.add("hidden");
    $("#flashcardStage")?.classList.remove("hidden");
    setStudyLockMode(true);
    updateBackButtonVisibility();
    renderFlashcard(true);
    return;
  }

  currentStudyMode = "quiz";
  quizQueue = picked;
  quizIndex = 0;
  quizFormat = mode === "quiz-self" ? "en-ja" : "ja-en-type";
  quizShowFirstChar = prefs.showFirstChar !== false;
  quizAnswers = {};
  quizIsRetest = false;
  openQuizStage();
}

/* ---------- 更新通知（What's New） ---------- */
function renderWhatsNewContent() {
  const wrap = $("#whatsNewContent");
  if (!wrap) return;
  wrap.innerHTML = RELEASE_NOTES.map((rel) => `
    <div class="whatsnew-entry">
      <div class="whatsnew-head">
        <span class="whatsnew-ver">v${escapeHtml(rel.version)}</span>
        <span class="whatsnew-date">${escapeHtml(rel.date)}</span>
      </div>
      <ul class="whatsnew-bullets">
        ${rel.items.map((it) => `<li>${escapeHtml(it)}</li>`).join("")}
      </ul>
    </div>
  `).join("");
  if ($("#settingsAppVersionLabel")) {
    $("#settingsAppVersionLabel").textContent = `v${APP_VERSION}`;
  }
}

function openWhatsNewSheet() {
  renderWhatsNewContent();
  $("#whatsNewSheetBackdrop")?.classList.remove("hidden");
  document.body.classList.add("sheet-open");
}

function closeWhatsNewSheet() {
  try { localStorage.setItem(STORAGE_KEYS.LAST_SEEN_VERSION, APP_VERSION); } catch (_) {}
  $("#whatsNewSheetBackdrop")?.classList.add("hidden");
  document.body.classList.remove("sheet-open");
}

function maybeShowWhatsNewOnLaunch() {
  try {
    const seenVer = localStorage.getItem(STORAGE_KEYS.LAST_SEEN_VERSION) || "";
    if (seenVer === APP_VERSION) return;
    // 初回オンボーディング表示中は競合させずスキップ
    if (!$("#onboardingOverlay")?.classList.contains("hidden")) return;
    openWhatsNewSheet();
  } catch (_) {}
}

function renderHomeView() {
  normalizeDailyState();
  renderBookSwitcher();
  const yesterdayWords = getYesterdayWrongWords();
  const yBtn = $("#homeYesterdayBtn");
  const yCnt = $("#homeYesterdayCount");
  if (yBtn) yBtn.classList.toggle("hidden", yesterdayWords.length === 0);
  if (yCnt) yCnt.textContent = `${yesterdayWords.length} 語`;
  const gMin = Math.min(prefs.goalMin || 1, prefs.goalMax || 100);
  const gMax = Math.max(prefs.goalMin || 1, prefs.goalMax || 100);
  const goalWords = wordsData.filter((w) => w.no >= gMin && w.no <= gMax);

  const hasDerivs = derivativesMap.size > 0;
  const hasExamples = examplesMap.size > 0;
  let chartMode = prefs.homeChartMode || "all";
  if (!hasDerivs && !hasExamples) chartMode = "main";
  else if (chartMode === "deriv" && !hasDerivs) chartMode = "all";
  else if (chartMode === "example" && !hasExamples) chartMode = "all";

  $$("#homeChartTabs [data-home-chart]").forEach((btn) => {
    const isActive = btn.dataset.homeChart === chartMode;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", isActive ? "true" : "false");
  });

  const stats = computeHomeGoalStats(goalWords, chartMode);

  const greetingEl = $("#homeUserGreeting");
  if (greetingEl) {
    if (state.nickname) {
      greetingEl.textContent = `${state.nickname} さん`;
    } else if (currentUser && state.loginId) {
      greetingEl.textContent = `${state.loginId} さん`;
    } else {
      greetingEl.textContent = "今日の学習";
    }
  }

  const gMinInp = $("#homeGoalMin");
  const gMaxInp = $("#homeGoalMax");
  if (gMinInp) gMinInp.value = gMin;
  if (gMaxInp) gMaxInp.value = gMax;

  renderDonutAndLegend("#homeDonutSvg", "#homeMasteryPct", "#homeLegend", stats);

  const todayEl = $("#homeTodayCount");
  const streakEl = $("#homeStreakDays");
  if (todayEl) todayEl.textContent = `${(state.studiedIdsToday || []).length} 語`;
  if (streakEl) streakEl.textContent = `${state.streakDays || 0} 日`;
}

function getHeatClass(count) {
  if (!count || count <= 0) return "cal-lv-0";
  if (count < 20) return "cal-lv-1";
  if (count < 50) return "cal-lv-2";
  if (count < 100) return "cal-lv-3";
  return "cal-lv-4";
}

function renderStudyCalendar() {
  const grid = $("#calGrid");
  const labelEl = $("#calMonthLabel");
  const infoEl = $("#calSelectedInfo");
  if (!grid || !labelEl) return;

  labelEl.textContent = `${calYear}年 ${calMonth + 1}月`;

  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const today = todayKey();
  if (!calSelectedDate) calSelectedDate = today;

  const cells = [];
  for (let i = 0; i < firstDay; i++) {
    cells.push(`<div class="cal-cell is-empty" aria-hidden="true"></div>`);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateKey = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const cnt = dateKey === today
      ? Math.max(Number(state.studyLog?.[dateKey] || 0), (state.studiedIdsToday || []).length)
      : Number(state.studyLog?.[dateKey] || 0);
    const heat = getHeatClass(cnt);
    const isToday = dateKey === today ? " is-today" : "";
    const isSel = dateKey === calSelectedDate ? " is-selected" : "";

    cells.push(`
      <button type="button" class="cal-cell ${heat}${isToday}${isSel}" data-cal-date="${dateKey}" aria-label="${calMonth + 1}月${d}日 ${cnt}語">
        <span>${d}</span>
        ${cnt > 0 ? `<span class="cal-cell-count">${cnt}</span>` : ""}
      </button>
    `);
  }

  grid.innerHTML = cells.join("");

  grid.querySelectorAll("[data-cal-date]").forEach((btn) => {
    btn.addEventListener("click", () => {
      calSelectedDate = btn.dataset.calDate;
      renderStudyCalendar();
    });
  });

  if (infoEl && calSelectedDate) {
    const [y, m, d] = calSelectedDate.split("-").map(Number);
    const selCount = calSelectedDate === today
      ? Math.max(Number(state.studyLog?.[calSelectedDate] || 0), (state.studiedIdsToday || []).length)
      : Number(state.studyLog?.[calSelectedDate] || 0);
    const prefix = calSelectedDate === today ? `今日（${m}月${d}日）` : `${y}年${m}月${d}日`;
    infoEl.textContent = `${prefix}：${selCount} 語`;
  }
}

function computeDerivStats(derivLevelsMap = state.derivLevels) {
  let total = 0, lv0 = 0, lv1 = 0, lv2 = 0, lv3 = 0;
  derivativesMap.forEach((arr) => {
    arr.forEach((d) => {
      total++;
      const lv = Math.max(0, Math.min(3, Number(derivLevelsMap?.[d.dKey] || 0)));
      if (lv === 3) lv3++;
      else if (lv === 2) lv2++;
      else if (lv === 1) lv1++;
      else lv0++;
    });
  });
  const pct = total > 0 ? Math.round((lv3 / total) * 100) : 0;
  return { total, lv0, lv1, lv2, lv3, pct };
}

function computeExampleStats(exampleLevelsMap = state.exampleLevels) {
  let total = 0, lv0 = 0, lv1 = 0, lv2 = 0, lv3 = 0;
  examplesMap.forEach((arr) => {
    arr.forEach((ex) => {
      total++;
      const lv = Math.max(0, Math.min(3, Number(exampleLevelsMap?.[ex.exKey] || 0)));
      if (lv === 3) lv3++;
      else if (lv === 2) lv2++;
      else if (lv === 1) lv1++;
      else lv0++;
    });
  });
  const pct = total > 0 ? Math.round((lv3 / total) * 100) : 0;
  return { total, lv0, lv1, lv2, lv3, pct };
}

function renderProgressView() {
  normalizeDailyState();
  const stats = computeStats(wordsData);
  const derivStats = computeDerivStats(state.derivLevels);
  const exampleStats = computeExampleStats(state.exampleLevels);

  const totalCountEl = $("#progTotalCount");
  if (totalCountEl) totalCountEl.textContent = `全 ${stats.total.toLocaleString()} 語`;

  renderDonutAndLegend("#progDonutSvg", "#progMasteryPct", "#progLegend", stats);

  const derivTotalEl = $("#progDerivTotalCount");
  if (derivTotalEl) derivTotalEl.textContent = `全 ${derivStats.total.toLocaleString()} 件`;
  renderDonutAndLegend("#progDerivDonutSvg", "#progDerivMasteryPct", "#progDerivLegend", derivStats);

  const exTotalEl = $("#progExampleTotalCount");
  if (exTotalEl) exTotalEl.textContent = `全 ${exampleStats.total.toLocaleString()} 文`;
  renderDonutAndLegend("#progExampleDonutSvg", "#progExampleMasteryPct", "#progExampleLegend", exampleStats);

  const todayEl = $("#progTodayCount");
  const streakEl = $("#progStreakDays");
  if (todayEl) todayEl.textContent = `${(state.studiedIdsToday || []).length} 語`;
  if (streakEl) streakEl.textContent = `${state.streakDays || 0} 日`;

  renderStudyCalendar();
  renderUnitBarsInto("#unitBarsContainer", state.levels);
}

/* =========================================================
   単語帳画面（文字入り複数選択カラーチップ・番号右に品詞・赤シート）
   ========================================================= */
function toggleVocabLevelChip(lv) {
  if (lv === "all") {
    vocabSelectedLevels.clear();
  } else {
    if (vocabSelectedLevels.has(lv)) {
      vocabSelectedLevels.delete(lv);
    } else {
      vocabSelectedLevels.add(lv);
    }
    if (vocabSelectedLevels.size === 0 || vocabSelectedLevels.size === 4) {
      vocabSelectedLevels.clear();
    }
  }
  renderVocabView();
}

function renderLevelFilterChips() {
  const wrap = $("#vocabLevelFilter");
  if (!wrap) return;
  const isAll = vocabSelectedLevels.size === 0;
  wrap.innerHTML = LEVEL_FILTERS.map((item) => {
    const isActive = item.level === "all" ? isAll : (!isAll && vocabSelectedLevels.has(item.level));
    return `
      <button
        type="button"
        class="level-chip${isActive ? " active" : ""}"
        data-level="${item.level}"
      >${escapeHtml(item.label)}</button>
    `;
  }).join("");

  $$("#vocabLevelFilter .level-chip").forEach((btn) => {
    btn.addEventListener("click", () => toggleVocabLevelChip(btn.dataset.level));
  });
}

function getFilteredVocab(ignoreRange = false) {
  const s = Math.min(vocabMin, vocabMax);
  const e = Math.max(vocabMin, vocabMax);
  return wordsData.filter((w) => {
    if (!ignoreRange && (w.no < s || w.no > e)) return false;
    if (vocabSelectedLevels.size === 0) return true;
    const lv = String(getWordLevel(w.no, w));
    return vocabSelectedLevels.has(lv);
  });
}

function matchesDerivativeSubFilter(d, mode) {
  if (!d) return false;
  const p = d.pos || "";
  if (mode === "antonym") return p === "反" || p === "類";
  if (mode === "idiom") return p === "参";
  if (mode === "deriv") return p !== "反" && p !== "類" && p !== "参";
  return true; // "all-deriv"
}

function wordMatchRank(text, q) {
  const low = String(text || "").toLowerCase();
  if (low === q) return 0;
  if (low.startsWith(q)) return 1;
  if (low.includes(q)) return 2;
  return 3;
}

function buildVocabDisplayData() {
  const q = vocabSearchQuery.trim().toLowerCase();
  const hasSearch = q.length > 0;
  const s = Math.min(vocabMin, vocabMax);
  const e = Math.max(vocabMin, vocabMax);

  if (vocabContentType === "main") {
    // 検索キーワード入力時は範囲制限を外して全2,300語から検索可能にする
    const baseWords = getFilteredVocab(hasSearch);
    if (!hasSearch) {
      return { mode: "main", unitLabel: "語", items: baseWords };
    }
    const matched = baseWords.filter((w) => {
      if (w.word.toLowerCase().includes(q)) return true;
      if ((w.rawMeaning || "").toLowerCase().includes(q)) return true;
      if (String(w.no) === q) return true;
      return (derivativesMap.get(w.no) || []).some((d) => d.word.toLowerCase().includes(q));
    });
    matched.sort((a, b) => {
      const ra = wordMatchRank(a.word, q);
      const rb = wordMatchRank(b.word, q);
      return ra !== rb ? ra - rb : a.no - b.no;
    });
    return { mode: "main", unitLabel: "語", items: matched };
  }

  if (vocabContentType === "example") {
    const rangeWords = hasSearch
      ? wordsData
      : wordsData.filter((w) => w.no >= s && w.no <= e);
    const exItems = [];
    rangeWords.forEach((w) => {
      (examplesMap.get(w.no) || []).forEach((ex, idx) => {
        if (vocabSelectedLevels.size > 0) {
          const elv = String(getExampleLevel(ex.exKey));
          if (!vocabSelectedLevels.has(elv)) return;
        }
        if (hasSearch) {
          const hit =
            ex.en.toLowerCase().includes(q) ||
            (ex.ja || "").toLowerCase().includes(q) ||
            w.word.toLowerCase().includes(q) ||
            String(w.no) === q;
          if (!hit) return;
        }
        exItems.push({ key: `${w.no}_ex${idx}`, w, ex });
      });
    });
    return { mode: "example", unitLabel: "文", items: exItems };
  }

  // 派生語・対義語・類義語・熟語：見出し語とは独立した各派生語自身の習熟度（derivLevels）で絞り込む
  const rangeWords = hasSearch
    ? wordsData
    : wordsData.filter((w) => w.no >= s && w.no <= e);
  const derivItems = [];
  rangeWords.forEach((w) => {
    (derivativesMap.get(w.no) || []).forEach((d, idx) => {
      if (!matchesDerivativeSubFilter(d, vocabContentType)) return;
      if (vocabSelectedLevels.size > 0) {
        const dlv = String(getDerivLevel(d.dKey));
        if (!vocabSelectedLevels.has(dlv)) return;
      }
      if (hasSearch) {
        const hit =
          d.word.toLowerCase().includes(q) ||
          (d.meaning || "").toLowerCase().includes(q) ||
          w.word.toLowerCase().includes(q) ||
          String(w.no) === q;
        if (!hit) return;
      }
      derivItems.push({ key: `${w.no}_d${idx}`, w, d });
    });
  });
  if (hasSearch) {
    derivItems.sort((a, b) => {
      const ra = wordMatchRank(a.d.word, q);
      const rb = wordMatchRank(b.d.word, q);
      return ra !== rb ? ra - rb : a.w.no - b.w.no;
    });
  }
  return { mode: "deriv-group", unitLabel: "件", items: derivItems };
}

function buildVocabListenQueue() {
  const display = buildVocabDisplayData();
  if (display.mode === "main") {
    return display.items;
  }
  if (display.mode === "example") {
    return display.items.map(({ w, ex }) => ({
      no: w.no,
      _exKey: ex.exKey,
      pos: w.pos || "",
      word: buildExampleSpeechText(ex.rawEn, false),
      phonetic: `見出し語: ${w.word}`,
      meanings: [ex.ja || w.meanings.join(" ／ ")]
    }));
  }
  return display.items.map(({ w, d }) => ({
    no: w.no,
    _derivKey: d.dKey,
    pos: d.pos || "",
    word: cleanDerivativeSpeechWord(d.word) || d.word,
    phonetic: formatDerivOriginLabel(d, w),
    meanings: [d.meaning || w.meanings.join(" ／ ")]
  }));
}

function updateVocabFoldUi() {
  const typeBox = $("#vocabTypeFold");
  const typeBtn = $("#btnToggleVocabType");
  const typeBody = $("#vocabTypeBody");
  const typeSum = $("#vocabTypeSummary");
  const searchInp = $("#vocabSearchInput");
  const clearBtn = $("#btnClearVocabSearch");

  if (typeBox) typeBox.classList.toggle("open", vocabTypeFoldOpen);
  if (typeBtn) typeBtn.setAttribute("aria-expanded", String(vocabTypeFoldOpen));
  if (typeBody) typeBody.classList.toggle("hidden", !vocabTypeFoldOpen);

  const baseLabel = VOCAB_TYPE_LABELS[vocabContentType] || "見出し語";
  const trimmedQ = vocabSearchQuery.trim();
  if (typeSum) {
    const shortQ = trimmedQ.length > 8 ? `${trimmedQ.slice(0, 8)}…` : trimmedQ;
    typeSum.textContent = trimmedQ ? `${baseLabel}・${shortQ}` : baseLabel;
  }
  if (searchInp && document.activeElement !== searchInp && searchInp.value !== vocabSearchQuery) {
    searchInp.value = vocabSearchQuery;
  }
  if (clearBtn) {
    clearBtn.classList.toggle("hidden", !trimmedQ);
  }

  $$("#vocabTypeChips .vtype-chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.vtype === vocabContentType);
  });

  const listenBox = $("#vocabListenFold");
  const listenBtn = $("#btnToggleVocabListen");
  const listenBody = $("#vocabListenBody");
  const listenSum = $("#vocabListenSummary");
  const spd = Number($("#vocabListenSpeed")?.value || 1.0).toFixed(1);
  const intv = (Number($("#vocabListenInterval")?.value || 1400) / 1000).toFixed(1);
  if (listenBox) listenBox.classList.toggle("open", vocabListenFoldOpen);
  if (listenBtn) listenBtn.setAttribute("aria-expanded", String(vocabListenFoldOpen));
  if (listenBody) listenBody.classList.toggle("hidden", !vocabListenFoldOpen);
  if (listenSum) listenSum.textContent = `${spd}x ・ ${intv}秒`;
}

function posBadgeClass(pos) {
  const p = String(pos || "").trim();
  if (!p) return "";
  if (p.includes("動")) return " pos-v";
  if (p.includes("名")) return " pos-n";
  if (p.includes("形")) return " pos-adj";
  if (p.includes("副")) return " pos-adv";
  return "";
}

function renderVocabView() {
  const minInp = $("#vocabMin");
  const maxInp = $("#vocabMax");
  if (minInp) minInp.value = vocabMin;
  if (maxInp) maxInp.value = vocabMax;

  renderLevelFilterChips();
  updateVocabFoldUi();
  const display = buildVocabDisplayData();

  const badge = $("#vocabCountBadge");
  if (badge) badge.textContent = `${display.items.length}${display.unitLabel}`;

  const rangeSum = $("#vocabRangeSummary");
  if (rangeSum) {
    const s = Math.min(vocabMin, vocabMax);
    const e = Math.max(vocabMin, vocabMax);
    const typeLabel = VOCAB_TYPE_LABELS[vocabContentType] || "見出し語";
    const q = vocabSearchQuery.trim();
    if (q) {
      rangeSum.textContent = `検索「${q}」・${display.items.length}${display.unitLabel}`;
    } else if (vocabContentType !== "main") {
      rangeSum.textContent = `${s}〜${e}・${typeLabel}・${display.items.length}${display.unitLabel}`;
    } else {
      rangeSum.textContent = `${s}〜${e}・${display.items.length}${display.unitLabel}`;
    }
  }

  renderVocabList(display);
  updateRedSheetClasses();
}

function renderVocabList(display = buildVocabDisplayData()) {
  const container = $("#vocabList");
  if (!container) return;

  const openKeys = new Set(
    Array.from(container.querySelectorAll(".vocab-item.open"))
      .map((el) => el.dataset.itemKey)
      .filter(Boolean)
  );

  const { mode, items } = display;

  if (!items.length) {
    if (mode === "example") {
      container.innerHTML = `
        <div class="glass-card" style="text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center;">
          <p class="sub-label" style="margin:0;">この範囲に例文データがありません（No.296〜1000 に収録されています）。</p>
          <button type="button" id="btnJumpVocabExRange" class="sub-btn">No.296〜400 を表示する</button>
        </div>
      `;
      $("#btnJumpVocabExRange")?.addEventListener("click", () => {
        vocabMin = 296;
        vocabMax = 400;
        renderVocabView();
      });
    } else {
      container.innerHTML = `<div class="glass-card"><p class="sub-label" style="margin:0;text-align:center;">該当する項目がありません（範囲や絞り込み条件を切り替えてください）。</p></div>`;
    }
    return;
  }

  const levelNames = ["未学習", "苦手", "うろ覚え", "定着"];
  const speakerIcon = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>`;

  if (mode === "deriv-group") {
    container.innerHTML = items.map(({ key, w, d }) => {
      const lv = getDerivLevel(d.dKey);
      const speakTarget = cleanDerivativeSpeechWord(d.word) || w.word;
      const isOpen = openKeys.has(String(key)) ? " open" : "";
      const dMeanings = splitMeanings(d.meaning || "—");
      const dMeaningsHtml = `<div class="vocab-meanings-stack">${(dMeanings.length ? dMeanings : ["—"]).map((m) => `<span class="vocab-meaning-line">${escapeHtml(m)}</span>`).join("")}</div>`;
      return `
        <article class="vocab-item${isOpen}" data-item-key="${escapeHtml(key)}" data-no="${w.no}">
          <div class="vocab-row">
            <div class="vocab-row-top">
              <div class="vocab-row-top-left">
                <button type="button" class="vocab-dot-btn" data-cycle-deriv="${escapeHtml(d.dKey)}" aria-label="習熟度を変更（現在: ${levelNames[lv]}）">
                  <span class="dot lv-${lv}"></span>
                </button>
                <span class="vocab-word">${escapeHtml(d.word)}</span>
                ${d.pos ? `<span class="pos-badge${posBadgeClass(d.pos)}">${escapeHtml(d.pos)}</span>` : ""}
              </div>
              <div class="vocab-row-top-right">
                <span class="vocab-no">No.${w.no}</span>
                <button type="button" class="vocab-detail-btn" data-toggle-key="${escapeHtml(key)}" aria-label="詳細を開く">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
              </div>
            </div>
            <div class="vocab-row-bottom">
              ${dMeaningsHtml}
            </div>
          </div>
          <div class="vocab-accordion">
            <div class="acc-top">
              <div class="acc-meta">
                <span>${escapeHtml(formatDerivOriginLabel(d, w))}</span>
                <span>現在: ${levelNames[lv]}</span>
              </div>
              <button type="button" class="audio-pill" data-speak-word="${escapeHtml(speakTarget)}" aria-label="発音">${speakerIcon}</button>
            </div>
            <div class="listen-rate-row" style="margin-top:10px;">
              <button type="button" class="rate-btn lv-1-btn${lv === 1 ? " selected" : ""}" data-vocab-deriv-rate="1" data-deriv-key="${escapeHtml(d.dKey)}">苦手</button>
              <button type="button" class="rate-btn lv-2-btn${lv === 2 ? " selected" : ""}" data-vocab-deriv-rate="2" data-deriv-key="${escapeHtml(d.dKey)}">うろ覚え</button>
              <button type="button" class="rate-btn lv-3-btn${lv === 3 ? " selected" : ""}" data-vocab-deriv-rate="3" data-deriv-key="${escapeHtml(d.dKey)}">定着</button>
            </div>
          </div>
        </article>
      `;
    }).join("");
  } else if (mode === "example") {
    container.innerHTML = items.map(({ key, w, ex }) => {
      const lv = getExampleLevel(ex.exKey);
      const speakSentence = buildExampleSpeechText(ex.rawEn, false);
      const isOpen = openKeys.has(String(key)) ? " open" : "";
      return `
        <article class="vocab-item${isOpen}" data-item-key="${escapeHtml(key)}" data-no="${w.no}">
          <div class="vocab-row">
            <div class="vocab-row-top">
              <div class="vocab-row-top-left">
                <button type="button" class="vocab-dot-btn" data-cycle-ex="${escapeHtml(ex.exKey)}" aria-label="例文の習熟度を変更（現在: ${levelNames[lv]}）">
                  <span class="dot lv-${lv}"></span>
                </button>
                <span class="vocab-word" style="font-size:0.92rem;font-weight:700;line-height:1.4;">${formatExampleHighlightedHtml(ex.rawEn)}</span>
              </div>
              <div class="vocab-row-top-right">
                <span class="vocab-no">No.${w.no}</span>
                <button type="button" class="vocab-detail-btn" data-toggle-key="${escapeHtml(key)}" aria-label="詳細を開く">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
              </div>
            </div>
            <div class="vocab-row-bottom">
              <div class="vocab-meanings-stack">
                <span class="vocab-meaning-line">${escapeHtml(ex.ja || "—")}</span>
              </div>
            </div>
          </div>
          <div class="vocab-accordion">
            <div class="acc-top">
              <div class="acc-meta">
                <span>見出し語: ${escapeHtml(w.word)}（${escapeHtml(w.meanings[0] || "")}）</span>
                <span>現在: ${levelNames[lv]}</span>
              </div>
              <button type="button" class="audio-pill" data-speak-word="${escapeHtml(speakSentence)}" aria-label="発音">${speakerIcon}</button>
            </div>
            <div class="listen-rate-row" style="margin-top:10px;">
              <button type="button" class="rate-btn lv-1-btn${lv === 1 ? " selected" : ""}" data-vocab-ex-rate="1" data-ex-key="${escapeHtml(ex.exKey)}">苦手</button>
              <button type="button" class="rate-btn lv-2-btn${lv === 2 ? " selected" : ""}" data-vocab-ex-rate="2" data-ex-key="${escapeHtml(ex.exKey)}">うろ覚え</button>
              <button type="button" class="rate-btn lv-3-btn${lv === 3 ? " selected" : ""}" data-vocab-ex-rate="3" data-ex-key="${escapeHtml(ex.exKey)}">定着</button>
            </div>
          </div>
        </article>
      `;
    }).join("");
  } else {
    container.innerHTML = items.map((w) => {
      const lv = getWordLevel(w.no, w);
      const exList = examplesMap.get(w.no) || [];
      const derivList = derivativesMap.get(w.no) || [];
      const isOpen = openKeys.has(String(w.no)) ? " open" : "";
      const meaningsHtml = `<div class="vocab-meanings-stack">${(w.meanings && w.meanings.length ? w.meanings : ["—"]).map((m) => `<span class="vocab-meaning-line">${escapeHtml(m)}</span>`).join("")}</div>`;

      const examplesHtml = exList.length
        ? `
          <div class="acc-block">
            <span class="acc-label">フレーズ・例文</span>
            <div class="deriv-list">
              ${exList.map((ex) => {
                const elv = getExampleLevel(ex.exKey);
                return `
                  <div class="deriv-row" style="align-items:flex-start;">
                    <button type="button" class="deriv-dot-btn" style="margin-top:2px;" data-cycle-ex="${escapeHtml(ex.exKey)}" aria-label="例文の習熟度を変更（現在: ${levelNames[elv]}）">
                      <span class="dot lv-${elv}"></span>
                    </button>
                    <div style="flex:1;min-width:0;">
                      <p class="acc-text" style="margin:0;">${formatExampleHighlightedHtml(ex.rawEn)}</p>
                      ${ex.ja ? `<p class="acc-text sub-label" style="margin:2px 0 4px;">${escapeHtml(ex.ja)}</p>` : ""}
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `
        : "";

      const derivativesHtml = derivList.length
        ? `
          <div class="acc-block">
            <span class="acc-label">派生語・関連語</span>
            <div class="deriv-list">
              ${derivList.map((d) => {
                const dlv = getDerivLevel(d.dKey);
                return `
                  <div class="deriv-row">
                    <button type="button" class="deriv-dot-btn" data-cycle-deriv="${escapeHtml(d.dKey)}" aria-label="${escapeHtml(d.word)} の習熟度を変更（現在: ${levelNames[dlv]}）">
                      <span class="dot lv-${dlv}"></span>
                    </button>
                    ${d.pos ? `<span class="pos-badge">${escapeHtml(d.pos)}</span>` : ""}
                    <span class="deriv-word">${escapeHtml(d.word)}</span>
                    ${d.meaning ? `<span class="deriv-meaning">${escapeHtml(d.meaning)}</span>` : ""}
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `
        : "";

      return `
        <article class="vocab-item${isOpen}" data-item-key="${w.no}" data-no="${w.no}">
          <div class="vocab-row">
            <div class="vocab-row-top">
              <div class="vocab-row-top-left">
                <button type="button" class="vocab-dot-btn" data-cycle-no="${w.no}" aria-label="習熟度を変更（現在: ${levelNames[lv]}）">
                  <span class="dot lv-${lv}"></span>
                </button>
                <span class="vocab-word">${escapeHtml(w.word)}</span>
                ${w.pos ? `<span class="pos-badge${posBadgeClass(w.pos)}">${escapeHtml(w.pos)}</span>` : ""}
              </div>
              <div class="vocab-row-top-right">
                <span class="vocab-no">No.${w.no}</span>
                <button type="button" class="vocab-detail-btn" data-toggle-key="${w.no}" data-toggle-no="${w.no}" aria-label="詳細を開く">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
              </div>
            </div>
            <div class="vocab-row-bottom">
              ${meaningsHtml}
            </div>
          </div>
          <div class="vocab-accordion">
            <div class="acc-top">
              <div class="acc-meta">
                ${w.unit ? `<span>${escapeHtml(w.unit)}</span>` : ""}
                ${w.phonetic ? `<span>${escapeHtml(w.phonetic)}</span>` : ""}
                <span>現在: ${levelNames[lv]}</span>
              </div>
              <button type="button" class="audio-pill" data-speak-word="${escapeHtml(w.word)}" aria-label="発音">${speakerIcon}</button>
            </div>
            ${derivativesHtml}
            ${examplesHtml}
            ${w.note ? `
              <div class="acc-block">
                <span class="acc-label">解説・メモ</span>
                <p class="acc-text">${escapeHtml(w.note)}</p>
              </div>
            ` : ""}
            <div class="listen-rate-row" style="margin-top:10px;">
              <button type="button" class="rate-btn lv-1-btn${lv === 1 ? " selected" : ""}" data-vocab-rate="1" data-no="${w.no}">苦手</button>
              <button type="button" class="rate-btn lv-2-btn${lv === 2 ? " selected" : ""}" data-vocab-rate="2" data-no="${w.no}">うろ覚え</button>
              <button type="button" class="rate-btn lv-3-btn${lv === 3 ? " selected" : ""}" data-vocab-rate="3" data-no="${w.no}">定着</button>
            </div>
            <div class="vocab-report-row">
              <button type="button" class="vocab-report-btn" data-report-no="${w.no}" data-report-word="${escapeHtml(w.word)}">誤字・不具合を報告</button>
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  container.querySelectorAll("[data-report-no]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openReportModal(btn.dataset.reportNo || "", btn.dataset.reportWord || "");
    });
  });

  container.querySelectorAll("[data-cycle-no]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const no = Number(btn.dataset.cycleNo);
      const cur = getWordLevel(no);
      const next = (cur + 1) % 4;
      setWordLevel(no, next);
      renderVocabView();
    });
  });

  container.querySelectorAll("[data-cycle-deriv]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const dKey = btn.dataset.cycleDeriv;
      if (!dKey) return;
      const cur = getDerivLevel(dKey);
      const next = (cur + 1) % 4;
      setDerivLevel(dKey, next);
      renderVocabView();
    });
  });

  container.querySelectorAll("[data-cycle-ex]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const exKey = btn.dataset.cycleEx;
      if (!exKey) return;
      const cur = getExampleLevel(exKey);
      const next = (cur + 1) % 4;
      setExampleLevel(exKey, next);
      renderVocabView();
    });
  });

  container.querySelectorAll("[data-vocab-rate]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const no = Number(btn.dataset.no);
      const lv = Number(btn.dataset.vocabRate);
      setWordLevel(no, lv);
      renderVocabView();
    });
  });

  container.querySelectorAll("[data-vocab-deriv-rate]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const dKey = btn.dataset.derivKey;
      const lv = Number(btn.dataset.vocabDerivRate);
      if (!dKey) return;
      setDerivLevel(dKey, lv);
      renderVocabView();
    });
  });

  container.querySelectorAll("[data-vocab-ex-rate]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const exKey = btn.dataset.exKey;
      const lv = Number(btn.dataset.vocabExRate);
      if (!exKey) return;
      setExampleLevel(exKey, lv);
      renderVocabView();
    });
  });

  container.querySelectorAll(".vocab-detail-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const key = btn.dataset.toggleKey || btn.dataset.toggleNo;
      const card = container.querySelector(`.vocab-item[data-item-key="${key}"]`);
      if (card) card.classList.toggle("open");
    });
  });

  container.querySelectorAll("[data-speak-word]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      speakEnglish(btn.dataset.speakWord || "");
    });
  });

  container.querySelectorAll(".vocab-word, .vocab-meaning-line, .pos-badge").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (redEnActive || redJaActive) {
        e.stopPropagation();
        el.classList.toggle("revealed");
      }
    });
  });
}

function updateRedSheetClasses() {
  const listEl = $("#vocabList");
  if (listEl) {
    listEl.classList.toggle("red-en", redEnActive);
    listEl.classList.toggle("red-ja", redJaActive);
    listEl.classList.toggle("hide-pos-on-red", !prefs.keepPosOnRed && (redEnActive || redJaActive));
    if (!redEnActive && !redJaActive) {
      listEl.querySelectorAll(".revealed").forEach((el) => el.classList.remove("revealed"));
    }
  }
  const enSwitch = $("#toggleRedEn");
  const jaSwitch = $("#toggleRedJa");
  if (enSwitch) {
    enSwitch.classList.toggle("active", redEnActive);
    enSwitch.setAttribute("aria-checked", String(redEnActive));
  }
  if (jaSwitch) {
    jaSwitch.classList.toggle("active", redJaActive);
    jaSwitch.setAttribute("aria-checked", String(redJaActive));
  }
}

/* =========================================================
   音声発音＆ハンズフリー聞き流しモード（1.0x / 1.4秒間隔デフォルト）
   ========================================================= */
function speakEnglish(text, rate = 1.0, onDone = null) {
  if (!text || !("speechSynthesis" in window)) {
    if (onDone) setTimeout(onDone, 350);
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = prefs.voiceAccent || "en-US";
    utt.rate = rate;
    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      if (onDone) onDone();
    };
    utt.onend = finishOnce;
    utt.onerror = finishOnce;
    // Web Speech API が onend を発火しないブラウザ環境向けの安全フォールバック
    setTimeout(finishOnce, Math.max(1400, Math.round((text.length * 110) / Math.max(0.6, rate)) + 700));
    window.speechSynthesis.speak(utt);
  } catch (_) {
    if (onDone) setTimeout(onDone, 350);
  }
}

function startListenOverlay(queue, speed = 1.0, intervalMs = 1400, loop = true) {
  if (!queue || !queue.length) {
    showToast("対象となる単語がありません");
    return;
  }
  clearTimeout(listenState.timerId);
  listenState.active = true;
  listenState.playing = true;
  listenState.queue = queue;
  listenState.index = 0;
  listenState.speed = Number(speed) || 1.0;
  listenState.intervalMs = Number(intervalMs) || 1400;
  listenState.loop = Boolean(loop);
  listenState.utteranceToken++;

  $("#listenOverlay")?.classList.remove("hidden");
  renderListenStep(true);
}

function closeListenOverlay() {
  listenState.active = false;
  listenState.playing = false;
  listenState.utteranceToken++;
  clearTimeout(listenState.timerId);
  if ("speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }
  $("#listenOverlay")?.classList.add("hidden");
}

function renderListenStep(triggerAudio = true) {
  if (!listenState.active) return;
  const item = listenState.queue[listenState.index];
  if (!item) return;

  const total = listenState.queue.length;
  const idx = listenState.index;
  const lv = item._derivKey
    ? getDerivLevel(item._derivKey)
    : item._exKey
      ? getExampleLevel(item._exKey)
      : getWordLevel(item.no, item);
  const exList = (item._derivKey || item._exKey) ? [] : (examplesMap.get(item.no) || []);
  const ex = exList[0] || null;

  const counterEl = $("#listenCounter");
  const progBar = $("#listenProgressBar");
  const noEl = $("#listenNo");
  const phaseEl = $("#listenPhaseBadge");
  const posEl = $("#listenPos");
  const jaEl = $("#listenJa");
  const enEl = $("#listenEn");
  const phEl = $("#listenPhonetic");
  const exEl = $("#listenExample");
  const playPauseBtn = $("#btnListenPlayPause");
  const speedBtn = $("#btnListenSpeedQuick");
  const loopBtn = $("#btnListenLoopQuick");

  if (counterEl) counterEl.textContent = `${idx + 1} / ${total}`;
  if (progBar) progBar.style.width = `${((idx + 1) / total) * 100}%`;
  if (noEl) noEl.textContent = `No. ${item.no}`;
  if (phaseEl) phaseEl.textContent = listenState.playing ? `再生中 (${(listenState.intervalMs / 1000).toFixed(1)}秒間隔)` : "一時停止中";
  if (posEl) {
    posEl.textContent = item.pos || "語彙";
    posEl.classList.toggle("hidden", !item.pos);
  }
  if (jaEl) jaEl.textContent = item.meanings.join(" ／ ");
  if (enEl) enEl.textContent = item.word;
  if (phEl) {
    phEl.textContent = item.phonetic || "";
    phEl.classList.toggle("hidden", !item.phonetic);
  }
  if (exEl) {
    if (ex) {
      exEl.innerHTML = `${formatExampleHighlightedHtml(ex.rawEn)}${ex.ja ? `<br><span style="font-size:0.84rem;opacity:0.88;">${escapeHtml(ex.ja)}</span>` : ""}`;
      exEl.classList.remove("hidden");
    } else {
      exEl.innerHTML = "";
      exEl.classList.add("hidden");
    }
  }

  if (playPauseBtn) playPauseBtn.textContent = listenState.playing ? "一時停止" : "再生";
  if (speedBtn) speedBtn.textContent = `速度: ${listenState.speed.toFixed(1)}x`;
  if (loopBtn) loopBtn.textContent = `リピート: ${listenState.loop ? "ON" : "OFF"}`;

  $$("[data-listen-rate]").forEach((btn) => {
    btn.classList.toggle("selected", Number(btn.dataset.listenRate) === lv);
  });

  if (triggerAudio || !listenState.playing) {
    clearTimeout(listenState.timerId);
  }
  if (triggerAudio && listenState.playing) {
    const myToken = ++listenState.utteranceToken;
    speakEnglish(item.word, listenState.speed, () => {
      if (!listenState.active || !listenState.playing || listenState.utteranceToken !== myToken) return;
      listenState.timerId = setTimeout(() => {
        if (!listenState.active || !listenState.playing || listenState.utteranceToken !== myToken) return;
        if (listenState.index + 1 < listenState.queue.length) {
          listenState.index++;
          renderListenStep(true);
        } else if (listenState.loop) {
          listenState.index = 0;
          renderListenStep(true);
        } else {
          listenState.playing = false;
          renderListenStep(false);
          showToast("リスニングが完了しました");
        }
      }, listenState.intervalMs);
    });
  }
}
/* =========================================================
   学習画面（モード選択・マルチ選択チップ・フラッシュカード・確認テスト）
   ========================================================= */
function renderStudyLevelChips() {
  const isAll = studySelectedLevels.size === 0;
  $$("#studyLevelChips [data-study-lv]").forEach((btn) => {
    const lv = btn.dataset.studyLv;
    if (lv === "all") {
      btn.classList.toggle("active", isAll);
    } else {
      btn.classList.toggle("active", !isAll && studySelectedLevels.has(lv));
    }
  });
}

function toggleStudyLevelChip(lv) {
  if (lv === "all") {
    studySelectedLevels.clear();
  } else {
    if (studySelectedLevels.has(lv)) {
      studySelectedLevels.delete(lv);
    } else {
      studySelectedLevels.add(lv);
    }
    if (studySelectedLevels.size === 0 || studySelectedLevels.size === 4) {
      studySelectedLevels.clear();
    }
  }
  renderStudyLevelChips();
}

function openStudyPicker() {
  clearInterval(paperTimerId);
  $("#flashcardStage")?.classList.add("hidden");
  $("#quizStage")?.classList.add("hidden");
  $("#paperReadyPanel")?.classList.add("hidden");
  $("#paperStage")?.classList.add("hidden");
  $("#studySetupPanel")?.classList.add("hidden");
  $("#studyPickerPanel")?.classList.remove("hidden");
  updateBackButtonVisibility();
}

function openStudySetupForMode(mode) {
  clearInterval(paperTimerId);
  const sMin = $("#studyMin");
  const sMax = $("#studyMax");
  if (sMin && !sMin.dataset.touched) sMin.value = prefs.goalMin || 1;
  if (sMax && !sMax.dataset.touched) sMax.value = prefs.goalMax || 100;

  renderStudyLevelChips();
  $("#flashcardStage")?.classList.add("hidden");
  $("#quizStage")?.classList.add("hidden");
  $("#paperReadyPanel")?.classList.add("hidden");
  $("#paperStage")?.classList.add("hidden");
  $("#studyPickerPanel")?.classList.add("hidden");
  $("#studySetupPanel")?.classList.remove("hidden");
  triggerIosSlideIn($("#studySetupPanel"));
  setStudyModeTab(mode);
  updateBackButtonVisibility();
}

function updateQuizFirstCharVisibility() {
  const qFmt = $("#quizFormatSelect")?.value || "ja-en-type";
  const isTyping = qFmt === "ja-en-type" || qFmt === "example-type" || qFmt === "derivative-type";
  $("#quizFirstCharRow")?.classList.toggle("hidden", !isTyping);
}

function setStudyModeTab(mode) {
  currentStudyMode = mode;
  $("#fcOptions")?.classList.toggle("hidden", mode !== "flashcard");
  $("#quizOptions")?.classList.toggle("hidden", mode !== "quiz");
  $("#paperOptions")?.classList.toggle("hidden", mode !== "paper");
  $("#listenOptions")?.classList.toggle("hidden", mode !== "listen");
  // 確認テストと筆記テストはランダム出題固定のため「出題順」行を非表示
  $("#studyOrderRow")?.classList.toggle("hidden", mode === "quiz" || mode === "paper");
  if (mode === "quiz") updateQuizFirstCharVisibility();

  const setupTitle = $("#studySetupTitle");
  const startBtn = $("#btnStartStudy");
  if (mode === "quiz") {
    if (setupTitle) setupTitle.textContent = "確認テストの設定";
    if (startBtn) startBtn.textContent = "確認テストをはじめる";
  } else if (mode === "paper") {
    if (setupTitle) setupTitle.textContent = "筆記テストの設定";
    if (startBtn) startBtn.textContent = "準備OK";
  } else if (mode === "listen") {
    if (setupTitle) setupTitle.textContent = "リスニングの設定";
    if (startBtn) startBtn.textContent = "リスニングをはじめる";
  } else {
    if (setupTitle) setupTitle.textContent = "フラッシュカードの設定";
    if (startBtn) startBtn.textContent = "フラッシュカードをはじめる";
  }
}

function exitStudyStages() {
  clearInterval(paperTimerId);
  setStudyLockMode(false);
  if ("speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }
  $("#flashcardStage")?.classList.add("hidden");
  $("#quizStage")?.classList.add("hidden");
  $("#paperReadyPanel")?.classList.add("hidden");
  $("#paperStage")?.classList.add("hidden");
  $("#studyPickerPanel")?.classList.add("hidden");
  $("#studySetupPanel")?.classList.remove("hidden");
  updateBackButtonVisibility();
}

function buildStudyCandidates() {
  const rawMin = Number($("#studyMin")?.value || 1);
  const rawMax = Number($("#studyMax")?.value || 100);
  const s = Math.min(rawMin, rawMax);
  const e = Math.max(rawMin, rawMax);
  const order = $("#studyOrderSelect")?.value || "seq";

  const fFmt = $("#fcFormatSelect")?.value || "en-ja";
  const qFmt = $("#quizFormatSelect")?.value || "ja-en-type";
  const pFmt = $("#paperFormatSelect")?.value || "en-ja";

  const isDerivStudy =
    (currentStudyMode === "flashcard" && (fFmt === "deriv-en-ja" || fFmt === "deriv-ja-en")) ||
    (currentStudyMode === "quiz" && qFmt === "derivative-type") ||
    (currentStudyMode === "paper" && pFmt === "derivative");

  const isExampleStudy =
    (currentStudyMode === "flashcard" && fFmt === "example") ||
    (currentStudyMode === "quiz" && qFmt === "example-type") ||
    (currentStudyMode === "paper" && pFmt === "example");

  // 派生語モード時は派生語自身の独立した習熟度（derivLevels）で絞り込む
  if (isDerivStudy) {
    const rangeWords = wordsData.filter((w) => w.no >= s && w.no <= e);
    let expanded = [];
    rangeWords.forEach((w) => {
      (derivativesMap.get(w.no) || []).forEach((d) => {
        if (currentStudyMode === "quiz" && !isTypableDerivative(d)) return;
        if (currentStudyMode !== "quiz" && !d.meaning) return;
        if (studySelectedLevels.size > 0) {
          const dlv = String(getDerivLevel(d.dKey));
          if (!studySelectedLevels.has(dlv)) return;
        }
        expanded.push({ ...w, _deriv: d, _derivKey: d.dKey, _qKey: d.dKey });
      });
    });
    if (currentStudyMode === "quiz" || currentStudyMode === "paper" || order === "random") {
      expanded = shuffleArray(expanded);
    }
    return expanded;
  }

  // 例文モード時は例文自身の独立した習熟度（exampleLevels）で絞り込む
  if (isExampleStudy) {
    const rangeWords = wordsData.filter((w) => w.no >= s && w.no <= e);
    let expanded = [];
    rangeWords.forEach((w) => {
      (examplesMap.get(w.no) || []).forEach((ex) => {
        if (studySelectedLevels.size > 0) {
          const elv = String(getExampleLevel(ex.exKey));
          if (!studySelectedLevels.has(elv)) return;
        }
        expanded.push({ ...w, _ex: ex, _exKey: ex.exKey, _qKey: ex.exKey });
      });
    });
    if (currentStudyMode === "quiz" || currentStudyMode === "paper" || order === "random") {
      expanded = shuffleArray(expanded);
    }
    return expanded;
  }

  let list = wordsData.filter((w) => {
    if (w.no < s || w.no > e) return false;
    if (studySelectedLevels.size > 0) {
      const lv = String(getWordLevel(w.no, w));
      if (!studySelectedLevels.has(lv)) return false;
    }
    return true;
  });

  if (currentStudyMode === "flashcard") {
    if (fFmt === "example") {
      list = list.filter((w) => examplesMap.has(w.no));
    }
    if (order === "random") list = shuffleArray(list);
  } else if (currentStudyMode === "quiz") {
    if (qFmt === "example-type") {
      list = list.filter((w) => examplesMap.has(w.no));
    }
    list = shuffleArray(list);
  } else if (currentStudyMode === "paper") {
    if (pFmt === "example") {
      list = list.filter((w) => examplesMap.has(w.no));
    }
    list = shuffleArray(list);
  } else if (order === "random") {
    list = shuffleArray(list);
  }
  return list;
}

function startSelectedStudyMode() {
  const candidates = buildStudyCandidates();
  if (!candidates.length) {
    const fcVal = $("#fcFormatSelect")?.value || "";
    const isExampleMode =
      (currentStudyMode === "flashcard" && fcVal === "example") ||
      (currentStudyMode === "quiz" && $("#quizFormatSelect")?.value === "example-type") ||
      (currentStudyMode === "paper" && $("#paperFormatSelect")?.value === "example");
    const isDerivativeMode =
      (currentStudyMode === "flashcard" && (fcVal === "deriv-en-ja" || fcVal === "deriv-ja-en")) ||
      (currentStudyMode === "quiz" && $("#quizFormatSelect")?.value === "derivative-type") ||
      (currentStudyMode === "paper" && $("#paperFormatSelect")?.value === "derivative");
    if (isExampleMode) {
      showToast("この範囲に例文データがありません（No.296〜1000 に収録）");
    } else if (isDerivativeMode) {
      showToast("この範囲に派生語データがありません");
    } else {
      showToast("条件に一致する単語がありません");
    }
    return;
  }

  if (currentStudyMode === "listen") {
    const speed = Number($("#listenSpeedSelect")?.value || 1.0);
    const intervalMs = Number($("#listenIntervalSelect")?.value || 1400);
    const loop = Boolean($("#listenLoopCheck")?.checked);
    startListenOverlay(candidates, speed, intervalMs, loop);
    return;
  }

  if (currentStudyMode === "flashcard") {
    const rawFcLimit = ($("#fcLimitInput")?.value || "").trim();
    const fcLimit = rawFcLimit ? Math.max(1, Number(rawFcLimit)) : 0;
    fcQueue = fcLimit > 0 ? candidates.slice(0, fcLimit) : candidates;
    fcIndex = 0;
    fcFlipped = false;
    fcFormat = $("#fcFormatSelect")?.value || "en-ja";
    $("#studyPickerPanel")?.classList.add("hidden");
    $("#studySetupPanel")?.classList.add("hidden");
    $("#quizStage")?.classList.add("hidden");
    $("#paperStage")?.classList.add("hidden");
    $("#flashcardStage")?.classList.remove("hidden");
    setStudyLockMode(true);
    renderFlashcard(true);
    return;
  }

  if (currentStudyMode === "quiz") {
    const limit = Math.max(1, Number($("#quizLimitInput")?.value || 20));
    quizQueue = candidates.slice(0, limit);
    quizIndex = 0;
    quizFormat = $("#quizFormatSelect")?.value || "ja-en-type";
    quizShowFirstChar = ($("#quizShowFirstSelect")?.value || "show") === "show";
    prefs.showFirstChar = quizShowFirstChar;
    saveLocalPrefs();
    quizAnswers = {};
    quizIsRetest = false;
    openQuizStage();
    return;
  }

  if (currentStudyMode === "paper") {
    const limit = Math.max(1, Number($("#paperLimitInput")?.value || 20));
    paperQueue = candidates.slice(0, limit);
    paperFormat = $("#paperFormatSelect")?.value || "en-ja";
    paperConfiguredTimerSec = Number($("#paperTimerSelect")?.value || 0);
    openPaperReadyScreen();
  }
}

/* ---------- フラッシュカード（スワイプ・裏面確認必須・例文前後音声・派生語対応） ---------- */
function cleanDerivativeSpeechWord(rawWord) {
  let s = String(rawWord || "").trim();
  for (let i = 0; i < 2; i++) {
    s = s.replace(/\([^()]*[\s~〜～\u3000-\u9FFF\uFF00-\uFFEF][^()]*\)/g, " ").trim();
  }
  return s.replace(/[～〜~()]/g, " ").replace(/\s+/g, " ").trim();
}

function buildExampleSpeechText(rawEn, omitBracketed = false) {
  let s = String(rawEn || "");
  if (omitBracketed) {
    s = s.replace(/\[\[[^\]]+\]\]/g, ", ");
  } else {
    s = s.replace(/\[\[([^\]]+)\]\]/g, "$1");
  }
  // 補足記号 [at] 等は除去し、(for) のような丸括弧は語を残して自然な英文にする
  s = s.replace(/\[[^\]]*\]/g, "").replace(/[()]/g, "").replace(/\s+/g, " ").trim();
  return s;
}

function getFlashcardFrontAudioText(item) {
  if (!item) return "";
  if ((fcFormat === "deriv-en-ja" || fcFormat === "deriv-ja-en") && item._deriv) {
    return cleanDerivativeSpeechWord(item._deriv.word) || item.word;
  }
  const ex = item._ex || (examplesMap.get(item.no) || [])[0] || null;
  if (fcFormat === "example" && ex) {
    return buildExampleSpeechText(ex.rawEn, true);
  }
  return item.word;
}

function getFlashcardBackAudioText(item) {
  if (!item) return "";
  if ((fcFormat === "deriv-en-ja" || fcFormat === "deriv-ja-en") && item._deriv) {
    return cleanDerivativeSpeechWord(item._deriv.word) || item.word;
  }
  const ex = item._ex || (examplesMap.get(item.no) || [])[0] || null;
  if (fcFormat === "example" && ex) {
    return buildExampleSpeechText(ex.rawEn, false);
  }
  return item.word;
}

function renderFlashcardDerivRowsHtml(title, rows) {
  if (!rows || !rows.length) return "";
  return `
    <span class="fc-deriv-title">${escapeHtml(title)}</span>
    ${rows.map((r) => {
      const dlv = getDerivLevel(r.dKey);
      return `
        <div class="deriv-row">
          <span class="dot lv-${dlv}" style="width:9px;height:9px;flex-shrink:0;"></span>
          ${r.pos ? `<span class="pos-badge">${escapeHtml(r.pos)}</span>` : ""}
          <span class="deriv-word">${escapeHtml(r.word)}</span>
          ${r.meaning ? `<span class="deriv-meaning">${escapeHtml(r.meaning)}</span>` : ""}
        </div>
      `;
    }).join("")}
  `;
}

function renderMeaningLinesHtml(meanings) {
  const list = Array.isArray(meanings) ? meanings : splitMeanings(meanings);
  return `<span class="fc-meaning-lines">${list.map((m) => `<span class="fc-meaning-line">${escapeHtml(m)}</span>`).join("")}</span>`;
}

function renderFlashcard(allowAutoSpeak = false) {
  const item = fcQueue[fcIndex];
  if (!item) return;

  const isDerivMode = fcFormat === "deriv-en-ja" || fcFormat === "deriv-ja-en";
  const d = isDerivMode ? item._deriv : null;
  const exList = examplesMap.get(item.no) || [];
  const ex = item._ex || exList[0] || null;
  const lv = (isDerivMode && (item._derivKey || d?.dKey))
    ? getDerivLevel(item._derivKey || d.dKey)
    : (fcFormat === "example" && (item._exKey || ex?.exKey))
      ? getExampleLevel(item._exKey || ex.exKey)
      : getWordLevel(item.no, item);
  const allDerivs = derivativesMap.get(item.no) || [];

  const counterEl = $("#fcCounter");
  const progEl = $("#fcProgressBar");
  if (counterEl) counterEl.textContent = `${fcIndex + 1} / ${fcQueue.length}`;
  if (progEl) progEl.style.width = `${((fcIndex + 1) / fcQueue.length) * 100}%`;

  const dotFront = $("#fcDotFront");
  if (dotFront) dotFront.className = `dot lv-${lv}`;
  if ($("#fcNoFront")) $("#fcNoFront").textContent = `No. ${item.no}`;
  if ($("#fcNoBack")) $("#fcNoBack").textContent = `No. ${item.no}`;

  const wordFront = $("#fcWordFront");
  const frontSub = $("#fcFrontSub");
  const hintFront = $("#fcHintFront");
  const frontAudioBtn = $("#fcFrontAudioBtn");
  if (frontAudioBtn) {
    frontAudioBtn.classList.toggle("hidden", fcFormat === "ja-en" || fcFormat === "deriv-ja-en");
  }

  if (wordFront) {
    if (fcFormat === "deriv-en-ja" && d) {
      wordFront.textContent = d.word;
      wordFront.classList.remove("is-ja");
      if (frontSub) {
        frontSub.textContent = `${d.pos ? `[${d.pos}] ` : ""}見出し語: ${item.word}`;
        frontSub.classList.remove("hidden");
      }
      if (hintFront) hintFront.textContent = "タップで裏面をめくる";
    } else if (fcFormat === "deriv-ja-en" && d) {
      wordFront.innerHTML = renderMeaningLinesHtml(splitMeanings(d.meaning));
      wordFront.classList.add("is-ja");
      if (frontSub) {
        frontSub.textContent = `${d.pos ? `[${d.pos}] ` : ""}${formatDerivOriginLabel(d, item)}`;
        frontSub.classList.remove("hidden");
      }
      if (hintFront) hintFront.textContent = "タップで裏面をめくる";
    } else if (fcFormat === "ja-en") {
      wordFront.innerHTML = renderMeaningLinesHtml(item.meanings);
      wordFront.classList.add("is-ja");
      if (frontSub) { frontSub.textContent = ""; frontSub.classList.add("hidden"); }
      if (hintFront) hintFront.textContent = "タップで裏面をめくる";
    } else if (fcFormat === "example" && ex) {
      wordFront.innerHTML = formatExampleClozeHtml(ex.rawEn, item.word);
      wordFront.classList.add("is-ja");
      if (frontSub) { frontSub.textContent = ""; frontSub.classList.add("hidden"); }
      if (hintFront) hintFront.textContent = "タップで裏面をめくる";
    } else {
      wordFront.textContent = item.word;
      wordFront.classList.remove("is-ja");
      if (frontSub) { frontSub.textContent = ""; frontSub.classList.add("hidden"); }
      if (hintFront) hintFront.textContent = "タップで裏面をめくる";
    }
  }

  const posBack = $("#fcPosBack");
  const noteBack = $("#fcNoteBack");
  const exBack = $("#fcExampleBack");
  const derivBack = $("#fcDerivBack");

  if (isDerivMode && d) {
    if ($("#fcWordBack")) $("#fcWordBack").textContent = d.word;
    if ($("#fcPhoneticBack")) $("#fcPhoneticBack").textContent = formatDerivOriginLabel(d, item);
    if (posBack) {
      posBack.textContent = d.pos || "";
      posBack.classList.toggle("hidden", !d.pos);
    }
    if ($("#fcMeaningBack")) $("#fcMeaningBack").innerHTML = renderMeaningLinesHtml(splitMeanings(d.meaning));
    if (noteBack) { noteBack.textContent = ""; noteBack.classList.add("hidden"); }
    if (exBack) { exBack.innerHTML = ""; exBack.classList.add("hidden"); }
    if (derivBack) {
      const siblings = allDerivs.filter((x) => x.word !== d.word);
      if (siblings.length) {
        derivBack.innerHTML = renderFlashcardDerivRowsHtml("同じ見出し語の派生語・関連語", siblings);
        derivBack.classList.remove("hidden");
      } else {
        derivBack.innerHTML = "";
        derivBack.classList.add("hidden");
      }
    }
  } else {
    if ($("#fcWordBack")) $("#fcWordBack").textContent = item.word;
    if ($("#fcPhoneticBack")) $("#fcPhoneticBack").textContent = item.phonetic || "";
    if (posBack) {
      posBack.textContent = item.pos || "";
      posBack.classList.toggle("hidden", !item.pos);
    }
    if ($("#fcMeaningBack")) $("#fcMeaningBack").innerHTML = renderMeaningLinesHtml(item.meanings);
    if (noteBack) {
      noteBack.textContent = item.note || "";
      noteBack.classList.toggle("hidden", !item.note);
    }
    if (exBack) {
      if (ex) {
        exBack.innerHTML = `${formatExampleHighlightedHtml(ex.rawEn)}${ex.ja ? `<br>${escapeHtml(ex.ja)}` : ""}`;
        exBack.classList.remove("hidden");
      } else {
        exBack.innerHTML = "";
        exBack.classList.add("hidden");
      }
    }
    if (derivBack) {
      if (allDerivs.length) {
        derivBack.innerHTML = renderFlashcardDerivRowsHtml("派生語・関連語", allDerivs);
        derivBack.classList.remove("hidden");
      } else {
        derivBack.innerHTML = "";
        derivBack.classList.add("hidden");
      }
    }
  }

  $("#fcFront")?.classList.toggle("hidden", fcFlipped);
  $("#fcBack")?.classList.toggle("hidden", !fcFlipped);

  $$("#fcBack [data-rate]").forEach((btn) => {
    btn.classList.toggle("selected", Number(btn.dataset.rate) === lv);
  });

  // 裏面をめくるまで「次へ」は押せないようにする
  const nextBtn = $("#fcNextBtn");
  if (nextBtn) {
    nextBtn.disabled = !fcFlipped;
    nextBtn.textContent = fcIndex + 1 >= fcQueue.length ? "完了する" : "次へ";
  }

  if (allowAutoSpeak && prefs.autoAudio) {
    if (!fcFlipped) {
      if (fcFormat === "en-ja") {
        speakEnglish(item.word);
      } else if (fcFormat === "deriv-en-ja" && d) {
        speakEnglish(cleanDerivativeSpeechWord(d.word) || item.word);
      } else if (fcFormat === "example" && ex) {
        speakEnglish(buildExampleSpeechText(ex.rawEn, true));
      }
    } else {
      if (fcFormat === "example" && ex) {
        speakEnglish(buildExampleSpeechText(ex.rawEn, false));
      } else if (fcFormat === "ja-en") {
        speakEnglish(item.word);
      } else if (fcFormat === "deriv-ja-en" && d) {
        speakEnglish(cleanDerivativeSpeechWord(d.word) || item.word);
      }
    }
  }
}

function advanceFlashcardNext() {
  if (!fcFlipped) {
    showToast("裏面をめくってから次へ進めます");
    return;
  }
  if (fcIndex + 1 < fcQueue.length) {
    fcIndex++;
    fcFlipped = false;
    renderFlashcard(true);
  } else {
    exitStudyStages();
    showToast("フラッシュカード学習が完了しました！");
  }
}

/* ---------- 確認テスト＆連続正解昇格ロジック（未学習の初回分類＆派生語・例文・全単語帳共通管理対応） ---------- */
function applyQuizResultToMastery(no, isCorrect, derivKey = "", exKey = "") {
  const isDeriv = Boolean(derivKey);
  const isExample = !isDeriv && Boolean(exKey);
  const w = (!isDeriv && !isExample) ? wordsByNo.get(Number(no)) : null;
  const wKey = w ? normalizeWordKey(w.word) : "";
  const key = isDeriv ? String(derivKey) : isExample ? String(exKey) : (wKey || String(no));
  if (!state.levels) state.levels = {};
  if (!state.streaks) state.streaks = {};
  if (!state.wordLevels) state.wordLevels = {};
  if (!state.wordStreaks) state.wordStreaks = {};
  if (!state.derivLevels) state.derivLevels = {};
  if (!state.derivStreaks) state.derivStreaks = {};
  if (!state.exampleLevels) state.exampleLevels = {};
  if (!state.exampleStreaks) state.exampleStreaks = {};

  const prevLv = isDeriv
    ? getDerivLevel(derivKey)
    : isExample
      ? getExampleLevel(exKey)
      : getWordLevel(no, w);
  let nextLv = prevLv;
  let streak = isDeriv
    ? Number(state.derivStreaks[key] || 0)
    : isExample
      ? Number(state.exampleStreaks[key] || 0)
      : Number((wKey && state.wordStreaks[wKey] !== undefined ? state.wordStreaks[wKey] : state.streaks[String(no)]) || 0);
  let promoted = false;
  let demoted = false;
  let initialClassified = false;

  if (prevLv === 0) {
    // 未学習の項目をテストした場合：正解なら「うろ覚え(2)」、不正解なら「苦手(1)」に分類
    nextLv = isCorrect ? 2 : 1;
    streak = 0;
    initialClassified = true;
  } else if (isCorrect) {
    if (prevLv >= 3) {
      nextLv = 3;
      streak = STREAK_TO_PROMOTE;
    } else {
      streak += 1;
      if (streak >= STREAK_TO_PROMOTE) {
        nextLv = prevLv <= 1 ? 2 : 3;
        streak = 0;
        promoted = true;
      }
    }
  } else {
    streak = 0;
    nextLv = prevLv === 3 ? 2 : 1;
    if (nextLv !== prevLv) demoted = true;
  }

  if (isDeriv) {
    state.derivStreaks[key] = streak;
    setDerivLevel(derivKey, nextLv);
  } else if (isExample) {
    state.exampleStreaks[key] = streak;
    setExampleLevel(exKey, nextLv);
  } else {
    if (wKey) state.wordStreaks[wKey] = streak;
    if (currentBookId === "leap") state.streaks[String(no)] = streak;
    setWordLevel(no, nextLv);
  }
  if (!isCorrect) {
    recordWrongHistoryToday(no);
  }
  return { isCorrect, prevLv, nextLv, streak, promoted, demoted, initialClassified, isDeriv, isExample };
}

function renderStreakPill(el, info) {
  if (!el) return;
  const levelNames = ["未学習", "苦手", "うろ覚え", "定着"];
  el.classList.toggle("promoted", Boolean(info.promoted || (info.initialClassified && info.isCorrect)));

  if (info.initialClassified) {
    if (info.isCorrect) {
      el.textContent = `「未学習」→「うろ覚え」に分類（あと${STREAK_TO_PROMOTE}回連続正解で「定着」）`;
    } else {
      el.textContent = `「未学習」→「苦手」に分類`;
    }
    return;
  }
  if (info.promoted) {
    el.textContent = `${STREAK_TO_PROMOTE}回連続正解！「${levelNames[info.prevLv]}」→「${levelNames[info.nextLv]}」にランクUP`;
    return;
  }
  if (info.isCorrect && info.nextLv >= 3) {
    el.textContent = "現在：定着（キープ中）";
    return;
  }
  if (info.isCorrect) {
    const dots = "●".repeat(info.streak) + "○".repeat(Math.max(0, STREAK_TO_PROMOTE - info.streak));
    const targetName = info.nextLv <= 1 ? "うろ覚え" : "定着";
    const rem = Math.max(1, STREAK_TO_PROMOTE - info.streak);
    el.textContent = `${dots} あと${rem}回連続正解で「${targetName}」（現在：${levelNames[info.nextLv]}）`;
    return;
  }
  el.textContent = `連続正解リセット ・ 現在：${levelNames[info.nextLv]}`;
}

function openQuizStage() {
  $("#studyPickerPanel")?.classList.add("hidden");
  $("#studySetupPanel")?.classList.add("hidden");
  $("#flashcardStage")?.classList.add("hidden");
  $("#quizStage")?.classList.remove("hidden");
  $("#quizResultBox")?.classList.add("hidden");
  $("#quizRetestBadge")?.classList.toggle("hidden", !quizIsRetest);
  setStudyLockMode(true);

  if (quizFormat === "ja-en-type" || quizFormat === "example-type" || quizFormat === "derivative-type") {
    $("#quizSingleBox")?.classList.add("hidden");
    $("#quizProgressWrap")?.classList.remove("hidden");
    $("#quizSpellBox")?.classList.remove("hidden");
    renderSpellQuestion();
  } else {
    $("#quizSpellBox")?.classList.add("hidden");
    $("#quizProgressWrap")?.classList.remove("hidden");
    $("#quizSingleBox")?.classList.remove("hidden");
    renderQuizSingleQuestion();
  }
}

function getQuizItemKey(item) {
  return String(item?._qKey || item?.no || "");
}

/* ---------- タイピング入力テスト（文字数非表示・先頭1文字表示切替対応） ---------- */
function buildTypingSpecForWord(rawWord, showFirstChar = true) {
  let cleaned = String(rawWord || "").trim();
  // (to ~), (A from doing), (with (人)) 等の構文注記括弧を除去（2回ループで入れ子括弧にも対応）
  for (let i = 0; i < 2; i++) {
    cleaned = cleaned.replace(/\([^()]*[\s~〜～\u3000-\u9FFF\uFF00-\uFFEF][^()]*\)/g, " ").trim();
  }
  cleaned = cleaned.replace(/[～〜~]/g, " ").replace(/\s+/g, " ").trim();

  const accepted = new Set();

  if (/\([a-zA-Z]+\)/.test(cleaned)) {
    const withoutOpt = cleaned.replace(/\([a-zA-Z]+\)/g, "").trim();
    const withOpt = cleaned.replace(/[()]/g, "").trim();
    accepted.add(withoutOpt.replace(/[^a-zA-Z]/g, "").toLowerCase());
    accepted.add(withOpt.replace(/[^a-zA-Z]/g, "").toLowerCase());
    cleaned = withoutOpt;
  } else {
    accepted.add(cleaned.replace(/[^a-zA-Z]/g, "").toLowerCase());
  }

  const alphaOnly = cleaned.replace(/[^a-zA-Z]/g, "").toLowerCase();
  const initial = alphaOnly[0] || "";
  return {
    firstChar: showFirstChar ? initial : "",
    initialChar: initial,
    accepted: Array.from(accepted).filter(Boolean),
    displayAnswer: rawWord
  };
}

function isTypableDerivative(d) {
  if (!d || !d.meaning) return false;
  if (/[.!?,0-9]/.test(d.word)) return false;
  const spec = buildTypingSpecForWord(d.word, true);
  if (!spec.accepted.length) return false;
  const len = spec.accepted[0].length;
  return len >= 2 && len <= 24;
}

function formatDerivOriginLabel(d, parentWordObj) {
  const head = parentWordObj?.word || "";
  const m0 = parentWordObj?.meanings?.[0] || "";
  const prefix = d?.pos === "反"
    ? "対義語元"
    : d?.pos === "類"
      ? "類義語元"
      : d?.pos === "参"
        ? "関連元"
        : "派生元";
  return m0 ? `${prefix}: ${head}（${m0}）` : `${prefix}: ${head}`;
}

function buildTypingSpecForExample(item, showFirstChar = true) {
  const exList = examplesMap.get(item.no) || [];
  const ex = item._ex || exList[Math.floor(Math.random() * exList.length)] || null;
  if (!ex) {
    const fallback = buildTypingSpecForWord(item.word, showFirstChar);
    return {
      ...fallback,
      rawCloze: item.meanings.join(" ／ "),
      promptHtml: escapeHtml(item.meanings.join(" ／ ")),
      subNote: ""
    };
  }

  const m = ex.rawEn.match(/\[\[([^\]]+)\]\]/);
  if (!m) {
    const fallback = buildTypingSpecForWord(item.word, showFirstChar);
    const reWord = item.word
      ? new RegExp(`\\b${item.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i")
      : null;
    const maskedRaw = reWord && reWord.test(ex.en) ? ex.en.replace(reWord, "[[blank]]") : ex.en;
    const blankLabel = fallback.firstChar ? `${escapeHtml(fallback.firstChar)}…` : "（　　）";
    const maskedHtml = reWord && reWord.test(ex.en)
      ? escapeHtml(ex.en).replace(reWord, `<span class="cloze-blank">${blankLabel}</span>`)
      : escapeHtml(ex.en);
    return {
      ...fallback,
      rawCloze: maskedRaw,
      promptHtml: maskedHtml,
      subNote: ex.ja || item.meanings.join(" ／ ")
    };
  }

  const bracketPhrase = m[1].trim();
  const wordsInBracket = bracketPhrase.split(/\s+/);
  let targetToken = wordsInBracket[0];
  if (wordsInBracket.length > 1) {
    const headInitial = (item.word[0] || "").toLowerCase();
    const matched = wordsInBracket.find((w) => w.toLowerCase().startsWith(headInitial));
    if (matched) targetToken = matched;
  }

  const alphaTarget = targetToken.replace(/[^a-zA-Z]/g, "").toLowerCase();
  const initial = alphaTarget[0] || (item.word[0] || "").toLowerCase();
  const shownFirst = showFirstChar ? initial : "";
  const blankText = shownFirst ? `${escapeHtml(shownFirst)}…` : "（　　）";

  // [[...]] 内が複数語の場合は対象語のみ空欄にし、前後の補助語はそのまま残す
  const rawReplaced = wordsInBracket
    .map((w) => (w === targetToken ? "[[blank]]" : w))
    .join(" ");
  const rawCloze = ex.rawEn.replace(/\[\[([^\]]+)\]\]/, rawReplaced);

  const replacedInside = wordsInBracket
    .map((w) => (w === targetToken ? `__BLANK__` : escapeHtml(w)))
    .join(" ");
  const fullEscaped = escapeHtml(ex.rawEn).replace(
    /\[\[([^\]]+)\]\]/,
    replacedInside.replace("__BLANK__", `<span class="cloze-blank">${blankText}</span>`)
  );

  return {
    firstChar: shownFirst,
    initialChar: initial,
    accepted: [alphaTarget],
    displayAnswer: targetToken === item.word ? targetToken : `${targetToken}（原形: ${item.word}）`,
    rawCloze,
    promptHtml: fullEscaped,
    subNote: ex.ja || item.meanings.join(" ／ ")
  };
}

function buildTypingSpecForDerivative(item, showFirstChar = true) {
  const d = item._deriv || (derivativesMap.get(item.no) || []).find(isTypableDerivative);
  if (!d) {
    const fallback = buildTypingSpecForWord(item.word, showFirstChar);
    return {
      ...fallback,
      pos: item.pos || "",
      promptText: item.meanings.join(" ／ "),
      subNote: "",
      audioWord: item.word
    };
  }
  const wSpec = buildTypingSpecForWord(d.word, showFirstChar);
  const cleanSpeak = String(d.word || "").replace(/\([^()]*[\s~〜～\u3000-\u9FFF\uFF00-\uFFEF][^()]*\)/g, "").replace(/[～〜~()]/g, "").trim();
  return {
    ...wSpec,
    pos: d.pos || "",
    promptText: d.meaning,
    subNote: formatDerivOriginLabel(d, item),
    displayAnswer: `${d.word}（見出し語: ${item.word}）`,
    audioWord: cleanSpeak || item.word
  };
}

function renderSpellQuestion() {
  const item = quizQueue[quizIndex];
  if (!item) return;

  if ($("#quizMetaText")) $("#quizMetaText").textContent = `問題 ${quizIndex + 1} / ${quizQueue.length}`;
  if ($("#quizProgressBar")) $("#quizProgressBar").style.width = `${((quizIndex + 1) / quizQueue.length) * 100}%`;
  if ($("#qSpellNo")) $("#qSpellNo").textContent = `No. ${item.no}`;

  const posEl = $("#qSpellPos");
  const meaningEl = $("#qSpellMeaning");
  const subNoteEl = $("#qSpellSubNote");

  if (quizFormat === "example-type") {
    const exSpec = buildTypingSpecForExample(item, quizShowFirstChar);
    spellFirstChar = exSpec.firstChar;
    spellAcceptedNormalized = exSpec.accepted;
    spellDisplayAnswer = exSpec.displayAnswer;
    spellAudioTargetWord = item.word;
    if (posEl) {
      posEl.textContent = item.pos || "";
      posEl.classList.toggle("hidden", !item.pos);
    }
    if (meaningEl) meaningEl.innerHTML = exSpec.promptHtml;
    if (subNoteEl) {
      subNoteEl.textContent = exSpec.subNote;
      subNoteEl.classList.toggle("hidden", !exSpec.subNote);
    }
  } else if (quizFormat === "derivative-type") {
    const dSpec = buildTypingSpecForDerivative(item, quizShowFirstChar);
    spellFirstChar = dSpec.firstChar;
    spellAcceptedNormalized = dSpec.accepted;
    spellDisplayAnswer = dSpec.displayAnswer;
    spellAudioTargetWord = dSpec.audioWord;
    if (posEl) {
      posEl.textContent = dSpec.pos || "";
      posEl.classList.toggle("hidden", !dSpec.pos);
    }
    if (meaningEl) meaningEl.textContent = dSpec.promptText;
    if (subNoteEl) {
      subNoteEl.textContent = dSpec.subNote;
      subNoteEl.classList.toggle("hidden", !dSpec.subNote);
    }
  } else {
    const wSpec = buildTypingSpecForWord(item.word, quizShowFirstChar);
    spellFirstChar = wSpec.firstChar;
    spellAcceptedNormalized = wSpec.accepted;
    spellDisplayAnswer = wSpec.displayAnswer;
    spellAudioTargetWord = item.word;
    if (posEl) {
      posEl.textContent = item.pos || "";
      posEl.classList.toggle("hidden", !item.pos);
    }
    if (meaningEl) meaningEl.textContent = item.meanings.join(" ／ ");
    if (subNoteEl) {
      subNoteEl.textContent = "";
      subNoteEl.classList.add("hidden");
    }
  }

  spellTypedRest = "";
  spellCursorPos = 0;
  spellJudged = false;

  $("#qSpellAudio")?.classList.add("hidden");
  $("#qSpellFeedback")?.classList.add("hidden");
  $("#qSpellActionRow")?.classList.remove("hidden");
  $("#qSpellKeyboard")?.classList.remove("hidden");

  renderSpellInputBox(null);
}

function alignSpellDiff(typedRaw, acceptedList = []) {
  const typed = String(typedRaw || "").toLowerCase();
  const candidates = (Array.isArray(acceptedList) ? acceptedList : [])
    .map((s) => String(s || "").trim().toLowerCase())
    .filter(Boolean);
  if (!candidates.length) {
    return typed.split("").map((ch) => ({ type: "wrong", ch }));
  }

  // 最も編集距離が近い正解候補を選ぶ
  const buildMatrix = (a, b) => {
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,       // extra typed char
          dp[i][j - 1] + 1,       // missing target char
          dp[i - 1][j - 1] + cost // match or substitute
        );
      }
    }
    return dp;
  };

  let bestTarget = candidates[0];
  let bestDp = buildMatrix(typed, bestTarget);
  let bestDist = bestDp[typed.length][bestTarget.length];
  for (let k = 1; k < candidates.length; k++) {
    const dp = buildMatrix(typed, candidates[k]);
    const dist = dp[typed.length][candidates[k].length];
    if (dist < bestDist) {
      bestDist = dist;
      bestTarget = candidates[k];
      bestDp = dp;
    }
  }

  const tokens = [];
  let i = typed.length;
  let j = bestTarget.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && typed[i - 1] === bestTarget[j - 1] && bestDp[i][j] === bestDp[i - 1][j - 1]) {
      tokens.push({ type: "ok", ch: typed[i - 1] });
      i--;
      j--;
    } else if (i > 0 && j > 0 && bestDp[i][j] === bestDp[i - 1][j - 1] + 1) {
      tokens.push({ type: "wrong", ch: typed[i - 1] });
      i--;
      j--;
    } else if (j > 0 && bestDp[i][j] === bestDp[i][j - 1] + 1) {
      tokens.push({ type: "miss", ch: bestTarget[j - 1] });
      j--;
    } else {
      tokens.push({ type: "wrong", ch: typed[i - 1] });
      i--;
    }
  }
  return tokens.reverse();
}

function renderEditableSpellBox({
  box,
  firstEl,
  restEl,
  leftBtn,
  rightBtn,
  firstChar,
  typedRest,
  cursorPos,
  markResult,
  acceptedList = [],
  isLocked,
  onSetCursor
}) {
  const safePos = Math.max(0, Math.min(typedRest.length, Number(cursorPos) || 0));
  const fullTyped = (firstChar || "") + (typedRest || "");

  if (markResult === false && Array.isArray(acceptedList) && acceptedList.length > 0) {
    // 判定後（不正解）：入力枠の中で1文字ごとに色分け（緑=一致、赤+下線=誤り、薄い赤の＿=抜け）
    const tokens = alignSpellDiff(fullTyped, acceptedList);
    if (firstEl) {
      firstEl.textContent = "";
      firstEl.onclick = null;
    }
    if (restEl) {
      restEl.innerHTML = tokens.map((t) => {
        if (t.type === "ok") {
          const disp = t.ch === " " ? "&nbsp;" : escapeHtml(t.ch);
          return `<span class="spell-char spell-diff-ok">${disp}</span>`;
        }
        if (t.type === "miss") {
          return `<span class="spell-diff-miss" title="1文字不足">_</span>`;
        }
        const disp = t.ch === " " ? "&nbsp;" : escapeHtml(t.ch);
        return `<span class="spell-char spell-diff-wrong">${disp}</span>`;
      }).join("");
    }
    if (box) {
      box.classList.remove("is-correct", "is-wrong", "is-long", "is-xlong");
      box.classList.add("is-wrong");
      if (tokens.length >= 15) box.classList.add("is-xlong");
      else if (tokens.length >= 11) box.classList.add("is-long");
      box.onclick = null;
    }
    if (leftBtn) leftBtn.disabled = true;
    if (rightBtn) rightBtn.disabled = true;
    return;
  }

  if (firstEl) {
    firstEl.textContent = firstChar;
    firstEl.onclick = isLocked ? null : (e) => {
      e.stopPropagation();
      onSetCursor(0);
    };
  }
  if (restEl) {
    const parts = [];
    for (let i = 0; i < typedRest.length; i++) {
      if (!isLocked && i === safePos) {
        parts.push('<span class="spell-cursor"></span>');
      }
      const ch = typedRest[i];
      const disp = ch === " " ? "&nbsp;" : escapeHtml(ch);
      parts.push(`<span class="spell-char" data-cidx="${i}">${disp}</span>`);
    }
    if (!isLocked && safePos === typedRest.length) {
      parts.push('<span class="spell-cursor"></span>');
    }
    restEl.innerHTML = parts.join("");

    if (!isLocked) {
      restEl.querySelectorAll(".spell-char").forEach((span) => {
        span.addEventListener("click", (e) => {
          e.stopPropagation();
          const idx = Number(span.dataset.cidx || 0);
          const rect = span.getBoundingClientRect();
          const nextPos = e.clientX < rect.left + rect.width / 2 ? idx : idx + 1;
          onSetCursor(nextPos);
        });
      });
    }
  }
  if (box) {
    box.classList.remove("is-correct", "is-wrong", "is-long", "is-xlong");
    if (markResult === true) box.classList.add("is-correct");
    else if (markResult === false) box.classList.add("is-wrong");
    if (fullTyped.length >= 15) box.classList.add("is-xlong");
    else if (fullTyped.length >= 11) box.classList.add("is-long");
    box.onclick = isLocked ? null : (e) => {
      const chars = restEl ? Array.from(restEl.querySelectorAll(".spell-char")) : [];
      if (!chars.length) {
        onSetCursor(0);
        return;
      }
      const firstRect = chars[0].getBoundingClientRect();
      if (e.clientX <= firstRect.left) {
        onSetCursor(0);
      } else {
        onSetCursor(typedRest.length);
      }
    };
  }
  if (leftBtn) leftBtn.disabled = Boolean(isLocked || safePos <= 0);
  if (rightBtn) rightBtn.disabled = Boolean(isLocked || safePos >= typedRest.length);
}

function renderSpellInputBox(markResult = null) {
  spellCursorPos = Math.max(0, Math.min(spellTypedRest.length, spellCursorPos));
  renderEditableSpellBox({
    box: $("#qSpellDisplayBox"),
    firstEl: $("#qSpellFirstChar"),
    restEl: $("#qSpellTypedRest"),
    leftBtn: $("#qSpellCursorLeft"),
    rightBtn: $("#qSpellCursorRight"),
    firstChar: spellFirstChar,
    typedRest: spellTypedRest,
    cursorPos: spellCursorPos,
    markResult,
    acceptedList: spellAcceptedNormalized,
    isLocked: spellJudged,
    onSetCursor: (pos) => {
      spellCursorPos = Math.max(0, Math.min(spellTypedRest.length, pos));
      renderSpellInputBox(null);
    }
  });
}

function moveSpellCursor(delta) {
  if (spellJudged) return;
  const next = Math.max(0, Math.min(spellTypedRest.length, spellCursorPos + delta));
  if (next === spellCursorPos) return;
  spellCursorPos = next;
  renderSpellInputBox(null);
}

function handleSpellKeyInput(ch) {
  if (spellJudged) return;
  if (spellTypedRest.length >= 32) return;
  const pos = Math.max(0, Math.min(spellTypedRest.length, spellCursorPos));
  spellTypedRest = spellTypedRest.slice(0, pos) + ch.toLowerCase() + spellTypedRest.slice(pos);
  spellCursorPos = pos + 1;
  renderSpellInputBox(null);
}

function handleSpellBackspace() {
  if (spellJudged || spellCursorPos <= 0 || !spellTypedRest.length) return;
  const pos = Math.max(0, Math.min(spellTypedRest.length, spellCursorPos));
  spellTypedRest = spellTypedRest.slice(0, pos - 1) + spellTypedRest.slice(pos);
  spellCursorPos = pos - 1;
  renderSpellInputBox(null);
}

function handleSpellDelete() {
  if (spellJudged || spellCursorPos >= spellTypedRest.length) return;
  const pos = Math.max(0, Math.min(spellTypedRest.length, spellCursorPos));
  spellTypedRest = spellTypedRest.slice(0, pos) + spellTypedRest.slice(pos + 1);
  renderSpellInputBox(null);
}

function handleSpellClear() {
  if (spellJudged || !spellTypedRest.length) return;
  spellTypedRest = "";
  spellCursorPos = 0;
  renderSpellInputBox(null);
}

function evaluateSpellSubmission() {
  if (spellJudged) return;
  const item = quizQueue[quizIndex];
  if (!item) return;

  spellJudged = true;
  const fullNormalized = (spellFirstChar + spellTypedRest).replace(/[^a-zA-Z]/g, "").toLowerCase();
  const isCorrect = spellAcceptedNormalized.includes(fullNormalized);
  playUiSound(isCorrect ? "ok" : "ng");
  const derivKey = quizFormat === "derivative-type" ? (item._derivKey || item._deriv?.dKey || "") : "";
  const exKey = quizFormat === "example-type" ? (item._exKey || item._ex?.exKey || "") : "";
  const streakInfo = applyQuizResultToMastery(item.no, isCorrect, derivKey, exKey);

  quizAnswers[getQuizItemKey(item)] = { correct: isCorrect, level: streakInfo.nextLv };

  renderSpellInputBox(isCorrect);
  $("#qSpellActionRow")?.classList.add("hidden");
  $("#qSpellKeyboard")?.classList.add("hidden");
  $("#qSpellAudio")?.classList.remove("hidden");
  $("#qSpellFeedback")?.classList.remove("hidden");

  const badge = $("#qSpellJudgeBadge");
  if (badge) {
    badge.textContent = isCorrect ? "○ 正解！" : "× 不正解";
    badge.className = `spell-judge-badge ${isCorrect ? "ok" : "ng"}`;
  }
  const corrEl = $("#qSpellCorrectWord");
  if (corrEl) {
    corrEl.textContent = `正解: ${spellDisplayAnswer}`;
  }
  renderStreakPill($("#qSpellStreakInfo"), streakInfo);

  const nextBtn = $("#qSpellNextBtn");
  if (nextBtn) {
    nextBtn.textContent = quizIndex + 1 >= quizQueue.length ? "結果を見る" : "次の問題へ";
  }

  if (prefs.autoAudio) {
    speakEnglish(spellAudioTargetWord || item.word);
  }
}

function advanceSpellQuestion() {
  if (quizIndex + 1 < quizQueue.length) {
    quizIndex++;
    renderSpellQuestion();
  } else {
    showQuizResults();
  }
}

/* ---------- 自己採点テスト（英単語 → 日本語） ---------- */
function renderQuizSingleQuestion() {
  const item = quizQueue[quizIndex];
  if (!item) return;
  singleJudged = false;

  const metaEl = $("#quizMetaText");
  const progEl = $("#quizProgressBar");
  if (metaEl) metaEl.textContent = `問題 ${quizIndex + 1} / ${quizQueue.length}`;
  if (progEl) progEl.style.width = `${((quizIndex + 1) / quizQueue.length) * 100}%`;

  if ($("#qSingleNo")) $("#qSingleNo").textContent = `No. ${item.no}`;
  const ex = (examplesMap.get(item.no) || [])[0] || null;
  if ($("#qSinglePrompt")) $("#qSinglePrompt").textContent = item.word;
  if ($("#qSingleAnswerMain")) $("#qSingleAnswerMain").textContent = item.meanings.join(" ／ ");
  if ($("#qSingleAnswerSub")) {
    $("#qSingleAnswerSub").textContent = `${item.pos ? `[${item.pos}] ` : ""}${ex ? ex.en : ""}`;
  }

  $("#qBtnReveal")?.classList.remove("hidden");
  $("#qSingleAnswerArea")?.classList.add("hidden");
  $("#qSingleJudgeBtns")?.classList.remove("hidden");
  $("#qSingleFeedback")?.classList.add("hidden");

  if (prefs.autoAudio) {
    speakEnglish(item.word);
  }
}

function recordSingleQuizJudge(isCorrect) {
  if (singleJudged) return;
  const item = quizQueue[quizIndex];
  if (!item) return;
  singleJudged = true;

  const streakInfo = applyQuizResultToMastery(item.no, isCorrect);
  quizAnswers[getQuizItemKey(item)] = { correct: isCorrect, level: streakInfo.nextLv };

  $("#qSingleJudgeBtns")?.classList.add("hidden");
  $("#qSingleFeedback")?.classList.remove("hidden");
  renderStreakPill($("#qSingleStreakInfo"), streakInfo);

  const nextBtn = $("#qSingleNextBtn");
  if (nextBtn) {
    nextBtn.textContent = quizIndex + 1 >= quizQueue.length ? "結果を見る" : "次の問題へ";
  }
}

function advanceSingleQuizQuestion() {
  if (quizIndex + 1 < quizQueue.length) {
    quizIndex++;
    renderQuizSingleQuestion();
  } else {
    showQuizResults();
  }
}

function showQuizResults() {
  setStudyLockMode(false);
  updateBackButtonVisibility();
  $("#quizSpellBox")?.classList.add("hidden");
  $("#quizSingleBox")?.classList.add("hidden");
  $("#quizProgressWrap")?.classList.add("hidden");
  $("#quizResultBox")?.classList.remove("hidden");

  const total = quizQueue.length;
  const correctCount = quizQueue.filter((item) => quizAnswers[getQuizItemKey(item)]?.correct).length;
  const wrongItems = quizQueue.filter((item) => !quizAnswers[getQuizItemKey(item)]?.correct);

  if ($("#quizResultScore")) $("#quizResultScore").textContent = `${correctCount} / ${total} 正解`;
  if ($("#quizResultNote")) {
    const pct = Math.round((correctCount / Math.max(1, total)) * 100);
    $("#quizResultNote").textContent = `正答率 ${pct}% ・ 未学習は正解で「うろ覚え」／不正解で「苦手」に分類（3連続正解でランクUP）`;
  }

  const retestBtn = $("#qResultRetestBtn");
  if (retestBtn) {
    retestBtn.classList.toggle("hidden", wrongItems.length === 0);
  }
}

/* ---------- 筆記テスト（スタンバイ画面 → テスト用紙形式・タイマー・採点） ---------- */
function openPaperReadyScreen() {
  clearInterval(paperTimerId);
  $("#studyPickerPanel")?.classList.add("hidden");
  $("#studySetupPanel")?.classList.add("hidden");
  $("#flashcardStage")?.classList.add("hidden");
  $("#quizStage")?.classList.add("hidden");
  $("#paperStage")?.classList.add("hidden");
  $("#paperReadyPanel")?.classList.remove("hidden");

  const summaryEl = $("#paperReadySummary");
  if (summaryEl) {
    const timeText = paperConfiguredTimerSec > 0 ? `制限時間 ${Math.round(paperConfiguredTimerSec / 60)}分` : "制限時間なし";
    summaryEl.textContent = `全 ${paperQueue.length} 問 ／ ${timeText}`;
  }
  updateBackButtonVisibility();
}

function formatTimerClock(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `残り ${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function openPaperStage(timerSec = 0) {
  clearInterval(paperTimerId);
  paperGradingMode = false;
  paperMarks = {};
  paperTimeLeftSec = Math.max(0, Number(timerSec) || 0);

  $("#studyPickerPanel")?.classList.add("hidden");
  $("#studySetupPanel")?.classList.add("hidden");
  $("#paperReadyPanel")?.classList.add("hidden");
  $("#flashcardStage")?.classList.add("hidden");
  $("#quizStage")?.classList.add("hidden");
  $("#paperStage")?.classList.remove("hidden");
  setStudyLockMode(true);

  $("#paperResultBox")?.classList.add("hidden");
  $("#paperSheetBox")?.classList.remove("hidden");
  $("#paperBottomActions")?.classList.remove("hidden");
  $("#paperGradingHelper")?.classList.add("hidden");
  $("#btnPaperRevealAnswers")?.classList.remove("hidden");
  $("#btnPaperFinishScore")?.classList.add("hidden");

  if ($("#paperMetaTitle")) $("#paperMetaTitle").textContent = `筆記テスト（全 ${paperQueue.length} 問）`;

  const timerBadge = $("#paperTimerBadge");
  if (timerBadge) {
    if (paperTimeLeftSec > 0) {
      timerBadge.textContent = formatTimerClock(paperTimeLeftSec);
      timerBadge.classList.remove("hidden", "urgent");
      paperTimerId = setInterval(() => {
        paperTimeLeftSec = Math.max(0, paperTimeLeftSec - 1);
        timerBadge.textContent = formatTimerClock(paperTimeLeftSec);
        timerBadge.classList.toggle("urgent", paperTimeLeftSec <= 30);
        if (paperTimeLeftSec <= 0) {
          clearInterval(paperTimerId);
          timerBadge.textContent = "時間終了";
          showToast("制限時間が終了しました。解答を開いて採点しましょう！");
        }
      }, 1000);
    } else {
      timerBadge.classList.add("hidden");
    }
  }

  updateBackButtonVisibility();
  renderPaperSheet();
}

function getPaperItemKey(item) {
  return String(item?._qKey || item?.no || "");
}

function getPaperQuestionData(item) {
  const ex = item._ex || (examplesMap.get(item.no) || [])[0] || null;
  if (paperFormat === "ja-en") {
    return {
      pos: item.pos || "",
      speakWord: item.word,
      promptHtml: escapeHtml(item.meanings.join(" ／ ")),
      answerText: item.word
    };
  }
  if (paperFormat === "derivative") {
    const d = item._deriv || (derivativesMap.get(item.no) || [])[0];
    if (d) {
      return {
        pos: d.pos || "",
        speakWord: d.word,
        promptHtml: `${escapeHtml(d.meaning)} <span class="sub-label">（派生元: ${escapeHtml(item.word)}）</span>`,
        answerText: d.word
      };
    }
  }
  if (paperFormat === "example" && ex) {
    return {
      pos: item.pos || "",
      speakWord: item.word,
      promptHtml: `${formatExampleClozeHtml(ex.rawEn, item.word)}${ex.ja ? `<div style="font-size:0.8rem;color:var(--text-sub);font-weight:600;margin-top:3px;">${escapeHtml(ex.ja)}</div>` : ""}`,
      answerText: `${item.word}（${item.meanings[0] || ""}）`
    };
  }
  return {
    pos: item.pos || "",
    speakWord: item.word,
    promptHtml: escapeHtml(item.word),
    answerText: item.meanings.join(" ／ ")
  };
}

function renderPaperSheet() {
  const listEl = $("#paperItemsList");
  if (!listEl) return;

  listEl.innerHTML = paperQueue.map((item, idx) => {
    const qData = getPaperQuestionData(item);
    const key = getPaperItemKey(item);
    const mark = paperMarks[key];
    return `
      <div class="paper-item-row" data-paper-no="${item.no}">
        <div class="paper-q-head">
          <span class="paper-q-num">問 ${idx + 1}　No.${item.no}${qData.pos ? ` [${escapeHtml(qData.pos)}]` : ""}</span>
          ${paperGradingMode ? `<button type="button" class="audio-pill" data-paper-speak="${escapeHtml(qData.speakWord)}" aria-label="発音"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg></button>` : ""}
        </div>
        <div class="paper-q-prompt">${qData.promptHtml}</div>
        ${!paperGradingMode
          ? `<div class="paper-write-line" aria-hidden="true"></div>`
          : `
            <div class="paper-ans-row">
              <div class="paper-ans-text">${escapeHtml(qData.answerText)}</div>
              <div class="paper-ox-btns">
                <button type="button" class="paper-ox-mini wrong${mark === false ? " selected" : ""}" data-paper-mark="wrong" data-key="${escapeHtml(key)}" aria-label="不正解">×</button>
                <button type="button" class="paper-ox-mini correct${mark === true ? " selected" : ""}" data-paper-mark="correct" data-key="${escapeHtml(key)}" aria-label="正解">○</button>
              </div>
            </div>
          `
        }
      </div>
    `;
  }).join("");

  if (paperGradingMode) {
    listEl.querySelectorAll("[data-paper-speak]").forEach((btn) => {
      btn.addEventListener("click", () => speakEnglish(btn.dataset.paperSpeak || ""));
    });
    listEl.querySelectorAll("[data-paper-mark]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.key;
        paperMarks[key] = btn.dataset.paperMark === "correct";
        renderPaperSheet();
      });
    });
  }
}

function revealPaperAnswers() {
  clearInterval(paperTimerId);
  paperGradingMode = true;
  $("#paperGradingHelper")?.classList.remove("hidden");
  $("#btnPaperRevealAnswers")?.classList.add("hidden");
  $("#btnPaperFinishScore")?.classList.remove("hidden");
  renderPaperSheet();
}

function finishPaperScoring() {
  setStudyLockMode(false);
  updateBackButtonVisibility();
  let correctCount = 0;
  paperQueue.forEach((item) => {
    const key = getPaperItemKey(item);
    const isOk = paperMarks[key] === true;
    paperMarks[key] = isOk;
    if (isOk) correctCount++;
    const derivKey = paperFormat === "derivative" ? (item._derivKey || item._deriv?.dKey || "") : "";
    const exKey = paperFormat === "example" ? (item._exKey || item._ex?.exKey || "") : "";
    applyQuizResultToMastery(item.no, isOk, derivKey, exKey);
  });

  const total = paperQueue.length;
  const pct = Math.round((correctCount / Math.max(1, total)) * 100);
  const wrongCount = total - correctCount;

  $("#paperSheetBox")?.classList.add("hidden");
  $("#paperBottomActions")?.classList.add("hidden");
  $("#paperGradingHelper")?.classList.add("hidden");
  $("#paperTimerBadge")?.classList.add("hidden");
  $("#paperResultBox")?.classList.remove("hidden");

  if ($("#paperResultScore")) $("#paperResultScore").textContent = `${correctCount} / ${total} 点（${pct}%）`;
  if ($("#paperResultNote")) $("#paperResultNote").textContent = "未学習は正解で「うろ覚え」・不正解で「苦手」に分類し、学習記録に反映しました";
  $("#btnPaperRetestWrong")?.classList.toggle("hidden", wrongCount === 0);
}

/* =========================================================
   フレンド・対戦画面（日本語→英語スペリング固定対戦 ＆ 相互承認フレンド）
   ========================================================= */
const BATTLE_FORMAT_LABELS = {
  "ja-en": "日本語 → 英語",
  "example": "例文",
  "derivative": "派生語"
};

const BATTLE_ROOM_TTL_MS = 2 * 60 * 60 * 1000; // 2時間

function normalizeRoomCode(raw) {
  return String(raw || "")
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g, (s) => String.fromCharCode(s.charCodeAt(0) - 0xFEE0))
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .trim();
}

function updateBattleAuthBanner() {
  const notice = $("#battleAuthNotice");
  if (!notice) return;
  const loggedIn = Boolean((firebaseReady && currentUser) || state.ownerUid);
  notice.classList.toggle("hidden", loggedIn);
}

function openBattlePicker() {
  leaveBattleRoom();
  $("#battleMatchPanel")?.classList.add("hidden");
  $("#battleFriendPanel")?.classList.add("hidden");
  $("#battlePickerPanel")?.classList.remove("hidden");
  const titleEl = $("#headerTitle");
  if (titleEl) titleEl.textContent = "フレンド";
  updateBackButtonVisibility();
}

function setBattleAuthChecking(checking) {
  battleAuthChecking = Boolean(checking);
  const createBtn = $("#btnCreateRoom");
  const joinBtn = $("#btnJoinRoom");
  if (createBtn) {
    createBtn.disabled = battleAuthChecking;
    createBtn.textContent = battleAuthChecking ? "接続確認中..." : "ルームを作成";
  }
  if (joinBtn) {
    joinBtn.disabled = battleAuthChecking;
    joinBtn.textContent = battleAuthChecking ? "確認中..." : "参加";
  }
}

function openBattleSubPanel(panelType) {
  $("#battlePickerPanel")?.classList.add("hidden");
  $("#battleMatchPanel")?.classList.toggle("hidden", panelType !== "match");
  $("#battleFriendPanel")?.classList.toggle("hidden", panelType !== "friends");
  triggerIosSlideIn(panelType === "match" ? $("#battleMatchPanel") : $("#battleFriendPanel"));
  const titleEl = $("#headerTitle");
  if (titleEl) titleEl.textContent = panelType === "match" ? "リアルタイム対戦" : "フレンド一覧";
  updateSyncUi();
  updateBattleAuthBanner();
  if (panelType === "match" && navigator.onLine !== false) {
    const needsCheck = !(firebaseReady && currentUser);
    if (needsCheck) setBattleAuthChecking(true);
    ensureFirebaseAndAuthReady().finally(() => {
      setBattleAuthChecking(false);
      updateSyncUi();
      updateBattleAuthBanner();
    });
  } else if (panelType === "match") {
    setBattleAuthChecking(false);
  }
  if (panelType === "friends") {
    checkOutgoingFriendApprovals().then(() => renderFriendsList());
    renderFriendsList();
  }
  updateBackButtonVisibility();
}

const BATTLE_INVITE_TTL_MS = 10 * 60 * 1000; // 10分

function renderBattleInviteBanner() {
  const banner = $("#battleInviteBanner");
  if (!banner) return;
  const inv = activeBattleInvite;
  if (!inv || !inv.roomCode || battleSession.roomCode === inv.roomCode) {
    banner.classList.add("hidden");
    return;
  }
  const textEl = $("#battleInviteText");
  const metaEl = $("#battleInviteMeta");
  if (textEl) textEl.textContent = `${inv.fromName || "フレンド"}さんから対戦の招待が届いています`;
  if (metaEl) {
    const fmt = BATTLE_FORMAT_LABELS[inv.format] || "日本語 → 英語";
    metaEl.textContent = `範囲 No.${inv.minNo || 1}〜${inv.maxNo || 100} ／ ${inv.count || 10}問 ／ ${fmt}`;
  }
  banner.classList.remove("hidden");
}

function subscribeBattleInvites(uid) {
  if (battleInvitesUnsub) {
    battleInvitesUnsub();
    battleInvitesUnsub = null;
  }
  activeBattleInvite = null;
  renderBattleInviteBanner();
  if (!firebaseReady || !db || !uid) return;

  try {
    const iq = query(collection(db, "battleInvites"), where("toUid", "==", uid));
    battleInvitesUnsub = onSnapshot(iq, (snap) => {
      const now = Date.now();
      let latest = null;
      snap.forEach((d) => {
        const data = d.data() || {};
        if (data.status !== "pending") return;
        if (dismissedBattleInviteIds.has(d.id)) return;
        const createdMs = Number(data.createdAtMs || 0);
        if (createdMs && now - createdMs > BATTLE_INVITE_TTL_MS) return;
        if (!latest || createdMs > Number(latest.createdAtMs || 0)) {
          latest = { id: d.id, ...data };
        }
      });
      activeBattleInvite = latest;
      renderBattleInviteBanner();
    }, () => {
      // battleInvites コレクションが未許可の場合は静かに無視
    });
  } catch (_) {}
}

async function acceptBattleInviteAction() {
  const inv = activeBattleInvite;
  if (!inv || !inv.roomCode) return;
  const inviteId = inv.id;
  const roomCode = inv.roomCode;
  dismissedBattleInviteIds.add(inviteId);
  activeBattleInvite = null;
  renderBattleInviteBanner();

  if (firebaseReady && db && inviteId) {
    setDoc(doc(db, "battleInvites", inviteId), { status: "accepted", updatedAtMs: Date.now() }, { merge: true }).catch(() => {});
  }

  switchTab("battle");
  openBattleSubPanel("match");
  await joinBattleRoomAction(roomCode);
}

function dismissBattleInviteAction() {
  const inv = activeBattleInvite;
  if (!inv) return;
  dismissedBattleInviteIds.add(inv.id);
  activeBattleInvite = null;
  renderBattleInviteBanner();
  if (firebaseReady && db && inv.id) {
    setDoc(doc(db, "battleInvites", inv.id), { status: "declined", updatedAtMs: Date.now() }, { merge: true }).catch(() => {});
  }
}

async function sendBattleInviteToFriend(friend) {
  if (!friend || !friend.uid || !battleSession.roomCode || battleSession.localOnly) return;
  if (!firebaseReady || !db || !currentUser) {
    showToast("招待を送るにはログインが必要です");
    return;
  }
  try {
    await addDoc(collection(db, "battleInvites"), {
      fromUid: currentUser.uid,
      fromName: myPlayerName(),
      toUid: friend.uid,
      roomCode: battleSession.roomCode,
      minNo: battleSession.minNo,
      maxNo: battleSession.maxNo,
      count: battleSession.count,
      format: battleSession.format,
      status: "pending",
      createdAtMs: Date.now(),
      createdAt: serverTimestamp()
    });
    sentBattleInviteUids.add(friend.uid);
    renderWaitingInviteFriends();
    showToast(`${friend.nickname || friend.friendId || "フレンド"} さんに招待を送りました`);
  } catch (err) {
    console.warn("Battle invite send error:", err);
    showToast("招待の送信に失敗しました（Firebase設定をご確認ください）");
  }
}

function renderWaitingInviteFriends() {
  const wrap = $("#battleInviteFriendsWrap");
  const listEl = $("#battleInviteFriendsList");
  if (!wrap || !listEl) return;

  const canInvite = Boolean(battleSession.isHost && !battleSession.localOnly && firebaseReady && currentUser);
  const friends = Array.isArray(state.friends) ? state.friends : [];
  if (!canInvite || !friends.length) {
    wrap.classList.add("hidden");
    listEl.innerHTML = "";
    return;
  }

  const joinedUids = new Set(Object.keys(battleSession.players || {}));
  const invitable = friends.filter((f) => f && f.uid && !joinedUids.has(f.uid));
  if (!invitable.length) {
    wrap.classList.add("hidden");
    listEl.innerHTML = "";
    return;
  }

  wrap.classList.remove("hidden");
  listEl.innerHTML = invitable.map((f) => {
    const sent = sentBattleInviteUids.has(f.uid);
    return `
      <div class="battle-player-row">
        <span>${escapeHtml(f.nickname || f.friendId || "フレンド")}</span>
        <button type="button" class="${sent ? "sub-btn" : "primary-btn"} battle-invite-btn" data-invite-uid="${escapeHtml(f.uid)}"${sent ? " disabled" : ""}>
          ${sent ? "招待済み" : "招待する"}
        </button>
      </div>
    `;
  }).join("");

  listEl.querySelectorAll("[data-invite-uid]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const uid = btn.dataset.inviteUid;
      const target = invitable.find((f) => f.uid === uid);
      if (target) sendBattleInviteToFriend(target);
    });
  });
}

function renderBattleFriendView() {
  updateSyncUi();
  updateBattleAuthBanner();
  renderFriendsList();
}

function buildBattleQuestions(minNo, maxNo, count, format = "ja-en", showFirstChar = true) {
  const s = Math.min(minNo, maxNo);
  const e = Math.max(minNo, maxNo);

  if (format === "example") {
    const exCandidates = wordsData.filter((w) => w.no >= s && w.no <= e && examplesMap.has(w.no));
    if (!exCandidates.length) return [];
    const picked = shuffleArray(exCandidates).slice(0, count);
    return picked.map((target) => {
      const exSpec = buildTypingSpecForExample(target, showFirstChar);
      return {
        qType: "example",
        no: target.no,
        pos: target.pos || "",
        prompt: exSpec.rawCloze,
        subNote: exSpec.subNote || "",
        answerWord: exSpec.displayAnswer,
        showFirstChar: Boolean(showFirstChar),
        firstChar: exSpec.firstChar,
        initialChar: exSpec.initialChar,
        accepted: exSpec.accepted
      };
    });
  }

  if (format === "derivative") {
    const derivPool = [];
    wordsData.forEach((w) => {
      if (w.no < s || w.no > e) return;
      (derivativesMap.get(w.no) || []).forEach((d) => {
        if (isTypableDerivative(d)) {
          derivPool.push({ w, d });
        }
      });
    });
    if (!derivPool.length) return [];
    const picked = shuffleArray(derivPool).slice(0, count);
    return picked.map(({ w, d }) => {
      const spec = buildTypingSpecForWord(d.word, showFirstChar);
      return {
        qType: "derivative",
        no: w.no,
        pos: d.pos || "",
        prompt: d.meaning,
        subNote: formatDerivOriginLabel(d, w),
        answerWord: `${d.word}（見出し語: ${w.word}）`,
        showFirstChar: Boolean(showFirstChar),
        firstChar: spec.firstChar,
        initialChar: spec.initialChar,
        accepted: spec.accepted
      };
    });
  }

  const pool = wordsData.filter((w) => w.no >= s && w.no <= e);
  if (!pool.length) return [];
  const picked = shuffleArray(pool).slice(0, count);

  return picked.map((target) => {
    const spec = buildTypingSpecForWord(target.word, showFirstChar);
    return {
      qType: "ja-en",
      no: target.no,
      pos: target.pos || "",
      prompt: target.meanings.join(" ／ "),
      subNote: "",
      answerWord: target.word,
      showFirstChar: Boolean(showFirstChar),
      firstChar: spec.firstChar,
      initialChar: spec.initialChar,
      accepted: spec.accepted
    };
  });
}

function myPlayerId() {
  return currentUser?.uid || state.ownerUid || `local_${state.friendId}`;
}

function myPlayerName() {
  return state.nickname || state.loginId || "プレイヤー";
}

function stopBattleSubscriptions() {
  if (battleRoomUnsub) {
    battleRoomUnsub();
    battleRoomUnsub = null;
  }
  if (battleUsersUnsub) {
    battleUsersUnsub();
    battleUsersUnsub = null;
  }
  battleRemoteRoomDoc = null;
  battleRemoteUsersMap = new Map();
  battleHostSeenOnce = false;
}

function buildMyBattleUserPayload(overrides = {}) {
  const pid = myPlayerId();
  const me = battleSession.players?.[pid] || { name: myPlayerName(), score: 0, progress: 0, finished: false };
  const payload = {
    roomCode: battleSession.roomCode,
    sessionId: battleSession.sessionId || "",
    role: battleSession.isHost ? "host" : "guest",
    hostId: battleSession.hostId || (battleSession.isHost ? pid : ""),
    status: battleSession.status || "waiting",
    minNo: battleSession.minNo,
    maxNo: battleSession.maxNo,
    count: battleSession.count,
    format: battleSession.format,
    showFirstChar: Boolean(battleSession.showFirstChar),
    name: me.name || myPlayerName(),
    score: Number(me.score || 0),
    progress: Number(me.progress || 0),
    finished: Boolean(me.finished),
    updatedAt: Date.now(),
    ...overrides
  };
  if (battleSession.isHost) {
    payload.questions = battleSession.questions || [];
  }
  return payload;
}

// users/{uid}（自己ドキュメント更新：Firestoreルール非依存で確実に通る）と battleRooms/{code} の両方に同期
async function syncMyBattleStateToCloud(overrides = {}, includeQuestionsInRoom = false) {
  if (battleSession.localOnly || !firebaseReady || !db || !currentUser || !battleSession.roomCode) {
    return false;
  }
  const pid = currentUser.uid;
  const bs = buildMyBattleUserPayload(overrides);
  const now = bs.updatedAt;

  const userPromise = setDoc(doc(db, "users", pid), {
    battleRoomCode: bs.status === "closed" ? "" : bs.roomCode,
    battleState: bs
  }, { merge: true });

  const roomPatch = {
    players: {
      [pid]: {
        name: bs.name,
        score: bs.score,
        progress: bs.progress,
        finished: bs.finished,
        isHost: Boolean(battleSession.isHost),
        sessionId: bs.sessionId || "",
        updatedAt: now
      }
    },
    updatedAtMs: now
  };
  if (battleSession.isHost) {
    roomPatch.roomCode = bs.roomCode;
    roomPatch.sessionId = bs.sessionId || "";
    roomPatch.hostId = bs.hostId || pid;
    roomPatch.status = bs.status;
    roomPatch.minNo = bs.minNo;
    roomPatch.maxNo = bs.maxNo;
    roomPatch.count = bs.count;
    roomPatch.format = bs.format;
    roomPatch.showFirstChar = Boolean(bs.showFirstChar);
    if (includeQuestionsInRoom) {
      roomPatch.questions = battleSession.questions || [];
      roomPatch.createdAt = serverTimestamp();
    }
  }
  const roomPromise = setDoc(doc(db, "battleRooms", bs.roomCode), roomPatch, { merge: true });

  const results = await Promise.allSettled([userPromise, roomPromise]);
  return results.some((r) => r.status === "fulfilled");
}

function pickNewerPlayerEntry(a, b) {
  if (!a) return b;
  if (!b) return a;
  const pa = Number(a.progress || 0);
  const pb = Number(b.progress || 0);
  if (pa !== pb) return pa > pb ? a : b;
  const sa = Number(a.score || 0);
  const sb = Number(b.score || 0);
  if (sa !== sb) return sa > sb ? a : b;
  if (a.finished !== b.finished) return a.finished ? a : b;
  return Number(b.updatedAt || 0) >= Number(a.updatedAt || 0) ? b : a;
}

function reconcileBattleRemoteState() {
  if (!battleSession.roomCode || battleSession.localOnly) return;

  const now = Date.now();
  const pid = myPlayerId();
  let remoteHostState = null;

  battleRemoteUsersMap.forEach((bs, uid) => {
    if (!bs || bs.roomCode !== battleSession.roomCode) return;
    if (bs.updatedAt && now - Number(bs.updatedAt) > BATTLE_ROOM_TTL_MS) return;
    if (bs.role === "host" && (!battleSession.hostId || uid === battleSession.hostId)) {
      remoteHostState = { uid, ...bs };
    }
  });

  if (remoteHostState) {
    battleHostSeenOnce = true;
    if (!battleSession.sessionId && remoteHostState.sessionId) {
      battleSession.sessionId = remoteHostState.sessionId;
    }
    if (!battleSession.hostId) {
      battleSession.hostId = remoteHostState.uid;
    }
    if (Array.isArray(remoteHostState.questions) && remoteHostState.questions.length > 0) {
      battleSession.questions = remoteHostState.questions;
      battleSession.count = remoteHostState.count || remoteHostState.questions.length;
    }
    if (remoteHostState.format) battleSession.format = remoteHostState.format;
    if (remoteHostState.showFirstChar !== undefined) battleSession.showFirstChar = Boolean(remoteHostState.showFirstChar);
    if (remoteHostState.minNo) battleSession.minNo = remoteHostState.minNo;
    if (remoteHostState.maxNo) battleSession.maxNo = remoteHostState.maxNo;
    if (remoteHostState.status && !battleSession.isHost) {
      battleSession.status = remoteHostState.status;
    }
  } else if (battleRemoteRoomDoc) {
    const rd = battleRemoteRoomDoc;
    if (!battleSession.hostId && rd.hostId) battleSession.hostId = rd.hostId;
    if (!battleSession.sessionId && rd.sessionId) battleSession.sessionId = rd.sessionId;
    if (Array.isArray(rd.questions) && rd.questions.length > 0) {
      battleSession.questions = rd.questions;
      battleSession.count = rd.count || rd.questions.length;
    }
    if (rd.format) battleSession.format = rd.format;
    if (rd.showFirstChar !== undefined) battleSession.showFirstChar = Boolean(rd.showFirstChar);
    if (rd.minNo) battleSession.minNo = rd.minNo;
    if (rd.maxNo) battleSession.maxNo = rd.maxNo;
    if (rd.status && !battleSession.isHost) {
      battleSession.status = rd.status;
    }
  }

  // ホストが待機室を閉じた場合はゲストをロビーへ戻す
  const isWaiting = !$("#battleWaitingRoom")?.classList.contains("hidden");
  const hostClosed =
    battleSession.status === "closed" ||
    battleRemoteRoomDoc?.status === "closed" ||
    (!battleSession.isHost && isWaiting && battleHostSeenOnce && !remoteHostState && !battleRemoteRoomDoc);

  if (!battleSession.isHost && isWaiting && hostClosed) {
    leaveBattleRoom();
    showToast("ホストがルームを閉じました");
    return;
  }

  // プレイヤー情報のマージ（users クエリ結果 + battleRooms.players + 自分のローカル最新状態）
  const mergedPlayers = {};
  const targetSession = battleSession.sessionId || "";

  if (battleRemoteRoomDoc?.players && typeof battleRemoteRoomDoc.players === "object") {
    for (const [uid, p] of Object.entries(battleRemoteRoomDoc.players)) {
      if (!p) continue;
      if (targetSession && p.sessionId && p.sessionId !== targetSession) continue;
      mergedPlayers[uid] = {
        name: p.name || "プレイヤー",
        score: Number(p.score || 0),
        progress: Number(p.progress || 0),
        finished: Boolean(p.finished),
        isHost: Boolean(p.isHost || uid === battleSession.hostId),
        updatedAt: Number(p.updatedAt || 0)
      };
    }
  }

  battleRemoteUsersMap.forEach((bs, uid) => {
    if (!bs || bs.roomCode !== battleSession.roomCode) return;
    if (bs.status === "closed") return;
    if (bs.updatedAt && now - Number(bs.updatedAt) > BATTLE_ROOM_TTL_MS) return;
    if (targetSession && bs.sessionId && bs.sessionId !== targetSession) return;
    const candidate = {
      name: bs.name || "プレイヤー",
      score: Number(bs.score || 0),
      progress: Number(bs.progress || 0),
      finished: Boolean(bs.finished),
      isHost: Boolean(bs.role === "host" || uid === battleSession.hostId),
      updatedAt: Number(bs.updatedAt || 0)
    };
    mergedPlayers[uid] = pickNewerPlayerEntry(mergedPlayers[uid], candidate);
  });

  // 自分自身のローカル進捗がリモートより進んでいる場合は巻き戻さない
  if (battleSession.players?.[pid]) {
    mergedPlayers[pid] = pickNewerPlayerEntry(mergedPlayers[pid], {
      ...battleSession.players[pid],
      isHost: Boolean(battleSession.isHost)
    });
  }

  // すでに対戦中・結果表示中に途中退出せず終了待機している他プレイヤーの最終スコアも保持
  if (!isWaiting && battleSession.players) {
    for (const [uid, prevP] of Object.entries(battleSession.players)) {
      if (!mergedPlayers[uid] && prevP) {
        mergedPlayers[uid] = prevP;
      }
    }
  }

  battleSession.players = mergedPlayers;

  if (isWaiting) {
    updateBattleWaitingMeta();
    renderWaitingPlayers();
    renderWaitingInviteFriends();
  }
  renderBattleScoreboard();

  const effectivePlaying =
    battleSession.status === "playing" ||
    remoteHostState?.status === "playing" ||
    battleRemoteRoomDoc?.status === "playing";

  if (effectivePlaying && $("#battlePlayStage")?.classList.contains("hidden") && $("#battleResultBox")?.classList.contains("hidden")) {
    battleSession.status = "playing";
    beginBattlePlayLoop();
  }
  if (!$("#battleResultBox")?.classList.contains("hidden")) {
    renderBattleResults();
  }
}

async function createBattleRoomAction() {
  const createBtn = $("#btnCreateRoom");
  if (createBtn?.disabled) return;
  if (createBtn) createBtn.disabled = true;

  try {
    const minNo = Number($("#battleMin")?.value || 1);
    const maxNo = Number($("#battleMax")?.value || 100);
    const count = Number($("#battleCount")?.value || 10);
    const format = $("#battleFormat")?.value || "ja-en";
    const showFirstChar = ($("#battleShowFirst")?.value || "show") === "show";

    const questions = buildBattleQuestions(minNo, maxNo, count, format, showFirstChar);
    if (!questions.length) {
      if (format === "example") {
        showToast("この範囲に例文データがありません（No.296〜1000 に収録）");
      } else if (format === "derivative") {
        showToast("この範囲に派生語データがありません");
      } else {
        showToast("選択した範囲に問題データがありません");
      }
      return;
    }

    stopBattleSubscriptions();
    sentBattleInviteUids.clear();
    const cloudReady = await ensureFirebaseAndAuthReady();

    const code = generateCode(6);
    const pid = myPlayerId();
    const sessionId = `${code}_${Date.now()}`;
    const players = {
      [pid]: { name: myPlayerName(), score: 0, progress: 0, finished: false, isHost: true, updatedAt: Date.now() }
    };

    battleSession = {
      roomCode: code,
      sessionId,
      hostId: pid,
      status: "waiting",
      isHost: true,
      localOnly: !cloudReady,
      format,
      showFirstChar,
      minNo: Math.min(minNo, maxNo),
      maxNo: Math.max(minNo, maxNo),
      count: questions.length,
      questions,
      currentIndex: 0,
      answeredCurrent: false,
      timeLeft: 15,
      players
    };

    if (!battleSession.localOnly) {
      const ok = await syncMyBattleStateToCloud({ status: "waiting" }, true);
      if (ok) {
        subscribeBattleRoom(code);
      } else {
        battleSession.localOnly = true;
        showToast("通信できないため一人練習モードで開始します");
      }
    } else {
      showToast("一人練習モードでルームを作成しました（通信対戦は要ログイン）");
    }

    showBattleWaitingRoom();
  } finally {
    if (createBtn) createBtn.disabled = false;
  }
}

async function findActiveBattleRoom(code) {
  const now = Date.now();
  const [usersRes, roomRes] = await Promise.allSettled([
    getDocs(query(collection(db, "users"), where("battleRoomCode", "==", code))),
    getDoc(doc(db, "battleRooms", code))
  ]);

  let hostFromUsers = null;
  const playersFromUsers = {};

  if (usersRes.status === "fulfilled" && usersRes.value) {
    usersRes.value.forEach((d) => {
      const rawData = d.data() || {};
      const bs = rawData.battleState;
      if (!bs || bs.roomCode !== code) return;
      if (bs.status === "closed") return;
      if (bs.updatedAt && now - Number(bs.updatedAt) > BATTLE_ROOM_TTL_MS) return;

      playersFromUsers[d.id] = {
        name: bs.name || rawData.nickname || "プレイヤー",
        score: Number(bs.score || 0),
        progress: Number(bs.progress || 0),
        finished: Boolean(bs.finished),
        isHost: bs.role === "host",
        sessionId: bs.sessionId || "",
        updatedAt: Number(bs.updatedAt || 0)
      };

      if (bs.role === "host") {
        if (!hostFromUsers || Number(bs.updatedAt || 0) > Number(hostFromUsers.updatedAt || 0)) {
          hostFromUsers = { uid: d.id, ...bs };
        }
      }
    });
  }

  let roomDocData = null;
  if (roomRes.status === "fulfilled" && roomRes.value?.exists()) {
    const rd = roomRes.value.data();
    if (!rd.updatedAtMs || now - Number(rd.updatedAtMs) <= BATTLE_ROOM_TTL_MS) {
      roomDocData = rd;
    }
  }

  if (hostFromUsers) {
    const sessionId = hostFromUsers.sessionId || roomDocData?.sessionId || "";
    const filteredPlayers = {};
    for (const [uid, p] of Object.entries(playersFromUsers)) {
      if (!sessionId || !p.sessionId || p.sessionId === sessionId) {
        filteredPlayers[uid] = p;
      }
    }
    if (roomDocData?.players && typeof roomDocData.players === "object") {
      for (const [uid, p] of Object.entries(roomDocData.players)) {
        if (!p) continue;
        if (sessionId && p.sessionId && p.sessionId !== sessionId) continue;
        filteredPlayers[uid] = pickNewerPlayerEntry(filteredPlayers[uid], {
          name: p.name || "プレイヤー",
          score: Number(p.score || 0),
          progress: Number(p.progress || 0),
          finished: Boolean(p.finished),
          isHost: Boolean(p.isHost || uid === hostFromUsers.uid),
          updatedAt: Number(p.updatedAt || 0)
        });
      }
    }
    return {
      hostId: hostFromUsers.uid,
      sessionId,
      status: hostFromUsers.status || roomDocData?.status || "waiting",
      format: hostFromUsers.format || roomDocData?.format || "ja-en",
      showFirstChar: hostFromUsers.showFirstChar !== undefined ? Boolean(hostFromUsers.showFirstChar) : (roomDocData?.showFirstChar !== false),
      minNo: hostFromUsers.minNo || roomDocData?.minNo || 1,
      maxNo: hostFromUsers.maxNo || roomDocData?.maxNo || 100,
      count: hostFromUsers.count || roomDocData?.count || (hostFromUsers.questions?.length || 10),
      questions: (Array.isArray(hostFromUsers.questions) && hostFromUsers.questions.length > 0)
        ? hostFromUsers.questions
        : (roomDocData?.questions || []),
      players: filteredPlayers
    };
  }

  if (roomDocData) {
    return {
      hostId: roomDocData.hostId || "",
      sessionId: roomDocData.sessionId || "",
      status: roomDocData.status || "waiting",
      format: roomDocData.format || "ja-en",
      showFirstChar: roomDocData.showFirstChar !== false,
      minNo: roomDocData.minNo || 1,
      maxNo: roomDocData.maxNo || 100,
      count: roomDocData.count || (roomDocData.questions?.length || 10),
      questions: roomDocData.questions || [],
      players: roomDocData.players || {}
    };
  }

  return null;
}

async function joinBattleRoomAction(overrideCode = "") {
  const joinBtn = $("#btnJoinRoom");
  if (joinBtn?.disabled && !overrideCode) return;

  const rawCode = typeof overrideCode === "string" && overrideCode.trim()
    ? overrideCode
    : ($("#battleJoinCodeInput")?.value || "");
  const code = normalizeRoomCode(rawCode);
  if ($("#battleJoinCodeInput")) $("#battleJoinCodeInput").value = code;
  if (!code) {
    showToast("合言葉を入力してください");
    return;
  }

  if (joinBtn) joinBtn.disabled = true;
  try {
    const cloudReady = await ensureFirebaseAndAuthReady();
    if (!cloudReady) {
      showToast("合言葉での通信対戦にはログインが必要です");
      return;
    }

    stopBattleSubscriptions();
    const found = await findActiveBattleRoom(code);
    if (!found) {
      showToast("ルームが見つかりません（合言葉をご確認ください）");
      return;
    }
    if (found.status === "finished" || found.status === "closed") {
      showToast("このルームの対戦はすでに終了しています");
      return;
    }
    if (!Array.isArray(found.questions) || !found.questions.length) {
      showToast("ルームの問題データを取得できませんでした");
      return;
    }

    const pid = myPlayerId();
    const isHost = found.hostId === pid;
    const myEntry = {
      name: myPlayerName(),
      score: found.players?.[pid]?.score || 0,
      progress: found.players?.[pid]?.progress || 0,
      finished: false,
      isHost,
      updatedAt: Date.now()
    };

    const updatedPlayers = {
      ...(found.players || {}),
      [pid]: myEntry
    };

    battleSession = {
      roomCode: code,
      sessionId: found.sessionId || "",
      hostId: found.hostId || "",
      status: found.status || "waiting",
      isHost,
      localOnly: false,
      format: found.format || "ja-en",
      showFirstChar: found.showFirstChar !== false,
      minNo: found.minNo || 1,
      maxNo: found.maxNo || 100,
      count: found.count || found.questions.length,
      questions: found.questions,
      currentIndex: 0,
      answeredCurrent: false,
      timeLeft: 15,
      players: updatedPlayers
    };
    battleHostSeenOnce = Boolean(found.hostId);

    const synced = await syncMyBattleStateToCloud({ status: found.status || "waiting" }, false);
    if (!synced) {
      showToast("ルーム参加の通信に失敗しました（電波状況をご確認ください）");
      return;
    }

    showBattleWaitingRoom();
    subscribeBattleRoom(code);
    if (found.status === "playing") {
      beginBattlePlayLoop();
    }
  } catch (err) {
    console.warn("Join room error:", err);
    showToast("ルーム参加に失敗しました");
  } finally {
    if (joinBtn) joinBtn.disabled = false;
  }
}

function subscribeBattleRoom(code) {
  stopBattleSubscriptions();
  if (!firebaseReady || !db || !code) return;

  try {
    const uq = query(collection(db, "users"), where("battleRoomCode", "==", code));
    battleUsersUnsub = onSnapshot(uq, (snap) => {
      const nextMap = new Map();
      snap.forEach((d) => {
        const data = d.data() || {};
        if (data.battleState) {
          nextMap.set(d.id, {
            ...data.battleState,
            name: data.battleState.name || data.nickname || "プレイヤー"
          });
        }
      });
      battleRemoteUsersMap = nextMap;
      reconcileBattleRemoteState();
    }, (err) => {
      console.warn("Battle users snapshot warning:", err);
    });
  } catch (err) {
    console.warn("Battle users query subscribe skipped:", err);
  }

  try {
    battleRoomUnsub = onSnapshot(doc(db, "battleRooms", code), (snap) => {
      battleRemoteRoomDoc = snap.exists() ? snap.data() : null;
      reconcileBattleRemoteState();
    }, () => {
      // battleRooms コレクションがセキュリティルールで制限されている場合は users チャネルのみで動作
    });
  } catch (_) {}
}

function updateBattleWaitingMeta() {
  const metaEl = $("#battleRoomMeta");
  if (!metaEl) return;
  const fmtLabel = BATTLE_FORMAT_LABELS[battleSession.format] || "日本語 → 英語";
  const firstHintLabel = battleSession.showFirstChar ? "1文字目あり" : "1文字目なし";
  const modeNote = battleSession.localOnly ? " ／ 一人練習" : "";
  metaEl.textContent = `範囲 No.${battleSession.minNo}〜${battleSession.maxNo} ／ ${battleSession.count}問 ／ ${fmtLabel}（${firstHintLabel}）${modeNote}`;
}

function showBattleWaitingRoom() {
  $("#battleLobby")?.classList.add("hidden");
  $("#battlePlayStage")?.classList.add("hidden");
  $("#battleResultBox")?.classList.add("hidden");
  $("#battleWaitingRoom")?.classList.remove("hidden");

  if ($("#battleRoomCodeDisplay")) $("#battleRoomCodeDisplay").textContent = battleSession.roomCode;
  updateBattleWaitingMeta();

  $("#btnStartBattleMatch")?.classList.toggle("hidden", !battleSession.isHost);
  $("#battleWaitHint")?.classList.toggle("hidden", battleSession.isHost);
  renderWaitingPlayers();
  renderWaitingInviteFriends();
  renderBattleInviteBanner();
  updateBackButtonVisibility();
}

function renderWaitingPlayers() {
  const wrap = $("#battlePlayersList");
  if (!wrap) return;
  const entries = Object.entries(battleSession.players || {});
  wrap.innerHTML = entries.map(([uid, p]) => {
    const roleLabel = (p.isHost || uid === battleSession.hostId) ? "ホスト" : "参加準備OK";
    return `
      <div class="battle-player-row">
        <span>${escapeHtml(p.name)}</span>
        <span class="sub-label">${roleLabel}</span>
      </div>
    `;
  }).join("");
}

async function hostStartBattleMatch() {
  const startBtn = $("#btnStartBattleMatch");
  if (startBtn?.disabled) return;
  if (startBtn) startBtn.disabled = true;

  try {
    battleSession.status = "playing";
    if (!battleSession.localOnly && firebaseReady && db) {
      await syncMyBattleStateToCloud({ status: "playing" }, false);
    }
    beginBattlePlayLoop();
  } finally {
    if (startBtn) startBtn.disabled = false;
  }
}

function beginBattlePlayLoop() {
  if (!$("#battlePlayStage")?.classList.contains("hidden")) return;
  $("#battleWaitingRoom")?.classList.add("hidden");
  $("#battleLobby")?.classList.add("hidden");
  $("#battleResultBox")?.classList.add("hidden");
  $("#battlePlayStage")?.classList.remove("hidden");
  setStudyLockMode(true);
  battleSession.currentIndex = 0;
  renderBattleQuestion();
}

function renderBattleScoreboard() {
  const board = $("#battleScoreboard");
  if (!board) return;
  const totalQ = battleSession.questions?.length || battleSession.count || 10;
  board.innerHTML = Object.values(battleSession.players || {})
    .map((p) => {
      const prog = p.finished ? "完" : `${Math.min(totalQ, (p.progress || 0) + 1)}/${totalQ}`;
      return `<span class="battle-score-chip">${escapeHtml(p.name)}: ${p.score || 0}pt <small style="opacity:0.78;">(${prog})</small></span>`;
    })
    .join("");
}

function renderBattleSpellBox(markResult = null) {
  battleSpellCursorPos = Math.max(0, Math.min(battleSpellTypedRest.length, battleSpellCursorPos));
  renderEditableSpellBox({
    box: $("#battleSpellDisplayBox"),
    firstEl: $("#battleSpellFirstChar"),
    restEl: $("#battleSpellTypedRest"),
    leftBtn: $("#battleSpellCursorLeft"),
    rightBtn: $("#battleSpellCursorRight"),
    firstChar: battleSpellFirstChar,
    typedRest: battleSpellTypedRest,
    cursorPos: battleSpellCursorPos,
    markResult,
    acceptedList: battleSpellAccepted,
    isLocked: Boolean(battleSession.answeredCurrent),
    onSetCursor: (pos) => {
      battleSpellCursorPos = Math.max(0, Math.min(battleSpellTypedRest.length, pos));
      renderBattleSpellBox(null);
    }
  });
}

function renderBattleQuestion() {
  clearInterval(battleTimerId);
  const q = battleSession.questions[battleSession.currentIndex];
  if (!q) {
    finishBattleMatch();
    return;
  }

  const useFirstChar = q.showFirstChar !== undefined ? Boolean(q.showFirstChar) : Boolean(battleSession.showFirstChar);
  const fallbackSpec = !q.accepted ? buildTypingSpecForWord(q.answerWord || "", useFirstChar) : null;
  battleSpellFirstChar = useFirstChar ? (q.firstChar || q.initialChar || fallbackSpec?.firstChar || "") : "";
  battleSpellAccepted = q.accepted || fallbackSpec?.accepted || [];
  battleSpellDisplayAns = q.answerWord || "";
  battleSpellTypedRest = "";
  battleSpellCursorPos = 0;

  battleSession.answeredCurrent = false;
  battleSession.timeLeft = 15;

  renderBattleScoreboard();
  if ($("#battleQCounter")) $("#battleQCounter").textContent = `${battleSession.currentIndex + 1} / ${battleSession.questions.length}`;
  if ($("#battleQNo")) $("#battleQNo").textContent = `No. ${q.no}`;
  const posEl = $("#battleQPos");
  if (posEl) {
    posEl.textContent = q.pos || "";
    posEl.classList.toggle("hidden", !q.pos);
  }

  const promptEl = $("#battlePrompt");
  if (promptEl) {
    if (q.qType === "example" && String(q.prompt || "").includes("[[blank]]")) {
      const blankDisplay = battleSpellFirstChar ? `${escapeHtml(battleSpellFirstChar)}…` : "（　　）";
      promptEl.innerHTML = escapeHtml(q.prompt).replace("[[blank]]", `<span class="cloze-blank">${blankDisplay}</span>`);
    } else {
      promptEl.textContent = q.prompt || "";
    }
  }

  const subNoteEl = $("#battleSubNote");
  if (subNoteEl) {
    subNoteEl.textContent = q.subNote || "";
    subNoteEl.classList.toggle("hidden", !q.subNote);
  }

  if ($("#battleTimerText")) $("#battleTimerText").textContent = "15秒";
  if ($("#battleTimerBar")) $("#battleTimerBar").style.width = "100%";

  $("#battleSpellFeedback")?.classList.add("hidden");
  $("#battleSpellActionRow")?.classList.remove("hidden");
  $("#battleSpellKeyboard")?.classList.remove("hidden");
  renderBattleSpellBox(null);

  battleTimerId = setInterval(() => {
    battleSession.timeLeft = Math.max(0, battleSession.timeLeft - 1);
    if ($("#battleTimerText")) $("#battleTimerText").textContent = `${battleSession.timeLeft}秒`;
    if ($("#battleTimerBar")) $("#battleTimerBar").style.width = `${(battleSession.timeLeft / 15) * 100}%`;
    if (battleSession.timeLeft <= 0) {
      clearInterval(battleTimerId);
      submitBattleSpelling(true);
    }
  }, 1000);
}

function moveBattleSpellCursor(delta) {
  if (battleSession.answeredCurrent) return;
  const next = Math.max(0, Math.min(battleSpellTypedRest.length, battleSpellCursorPos + delta));
  if (next === battleSpellCursorPos) return;
  battleSpellCursorPos = next;
  renderBattleSpellBox(null);
}

function handleBattleKeyInput(ch) {
  if (battleSession.answeredCurrent) return;
  if (battleSpellTypedRest.length >= 32) return;
  const pos = Math.max(0, Math.min(battleSpellTypedRest.length, battleSpellCursorPos));
  battleSpellTypedRest = battleSpellTypedRest.slice(0, pos) + ch.toLowerCase() + battleSpellTypedRest.slice(pos);
  battleSpellCursorPos = pos + 1;
  renderBattleSpellBox(null);
}

function handleBattleBackspace() {
  if (battleSession.answeredCurrent || battleSpellCursorPos <= 0 || !battleSpellTypedRest.length) return;
  const pos = Math.max(0, Math.min(battleSpellTypedRest.length, battleSpellCursorPos));
  battleSpellTypedRest = battleSpellTypedRest.slice(0, pos - 1) + battleSpellTypedRest.slice(pos);
  battleSpellCursorPos = pos - 1;
  renderBattleSpellBox(null);
}

function handleBattleDelete() {
  if (battleSession.answeredCurrent || battleSpellCursorPos >= battleSpellTypedRest.length) return;
  const pos = Math.max(0, Math.min(battleSpellTypedRest.length, battleSpellCursorPos));
  battleSpellTypedRest = battleSpellTypedRest.slice(0, pos) + battleSpellTypedRest.slice(pos + 1);
  renderBattleSpellBox(null);
}

function handleBattleClear() {
  if (battleSession.answeredCurrent || !battleSpellTypedRest.length) return;
  battleSpellTypedRest = "";
  battleSpellCursorPos = 0;
  renderBattleSpellBox(null);
}

async function submitBattleSpelling(timedOut = false) {
  if (battleSession.answeredCurrent) return;
  battleSession.answeredCurrent = true;
  clearInterval(battleTimerId);

  const fullNormalized = (battleSpellFirstChar + battleSpellTypedRest).replace(/[^a-zA-Z]/g, "").toLowerCase();
  const isCorrect = !timedOut && battleSpellAccepted.includes(fullNormalized);
  playUiSound(isCorrect ? "ok" : "ng");
  const pid = myPlayerId();
  let bonus = 0;

  const prev = battleSession.players[pid]?.score || 0;
  if (isCorrect) {
    bonus = 10 + Math.max(0, battleSession.timeLeft);
  }
  const nextScore = prev + bonus;
  const nextProgress = battleSession.currentIndex + 1;
  const isFinished = nextProgress >= battleSession.questions.length;

  battleSession.players[pid] = {
    name: myPlayerName(),
    score: nextScore,
    progress: nextProgress,
    finished: isFinished,
    isHost: Boolean(battleSession.isHost),
    updatedAt: Date.now()
  };

  renderBattleSpellBox(isCorrect);
  renderBattleScoreboard();
  $("#battleSpellActionRow")?.classList.add("hidden");
  $("#battleSpellKeyboard")?.classList.add("hidden");
  $("#battleSpellFeedback")?.classList.remove("hidden");

  const badge = $("#battleSpellJudgeBadge");
  if (badge) {
    badge.textContent = isCorrect ? `○ 正解！ (+${bonus}pt)` : (timedOut ? "時間切れ" : "× 不正解");
    badge.className = `spell-judge-badge ${isCorrect ? "ok" : "ng"}`;
  }
  if ($("#battleSpellCorrectWord")) {
    $("#battleSpellCorrectWord").textContent = `正解: ${battleSpellDisplayAns}`;
  }

  // 非同期で即座にクラウドへ進捗・スコア送信（UI進行をブロックしない）
  if (!battleSession.localOnly && firebaseReady && db && currentUser) {
    syncMyBattleStateToCloud({ status: "playing" }, false).catch(() => {});
  }

  setTimeout(advanceBattleQuestion, 950);
}

function advanceBattleQuestion() {
  if (battleSession.currentIndex + 1 < battleSession.questions.length) {
    battleSession.currentIndex++;
    renderBattleQuestion();
  } else {
    finishBattleMatch();
  }
}

async function finishBattleMatch() {
  clearInterval(battleTimerId);
  setStudyLockMode(false);
  updateBackButtonVisibility();
  $("#battlePlayStage")?.classList.add("hidden");
  $("#battleResultBox")?.classList.remove("hidden");

  const pid = myPlayerId();
  if (battleSession.players[pid]) {
    battleSession.players[pid].finished = true;
    battleSession.players[pid].progress = battleSession.questions.length;
    battleSession.players[pid].updatedAt = Date.now();
  }

  if (!battleSession.localOnly && firebaseReady && db && currentUser && battleSession.roomCode) {
    const allFinished = Object.values(battleSession.players || {}).every((p) => Boolean(p?.finished));
    const nextStatus = (battleSession.isHost && allFinished) ? "finished" : "playing";
    syncMyBattleStateToCloud({ status: nextStatus, finished: true }, false).catch(() => {});
  }
  renderBattleResults();
}

function renderBattleResults() {
  const listEl = $("#battleResultList");
  if (!listEl) return;
  const totalQ = battleSession.questions?.length || battleSession.count || 10;
  const sorted = Object.values(battleSession.players || {}).sort((a, b) => (b.score || 0) - (a.score || 0));
  listEl.innerHTML = sorted.map((p, i) => {
    const progNote = p.finished === false
      ? ` <span class="sub-label">（解答中 ${Math.min(totalQ, p.progress || 0)}/${totalQ}）</span>`
      : "";
    return `
      <div class="battle-player-row">
        <span><strong style="margin-right:6px;">${i + 1}位</strong>${escapeHtml(p.name)}${progNote}</span>
        <strong>${p.score || 0} pt</strong>
      </div>
    `;
  }).join("");
}

function leaveBattleRoom() {
  const wasWaiting = !$("#battleWaitingRoom")?.classList.contains("hidden");
  const prevCode = battleSession.roomCode;
  const wasLocal = battleSession.localOnly;
  const wasHost = battleSession.isHost;

  clearInterval(battleTimerId);
  setStudyLockMode(false);
  stopBattleSubscriptions();

  if (!wasLocal && prevCode && firebaseReady && db && currentUser) {
    const pid = currentUser.uid;
    // 自分のユーザードキュメント上のアクティブなルーム紐付けを解除
    setDoc(doc(db, "users", pid), {
      battleRoomCode: "",
      battleState: {
        roomCode: prevCode,
        role: wasHost ? "host" : "guest",
        status: "closed",
        updatedAt: Date.now()
      }
    }, { merge: true }).catch(() => {});

    if (wasWaiting) {
      if (wasHost) {
        setDoc(doc(db, "battleRooms", prevCode), { status: "closed", updatedAtMs: Date.now() }, { merge: true }).catch(() => {});
      } else if (deleteField) {
        updateDoc(doc(db, "battleRooms", prevCode), { [`players.${pid}`]: deleteField() }).catch(() => {});
      }
    }
  }
  battleSession.roomCode = "";
  battleSession.sessionId = "";
  battleSession.status = "waiting";
  sentBattleInviteUids.clear();
  renderBattleInviteBanner();

  $("#battleWaitingRoom")?.classList.add("hidden");
  $("#battlePlayStage")?.classList.add("hidden");
  $("#battleResultBox")?.classList.add("hidden");
  $("#battleLobby")?.classList.remove("hidden");
  updateBackButtonVisibility();
}

/* ---------- フレンド機能（相互承認必須） ---------- */
async function checkOutgoingFriendApprovals() {
  if (!firebaseReady || !db || !currentUser) return;
  const pending = state.outgoingFriends || [];
  if (!pending.length) return;

  let changed = false;
  const remainingOut = [];
  const remainingUids = [];

  for (const item of pending) {
    if (!item.uid) continue;
    try {
      const snap = await getDoc(doc(db, "users", item.uid));
      if (!snap.exists()) {
        remainingOut.push(item);
        remainingUids.push(item.uid);
        continue;
      }
      const rData = snap.data();
      const approvedMe =
        (Array.isArray(rData.friendUids) && rData.friendUids.includes(currentUser.uid)) ||
        (Array.isArray(rData.friends) && rData.friends.some((f) => f.uid === currentUser.uid || f.friendId === state.friendId));

      if (approvedMe) {
        if (!(state.friends || []).some((f) => f.uid === item.uid || f.friendId === item.friendId)) {
          state.friends.push({
            uid: item.uid,
            nickname: rData.nickname || item.nickname || item.friendId,
            friendId: rData.friendId || item.friendId
          });
        }
        if (!(state.friendUids || []).includes(item.uid)) {
          state.friendUids.push(item.uid);
        }
        changed = true;
      } else {
        remainingOut.push({
          uid: item.uid,
          nickname: rData.nickname || item.nickname || item.friendId,
          friendId: rData.friendId || item.friendId
        });
        remainingUids.push(item.uid);
      }
    } catch (_) {
      remainingOut.push(item);
      remainingUids.push(item.uid);
    }
  }

  if (changed || remainingUids.length !== (state.outgoingFriendUids || []).length) {
    state.outgoingFriends = remainingOut;
    state.outgoingFriendUids = remainingUids;
    saveLocalState(true);
    await pushCloudStateNow();
  }
}

async function sendFriendRequestAction() {
  let targetCode = ($("#friendAddInput")?.value || "").trim().toUpperCase();
  if (!targetCode) {
    showToast("相手のフレンドIDを入力してください");
    return;
  }
  if (!targetCode.startsWith("HN-")) targetCode = `HN-${targetCode}`;

  if (targetCode === state.friendId) {
    showToast("自分のフレンドIDは申請できません");
    return;
  }
  if ((state.friends || []).some((f) => f.friendId === targetCode)) {
    showToast("すでにフレンド登録済みです");
    return;
  }
  if ((state.outgoingFriends || []).some((f) => f.friendId === targetCode)) {
    showToast("すでに申請済みです（相手の承認待ち）");
    return;
  }
  if (!firebaseReady || !db || !currentUser) {
    showToast("フレンド申請にはログインが必要です");
    return;
  }

  try {
    let snap = await getDocs(query(collection(db, "users"), where("friendId", "==", targetCode)));
    if (snap.empty) {
      snap = await getDocs(query(collection(db, "users"), where("friendCode", "==", targetCode)));
    }
    if (snap.empty) {
      showToast("該当するフレンドIDが見つかりません");
      return;
    }

    const friendDoc = snap.docs[0];
    const fData = friendDoc.data();
    const targetUid = friendDoc.id;
    const targetName = fData.nickname || fData.loginId || targetCode;

    // 相手がすでに自分に申請していた／自分を承認していた場合はその場で相互フレンド成立
    const alreadyRequestedMe =
      (Array.isArray(fData.outgoingFriendUids) && fData.outgoingFriendUids.includes(currentUser.uid)) ||
      (Array.isArray(fData.friendUids) && fData.friendUids.includes(currentUser.uid));

    if (alreadyRequestedMe) {
      state.friends.push({ uid: targetUid, nickname: targetName, friendId: targetCode });
      if (!state.friendUids.includes(targetUid)) state.friendUids.push(targetUid);
      saveLocalState(true);
      await pushCloudStateNow();
      if ($("#friendAddInput")) $("#friendAddInput").value = "";
      mergeAndRenderIncomingRequests();
      renderFriendsList();
      showToast(`${targetName} さんとフレンドになりました！`);
      return;
    }

    // 相手が承認するまでは outgoing（承認待ち）にのみ保持し、friends には入れない
    if (!Array.isArray(state.outgoingFriendUids)) state.outgoingFriendUids = [];
    if (!Array.isArray(state.outgoingFriends)) state.outgoingFriends = [];
    if (!state.outgoingFriendUids.includes(targetUid)) state.outgoingFriendUids.push(targetUid);
    state.outgoingFriends.push({ uid: targetUid, nickname: targetName, friendId: targetCode });

    saveLocalState(true);
    await pushCloudStateNow();

    try {
      await addDoc(collection(db, "friendRequests"), {
        fromUid: currentUser.uid,
        fromName: myPlayerName(),
        fromFriendId: state.friendId,
        toUid: targetUid,
        status: "pending",
        createdAt: serverTimestamp()
      });
    } catch (_) {}

    if ($("#friendAddInput")) $("#friendAddInput").value = "";
    renderFriendsList();
    showToast("フレンド申請を送りました（相手の承認後に閲覧できます）");
  } catch (err) {
    console.warn("Friend request error:", err);
    showToast("申請の送信に失敗しました");
  }
}

function renderFriendRequests(reqs = []) {
  const card = $("#friendRequestsCard");
  const listEl = $("#friendRequestsList");
  if (!card || !listEl) return;
  if (!reqs.length) {
    card.classList.add("hidden");
    return;
  }
  card.classList.remove("hidden");
  listEl.innerHTML = reqs.map((r) => `
    <div class="friend-row">
      <div>
        <strong>${escapeHtml(r.fromName || "ユーザー")}</strong>
        <div class="sub-label">${escapeHtml(r.fromFriendId || "")}</div>
      </div>
      <button type="button" class="primary-btn" data-accept-uid="${escapeHtml(r.fromUid)}">承認</button>
    </div>
  `).join("");

  listEl.querySelectorAll("[data-accept-uid]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const req = reqs.find((x) => x.fromUid === btn.dataset.acceptUid);
      if (!req) return;
      if (!(state.friends || []).some((f) => f.uid === req.fromUid || f.friendId === req.fromFriendId)) {
        state.friends.push({
          uid: req.fromUid,
          nickname: req.fromName || req.fromFriendId,
          friendId: req.fromFriendId
        });
      }
      if (!Array.isArray(state.friendUids)) state.friendUids = [];
      if (req.fromUid && !state.friendUids.includes(req.fromUid)) {
        state.friendUids.push(req.fromUid);
      }
      saveLocalState(true);
      await pushCloudStateNow();

      if (firebaseReady && db && req.reqDocId) {
        try { await updateDoc(doc(db, "friendRequests", req.reqDocId), { status: "accepted" }); } catch (_) {}
      }
      mergeAndRenderIncomingRequests();
      renderFriendsList();
      showToast("フレンド申請を承認しました");
    });
  });
}

function renderFriendsList() {
  // 1) 承認待ち（送信済み）リストの描画（タップしても進捗は見られない）
  const outCard = $("#friendPendingOutCard");
  const outList = $("#friendPendingOutList");
  const pendingOut = state.outgoingFriends || [];
  if (outCard && outList) {
    if (!pendingOut.length) {
      outCard.classList.add("hidden");
    } else {
      outCard.classList.remove("hidden");
      outList.innerHTML = pendingOut.map((p) => `
        <div class="friend-row">
          <div>
            <strong>${escapeHtml(p.nickname || "ユーザー")}</strong>
            <div class="sub-label">${escapeHtml(p.friendId || "")} ・ 承認待ち</div>
          </div>
          <button type="button" class="text-btn" data-cancel-out="${escapeHtml(p.uid)}">取消</button>
        </div>
      `).join("");

      outList.querySelectorAll("[data-cancel-out]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const targetUid = btn.dataset.cancelOut;
          state.outgoingFriends = (state.outgoingFriends || []).filter((x) => x.uid !== targetUid);
          state.outgoingFriendUids = (state.outgoingFriendUids || []).filter((u) => u !== targetUid);
          saveLocalState(true);
          await pushCloudStateNow();
          renderFriendsList();
          showToast("申請を取り消しました");
        });
      });
    }
  }

  // 2) 承認済みフレンド一覧
  const listEl = $("#friendList");
  if (!listEl) return;
  const friends = state.friends || [];
  if (!friends.length) {
    listEl.innerHTML = `<p class="setting-desc" style="text-align:center;margin:8px 0;">承認済みのフレンドがまだいません</p>`;
    return;
  }
  listEl.innerHTML = friends.map((f, idx) => `
    <button type="button" class="friend-row" data-friend-idx="${idx}" style="cursor:pointer;text-align:left;">
      <div>
        <strong>${escapeHtml(f.nickname || "フレンド")}</strong>
        <div class="sub-label">${escapeHtml(f.friendId || f.friendCode || "")}</div>
      </div>
      <span class="sub-label">記録を見る ›</span>
    </button>
  `).join("");

  listEl.querySelectorAll("[data-friend-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const friend = friends[Number(btn.dataset.friendIdx)];
      if (friend) openFriendDetailModal(friend);
    });
  });
}

async function openFriendDetailModal(friend) {
  if (!firebaseReady || !db || !currentUser) {
    showToast("フレンドの記録を表示するにはログインが必要です");
    return;
  }

  let remoteData = null;
  let remoteUid = friend.uid || "";
  try {
    if (remoteUid) {
      const snap = await getDoc(doc(db, "users", remoteUid));
      if (snap.exists()) remoteData = snap.data();
    } else if (friend.friendId) {
      const q = query(collection(db, "users"), where("friendId", "==", friend.friendId));
      const snap = await getDocs(q);
      if (!snap.empty) {
        remoteUid = snap.docs[0].id;
        remoteData = snap.docs[0].data();
      }
    }
  } catch (_) {}

  if (!remoteData) {
    showToast("フレンドのデータを取得できませんでした");
    return;
  }

  // 相互承認ガード：相手側も自分を承認済み（または申請元）でなければ閲覧不可
  const mutuallyApproved =
    (Array.isArray(remoteData.friendUids) && remoteData.friendUids.includes(currentUser.uid)) ||
    (Array.isArray(remoteData.friends) && remoteData.friends.some((f) => f.uid === currentUser.uid || f.friendId === state.friendId)) ||
    (Array.isArray(remoteData.outgoingFriendUids) && remoteData.outgoingFriendUids.includes(currentUser.uid));

  if (!mutuallyApproved) {
    showToast("相手がフレンド申請を承認すると閲覧できます");
    return;
  }

  selectedFriend = { ...friend, uid: remoteUid };
  const modal = $("#friendDetailModal");
  if (!modal) return;
  modal.classList.remove("hidden");

  const name = remoteData.nickname || friend.nickname || "フレンド";
  const fid = remoteData.friendId || friend.friendId || "HN-XXXXXX";
  const fLevels = extractNormalizedLevelsMap(remoteData);
  const todayCnt = remoteData.studiedDate === todayKey() ? (remoteData.studiedIdsToday?.length || 0) : 0;
  const streak = remoteData.streakDays || 0;

  if ($("#fdName")) $("#fdName").textContent = name;
  if ($("#fdFriendId")) $("#fdFriendId").textContent = fid;
  if ($("#fdTodayCount")) $("#fdTodayCount").textContent = `${todayCnt} 語`;
  if ($("#fdStreakDays")) $("#fdStreakDays").textContent = `${streak} 日`;

  let lv0 = 0, lv1 = 0, lv2 = 0, lv3 = 0;
  wordsData.forEach((w) => {
    const lv = Number(fLevels[w.no] || 0);
    if (lv === 3) lv3++;
    else if (lv === 2) lv2++;
    else if (lv === 1) lv1++;
    else lv0++;
  });
  const total = wordsData.length;
  const pct = total > 0 ? Math.round((lv3 / total) * 100) : 0;
  renderDonutAndLegend("#friendDonutSvg", "#friendMasteryPct", "#friendLegend", { total, lv0, lv1, lv2, lv3, pct });
  renderUnitBarsInto("#friendUnitBars", fLevels);
}

/* =========================================================
   設定画面の同期＆反映
   ========================================================= */
function renderSettingsView() {
  updateSyncUi();
  if ($("#setDisplayNameInput")) $("#setDisplayNameInput").value = state.nickname || "";
  if ($("#setVoiceAccent")) $("#setVoiceAccent").value = prefs.voiceAccent || "en-US";
  if ($("#setAutoAudio")) $("#setAutoAudio").checked = Boolean(prefs.autoAudio);
  if ($("#setKeepPosOnRed")) $("#setKeepPosOnRed").checked = Boolean(prefs.keepPosOnRed);
  if ($("#setFontSize")) $("#setFontSize").value = prefs.fontSize || "md";
  if ($("#setFontFamily")) $("#setFontFamily").value = prefs.fontFamily || "sans";
  if ($("#setTheme")) $("#setTheme").value = THEME_COLORS[prefs.theme] ? prefs.theme : "mist";
}

function renderAll() {
  updateSyncUi();
  renderHomeView();
  if (activeTab === "vocab") renderVocabView();
  if (activeTab === "progress") renderProgressView();
  if (activeTab === "battle") renderBattleFriendView();
  if (activeTab === "settings") renderSettingsView();
}

function hasReturningLocalSession() {
  const hasLevels = state.levels && Object.keys(state.levels).length > 0;
  return Boolean(
    localStorage.getItem(STORAGE_KEYS.GUEST_MODE) === "1" ||
    state.ownerUid ||
    state.loginId ||
    state.nickname ||
    hasLevels
  );
}

function updateAuthGateOnlineState() {
  const online = navigator.onLine !== false;
  const loginBtn = $("#btnGateLogin");
  const signupBtn = $("#btnGateSignup");
  const resetBtn = $("#btnGateResetPw");
  const guestBtn = $("#btnGateGuest");
  const uInp = $("#gateUsernameInput");
  const pInp = $("#gatePasswordInput");
  const rInp = $("#gateRecoveryEmailInput");
  const offlineBanner = $("#authOfflineBanner");
  const errEl = $("#authGateError");

  if (loginBtn) loginBtn.disabled = !online;
  if (signupBtn) signupBtn.disabled = !online;
  if (resetBtn) resetBtn.disabled = !online;
  if (uInp) uInp.disabled = !online;
  if (pInp) pInp.disabled = !online;
  if (rInp) rInp.disabled = !online;

  if (guestBtn) {
    guestBtn.disabled = false;
    guestBtn.classList.toggle("primary-btn", !online);
    guestBtn.classList.toggle("sub-btn", online);
  }
  if (offlineBanner) {
    offlineBanner.classList.toggle("hidden", online);
  }
  if (!online && errEl) {
    errEl.textContent = "";
  }
}

/* =========================================================
   イベントリスナー登録
   ========================================================= */
function bindEvents() {
  // 初回アプリ紹介スライドの制御（全7枚）
  let obIndex = 0;
  let obIsFirstLaunch = true;
  const OB_TOTAL = 7;

  function renderOnboardingSlide() {
    const track = $("#onboardingTrack");
    if (track) track.style.transform = `translateX(-${obIndex * 100}%)`;
    if ($("#onboardingStepLabel")) $("#onboardingStepLabel").textContent = `${obIndex + 1} / ${OB_TOTAL}`;
    $$("#onboardingDots .ob-dot").forEach((dot, idx) => {
      dot.classList.toggle("active", idx === obIndex);
    });
    const prevBtn = $("#btnObPrev");
    const nextBtn = $("#btnObNext");
    const navRow = $("#onboardingNavRow");
    const skipBtn = $("#btnOnboardingSkip");
    const isLast = obIndex === OB_TOTAL - 1;

    if (prevBtn) prevBtn.disabled = obIndex === 0;
    if (nextBtn) nextBtn.textContent = isLast ? "完了" : "次へ";
    if (navRow) navRow.classList.toggle("hidden", isLast);
    if (skipBtn) skipBtn.textContent = obIsFirstLaunch ? "スキップ" : "閉じる";

    $("#obFirstLaunchActions")?.classList.toggle("hidden", !obIsFirstLaunch);
    $("#obReviewActions")?.classList.toggle("hidden", obIsFirstLaunch);
  }

  function openOnboarding(isFirstLaunch = false) {
    obIsFirstLaunch = Boolean(isFirstLaunch);
    obIndex = 0;
    renderOnboardingSlide();
    $("#onboardingOverlay")?.classList.remove("hidden");
  }

  function finishOnboarding(nextAction = "close") {
    try { localStorage.setItem(STORAGE_KEYS.ONBOARDING_SEEN, "1"); } catch (_) {}
    $("#onboardingOverlay")?.classList.add("hidden");

    if (nextAction === "login") {
      updateAuthGateOnlineState();
      if ($("#authGateError")) $("#authGateError").textContent = "";
      $("#authGate")?.classList.remove("hidden");
    } else if (nextAction === "guest") {
      try { localStorage.setItem(STORAGE_KEYS.GUEST_MODE, "1"); } catch (_) {}
      saveLocalState(false);
      $("#authGate")?.classList.add("hidden");
      renderAll();
      showToast("オフライン・ゲストモードで開始しました");
    }
  }

  // スプラッシュ開始（スピナー演出完了後にボタンまたは画面タップで即座に遷移）
  const handleSplashEnter = () => {
    if (!splashReadyToEnter) return;
    const splash = $("#splashScreen");
    if (!splash || splash.classList.contains("hidden") || splash.classList.contains("fade-out")) return;
    splash.classList.add("fade-out");
    setTimeout(() => splash.classList.add("hidden"), 240);

    const seenOnboarding = localStorage.getItem(STORAGE_KEYS.ONBOARDING_SEEN) === "1";
    if (!currentUser && !hasReturningLocalSession()) {
      if (!seenOnboarding) {
        try { localStorage.setItem(STORAGE_KEYS.LAST_SEEN_VERSION, APP_VERSION); } catch (_) {}
        openOnboarding(true);
      } else {
        updateAuthGateOnlineState();
        $("#authGate")?.classList.remove("hidden");
      }
    } else {
      $("#authGate")?.classList.add("hidden");
      setTimeout(maybeShowWhatsNewOnLaunch, 260);
    }
  };
  $("#btnSplashStart")?.addEventListener("click", (e) => {
    e.stopPropagation();
    handleSplashEnter();
  });
  $("#splashScreen")?.addEventListener("click", handleSplashEnter);

  // 初回紹介スライドのイベント登録
  $("#btnOnboardingSkip")?.addEventListener("click", () => {
    finishOnboarding(obIsFirstLaunch ? "login" : "close");
  });
  $("#btnObPrev")?.addEventListener("click", () => {
    if (obIndex > 0) {
      obIndex--;
      renderOnboardingSlide();
    }
  });
  $("#btnObNext")?.addEventListener("click", () => {
    if (obIndex + 1 < OB_TOTAL) {
      obIndex++;
      renderOnboardingSlide();
    }
  });
  $$("#onboardingDots .ob-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      obIndex = Math.max(0, Math.min(OB_TOTAL - 1, Number(dot.dataset.obIdx || 0)));
      renderOnboardingSlide();
    });
  });
  $("#btnObGoLogin")?.addEventListener("click", () => finishOnboarding("login"));
  $("#btnObStartGuest")?.addEventListener("click", () => finishOnboarding("guest"));
  $("#btnObCloseReview")?.addEventListener("click", () => finishOnboarding("close"));
  $("#btnOpenOnboarding")?.addEventListener("click", () => openOnboarding(false));

  // 初回紹介スライドの左右スワイプ操作
  let obTouchStartX = 0;
  let obTouchStartY = 0;
  const obViewport = $("#onboardingViewport");
  obViewport?.addEventListener("touchstart", (e) => {
    const t = e.changedTouches?.[0];
    if (!t) return;
    obTouchStartX = t.clientX;
    obTouchStartY = t.clientY;
  }, { passive: true });
  obViewport?.addEventListener("touchend", (e) => {
    const t = e.changedTouches?.[0];
    if (!t) return;
    const dx = t.clientX - obTouchStartX;
    const dy = t.clientY - obTouchStartY;
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0 && obIndex + 1 < OB_TOTAL) {
        obIndex++;
        renderOnboardingSlide();
      } else if (dx > 0 && obIndex > 0) {
        obIndex--;
        renderOnboardingSlide();
      }
    }
  });

  // 認証ゲート（オフライン／ゲスト開始ボタン）
  $("#btnGateGuest")?.addEventListener("click", () => {
    try { localStorage.setItem(STORAGE_KEYS.GUEST_MODE, "1"); } catch (_) {}
    saveLocalState(false);
    $("#authGate")?.classList.add("hidden");
    renderAll();
    showToast("オフライン・ゲストモードで開始しました");
  });

  $("#btnGateLogin")?.addEventListener("click", async () => {
    const rawId = ($("#gateUsernameInput")?.value || "").trim();
    const pw = $("#gatePasswordInput")?.value || "";
    const errEl = $("#authGateError");
    if (!rawId || pw.length < 6) {
      if (errEl) errEl.textContent = "ログインIDと6文字以上のパスワードを入力してください。";
      return;
    }
    if (navigator.onLine === false) {
      updateAuthGateOnlineState();
      return;
    }
    if (errEl) errEl.textContent = "サインイン中...";
    const ready = await startBackgroundFirebaseSync();
    if (!ready || !auth) {
      if (errEl) errEl.textContent = "現在通信できないためログインできません。下のオフラインモードをご利用ください。";
      return;
    }
    const emails = await resolveLoginEmail(rawId);
    let lastErr = null;
    for (const email of emails) {
      try {
        await signInWithEmailAndPassword(auth, email, pw);
        if (!rawId.includes("@")) state.loginId = rawId;
        saveLocalState(true);
        if (errEl) errEl.textContent = "";
        $("#authGate")?.classList.add("hidden");
        showToast("ログインしました");
        return;
      } catch (e) {
        lastErr = e;
      }
    }
    if (errEl) {
      errEl.textContent = "ログインIDまたはパスワードが正しくありません。";
      console.warn("Login failed:", lastErr);
    }
  });

  $("#btnGateSignup")?.addEventListener("click", async () => {
    const rawId = ($("#gateUsernameInput")?.value || "").trim();
    const pw = $("#gatePasswordInput")?.value || "";
    const recMail = ($("#gateRecoveryEmailInput")?.value || "").trim();
    const errEl = $("#authGateError");

    if (!/^[a-zA-Z0-9_.-]{3,20}$/.test(rawId)) {
      if (errEl) errEl.textContent = "ログインIDは半角英数字3〜20文字で入力してください。";
      return;
    }
    if (pw.length < 6) {
      if (errEl) errEl.textContent = "パスワードは6文字以上で入力してください。";
      return;
    }
    if (navigator.onLine === false) {
      updateAuthGateOnlineState();
      return;
    }

    if (errEl) errEl.textContent = "アカウント作成中...";
    const ready = await startBackgroundFirebaseSync();
    if (!ready || !auth) {
      if (errEl) errEl.textContent = "現在通信できないため新規登録できません。下のオフラインモードをご利用ください。";
      return;
    }

    const authEmail = recMail && recMail.includes("@")
      ? recMail
      : `${rawId.toLowerCase()}@${SYNTHETIC_EMAIL_DOMAINS[0]}`;

    try {
      justSignedUpInteractive = true;
      await createUserWithEmailAndPassword(auth, authEmail, pw);
      state.loginId = rawId;
      state.recoveryEmail = recMail || "";
      state.friendId = ensureFriendId(state.friendId);
      saveLocalState(true);
      if (errEl) errEl.textContent = "";
      $("#authGate")?.classList.add("hidden");
      $("#usernameModal")?.classList.remove("hidden");
    } catch (e) {
      justSignedUpInteractive = false;
      if (errEl) {
        errEl.textContent = e.code === "auth/email-already-in-use"
          ? "このログインIDまたはメールアドレスは既に使用されています。"
          : "新規登録に失敗しました。入力内容をご確認ください。";
      }
    }
  });

  $("#btnGateResetPw")?.addEventListener("click", async () => {
    const raw = ($("#gateRecoveryEmailInput")?.value || $("#gateUsernameInput")?.value || "").trim();
    const errEl = $("#authGateError");
    if (!raw || !raw.includes("@")) {
      if (errEl) errEl.textContent = "登録済みの再設定用メールアドレスを入力してから押してください。";
      return;
    }
    if (navigator.onLine === false) {
      updateAuthGateOnlineState();
      return;
    }
    const ready = await startBackgroundFirebaseSync();
    if (!ready || !auth) return;
    try {
      await sendPasswordResetEmail(auth, raw);
      if (errEl) errEl.textContent = "";
      showToast("パスワード再設定メールを送信しました");
    } catch (_) {
      if (errEl) errEl.textContent = "再設定メールの送信に失敗しました。";
    }
  });

  // 初回ニックネーム設定モーダル
  $("#btnSaveInitialUsername")?.addEventListener("click", async () => {
    const val = ($("#initialUsernameInput")?.value || "").trim();
    const errEl = $("#usernameModalError");
    if (!val || val.length > 16) {
      if (errEl) errEl.textContent = "ニックネームを1〜16文字で入力してください。";
      return;
    }
    state.nickname = val;
    saveLocalState(true);
    if (firebaseReady && auth?.currentUser) {
      try { await updateProfile(auth.currentUser, { displayName: val }); } catch (_) {}
    }
    $("#usernameModal")?.classList.add("hidden");
    renderAll();
    maybePromptRecoveryEmail();
  });

  // 再設定用メールアドレスモーダル
  $("#btnLinkRecoveryEmail")?.addEventListener("click", async () => {
    const mail = ($("#modalRecoveryEmailInput")?.value || "").trim();
    const pw = $("#modalRecoveryPwInput")?.value || "";
    const errEl = $("#recoveryModalError");
    if (!mail.includes("@") || !pw) {
      if (errEl) errEl.textContent = "メールアドレスと現在のパスワードを入力してください。";
      return;
    }
    if (!firebaseReady || !currentUser) return;
    try {
      const cred = EmailAuthProvider.credential(currentUser.email, pw);
      await reauthenticateWithCredential(currentUser, cred);
      await verifyBeforeUpdateEmail(currentUser, mail);
      state.recoveryEmail = mail;
      saveLocalState(true);
      $("#recoveryPromptModal")?.classList.add("hidden");
      updateSyncUi();
      showToast("確認メールを送信しました。メール内のリンクを開いて完了してください。");
    } catch (_) {
      if (errEl) errEl.textContent = "パスワードが異なるか、メール送信に失敗しました。";
    }
  });

  $("#btnSkipRecoveryOnce")?.addEventListener("click", () => {
    skipRecoveryThisSession = true;
    $("#recoveryPromptModal")?.classList.add("hidden");
  });

  $("#btnDismissRecoveryForever")?.addEventListener("click", () => {
    try { localStorage.setItem(STORAGE_KEYS.DISMISS_RECOVERY, "1"); } catch (_) {}
    $("#recoveryPromptModal")?.classList.add("hidden");
  });

  // ヘッダー＆下部ナビゲーション
  $("#btnBack")?.addEventListener("click", () => {
    if (activeTab === "study") {
      if (
        !$("#flashcardStage")?.classList.contains("hidden") ||
        !$("#quizStage")?.classList.contains("hidden") ||
        !$("#paperReadyPanel")?.classList.contains("hidden") ||
        !$("#paperStage")?.classList.contains("hidden")
      ) {
        exitStudyStages();
        return;
      }
      if (!$("#studySetupPanel")?.classList.contains("hidden")) {
        openStudyPicker();
        return;
      }
    }
    if (activeTab === "battle") {
      if (!$("#battlePickerPanel")?.classList.contains("hidden")) return;
      if (
        !$("#battleWaitingRoom")?.classList.contains("hidden") ||
        !$("#battlePlayStage")?.classList.contains("hidden") ||
        !$("#battleResultBox")?.classList.contains("hidden")
      ) {
        leaveBattleRoom();
        return;
      }
      openBattlePicker();
      return;
    }
    switchTab("home");
  });

  $("#btnSettings")?.addEventListener("click", () => switchTab("settings"));

  $$(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // ホーム画面の単語帳切替ボトムシート・設定ボタン・グラフ対象切替・目標範囲変更・クイックアクション
  $("#btnOpenBookSheet")?.addEventListener("click", openBookSheet);
  $("#btnCloseBookSheet")?.addEventListener("click", closeBookSheet);
  $("#bookSheetBackdrop")?.addEventListener("click", (e) => {
    if (e.target === $("#bookSheetBackdrop")) closeBookSheet();
  });
  $("#btnHomeSettings")?.addEventListener("click", () => switchTab("settings"));

  // 昨日の復習＆更新履歴（What's New）ボトムシート
  $("#homeYesterdayBtn")?.addEventListener("click", openYesterdaySheet);
  $("#btnCloseYesterdaySheet")?.addEventListener("click", closeYesterdaySheet);
  $("#yesterdaySheetBackdrop")?.addEventListener("click", (e) => {
    if (e.target === $("#yesterdaySheetBackdrop")) closeYesterdaySheet();
  });
  $$("[data-yesterday-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      startYesterdayReview(btn.dataset.yesterdayMode || "quiz-spell");
    });
  });

  $("#btnOpenWhatsNew")?.addEventListener("click", openWhatsNewSheet);
  $("#btnCloseWhatsNew")?.addEventListener("click", closeWhatsNewSheet);
  $("#btnWhatsNewOk")?.addEventListener("click", closeWhatsNewSheet);
  $("#whatsNewSheetBackdrop")?.addEventListener("click", (e) => {
    if (e.target === $("#whatsNewSheetBackdrop")) closeWhatsNewSheet();
  });

  $("#btnCloseRemoteNotice")?.addEventListener("click", () => {
    $("#remoteNoticeBanner")?.classList.add("hidden");
    if (currentRemoteNoticeSig) {
      try { localStorage.setItem(STORAGE_KEYS.DISMISSED_NOTICE, currentRemoteNoticeSig); } catch (_) {}
    }
  });
  $("#btnMaintenanceReload")?.addEventListener("click", () => {
    window.location.reload();
  });
  $("#btnOpenReportModal")?.addEventListener("click", () => openReportModal("", ""));
  $("#btnCloseReportModal")?.addEventListener("click", closeReportModal);
  $("#reportModal")?.addEventListener("click", (e) => {
    if (e.target === $("#reportModal")) closeReportModal();
  });
  $("#reportForm")?.addEventListener("submit", submitUserReport);

  $$("#homeChartTabs [data-home-chart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextMode = btn.dataset.homeChart || "all";
      prefs.homeChartMode = nextMode;
      saveLocalPrefs();
      renderHomeView();
    });
  });

  const onHomeGoalChange = () => {
    const maxAllowed = wordsData.length || 2300;
    prefs.goalMin = Math.max(1, Math.min(maxAllowed, Number($("#homeGoalMin")?.value || 1)));
    prefs.goalMax = Math.max(1, Math.min(maxAllowed, Number($("#homeGoalMax")?.value || 100)));
    if (!prefs.bookGoals || typeof prefs.bookGoals !== "object") prefs.bookGoals = {};
    prefs.bookGoals[currentBookId] = { min: prefs.goalMin, max: prefs.goalMax };
    vocabMin = prefs.goalMin;
    vocabMax = prefs.goalMax;
    const sMin = $("#studyMin");
    const sMax = $("#studyMax");
    if (sMin && !sMin.dataset.touched) sMin.value = prefs.goalMin;
    if (sMax && !sMax.dataset.touched) sMax.value = prefs.goalMax;
    saveLocalPrefs();
    scheduleCloudSync();
    renderHomeView();
  };
  $("#homeGoalMin")?.addEventListener("change", onHomeGoalChange);
  $("#homeGoalMax")?.addEventListener("change", onHomeGoalChange);

  $$(".action-tile[data-jump]").forEach((tile) => {
    tile.addEventListener("click", () => {
      const target = tile.dataset.jump;
      if (target === "study") {
        const mode = tile.dataset.mode || "flashcard";
        if ($("#studyMin")) $("#studyMin").value = prefs.goalMin || 1;
        if ($("#studyMax")) $("#studyMax").value = prefs.goalMax || 100;
        switchTab("study");
        openStudySetupForMode(mode);
      } else if (target === "vocab") {
        vocabMin = prefs.goalMin || 1;
        vocabMax = prefs.goalMax || 100;
        vocabSelectedLevels = tile.dataset.filter === "weak" ? new Set(["1", "2"]) : new Set();
        switchTab("vocab");
      }
    });
  });

  $("#calPrevBtn")?.addEventListener("click", () => {
    calMonth--;
    if (calMonth < 0) {
      calMonth = 11;
      calYear--;
    }
    renderStudyCalendar();
  });

  $("#calNextBtn")?.addEventListener("click", () => {
    calMonth++;
    if (calMonth > 11) {
      calMonth = 0;
      calYear++;
    }
    renderStudyCalendar();
  });

  // 単語帳画面（範囲・折りたたみ式種類フィルタ・折りたたみ式リスニング）
  const onVocabRangeChange = () => {
    const maxAllowed = wordsData.length || 2300;
    vocabMin = Math.max(1, Math.min(maxAllowed, Number($("#vocabMin")?.value || 1)));
    vocabMax = Math.max(1, Math.min(maxAllowed, Number($("#vocabMax")?.value || 100)));
    renderVocabView();
  };
  $("#vocabMin")?.addEventListener("change", onVocabRangeChange);
  $("#vocabMax")?.addEventListener("change", onVocabRangeChange);

  $("#btnToggleVocabDrawer")?.addEventListener("click", () => {
    const drawer = $("#vocabFilterDrawer");
    const btn = $("#btnToggleVocabDrawer");
    if (!drawer) return;
    const willOpen = drawer.classList.contains("hidden");
    drawer.classList.toggle("hidden", !willOpen);
    btn?.classList.toggle("active", willOpen);
    btn?.setAttribute("aria-expanded", String(willOpen));
  });

  $("#btnToggleVocabType")?.addEventListener("click", () => {
    vocabTypeFoldOpen = !vocabTypeFoldOpen;
    updateVocabFoldUi();
  });
  $("#vocabSearchInput")?.addEventListener("input", (e) => {
    vocabSearchQuery = e.target.value || "";
    updateVocabFoldUi();
    const display = buildVocabDisplayData();
    const badge = $("#vocabCountBadge");
    if (badge) badge.textContent = `${display.items.length}${display.unitLabel}`;
    renderVocabList(display);
    updateRedSheetClasses();
  });
  $("#btnClearVocabSearch")?.addEventListener("click", () => {
    vocabSearchQuery = "";
    const inp = $("#vocabSearchInput");
    if (inp) inp.value = "";
    renderVocabView();
  });
  $$("#vocabTypeChips .vtype-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      vocabContentType = chip.dataset.vtype || "main";
      renderVocabView();
    });
  });

  $("#btnToggleVocabListen")?.addEventListener("click", () => {
    vocabListenFoldOpen = !vocabListenFoldOpen;
    updateVocabFoldUi();
  });
  $("#vocabListenSpeed")?.addEventListener("change", updateVocabFoldUi);
  $("#vocabListenInterval")?.addEventListener("change", updateVocabFoldUi);

  $("#btnStartVocabListen")?.addEventListener("click", () => {
    const speed = Number($("#vocabListenSpeed")?.value || 1.0);
    const intervalMs = Number($("#vocabListenInterval")?.value || 1400);
    startListenOverlay(buildVocabListenQueue(), speed, intervalMs, true);
  });

  // 赤シート切替バー
  $("#toggleRedEn")?.addEventListener("click", () => {
    redEnActive = !redEnActive;
    updateRedSheetClasses();
  });
  $("#toggleRedJa")?.addEventListener("click", () => {
    redJaActive = !redJaActive;
    updateRedSheetClasses();
  });

  // 全画面聞き流しオーバーレイ
  $("#btnExitListen")?.addEventListener("click", closeListenOverlay);
  $("#btnListenPlayPause")?.addEventListener("click", () => {
    listenState.playing = !listenState.playing;
    if (!listenState.playing && "speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    renderListenStep(listenState.playing);
  });
  $("#btnListenPrev")?.addEventListener("click", () => {
    if (!listenState.queue.length) return;
    listenState.index = (listenState.index - 1 + listenState.queue.length) % listenState.queue.length;
    renderListenStep(listenState.playing);
  });
  $("#btnListenNext")?.addEventListener("click", () => {
    if (!listenState.queue.length) return;
    listenState.index = (listenState.index + 1) % listenState.queue.length;
    renderListenStep(listenState.playing);
  });
  $("#btnListenSpeedQuick")?.addEventListener("click", () => {
    const speeds = [0.8, 1.0, 1.2];
    const curIdx = speeds.findIndex((s) => Math.abs(s - listenState.speed) < 0.05);
    listenState.speed = speeds[(curIdx + 1) % speeds.length];
    const speedBtn = $("#btnListenSpeedQuick");
    if (speedBtn) speedBtn.textContent = `速度: ${listenState.speed.toFixed(1)}x`;
  });
  $("#btnListenLoopQuick")?.addEventListener("click", () => {
    listenState.loop = !listenState.loop;
    const loopBtn = $("#btnListenLoopQuick");
    if (loopBtn) loopBtn.textContent = `リピート: ${listenState.loop ? "ON" : "OFF"}`;
  });
  $$("[data-listen-rate]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const item = listenState.queue[listenState.index];
      if (!item) return;
      const newLv = Number(btn.dataset.listenRate);
      if (item._derivKey) {
        setDerivLevel(item._derivKey, newLv);
      } else if (item._exKey) {
        setExampleLevel(item._exKey, newLv);
      } else {
        setWordLevel(item.no, newLv);
      }
      // 再生中タイマーや音声は一切止めず、選択表示のみ更新してそのまま自動で次へ進める
      $$("[data-listen-rate]").forEach((b) => {
        b.classList.toggle("selected", Number(b.dataset.listenRate) === newLv);
      });
    });
  });

  // 学習画面モード選択・マルチ選択チップ・開始
  const adjustStudyRangeIfUntouched = (needs296Range) => {
    const minEl = $("#studyMin");
    const maxEl = $("#studyMax");
    if (minEl && maxEl && !minEl.dataset.touched && !maxEl.dataset.touched) {
      if (needs296Range && Number(maxEl.value) < 296) {
        minEl.value = "296";
        maxEl.value = "400";
      } else if (!needs296Range) {
        minEl.value = String(prefs.goalMin || 1);
        maxEl.value = String(prefs.goalMax || 100);
      }
    }
  };
  $("#studyMin")?.addEventListener("input", (e) => { e.target.dataset.touched = "1"; });
  $("#studyMax")?.addEventListener("input", (e) => { e.target.dataset.touched = "1"; });
  $("#fcFormatSelect")?.addEventListener("change", () => {
    adjustStudyRangeIfUntouched($("#fcFormatSelect")?.value === "example");
  });
  $("#quizFormatSelect")?.addEventListener("change", () => {
    updateQuizFirstCharVisibility();
    const v = $("#quizFormatSelect")?.value || "";
    adjustStudyRangeIfUntouched(v === "example-type");
  });
  $("#paperFormatSelect")?.addEventListener("change", () => {
    const v = $("#paperFormatSelect")?.value || "";
    adjustStudyRangeIfUntouched(v === "example");
  });
  $$("[data-pick-mode]").forEach((card) => {
    card.addEventListener("click", () => openStudySetupForMode(card.dataset.pickMode));
  });
  $$("#studyLevelChips [data-study-lv]").forEach((btn) => {
    btn.addEventListener("click", () => toggleStudyLevelChip(btn.dataset.studyLv));
  });
  $("#btnStartStudy")?.addEventListener("click", startSelectedStudyMode);

  // スペル入力専用キーボード＆物理キー対応
  $$("#qSpellKeyboard [data-key]").forEach((keyBtn) => {
    keyBtn.addEventListener("click", () => handleSpellKeyInput(keyBtn.dataset.key));
  });
  $("#qSpellCursorLeft")?.addEventListener("click", () => moveSpellCursor(-1));
  $("#qSpellCursorRight")?.addEventListener("click", () => moveSpellCursor(1));
  $("#qSpellBackBtn")?.addEventListener("click", handleSpellBackspace);
  $("#qSpellClearBtn")?.addEventListener("click", handleSpellClear);
  $("#qSpellSubmitBtn")?.addEventListener("click", () => evaluateSpellSubmission());
  $("#qSpellNextBtn")?.addEventListener("click", advanceSpellQuestion);
  $("#qSpellAudio")?.addEventListener("click", () => {
    const item = quizQueue[quizIndex];
    if (item) speakEnglish(spellAudioTargetWord || item.word);
  });

  $$("[data-toggle-kbd]").forEach((btn) => {
    btn.addEventListener("click", () => {
      prefs.hideOnScreenKeyboard = !prefs.hideOnScreenKeyboard;
      saveLocalPrefs();
      applyPrefsToDom();
    });
  });

  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (document.activeElement?.tagName || "").toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    // 1) 確認テストのタイピング入力中
    if (activeTab === "study" && !$("#quizStage")?.classList.contains("hidden") && !$("#quizSpellBox")?.classList.contains("hidden")) {
      if (/^[a-zA-Z ]$/.test(e.key) && !spellJudged) {
        e.preventDefault();
        handleSpellKeyInput(e.key);
      } else if (e.key === "ArrowLeft" && !spellJudged) {
        e.preventDefault();
        moveSpellCursor(-1);
      } else if (e.key === "ArrowRight" && !spellJudged) {
        e.preventDefault();
        moveSpellCursor(1);
      } else if (e.key === "Backspace" && !spellJudged) {
        e.preventDefault();
        handleSpellBackspace();
      } else if (e.key === "Delete" && !spellJudged) {
        e.preventDefault();
        handleSpellDelete();
      } else if (e.key === "Escape" && !spellJudged) {
        e.preventDefault();
        handleSpellClear();
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (!spellJudged) evaluateSpellSubmission();
        else advanceSpellQuestion();
      }
      return;
    }

    // 2) 確認テスト（英単語→日本語：自己採点）
    if (activeTab === "study" && !$("#quizStage")?.classList.contains("hidden") && !$("#quizSingleBox")?.classList.contains("hidden")) {
      const answerHidden = $("#qSingleAnswerArea")?.classList.contains("hidden");
      if ((e.key === " " || e.key === "Enter") && answerHidden) {
        e.preventDefault();
        $("#qBtnReveal")?.click();
      } else if (!answerHidden && !singleJudged) {
        if (e.key === "1" || e.key === "x" || e.key === "X") {
          e.preventDefault();
          $("#qBtnWrong")?.click();
        } else if (e.key === "2" || e.key === "o" || e.key === "O") {
          e.preventDefault();
          $("#qBtnCorrect")?.click();
        }
      } else if (singleJudged && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        $("#qSingleNextBtn")?.click();
      }
      return;
    }

    // 3) フラッシュカード学習中
    if (activeTab === "study" && !$("#flashcardStage")?.classList.contains("hidden")) {
      if (e.key === " ") {
        e.preventDefault();
        if (!fcFlipped) {
          fcFlipped = true;
          renderFlashcard(true);
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (!fcFlipped) {
          fcFlipped = true;
          renderFlashcard(true);
        } else {
          advanceFlashcardNext();
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        $("#fcPrevBtn")?.click();
      } else if (e.key === "ArrowRight" && fcFlipped) {
        e.preventDefault();
        advanceFlashcardNext();
      } else if ((e.key === "1" || e.key === "2" || e.key === "3") && fcFlipped) {
        e.preventDefault();
        $(`#fcBack [data-rate="${e.key}"]`)?.click();
      } else if (e.key === "a" || e.key === "A") {
        e.preventDefault();
        const item = fcQueue[fcIndex];
        if (item) speakEnglish(fcFlipped ? getFlashcardBackAudioText(item) : getFlashcardFrontAudioText(item));
      }
      return;
    }

    // 4) リアルタイム対戦のタイピング入力中
    if (activeTab === "battle" && !$("#battlePlayStage")?.classList.contains("hidden")) {
      if (/^[a-zA-Z ]$/.test(e.key) && !battleSession.answeredCurrent) {
        e.preventDefault();
        handleBattleKeyInput(e.key);
      } else if (e.key === "ArrowLeft" && !battleSession.answeredCurrent) {
        e.preventDefault();
        moveBattleSpellCursor(-1);
      } else if (e.key === "ArrowRight" && !battleSession.answeredCurrent) {
        e.preventDefault();
        moveBattleSpellCursor(1);
      } else if (e.key === "Backspace" && !battleSession.answeredCurrent) {
        e.preventDefault();
        handleBattleBackspace();
      } else if (e.key === "Delete" && !battleSession.answeredCurrent) {
        e.preventDefault();
        handleBattleDelete();
      } else if (e.key === "Escape" && !battleSession.answeredCurrent) {
        e.preventDefault();
        handleBattleClear();
      } else if (e.key === "Enter" && !battleSession.answeredCurrent) {
        e.preventDefault();
        submitBattleSpelling(false);
      }
    }
  });

  // フラッシュカード操作（タップでめくる・裏面確認後に次へ・スワイプ対応）
  $("#btnExitFc")?.addEventListener("click", exitStudyStages);

  let fcTouchStartX = 0;
  let fcTouchStartY = 0;
  let fcSwipeHandled = false;

  const fcBoxEl = $("#flashcardBox");
  fcBoxEl?.addEventListener("touchstart", (e) => {
    const t = e.changedTouches?.[0];
    if (!t) return;
    fcTouchStartX = t.clientX;
    fcTouchStartY = t.clientY;
    fcSwipeHandled = false;
  }, { passive: true });

  fcBoxEl?.addEventListener("touchend", (e) => {
    const t = e.changedTouches?.[0];
    if (!t) return;
    const dx = t.clientX - fcTouchStartX;
    const dy = t.clientY - fcTouchStartY;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      fcSwipeHandled = true;
      if (dx < 0) {
        advanceFlashcardNext();
      } else if (fcIndex > 0) {
        fcIndex--;
        fcFlipped = false;
        renderFlashcard(true);
      }
    }
  });

  let fcMouseDownX = null;
  let fcMouseDownY = null;
  fcBoxEl?.addEventListener("mousedown", (e) => {
    fcMouseDownX = e.clientX;
    fcMouseDownY = e.clientY;
    fcSwipeHandled = false;
  });
  fcBoxEl?.addEventListener("mouseup", (e) => {
    if (fcMouseDownX === null) return;
    const dx = e.clientX - fcMouseDownX;
    const dy = e.clientY - fcMouseDownY;
    fcMouseDownX = null;
    fcMouseDownY = null;
    if (Math.abs(dx) >= 56 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      fcSwipeHandled = true;
      if (dx < 0) {
        advanceFlashcardNext();
      } else if (fcIndex > 0) {
        fcIndex--;
        fcFlipped = false;
        renderFlashcard(true);
      }
    }
  });

  fcBoxEl?.addEventListener("click", () => {
    if (fcSwipeHandled) {
      fcSwipeHandled = false;
      return;
    }
    const nextFlip = !fcFlipped;
    fcFlipped = nextFlip;
    // めくった瞬間の自動音声（特に例文穴埋めの全文再生＆日→英の発音）を発火
    renderFlashcard(nextFlip);
  });

  $("#fcFrontAudioBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    const item = fcQueue[fcIndex];
    if (item) speakEnglish(getFlashcardFrontAudioText(item));
  });
  $("#fcAudioBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    const item = fcQueue[fcIndex];
    if (item) speakEnglish(getFlashcardBackAudioText(item));
  });
  $$("#fcBack [data-rate]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const item = fcQueue[fcIndex];
      if (!item) return;
      const lv = Number(btn.dataset.rate);
      const isDerivMode = fcFormat === "deriv-en-ja" || fcFormat === "deriv-ja-en";
      const dKey = isDerivMode ? (item._derivKey || item._deriv?.dKey || "") : "";
      const exKey = fcFormat === "example" ? (item._exKey || item._ex?.exKey || "") : "";
      if (dKey) {
        setDerivLevel(dKey, lv);
      } else if (exKey) {
        setExampleLevel(exKey, lv);
      } else {
        setWordLevel(item.no, lv);
      }
      playUiSound("rate");
      const dotFront = $("#fcDotFront");
      if (dotFront) dotFront.className = `dot lv-${lv}`;
      $$("#fcBack [data-rate]").forEach((b) => {
        b.classList.toggle("selected", Number(b.dataset.rate) === lv);
      });
    });
  });
  $("#fcPrevBtn")?.addEventListener("click", () => {
    if (fcIndex > 0) {
      fcIndex--;
      fcFlipped = false;
      renderFlashcard(true);
    }
  });
  $("#fcNextBtn")?.addEventListener("click", advanceFlashcardNext);

  // 小テスト操作
  $("#btnExitQuiz")?.addEventListener("click", exitStudyStages);
  $("#qSingleAudio")?.addEventListener("click", () => {
    const item = quizQueue[quizIndex];
    if (item) speakEnglish(item.word);
  });
  $("#qBtnReveal")?.addEventListener("click", () => {
    $("#qBtnReveal")?.classList.add("hidden");
    $("#qSingleAnswerArea")?.classList.remove("hidden");
  });
  $("#qBtnWrong")?.addEventListener("click", () => recordSingleQuizJudge(false));
  $("#qBtnCorrect")?.addEventListener("click", () => recordSingleQuizJudge(true));
  $("#qSingleNextBtn")?.addEventListener("click", advanceSingleQuizQuestion);

  $("#qResultRetestBtn")?.addEventListener("click", () => {
    const wrong = shuffleArray(quizQueue.filter((item) => !quizAnswers[getQuizItemKey(item)]?.correct));
    if (!wrong.length) return;
    quizQueue = wrong;
    quizIndex = 0;
    quizAnswers = {};
    quizIsRetest = true;
    openQuizStage();
  });
  $("#qResultRetryBtn")?.addEventListener("click", exitStudyStages);

  // 筆記テスト操作
  $("#btnStartPaperActual")?.addEventListener("click", () => openPaperStage(paperConfiguredTimerSec));
  $("#btnExitPaper")?.addEventListener("click", exitStudyStages);
  $("#btnPaperRevealAnswers")?.addEventListener("click", revealPaperAnswers);
  $("#btnPaperAllCorrect")?.addEventListener("click", () => {
    paperQueue.forEach((item) => { paperMarks[getPaperItemKey(item)] = true; });
    renderPaperSheet();
  });
  $("#btnPaperFinishScore")?.addEventListener("click", finishPaperScoring);
  $("#btnPaperRetestWrong")?.addEventListener("click", () => {
    const wrong = shuffleArray(paperQueue.filter((item) => paperMarks[getPaperItemKey(item)] !== true));
    if (!wrong.length) return;
    paperQueue = wrong;
    paperConfiguredTimerSec = Number($("#paperTimerSelect")?.value || 0);
    openPaperReadyScreen();
  });
  $("#btnPaperBackSetup")?.addEventListener("click", exitStudyStages);

  // フレンドタブ（選択カード → 対戦／フレンド一覧）
  $$("[data-pick-battle]").forEach((card) => {
    card.addEventListener("click", () => openBattleSubPanel(card.dataset.pickBattle));
  });

  $("#battleMin")?.addEventListener("input", (e) => { e.target.dataset.touched = "1"; });
  $("#battleMax")?.addEventListener("input", (e) => { e.target.dataset.touched = "1"; });
  $("#battleFormat")?.addEventListener("change", () => {
    const fmt = $("#battleFormat")?.value || "ja-en";
    const minEl = $("#battleMin");
    const maxEl = $("#battleMax");
    if (minEl && maxEl && !minEl.dataset.touched && !maxEl.dataset.touched) {
      if (fmt === "example" && Number(maxEl.value) < 296) {
        minEl.value = "296";
        maxEl.value = "400";
      } else if (fmt !== "example") {
        minEl.value = String(prefs.goalMin || 1);
        maxEl.value = String(prefs.goalMax || 100);
      }
    }
  });
  $("#btnBattleOpenAuth")?.addEventListener("click", () => {
    updateAuthGateOnlineState();
    if ($("#authGateError")) $("#authGateError").textContent = "";
    $("#authGate")?.classList.remove("hidden");
  });

  $("#btnCreateRoom")?.addEventListener("click", createBattleRoomAction);
  $("#btnJoinRoom")?.addEventListener("click", () => joinBattleRoomAction());
  $("#btnAcceptBattleInvite")?.addEventListener("click", acceptBattleInviteAction);
  $("#btnDismissBattleInvite")?.addEventListener("click", dismissBattleInviteAction);
  $("#btnLeaveRoom")?.addEventListener("click", leaveBattleRoom);
  $("#btnExitBattlePlay")?.addEventListener("click", leaveBattleRoom);
  $("#btnBattleBackLobby")?.addEventListener("click", leaveBattleRoom);
  $("#btnStartBattleMatch")?.addEventListener("click", hostStartBattleMatch);

  // 対戦用スペリングキーボード操作
  $$("#battleSpellKeyboard [data-bkey]").forEach((keyBtn) => {
    keyBtn.addEventListener("click", () => handleBattleKeyInput(keyBtn.dataset.bkey));
  });
  $("#battleSpellCursorLeft")?.addEventListener("click", () => moveBattleSpellCursor(-1));
  $("#battleSpellCursorRight")?.addEventListener("click", () => moveBattleSpellCursor(1));
  $("#battleSpellBackBtn")?.addEventListener("click", handleBattleBackspace);
  $("#battleSpellClearBtn")?.addEventListener("click", handleBattleClear);
  $("#battleSpellSubmitBtn")?.addEventListener("click", () => submitBattleSpelling(false));

  $("#btnCopyRoomCode")?.addEventListener("click", async () => {
    if (!battleSession.roomCode) return;
    try {
      await navigator.clipboard.writeText(battleSession.roomCode);
      showToast("合言葉をコピーしました");
    } catch (_) {
      showToast(`合言葉: ${battleSession.roomCode}`);
    }
  });

  $("#btnSendFriendReq")?.addEventListener("click", sendFriendRequestAction);
  $("#btnCopyMyFriendId")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(state.friendId);
      showToast("フレンドIDをコピーしました");
    } catch (_) {
      showToast(`フレンドID: ${state.friendId}`);
    }
  });
  $("#btnRefreshFriends")?.addEventListener("click", async () => {
    await checkOutgoingFriendApprovals();
    renderFriendsList();
    showToast("フレンド一覧を更新しました");
  });
  $("#btnCloseFriendModal")?.addEventListener("click", () => {
    $("#friendDetailModal")?.classList.add("hidden");
  });
  $("#btnRemoveFriend")?.addEventListener("click", async () => {
    if (!selectedFriend) return;
    state.friends = (state.friends || []).filter((f) => f.friendId !== selectedFriend.friendId && f.uid !== selectedFriend.uid);
    if (selectedFriend.uid) {
      state.friendUids = (state.friendUids || []).filter((u) => u !== selectedFriend.uid);
    }
    saveLocalState(true);
    await pushCloudStateNow();
    $("#friendDetailModal")?.classList.add("hidden");
    renderFriendsList();
    showToast("フレンドを解除しました");
  });

  // 設定画面＆ネットワーク復帰時の自動同期
  $("#btnManualSync")?.addEventListener("click", async () => {
    if (navigator.onLine === false) {
      showToast("オフラインのため同期できません");
      return;
    }
    await startBackgroundFirebaseSync();
    if (!firebaseReady || !currentUser) {
      showToast("クラウド同期にはログインが必要です");
      return;
    }
    const ok = await syncBidirectionalNow();
    showToast(ok ? "クラウドと双方向同期しました" : "同期に失敗しました（通信状態をご確認ください）");
  });

  window.addEventListener("online", async () => {
    updateAuthGateOnlineState();
    await startBackgroundFirebaseSync();
    if (firebaseReady && currentUser) syncBidirectionalNow();
  });
  window.addEventListener("offline", () => {
    updateAuthGateOnlineState();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && navigator.onLine !== false && firebaseReady && currentUser) {
      syncBidirectionalNow();
    }
  });

  $("#btnOpenRecoveryModal")?.addEventListener("click", () => {
    if (!currentUser) {
      showToast("先にログインしてください");
      return;
    }
    $("#recoveryModalError").textContent = "";
    $("#recoveryPromptModal")?.classList.remove("hidden");
  });

  $("#btnUpdateDisplayName")?.addEventListener("click", async () => {
    const val = ($("#setDisplayNameInput")?.value || "").trim();
    if (!val || val.length > 16) {
      showToast("ニックネームは1〜16文字で入力してください");
      return;
    }
    state.nickname = val;
    saveLocalState(true);
    if (firebaseReady && auth?.currentUser) {
      try { await updateProfile(auth.currentUser, { displayName: val }); } catch (_) {}
    }
    renderAll();
    showToast("ニックネームを保存しました");
  });

  $("#btnLogout")?.addEventListener("click", async () => {
    if (firebaseReady && auth && currentUser) {
      await signOut(auth);
      currentUser = null;
      state = structuredClone(DEFAULT_STATE);
      state.friendId = ensureFriendId("");
      try { localStorage.removeItem(STORAGE_KEYS.GUEST_MODE); } catch (_) {}
      saveLocalState(false);
      updateSyncUi();
      renderAll();
      showToast("ログアウトしました");
    } else {
      updateAuthGateOnlineState();
      if ($("#authGateError")) $("#authGateError").textContent = "";
      $("#authGate")?.classList.remove("hidden");
    }
  });

  $("#setVoiceAccent")?.addEventListener("change", (e) => {
    prefs.voiceAccent = e.target.value;
    saveLocalPrefs();
  });
  $("#setAutoAudio")?.addEventListener("change", (e) => {
    prefs.autoAudio = Boolean(e.target.checked);
    saveLocalPrefs();
  });
  $("#setKeepPosOnRed")?.addEventListener("change", (e) => {
    prefs.keepPosOnRed = Boolean(e.target.checked);
    saveLocalPrefs();
    updateRedSheetClasses();
  });
  $("#setFontSize")?.addEventListener("change", (e) => {
    prefs.fontSize = e.target.value;
    saveLocalPrefs();
    applyPrefsToDom();
  });
  $("#setFontFamily")?.addEventListener("change", (e) => {
    prefs.fontFamily = e.target.value;
    saveLocalPrefs();
    applyPrefsToDom();
  });
  $("#setTheme")?.addEventListener("change", (e) => {
    prefs.theme = e.target.value;
    saveLocalPrefs();
    applyPrefsToDom();
  });

  // CSV手動読込（単語・例文・派生語をヘッダーで自動判別）
  $("#csvFileInput")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const rows = parseCsvRows(text);
      if (!rows.length) {
        showToast("有効なCSVデータが見つかりませんでした");
        return;
      }
      const sample = rows[0] || {};
      if ("派生語" in sample || "derivative" in sample) {
        buildDerivativesMap(rows);
        try { localStorage.setItem(STORAGE_KEYS.CACHE_DERIVATIVES, text); } catch (_) {}
        renderAll();
        showToast(`派生語データ（${rows.length} 件）を読み込みました`);
        return;
      }
      if ("例文" in sample || "example_en" in sample) {
        buildExamplesMap(rows);
        try { localStorage.setItem(STORAGE_KEYS.CACHE_EXAMPLES, text); } catch (_) {}
        renderAll();
        showToast(`例文データ（${rows.length} 件）を読み込みました`);
        return;
      }
      const parsed = normalizeWords(rows);
      if (!parsed.length) {
        showToast("有効な単語データが見つかりませんでした");
        return;
      }
      wordsData = parsed;
      syncMaxRangeInputs();
      try { localStorage.setItem(STORAGE_KEYS.CACHE_WORDS, text); } catch (_) {}
      renderAll();
      showToast(`${parsed.length} 語のデータを読み込みました`);
    } catch (_) {
      showToast("CSVの読み込みに失敗しました");
    }
  });

  // フィードバック送信
  $("#btnSendFeedback")?.addEventListener("click", async () => {
    const category = $("#fbCategory")?.value || "other";
    const wordNo = ($("#fbWordNo")?.value || "").trim();
    const message = ($("#fbMessage")?.value || "").trim();
    if (!message) {
      showToast("内容を入力してください");
      return;
    }
    if (firebaseReady && db) {
      try {
        await addDoc(collection(db, "feedback"), {
          category,
          wordNo,
          message,
          uid: currentUser?.uid || "guest",
          createdAt: serverTimestamp()
        });
      } catch (_) {}
    }
    if ($("#fbWordNo")) $("#fbWordNo").value = "";
    if ($("#fbMessage")) $("#fbMessage").value = "";
    showToast("フィードバックを送信しました。ありがとうございます！");
  });
}

/* =========================================================
   初期化エントリーポイント（0ms即起動 ＆ 非同期バックグラウンド同期）
   ========================================================= */
let splashReadyToEnter = false;

function updateSplashReadyLabel() {
  if (!splashReadyToEnter) return;
  const statusEl = $("#splashStatus");
  if (statusEl) {
    statusEl.textContent = wordsData.length > 0
      ? `準備完了（全 ${wordsData.length.toLocaleString()} 語）`
      : "準備完了";
  }
  $("#splashSpinner")?.classList.add("hidden");
  $("#btnSplashStart")?.classList.remove("hidden");
}

function initApp() {
  // 1. アプリ起動（0ms）：localStorage から設定・ユーザー情報・学習データ（levels/ratings）・キャッシュ済みCSVを同期読み込み
  loadLocalPrefs();
  loadLocalState();
  loadCachedVocabularySync();

  if ($("#quizShowFirstSelect")) {
    $("#quizShowFirstSelect").value = prefs.showFirstChar === false ? "hide" : "show";
  }

  document.body.setAttribute("data-tab", activeTab || "home");
  renderWhatsNewContent();
  bindEvents();
  syncBookFeatureVisibility();
  updateBackButtonVisibility();
  updateAuthGateOnlineState();
  renderAll();

  // 2. ネットワーク通信は一切待たず、0.35秒だけスピナー演出を見せてから「タップしてはじめる」を表示
  $("#authGate")?.classList.add("hidden");
  setTimeout(() => {
    splashReadyToEnter = true;
    updateSplashReadyLabel();
  }, 350);

  // 3. ローカルCSVの最新化（非同期・UI非ブロック）
  loadVocabularyData()
    .then(() => {
      updateSplashReadyLabel();
      renderAll();
    })
    .catch(() => {});

  // 4. バックグラウンド同期（オンライン時のみ・失敗してもエラー画面を出さず静かに終了）
  if (navigator.onLine !== false) {
    startBackgroundFirebaseSync();
  }
}

if ("serviceWorker" in navigator) {
  let swReloading = false;
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || swReloading) return;
    swReloading = true;
    window.location.reload();
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js", { updateViaCache: "none" })
      .then((reg) => {
        if (navigator.onLine !== false) {
          reg.update().catch(() => {});
        }
      })
      .catch((err) => {
        console.warn("SW registration skipped:", err);
      });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
