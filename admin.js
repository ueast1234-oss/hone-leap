/* =========================================================
   HONE Admin Console Script (admin.js)
   Firebase JS SDK v10.12.2 + 既存 firebase-config.js 使用
   ========================================================= */

import { firebaseConfig } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================
// 【重要】管理者アカウントの Firebase UID をここに設定してください
// ログイン後に表示される「アクセス拒否」画面から自分の UID をコピーできます。
// =========================================================
const ADMIN_UIDS = ["OVrVB4SVCgNFOye83bceZqGtUqo1"];

const SYNTHETIC_EMAIL_DOMAIN = "hone.local";
const STALE_ROOM_MS = 2 * 60 * 60 * 1000; // 2時間

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

let currentAdminUser = null;
let allUsersCache = [];
let allRoomsCache = [];
let allReportsCache = [];
let currentReportFilter = "open";
let loadedConfigMaintenanceWasOn = false;

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toMillis(val) {
  if (!val) return 0;
  if (typeof val === "number") return val;
  if (typeof val.toMillis === "function") return val.toMillis();
  if (typeof val.seconds === "number") return val.seconds * 1000;
  return 0;
}

function formatDateTime(ms) {
  if (!ms) return "—";
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${y}/${m}/${day} ${hh}:${mm}`;
}

function formatRelativeAge(ms) {
  if (!ms) return "不明";
  const diffMin = Math.max(0, Math.floor((Date.now() - ms) / 60000));
  if (diffMin < 1) return "たった今";
  if (diffMin < 60) return `${diffMin}分前`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}時間前`;
  return `${Math.floor(diffH / 24)}日前`;
}

let toastTimer = null;
function showToast(msg) {
  const el = $("#adminToast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 2800);
}

function showGateView(name) {
  $("#adminLoading")?.classList.toggle("hidden", name !== "loading");
  $("#adminLoginView")?.classList.toggle("hidden", name !== "login");
  $("#adminDeniedView")?.classList.toggle("hidden", name !== "denied");
  $("#adminApp")?.classList.toggle("hidden", name !== "app");
}

function isAdminUser(user) {
  return Boolean(user && ADMIN_UIDS.includes(user.uid));
}

/* =========================================================
   認証ゲート（未ログイン or 非管理者では管理データに一切アクセスしない）
   ========================================================= */
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    currentAdminUser = null;
    showGateView("login");
    return;
  }

  if (!isAdminUser(user)) {
    currentAdminUser = null;
    if ($("#deniedUidText")) $("#deniedUidText").textContent = user.uid;
    showGateView("denied");
    return;
  }

  currentAdminUser = user;
  if ($("#adminUserLabel")) {
    $("#adminUserLabel").textContent = `管理者: ${user.email || user.uid}`;
  }
  showGateView("app");
  await refreshAllData();
});

async function resolveEmailForLogin(rawInput) {
  const input = String(rawInput || "").trim();
  if (input.includes("@")) return input;
  const key = input.toLowerCase();
  try {
    const snap = await getDoc(doc(db, "usernames", key));
    if (snap.exists() && snap.data()?.email) {
      return snap.data().email;
    }
  } catch (_) {}
  return `${key}@${SYNTHETIC_EMAIL_DOMAIN}`;
}

$("#adminLoginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const errEl = $("#adminLoginError");
  const btn = $("#btnAdminLogin");
  const idVal = $("#adminLoginId")?.value?.trim() || "";
  const pwVal = $("#adminLoginPw")?.value || "";
  if (errEl) errEl.textContent = "";
  if (!idVal || !pwVal) return;

  if (btn) btn.disabled = true;
  try {
    const email = await resolveEmailForLogin(idVal);
    await signInWithEmailAndPassword(auth, email, pwVal);
  } catch (err) {
    if (errEl) {
      errEl.textContent = `ログインに失敗しました（${err?.code || "認証エラー"}）`;
    }
  } finally {
    if (btn) btn.disabled = false;
  }
});

$("#btnCopyDeniedUid")?.addEventListener("click", async () => {
  const uid = $("#deniedUidText")?.textContent || "";
  if (!uid || uid === "---") return;
  try {
    await navigator.clipboard.writeText(uid);
    $("#btnCopyDeniedUid").textContent = "コピーしました";
    setTimeout(() => {
      if ($("#btnCopyDeniedUid")) $("#btnCopyDeniedUid").textContent = "UIDをコピー";
    }, 1800);
  } catch (_) {
    window.prompt("UIDをコピーしてください:", uid);
  }
});

async function handleLogout() {
  try {
    await signOut(auth);
  } catch (_) {}
}
$("#btnDeniedLogout")?.addEventListener("click", handleLogout);
$("#btnAdminLogout")?.addEventListener("click", handleLogout);

/* =========================================================
   タブ切り替え
   ========================================================= */
$$(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    $$(".tab-btn").forEach((b) => {
      const active = b.dataset.tab === tab;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    $$(".admin-panel").forEach((panel) => {
      panel.classList.toggle("hidden", panel.id !== `panel-${tab}`);
      panel.classList.toggle("active", panel.id === `panel-${tab}`);
    });
  });
});

/* =========================================================
   全データ読み込み
   ========================================================= */
async function refreshAllData() {
  if (!isAdminUser(currentAdminUser)) return;
  const btn = $("#btnRefreshAll");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "更新中...";
  }
  try {
    await Promise.all([
      loadUsersAndStats(),
      loadAppConfig(),
      loadBattleRooms(),
      loadReports()
    ]);
    updateDashboardKpis();
  } catch (err) {
    console.error("Admin refresh error:", err);
    showToast("一部データの読み込みに失敗しました（Firestoreルールをご確認ください）");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "再読み込み";
    }
  }
}

$("#btnRefreshAll")?.addEventListener("click", refreshAllData);

/* =========================================================
   1. ダッシュボード & ユーザー一覧
   ========================================================= */
async function loadUsersAndStats() {
  const snap = await getDocs(collection(db, "users"));
  const today = todayKey();
  allUsersCache = snap.docs.map((d) => {
    const data = d.data() || {};
    const studiedTodayCount = data.studiedDate === today
      ? (Array.isArray(data.studiedIdsToday) ? data.studiedIdsToday.length : Number(data.studyLog?.[today] || 0))
      : 0;
    return {
      uid: d.id,
      nickname: data.nickname || data.username || data.displayName || "（未設定）",
      loginId: data.loginId || "—",
      studiedDate: data.studiedDate || "",
      lastStudyDate: data.lastStudyDate || data.studiedDate || "",
      streakDays: Number(data.streakDays || 0),
      todayCount: studiedTodayCount,
      updatedAt: toMillis(data.updatedAt) || toMillis(data.serverUpdatedAt)
    };
  });
  allUsersCache.sort((a, b) => (b.lastStudyDate || "").localeCompare(a.lastStudyDate || "") || b.todayCount - a.todayCount);
  renderUsersTable();
}

function updateDashboardKpis() {
  const today = todayKey();
  const totalUsers = allUsersCache.length;
  const todayLearners = allUsersCache.filter((u) => u.studiedDate === today && u.todayCount > 0).length;
  const activeRooms = allRoomsCache.filter((r) => r.status === "waiting" || r.status === "playing").length;

  if ($("#kpiTotalUsers")) $("#kpiTotalUsers").textContent = String(totalUsers);
  if ($("#kpiTodayUsers")) $("#kpiTodayUsers").textContent = String(todayLearners);
  if ($("#kpiTodayDateLabel")) $("#kpiTodayDateLabel").textContent = `${today} に学習`;
  if ($("#kpiActiveRooms")) $("#kpiActiveRooms").textContent = String(activeRooms);
}

function renderUsersTable() {
  const tbody = $("#usersTableBody");
  const meta = $("#usersCountMeta");
  if (!tbody) return;
  const q = ($("#userSearchInput")?.value || "").trim().toLowerCase();

  const filtered = q
    ? allUsersCache.filter((u) =>
        u.nickname.toLowerCase().includes(q) ||
        u.loginId.toLowerCase().includes(q) ||
        u.uid.toLowerCase().includes(q)
      )
    : allUsersCache;

  if (meta) {
    meta.textContent = `${filtered.length} 件表示（全 ${allUsersCache.length} 件）`;
  }

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-cell">該当するユーザーがいません</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map((u) => `
    <tr>
      <td><strong>${escapeHtml(u.nickname)}</strong></td>
      <td>${escapeHtml(u.loginId)}</td>
      <td>${escapeHtml(u.lastStudyDate || "—")}</td>
      <td class="num">${u.streakDays} 日</td>
      <td class="num">${u.todayCount} 語</td>
    </tr>
  `).join("");
}

$("#userSearchInput")?.addEventListener("input", renderUsersTable);

/* =========================================================
   2. お知らせ・メンテナンス遠隔制御（appConfig/global）
   ========================================================= */
function updateNoticePreview() {
  const box = $("#noticePreviewBox");
  const titleEl = $("#noticePreviewTitle");
  const bodyEl = $("#noticePreviewBody");
  const type = $("#cfgNoticeType")?.value || "info";
  const title = $("#cfgNoticeTitle")?.value?.trim() || "タイトル未入力";
  const body = $("#cfgNoticeBody")?.value?.trim() || "本文未入力";
  if (box) {
    box.classList.toggle("warning", type === "warning");
    box.classList.toggle("info", type !== "warning");
  }
  if (titleEl) titleEl.textContent = title;
  if (bodyEl) bodyEl.textContent = body;
}

["#cfgNoticeType", "#cfgNoticeTitle", "#cfgNoticeBody"].forEach((sel) => {
  $(sel)?.addEventListener("input", updateNoticePreview);
  $(sel)?.addEventListener("change", updateNoticePreview);
});

async function loadAppConfig() {
  try {
    const snap = await getDoc(doc(db, "appConfig", "global"));
    const data = snap.exists() ? snap.data() : {};
    if ($("#cfgNoticeEnabled")) $("#cfgNoticeEnabled").checked = Boolean(data.noticeEnabled);
    if ($("#cfgNoticeType")) $("#cfgNoticeType").value = data.noticeType === "warning" ? "warning" : "info";
    if ($("#cfgNoticeTitle")) $("#cfgNoticeTitle").value = data.noticeTitle || "";
    if ($("#cfgNoticeBody")) $("#cfgNoticeBody").value = data.noticeBody || "";
    if ($("#cfgMaintenanceEnabled")) $("#cfgMaintenanceEnabled").checked = Boolean(data.maintenanceEnabled);
    if ($("#cfgMaintenanceMsg")) $("#cfgMaintenanceMsg").value = data.maintenanceMessage || "";
    loadedConfigMaintenanceWasOn = Boolean(data.maintenanceEnabled);

    const savedMs = toMillis(data.updatedAt) || toMillis(data.updatedAtMs);
    if ($("#cfgLastSavedMeta")) {
      $("#cfgLastSavedMeta").textContent = savedMs ? `最終保存: ${formatDateTime(savedMs)}` : "未保存（初期状態）";
    }
    updateNoticePreview();
  } catch (err) {
    console.warn("Failed to load appConfig/global:", err);
  }
}

$("#configForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!isAdminUser(currentAdminUser)) return;

  const maintenanceOn = Boolean($("#cfgMaintenanceEnabled")?.checked);
  if (maintenanceOn && !loadedConfigMaintenanceWasOn) {
    const ok = window.confirm(
      "メンテナンスモードを ON にします。\nオンライン起動中の全ユーザーにメンテナンス案内が表示されます。よろしいですか？"
    );
    if (!ok) return;
  }

  const btn = $("#btnSaveConfig");
  if (btn) btn.disabled = true;
  try {
    const nowMs = Date.now();
    await setDoc(doc(db, "appConfig", "global"), {
      noticeEnabled: Boolean($("#cfgNoticeEnabled")?.checked),
      noticeType: $("#cfgNoticeType")?.value === "warning" ? "warning" : "info",
      noticeTitle: ($("#cfgNoticeTitle")?.value || "").trim(),
      noticeBody: ($("#cfgNoticeBody")?.value || "").trim(),
      maintenanceEnabled: maintenanceOn,
      maintenanceMessage: ($("#cfgMaintenanceMsg")?.value || "").trim(),
      updatedAtMs: nowMs,
      updatedAt: serverTimestamp(),
      updatedBy: currentAdminUser.uid
    }, { merge: true });

    loadedConfigMaintenanceWasOn = maintenanceOn;
    if ($("#cfgLastSavedMeta")) {
      $("#cfgLastSavedMeta").textContent = `最終保存: ${formatDateTime(nowMs)}`;
    }
    showToast("設定を保存・即時反映しました");
  } catch (err) {
    console.error("Save appConfig failed:", err);
    showToast("保存に失敗しました（権限・ネットワークを確認してください）");
  } finally {
    if (btn) btn.disabled = false;
  }
});

/* =========================================================
   3. リアルタイム対戦ルーム監視・掃除（battleRooms）
   ========================================================= */
async function loadBattleRooms() {
  const snap = await getDocs(collection(db, "battleRooms"));
  allRoomsCache = snap.docs.map((d) => {
    const data = d.data() || {};
    const playersObj = data.players && typeof data.players === "object" ? data.players : {};
    const updatedMs = toMillis(data.updatedAtMs) || toMillis(data.updatedAt) || toMillis(data.createdAt);
    return {
      roomCode: d.id,
      status: data.status || "unknown",
      playerCount: Object.keys(playersObj).length,
      updatedMs
    };
  });
  allRoomsCache.sort((a, b) => b.updatedMs - a.updatedMs);
  renderBattleRoomsTable();
}

function renderBattleRoomsTable() {
  const tbody = $("#roomsTableBody");
  const meta = $("#roomsCountMeta");
  if (!tbody) return;

  const now = Date.now();
  const staleRooms = allRoomsCache.filter((r) => !r.updatedMs || (now - r.updatedMs) >= STALE_ROOM_MS);

  if (meta) {
    meta.textContent = `全 ${allRoomsCache.length} ルーム（2時間以上経過: ${staleRooms.length} 件）`;
  }

  if (!allRoomsCache.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-cell">現在作成されている対戦ルームはありません</td></tr>`;
    return;
  }

  tbody.innerHTML = allRoomsCache.map((r) => {
    const isStale = !r.updatedMs || (now - r.updatedMs) >= STALE_ROOM_MS;
    const statusClass = r.status === "playing"
      ? "status-playing"
      : r.status === "waiting"
        ? "status-waiting"
        : "status-closed";
    return `
      <tr>
        <td><code><strong>${escapeHtml(r.roomCode)}</strong></code></td>
        <td>
          <span class="status-badge ${statusClass}">${escapeHtml(r.status)}</span>
          ${isStale ? `<span class="status-badge status-stale" style="margin-left:4px;">放置</span>` : ""}
        </td>
        <td class="num">${r.playerCount} 人</td>
        <td>${escapeHtml(formatDateTime(r.updatedMs))} <span class="muted-text">(${escapeHtml(formatRelativeAge(r.updatedMs))})</span></td>
        <td class="num">
          <button type="button" class="btn btn-danger btn-sm" data-del-room="${escapeHtml(r.roomCode)}">削除</button>
        </td>
      </tr>
    `;
  }).join("");

  tbody.querySelectorAll("[data-del-room]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const code = btn.dataset.delRoom;
      if (!code) return;
      const ok = window.confirm(`対戦ルーム「${code}」を削除しますか？この操作は取り消せません。`);
      if (!ok) return;
      btn.disabled = true;
      try {
        await deleteDoc(doc(db, "battleRooms", code));
        allRoomsCache = allRoomsCache.filter((r) => r.roomCode !== code);
        renderBattleRoomsTable();
        updateDashboardKpis();
        showToast(`ルーム ${code} を削除しました`);
      } catch (err) {
        console.error("Delete room failed:", err);
        showToast("ルームの削除に失敗しました");
        btn.disabled = false;
      }
    });
  });
}

$("#btnPurgeOldRooms")?.addEventListener("click", async () => {
  if (!isAdminUser(currentAdminUser)) return;
  const now = Date.now();
  const stale = allRoomsCache.filter((r) => !r.updatedMs || (now - r.updatedMs) >= STALE_ROOM_MS);
  if (!stale.length) {
    showToast("2時間以上経過した古いルームはありません");
    return;
  }
  const ok = window.confirm(`2時間以上経過した ${stale.length} 件の対戦ルームを一括削除しますか？\nこの操作は取り消せません。`);
  if (!ok) return;

  const btn = $("#btnPurgeOldRooms");
  if (btn) btn.disabled = true;
  try {
    await Promise.all(stale.map((r) => deleteDoc(doc(db, "battleRooms", r.roomCode))));
    const deletedSet = new Set(stale.map((r) => r.roomCode));
    allRoomsCache = allRoomsCache.filter((r) => !deletedSet.has(r.roomCode));
    renderBattleRoomsTable();
    updateDashboardKpis();
    showToast(`${stale.length} 件の古いルームを削除しました`);
  } catch (err) {
    console.error("Bulk purge failed:", err);
    showToast("一括削除中にエラーが発生しました");
  } finally {
    if (btn) btn.disabled = false;
  }
});

/* =========================================================
   4. 誤字・不具合報告の受信箱（reports）
   ========================================================= */
async function loadReports() {
  const snap = await getDocs(collection(db, "reports"));
  allReportsCache = snap.docs.map((d) => {
    const data = d.data() || {};
    return {
      id: d.id,
      bookTitle: data.bookTitle || data.bookId || "",
      wordNo: data.wordNo != null && data.wordNo !== "" ? String(data.wordNo) : "",
      word: data.word || "",
      message: data.message || "",
      uid: data.uid || "guest",
      nickname: data.nickname || "",
      loginId: data.loginId || "",
      appVersion: data.appVersion || "",
      status: data.status === "resolved" ? "resolved" : "open",
      createdMs: toMillis(data.createdAt) || toMillis(data.createdAtMs)
    };
  });
  allReportsCache.sort((a, b) => b.createdMs - a.createdMs);
  renderReportsList();
}

function renderReportsList() {
  const container = $("#reportsList");
  const meta = $("#reportsCountMeta");
  const badge = $("#openReportsBadge");
  if (!container) return;

  const openCount = allReportsCache.filter((r) => r.status === "open").length;
  if (badge) {
    badge.textContent = String(openCount);
    badge.classList.toggle("hidden", openCount === 0);
  }

  const filtered = currentReportFilter === "all"
    ? allReportsCache
    : allReportsCache.filter((r) => r.status === currentReportFilter);

  if (meta) {
    meta.textContent = `表示: ${filtered.length} 件（未対応 ${openCount} 件 / 全 ${allReportsCache.length} 件）`;
  }

  if (!filtered.length) {
    container.innerHTML = `<p class="empty-cell">該当する報告はありません</p>`;
    return;
  }

  container.innerHTML = filtered.map((r) => {
    const isResolved = r.status === "resolved";
    const targetText = r.wordNo || r.word
      ? `${r.bookTitle ? `[${r.bookTitle}] ` : ""}${r.wordNo ? `No.${r.wordNo} ` : ""}${r.word}`
      : `${r.bookTitle ? `[${r.bookTitle}] ` : ""}アプリ全般・その他`;
    const senderText = r.nickname || r.loginId || r.uid;
    return `
      <article class="report-item">
        <div class="report-top">
          <div class="report-target">
            <span class="status-badge ${isResolved ? "status-resolved" : "status-open"}">${isResolved ? "対応済み" : "未対応"}</span>
            <span>${escapeHtml(targetText)}</span>
          </div>
          <div class="row-actions">
            <button type="button" class="btn btn-sm ${isResolved ? "btn-sub" : "btn-success"}" data-toggle-report="${escapeHtml(r.id)}">
              ${isResolved ? "未対応に戻す" : "対応済みにする"}
            </button>
            <button type="button" class="btn btn-danger btn-sm" data-del-report="${escapeHtml(r.id)}">削除</button>
          </div>
        </div>
        <p class="report-msg">${escapeHtml(r.message)}</p>
        <div class="report-meta">
          <span>送信者: ${escapeHtml(senderText)}（UID: ${escapeHtml(r.uid)}）${r.appVersion ? ` / v${escapeHtml(r.appVersion)}` : ""}</span>
          <span>${escapeHtml(formatDateTime(r.createdMs))}</span>
        </div>
      </article>
    `;
  }).join("");

  container.querySelectorAll("[data-toggle-report]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.toggleReport;
      const item = allReportsCache.find((r) => r.id === id);
      if (!item) return;
      const nextStatus = item.status === "resolved" ? "open" : "resolved";
      btn.disabled = true;
      try {
        await updateDoc(doc(db, "reports", id), {
          status: nextStatus,
          updatedAt: serverTimestamp()
        });
        item.status = nextStatus;
        renderReportsList();
        showToast(nextStatus === "resolved" ? "対応済みに変更しました" : "未対応に戻しました");
      } catch (err) {
        console.error("Update report failed:", err);
        showToast("ステータスの更新に失敗しました");
        btn.disabled = false;
      }
    });
  });

  container.querySelectorAll("[data-del-report]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.delReport;
      if (!id) return;
      const ok = window.confirm("この報告を削除しますか？この操作は取り消せません。");
      if (!ok) return;
      btn.disabled = true;
      try {
        await deleteDoc(doc(db, "reports", id));
        allReportsCache = allReportsCache.filter((r) => r.id !== id);
        renderReportsList();
        showToast("報告を削除しました");
      } catch (err) {
        console.error("Delete report failed:", err);
        showToast("報告の削除に失敗しました");
        btn.disabled = false;
      }
    });
  });
}

$$("[data-report-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentReportFilter = btn.dataset.reportFilter || "open";
    $$("[data-report-filter]").forEach((b) => b.classList.toggle("active", b === btn));
    renderReportsList();
  });
});
