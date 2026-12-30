"use strict";
/* مصروفي — تطبيق ثابت (HTML/CSS/JS) بلا بناء ولا مكتبات. يعمل بالكامل داخل المتصفح بدون إنترنت. */

/* ===================== قواعد المال (منقولة من src/lib/expenses.ts) ===================== */
// عملات دول الخليج: [الاسم المعروض، اسم الخيار، الخانات العشرية]
const CURRENCIES = { QAR: ["ريال", "الريال القطري", 2], SAR: ["ريال", "الريال السعودي", 2], AED: ["درهم", "الدرهم الإماراتي", 2], KWD: ["دينار", "الدينار الكويتي", 3], BHD: ["دينار", "الدينار البحريني", 3], OMR: ["ريال", "الريال العماني", 3] };
let currencyCode = "QAR", CURRENCY, DECIMALS;
function setCurrency(code) { currencyCode = CURRENCIES[code] ? code : "QAR"; [CURRENCY, , DECIMALS] = CURRENCIES[currencyCode]; }
try { setCurrency(localStorage.getItem("masroofi-currency")); } catch { setCurrency("QAR"); }
const OVERALL_BUDGET = "all";
const NEAR_BUDGET_RATIO = 0.8;
const HISTORY_MONTHS = 6;
const ACCOUNT_KINDS = [
  ["cash", "نقدي"], ["bank", "حساب بنكي"], ["debit_card", "بطاقة بنكية"], ["credit_card", "بطاقة ائتمانية"],
  ["wallet", "محفظة إلكترونية"], ["savings", "حساب توفير"], ["other", "حساب آخر"],
];
const KIND_ICONS = { cash: "banknote", bank: "landmark", debit_card: "credit-card", credit_card: "credit-card", wallet: "wallet", savings: "coins" };
/* ===================== الأيقونات (SVG بدل الرموز التعبيرية) ===================== */
const ICON_PATHS = {
  "x": '<path d="M6 6l12 12M18 6 6 18"/>',
  "download": '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
  "upload": '<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M4 21h16"/>',
  "clipboard-paste": '<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M16 5h2a2 2 0 0 1 2 2v14H4V7a2 2 0 0 1 2-2h2"/><path d="M12 11v7m-3-3 3 3 3-3"/>',
  "file-text": '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 13h6M9 17h6"/>',
  "pencil": '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  "grid": '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  "user-round": '<circle cx="12" cy="8" r="4.5"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  "notebook": '<path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z"/><path d="M6 3v18"/><path d="M10 8h5M10 12h5"/>',
  "sliders": '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  "info": '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  "calendar": '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  "plus": '<path d="M12 5v14M5 12h14"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  "chevron-up": '<path d="m6 15 6-6 6 6"/>',
  "chevron-left": '<path d="m15 6-6 6 6 6"/>',
  "book-open": '<path d="M2 5h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 5h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>',
  "ellipsis-vertical": '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
  "ellipsis": '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>', 
  wallet: '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v3"/><path d="M3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/><path d="M21 12h-4a2 2 0 0 0 0 4h4z"/>',
  landmark: '<path d="M3 21h18"/><path d="M5 21V10"/><path d="M10 21V10"/><path d="M14 21V10"/><path d="M19 21V10"/><path d="M2 10l10-7 10 7"/>',
  "chart-pie": '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
  "chart-no-axes-combined": '<path d="M4 20v-5"/><path d="M9 20V9"/><path d="M14 20v-7"/><path d="M19 20V5"/><path d="m3 10 6-6 5 4 7-6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  banknote: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 10v4"/><path d="M18 10v4"/>',
  "credit-card": '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/>',
  coins: '<circle cx="8" cy="8" r="6"/><path d="M18.1 10.1A6 6 0 1 1 10 18"/>',
  "circle-dollar": '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.5-1.5-3-1.5-1.5 0-2.5.8-2.5 2s1 1.8 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.5 0-2.5-.5-3-1.5"/><path d="M12 6v2"/><path d="M12 16v2"/>',
  settings: '<path d="M9.7 2.8 10.4 1h3.2l.7 1.8 1.7.7 1.8-.7 2.3 2.3-.7 1.8.7 1.7 1.8.7v3.2l-1.8.7-.7 1.7.7 1.8-2.3 2.3-1.8-.7-1.7.7-.7 1.8h-3.2l-.7-1.8-1.7-.7-1.8.7-2.3-2.3.7-1.8-.7-1.7-1.8-.7V9.1l1.8-.7.7-1.7-.7-1.8 2.3-2.3 1.8.7z" transform="translate(0 1)"/><circle cx="12" cy="12" r="3.2"/>',
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  utensils: '<path d="M4 3v7a3 3 0 0 0 6 0V3"/><path d="M7 3v18"/><path d="M17 21V3c-2 1-3 4-3 8h3"/>',
  "shopping-basket": '<path d="M3 10h18l-2 9H5z"/><path d="M8 10l3-6"/><path d="M16 10l-3-6"/>',
  bus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16"/><path d="M8 18v3"/><path d="M16 18v3"/><circle cx="8.5" cy="14.5" r=".8"/><circle cx="15.5" cy="14.5" r=".8"/>',
  fuel: '<path d="M3 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M3 21h12"/><path d="M15 9h2a2 2 0 0 1 2 2v6a1 1 0 0 0 2 0V8l-3-3"/><rect x="7" y="7" width="4" height="4"/>',
  "shopping-bag": '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  "heart-pulse": '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A4.5 4.5 0 0 0 12 6a4.5 4.5 0 0 0-10 2.5C2 13 12 20 12 20"/><path d="M3 12h4l2-3 3 6 2-3h7"/>',
  "graduation-cap": '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>',
  "receipt-text": '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6"/><path d="M9 12h6"/><path d="M9 16h4"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a3 3 0 0 1 3-3h15"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a3 3 0 0 1-3 3H3"/>',
  clapperboard: '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 9l2-5h14l2 5"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.5 3.3-5.5 6.5-5.5s5.9 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18.5 14.8c1.6.8 2.7 2.7 3 5.2"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9"/><path d="M12 8v13"/><path d="M12 8C10 4 7 4 7 6s2 2 5 2z"/><path d="M12 8c2-4 5-4 5-2s-2 2-5 2z"/>',
  tag: '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>',
  "trending-up": '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
  "circle-plus": '<circle cx="12" cy="12" r="9"/><path d="M12 8v8"/><path d="M8 12h8"/>',
  arrows: '<path d="M7 7h13l-3-3"/><path d="M17 17H4l3 3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m4.9 19.1 1.4-1.4"/><path d="m17.7 6.3 1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 15h10l1-15"/>',
  "alert-triangle": '<path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  "arrow-down-left": '<path d="M17 7 7 17M7 8v9h9"/>',
  "arrow-up-right": '<path d="M7 17 17 7M8 7h9v9"/>',
  filter: '<path d="M4 6h16M7 12h10m-7 6h4"/>',
  "layers-2": '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  "trending-down": '<path d="m3 7 6 6 4-4 8 8"/><path d="M14 17h7v-7"/>',
  "wallet-cards": '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18M7 15h3"/><path d="M7 5V3h10v2"/>',
  archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M10 13h4"/>',
  "archive-restore": '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M12 13v5m-2-2 2 2 2-2"/>',
};
const icon = (name, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[name] || ICON_PATHS.tag}</svg>`;

const iconFor = (name) => icon(ICON_PATHS[name] ? name : "tag");
const accountKindLabel = (k) => (ACCOUNT_KINDS.find((x) => x[0] === k) || [0, "حساب آخر"])[1];

const round2 = (n) => Math.round(n * 10 ** DECIMALS) / 10 ** DECIMALS;
const pad = (n) => String(n).padStart(2, "0");
const normSearch = (x) => normalizeDigits(String(x)).toLowerCase().replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
function normalizeDigits(v) {
  return String(v).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/[٫,،]/g, ".").replace(/\s/g, "");
}
const formatAmount = (n) => Number(n).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: DECIMALS });
const toDateString = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const currentMonth = (now = new Date()) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
function shiftMonth(month, delta) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}
const monthRange = (month) => ({ start: `${month}-01`, end: `${shiftMonth(month, 1)}-01` });
function daysInMonth(month) { const [y, m] = month.split("-").map(Number); return new Date(y, m, 0).getDate(); }
const monthOf = (date) => date.slice(0, 7);
function parseDate(date) { const [y, m, d] = date.split("-").map(Number); return new Date(y, m - 1, d); }
const LOCALE = "ar-u-nu-latn-ca-gregory";
const monthLabel = (m) => new Intl.DateTimeFormat(LOCALE, { month: "long", year: "numeric" }).format(parseDate(`${m}-01`));
const shortMonthLabel = (m) => new Intl.DateTimeFormat(LOCALE, { month: "short" }).format(parseDate(`${m}-01`));
const dayLabel = (d) => new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long" }).format(parseDate(d));

const totalOf = (rows) => round2(rows.reduce((s, r) => s + r.amount, 0));
const spentOf = (txs) => totalOf(txs.filter((t) => t.kind === "expense"));
const incomeOf = (txs) => totalOf(txs.filter((t) => t.kind === "income"));
const balanceOf = (income, spent) => round2(income - spent);
function totalsByCategory(txs) {
  const map = new Map();
  for (const t of txs) { if (t.kind !== "expense" || !t.category_id) continue; map.set(t.category_id, (map.get(t.category_id) || 0) + t.amount); }
  return [...map.entries()].map(([category, total]) => ({ category, total: round2(total) })).sort((a, b) => b.total - a.total);
}
function groupByDay(txs) {
  const groups = [];
  for (const t of txs) {
    const spent = t.kind === "expense" ? t.amount : 0, last = groups[groups.length - 1];
    if (last && last.date === t.date) { last.items.push(t); last.spent = round2(last.spent + spent); }
    else groups.push({ date: t.date, spent, items: [t] });
  }
  return groups;
}
function quickPicks(expenses, limit = 6) {
  const seen = new Map();
  expenses.forEach((e, index) => {
    if (!e.category_id) return;
    const key = `${e.category_id}|${e.note}|${e.amount}`, f = seen.get(key);
    if (f) f.count += 1; else seen.set(key, { pick: { amount: e.amount, category_id: e.category_id, note: e.note }, count: 1, first: index });
  });
  return [...seen.values()].sort((a, b) => b.count - a.count || a.first - b.first).slice(0, limit).map((s) => s.pick);
}
const defaultChoice = (last, offered) => (offered.find((o) => o.id === last) || offered[0] || {}).id || "";
function budgetStatus(spent, limit) {
  const ratio = limit > 0 ? spent / limit : 0;
  const level = spent > limit ? "over" : ratio >= NEAR_BUDGET_RATIO ? "near" : "ok";
  return { remaining: round2(limit - spent), ratio, level };
}
function budgetAlerts(txs, limits) {
  const alerts = [];
  const check = (key, spent) => {
    const limit = limits[key]; if (limit === undefined) return;
    const { level, remaining } = budgetStatus(spent, limit);
    if (level !== "ok") alerts.push({ key, level, remaining });
  };
  check(OVERALL_BUDGET, spentOf(txs));
  for (const { category, total } of totalsByCategory(txs)) check(category, total);
  return alerts;
}
function budgetAlertText(a, catName) {
  const name = a.key === OVERALL_BUDGET ? "ميزانية الشهر" : `حد «${catName(a.key)}»`;
  return a.level === "over" ? `تجاوزت ${name} بمقدار ${formatAmount(-a.remaining)} ${CURRENCY}` : `اقتربت من ${name}: بقي ${formatAmount(a.remaining)} ${CURRENCY}`;
}
const lastMonths = (month, count) => Array.from({ length: count }, (_, i) => shiftMonth(month, i - count + 1));
function totalsByMonth(rows, months) {
  const map = new Map();
  for (const r of rows) map.set(monthOf(r.date), (map.get(monthOf(r.date)) || 0) + r.amount);
  return months.map((m) => round2(map.get(m) || 0));
}
const changePercent = (cur, prev) => (prev <= 0 ? null : Math.round(((cur - prev) / prev) * 100));
function dailyAverage(total, month, today = new Date()) {
  const days = month === currentMonth(today) ? today.getDate() : daysInMonth(month);
  return round2(total / days);
}

/* التحقق من الإدخال */
function parseAmount(v) {
  const s = normalizeDigits(v); const n = s === "" ? NaN : Number(s);
  if (!Number.isFinite(n)) return { error: "اكتب المبلغ بالأرقام" };
  if (n <= 0) return { error: "المبلغ يجب أن يكون أكبر من صفر" };
  if (n > 9999999) return { error: "المبلغ كبير جداً" };
  const r = round2(n); return r > 0 ? { value: r } : { error: "المبلغ يجب أن يكون أكبر من صفر" };
}
function toTxRow(i) {
  return { kind: i.kind, amount: i.amount, account_id: i.account_id, to_account_id: i.kind === "transfer" ? i.to_account_id : null,
    category_id: i.kind === "transfer" ? null : i.category_id, note: i.note, occurred_on: i.occurred_on,
    ...(i.created_at ? { created_at: i.created_at } : {}) };
}

/* ===================== التخزين المحلي (بدون إنترنت) ===================== */
const DB_KEY = "masroofi_db_v1";
const DEFAULT_CATEGORIES = [
  ["expense", "home", "السكن والإيجار", "home", 1], ["expense", "food", "الطعام والمطاعم", "utensils", 2],
  ["expense", "groceries", "البقالة", "shopping-basket", 3], ["expense", "transport", "المواصلات", "bus", 4],
  ["expense", "fuel", "الوقود", "fuel", 5], ["expense", "shopping", "التسوق", "shopping-bag", 6],
  ["expense", "health", "الصحة", "heart-pulse", 7], ["expense", "education", "التعليم", "graduation-cap", 8],
  ["expense", "bills", "الفواتير", "receipt-text", 9], ["expense", "subscriptions", "الاشتراكات", "repeat", 10],
  ["expense", "fun", "الترفيه", "clapperboard", 11], ["expense", "travel", "السفر", "plane", 12],
  ["expense", "family", "العائلة", "users", 13], ["expense", "gifts", "الهدايا", "gift", 14],
  ["expense", "other", "أخرى", "tag", 15],
  ["income", "salary", "راتب", "banknote", 1], ["income", "bonus", "مكافأة", "award", 2],
  ["income", "overtime", "عمل إضافي", "briefcase", 3], ["income", "profit", "أرباح", "trending-up", 4],
  ["income", "other_income", "دخل آخر", "circle-plus", 5]
];
const uid = () => (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : "id" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
const nowIso = () => new Date().toISOString();
let db = { accounts: [], categories: [], transactions: [], budgets: [], recurring: [] };
const store = (() => { try { return window.localStorage; } catch { return null; } })();
try { const saved = JSON.parse((store && store.getItem(DB_KEY)) || "null"); if (saved && typeof saved === "object") db = Object.assign(db, saved); } catch { try { store.setItem(DB_KEY + "_corrupt", store.getItem(DB_KEY)); } catch {} }
for (const k of ["accounts", "categories", "transactions", "budgets", "recurring"]) if (!Array.isArray(db[k])) db[k] = [];
function dbSave() {
  if (!store) return; // التخزين غير متاح في هذا المتصفح: تبقى البيانات في الذاكرة لهذه الجلسة
  try { store.setItem(DB_KEY, JSON.stringify(db)); }
  catch { throw Object.assign(new Error("storage full"), { status: 507 }); }
}
function seedDefaults() {
  let changed = false;
  if (!db.accounts.length) { db.accounts.push({ id: uid(), name: "نقدي", kind: "cash", opening_balance: 0, archived: false, created_at: nowIso() }); changed = true; }
  if (!db.categories.length) {
    DEFAULT_CATEGORIES.forEach(([kind, slug, name, icon, sort_order]) => db.categories.push({ id: uid(), kind, slug, name, icon, hidden: false, sort_order, created_at: nowIso() }));
    changed = true;
  }
  if (changed) dbSave();
}
function parseQuery(qs) {
  const out = { filters: [], order: null, limit: null };
  for (const part of qs.split("&")) {
    if (!part) continue;
    const i = part.indexOf("=");
    const k = decodeURIComponent(part.slice(0, i)), v = decodeURIComponent(part.slice(i + 1));
    if (k === "select" || k === "on_conflict") continue;
    if (k === "order") { out.order = v.split(",").map((x) => { const [f, d] = x.split("."); return { f, desc: d === "desc" }; }); continue; }
    if (k === "limit") { out.limit = Number(v); continue; }
    const m = v.match(/^(eq|gte|lt|in)\.(.*)$/);
    if (m) out.filters.push({ f: k, op: m[1], v: m[2] });
  }
  return out;
}
function rowMatcher(filters) {
  return (row) => filters.every(({ f, op, v }) => {
    const x = row[f] == null ? "" : String(row[f]);
    if (op === "eq") return x === v;
    if (op === "gte") return x >= v;
    if (op === "lt") return x < v;
    if (op === "in") return v.replace(/^\(|\)$/g, "").split(",").includes(x);
    return true;
  });
}
function sortRows(rows, order) {
  if (!order) return rows;
  return [...rows].sort((a, b) => {
    for (const { f, desc } of order) {
      const x = a[f] ?? "", y = b[f] ?? "";
      if (x < y) return desc ? 1 : -1;
      if (x > y) return desc ? -1 : 1;
    }
    return 0;
  });
}
function localBalance(acc) {
  let b = Number(acc.opening_balance);
  for (const t of db.transactions) {
    const amt = Number(t.amount);
    if (t.account_id === acc.id) b += t.kind === "income" ? amt : -amt;
    if (t.to_account_id === acc.id) b += amt;
  }
  return round2(b);
}
const clone = (v) => JSON.parse(JSON.stringify(v));
// يحاكي واجهة الخادم السابقة بالقيم نفسها، لكن كل شيء يُحفظ في المتصفح.
async function rest(path, { method = "GET", body, headers = {} } = {}) {
  const [table, qs = ""] = path.split("?");
  if (table === "rpc/seed_user_defaults") { seedDefaults(); return null; }
  const q = parseQuery(qs), match = rowMatcher(q.filters);
  if (table === "account_balances") return db.accounts.map((a) => ({ account_id: a.id, balance: localBalance(a) }));
  if (!["accounts", "categories", "transactions", "budgets", "recurring"].includes(table)) throw Object.assign(new Error("unknown table"), { status: 404 });
  const rows = db[table];
  if (method === "GET") {
    let out = sortRows(rows.filter(match), q.order);
    if (q.limit) out = out.slice(0, q.limit);
    if (headers.Range) { const [a, b] = headers.Range.split("-").map(Number); out = out.slice(a, b + 1); }
    return clone(out);
  }
  if (method === "POST") {
    const items = Array.isArray(body) ? body : [body];
    if (table === "budgets") {
      for (const r of items) {
        const hit = rows.find((x) => x.category === r.category);
        if (hit) hit.amount = r.amount; else rows.push({ category: r.category, amount: r.amount });
      }
    } else {
      for (const r of items) {
        const base = table === "accounts" ? { id: uid(), archived: false, opening_balance: 0, created_at: nowIso() }
          : table === "transactions" ? { id: uid(), note: "", to_account_id: null, category_id: null, created_at: nowIso() }
          : table === "recurring" ? { id: uid(), last_logged: null, created_at: nowIso() } : { id: uid() };
        rows.push({ ...base, ...r });
      }
    }
    dbSave(); return null;
  }
  if (method === "PATCH") { rows.filter(match).forEach((r) => Object.assign(r, body)); dbSave(); return null; }
  if (method === "DELETE") { db[table] = rows.filter((r) => !match(r)); dbSave(); return null; }
  throw new Error("unsupported method");
}

/* ===================== البيانات ===================== */
const cache = new Map();
const TX_COLS = "id,kind,amount,account_id,to_account_id,category_id,note,occurred_on,created_at";
const toTx = (r) => ({ id: r.id, kind: r.kind, amount: Number(r.amount), account_id: r.account_id, to_account_id: r.to_account_id, category_id: r.category_id, note: r.note, date: r.occurred_on, created_at: r.created_at, outside_limit: !!r.outside_limit });
const memo = (key, fn) => { if (!cache.has(key)) cache.set(key, fn().catch((e) => { cache.delete(key); throw e; })); return cache.get(key); };
const invalidate = (prefix) => { for (const k of [...cache.keys()]) if (k.startsWith(prefix)) cache.delete(k); };

const dataSetup = () => memo("setup", async () => { await rest("rpc/seed_user_defaults", { method: "POST", body: {} }); return true; });
const dataAccounts = () => memo("accounts", async () => {
  const [accs, bals] = await Promise.all([rest("accounts?select=id,name,kind,opening_balance,archived,created_at&order=created_at,id"), rest("account_balances?select=account_id,balance")]);
  const by = new Map(bals.map((b) => [b.account_id, Number(b.balance ?? 0)]));
  return accs.map((a) => ({ id: a.id, name: a.name, kind: a.kind, opening_balance: Number(a.opening_balance), archived: a.archived, created_at: a.created_at, balance: by.has(a.id) ? by.get(a.id) : Number(a.opening_balance) }));
});
const dataCategories = () => memo("categories", async () => (await rest("categories?select=id,kind,name,icon,hidden&order=sort_order,name")));
const dataMonth = (month) => memo("tx:month:" + month, async () => {
  const { start, end } = monthRange(month);
  return (await rest(`transactions?select=${TX_COLS}&occurred_on=gte.${start}&occurred_on=lt.${end}&order=occurred_on.desc,created_at.desc`)).map(toTx);
});
const dataRecent = () => memo("tx:recent", async () => (await rest(`transactions?select=${TX_COLS}&kind=eq.expense&order=occurred_on.desc,created_at.desc&limit=60`)).map(toTx));
const dataLast7Days = () => memo("tx:last7", async () => {
  const today = new Date(); today.setHours(0,0,0,0);
  const start = new Date(today); start.setDate(start.getDate() - 6);
  const end = new Date(today); end.setDate(end.getDate() + 1);
  return (await rest(`transactions?select=${TX_COLS}&occurred_on=gte.${toDateString(start)}&occurred_on=lt.${toDateString(end)}&order=occurred_on.desc,created_at.desc`)).map(toTx);
});
const dataBudgets = () => memo("budgets", async () => Object.fromEntries((await rest("budgets?select=category,amount")).map((r) => [r.category, Number(r.amount)])));
const dataHistory = (month) => memo("tx:history:" + month, async () => {
  const start = monthRange(lastMonths(month, HISTORY_MONTHS)[0]).start, { end } = monthRange(month), rows = [], PAGE = 1000;
  for (let from = 0; ; from += PAGE) {
    const data = await rest(`transactions?select=kind,amount,category_id,occurred_on&kind=in.(expense,income)&occurred_on=gte.${start}&occurred_on=lt.${end}&order=occurred_on,id`, { headers: { "Range-Unit": "items", Range: `${from}-${from + PAGE - 1}` } });
    for (const r of data) rows.push({ kind: r.kind, amount: Number(r.amount), category_id: r.category_id, date: r.occurred_on });
    if (data.length < PAGE) break;
  }
  return rows;
});
const refreshMoney = () => { invalidate("tx:"); invalidate("accounts"); };

/* ===================== أدوات الواجهة ===================== */
const $ = (sel, el = document) => el.querySelector(sel);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const amt = (v, cls = "") => `<span class="num ${cls}"><span dir="ltr">${formatAmount(v)}</span> <small class="muted">${CURRENCY}</small></span>`;
function toast(msg, kind = "") {
  const el = document.createElement("div"); el.className = "toast " + kind; el.textContent = msg; $("#toasts").appendChild(el);
  setTimeout(() => el.remove(), 3200);
}
// تنبيه منبثق في صفحة العملية: يظهر في المنتصف ويختفي من نفسه
const NOTICES = {
  "اكتب المبلغ بالأرقام": "أدخل المبلغ",
  "اختر الفئة قبل الحفظ": "اختر الفئة",
};
function noticePopup(msg) {
  document.querySelector(".notice-pop")?.remove();
  const el = document.createElement("div"); el.className = "notice-pop"; el.setAttribute("role", "alert");
  el.innerHTML = `<div class="notice-card"><b>${esc(NOTICES[msg] || msg)}</b></div>`;
  document.body.appendChild(el);
  const close = () => { el.classList.add("out"); setTimeout(() => el.remove(), 250); };
  el.onclick = close; setTimeout(close, 2200);
}
function meter(ratio, level, plain) {
  const pct = Math.min(100, Math.max(ratio > 0 ? 3 : 0, Math.round(ratio * 100)));
  return `<div class="meter ${plain ? "plain" : level}"><i style="width:${pct}%"></i></div>`;
}
let sheetCleanup = null;
function openSheet(html, onMount, opts = {}) {
  closeSheet();
  const root = $("#sheet-root");
  root.innerHTML = `<div class="overlay${opts.fullScreen ? " account-detail-overlay" : ""}" id="ov"><div class="sheet ${opts.className || ""}" role="dialog" aria-modal="true"><div class="grab" aria-label="اسحب للأسفل للإغلاق"></div>${opts.noX ? "" : `<button type="button" class="close-btn sheet-x" id="sheet-x" aria-label="إغلاق">${icon("x")}</button>`}${html}</div></div>`;
  const x = $("#sheet-x"); if (x) x.onclick = closeSheet;
  $("#ov").addEventListener("click", (e) => { if (e.target.id === "ov") closeSheet(); });
  // سحب الخط العلوي للأسفل لإغلاق النافذة
  const sheet = $(".sheet", root), grab = $(".grab", root);
  let startY = null, dy = 0, startT = 0;
  grab.onpointerdown = (e) => { startY = e.clientY; dy = 0; startT = Date.now(); grab.setPointerCapture(e.pointerId); sheet.style.transition = "none"; };
  grab.onpointermove = (e) => { if (startY === null) return; dy = Math.max(0, e.clientY - startY); sheet.style.transform = `translateY(${dy}px)`; };
  const endDrag = () => {
    if (startY === null) return; startY = null;
    const fast = dy / Math.max(1, Date.now() - startT) > 0.6;
    sheet.style.transition = "transform .2s ease";
    if (dy > 90 || (fast && dy > 30)) { sheet.style.transform = "translateY(100%)"; setTimeout(closeSheet, 190); }
    else sheet.style.transform = "";
  };
  grab.onpointerup = endDrag; grab.onpointercancel = endDrag;
  if (onMount) onMount(sheet);
}
function closeSheet() { $("#sheet-root").innerHTML = ""; if (sheetCleanup) { sheetCleanup(); sheetCleanup = null; } }
function toggleTheme() {
  const dark = !document.documentElement.classList.contains("dark");
  document.documentElement.classList.toggle("dark", dark);
  try { localStorage.setItem("masroofi-theme", dark ? "dark" : "light"); } catch {}
  const b = $("#theme-btn"); if (b) b.innerHTML = icon(dark ? "sun" : "moon");
}
const LOGO = `<svg viewBox="0 0 512 512" role="img" aria-label="Masroofi"><rect width="512" height="512" rx="120" fill="var(--primary)"/><path d="M140 364 L140 148 L256 308 L372 148 L372 364" fill="none" stroke="#fff" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/><circle cx="256" cy="184" r="27" fill="#f6b94b"/><circle cx="256" cy="184" r="17" fill="none" stroke="#ffd478" stroke-width="4"/></svg>`;

/* ===================== التوجيه ===================== */
function route() {
  const h = location.hash.replace(/^#/, "") || "/app";
  const [path, qs] = h.split("?"); const p = new URLSearchParams(qs || "");
  const m = p.get("month"); return { path, month: m && /^\d{4}-(0[1-9]|1[0-2])$/.test(m) ? m : undefined };
}
const go = (path, month) => { location.hash = "#" + path + (month ? "?month=" + month : ""); };

const PAGE_TITLES = {
  "/accounts": "الحسابات", "/budget": "الميزانية", "/settings": "الإعدادات",
  "/more-profile": "ملفي", "/more-accounts": "الحسابات", "/more-budget": "الميزانية", "/more-categories": "الفئات", "/more-theme": "المظهر",
  "/more-currency": "عملتي", "/more-prefs": "خصّص رئيستك", "/more-backup": "نسخة احتياطية", "/more-restore": "استعادة نسخة",
  "/more-csv": "تصدير العمليات", "/more-reset": "مسح كل البيانات", "/more-data": "بياناتي",
  "/statement": "كشف الحساب", "/report-center": "التقارير",
};
function setTopbar() {
  const bar = $(".topbar"); if (bar) bar.innerHTML = "";
  const shell = $(".shell"); if (shell) shell.classList.remove("has-tb");
}
// شريط اسم الصفحة وأيقونة الإغلاق: جزء من الصفحة نفسها ويثبت أعلى الشاشة عند التمرير
function mountPageBar(view, path) {
  view.insertAdjacentHTML("afterbegin", `<div class="pg-bar"><h1 class="tb-title">${PAGE_TITLES[path]}</h1><button type="button" class="close-btn" id="app-close" aria-label="إغلاق">${icon("x")}</button></div>`);
  $("#app-close", view).onclick = () => go(["/more-backup", "/more-restore", "/more-csv", "/more-reset"].includes(path) ? "/more-data" : path.startsWith("/more-") ? "/more" : ["/statement", "/report-center"].includes(path) ? openedFrom[path] || "/app" : "/app");
}
let renderToken = 0;
let lastRenderPath = null;
try { history.scrollRestoration = "manual"; } catch {}
/** عند فتح صفحة مختلفة تبدأ من أولها؛ إعادة رسم الصفحة نفسها (بعد حفظ أو تبديل) تحفظ موضع التمرير */
function scrollToTopIfNewPage(path) {
  if (lastRenderPath !== path) {
    window.scrollTo(0, 0);
    for (const el of [document.scrollingElement, document.documentElement, document.body, $(".shell"), $("#view")]) if (el) el.scrollTop = 0;
  }
  lastRenderPath = path;
}
// قوائم الاختيار تُنقل خارج #view: داخله يقصّها iOS خلف الشريط السفلي ويتحرك السحب إلى الصفحة
function mountFilterLayer(view) {
  $("#fx-root").replaceChildren();
  const layer = view.querySelector(".fx-layer");
  if (layer) $("#fx-root").appendChild(layer);
}
async function render() {
  const token = ++renderToken;
  const r = route();
  const app = $("#app");
  if (!["/statement", "/report-center"].includes(r.path)) $("#fx-root").replaceChildren();
  if (!$(".shell", app)) {
    app.innerHTML = `<div class="shell"><header class="topbar"></header><main id="view"><div class="loading">جارٍ التحميل…</div></main><nav class="tabs" aria-label="التنقل"><ul id="tabs"></ul></nav></div>`;
  }
  const tabs = [["/app", "الرئيسية", "home"], ["/history", "العمليات", "list"], ["/reports", "التحليل", "chart-no-axes-combined"], ["/more", "المزيد", "ellipsis"]];
  $(".shell").classList.toggle("is-home", !r.path.startsWith("/more") && (r.path === "/app" || !["/accounts", "/reports", "/budget", "/more-budget", "/more-categories", "/history", "/more", "/settings", "/entry"].includes(r.path)));
  $(".shell").classList.toggle("is-operations", r.path === "/history");
  $(".shell").classList.toggle("no-topbar", (["/reports", "/report-center", "/statement", "/more", "/entry"].includes(r.path) || r.path.startsWith("/more-")));
  $(".shell").classList.toggle("is-plain-page", ["/statement", "/report-center"].includes(r.path));
  setTopbar(r.path);
  $("#tabs").innerHTML = tabs.map(([to, l, i]) => `<li><a href="#${to}" ${r.path === to || (to === "/reports" && r.path === "/report-center") || (to === "/more" && r.path.startsWith("/more-")) ? 'aria-current="page"' : ""}><span>${icon(i)}</span>${l}</a></li>`).join("");
  if (r.path === "/customize") { location.replace("#/more-prefs"); return; }
  const view = $("#view");
  try {
    await dataSetup();
    await applyFixedIncome();
    if (r.path === "/entry") { await renderEntry(token); if (token === renderToken) scrollToTopIfNewPage(r.path); return; }
    const html = r.path.startsWith("/more-") ? await viewMoreSub(r.path) : r.path === "/accounts" ? await viewAccounts() : r.path === "/reports" ? await viewReports(r.month) : r.path === "/statement" ? viewStatementPage() : r.path === "/report-center" ? reportPageHtml() : r.path === "/budget" ? await viewBudget("all", r.month) : r.path === "/more-budget" ? await viewBudget("limits") : r.path === "/more-categories" ? await viewBudget("categories") : r.path === "/history" ? await viewOperations() : r.path === "/more" ? viewMore() : r.path === "/settings" ? viewSettings() : await viewHome();
    if (token !== renderToken) return;
    view.innerHTML = html;
    scrollToTopIfNewPage(r.path);
    if (PAGE_TITLES[r.path]) { view.querySelectorAll(".more-closebar,.ops-close").forEach((e) => e.remove()); const h1 = view.querySelector("h1"); if (h1) h1.remove(); mountPageBar(view, r.path); }
    bindView(r);
    mountFilterLayer(view);
  } catch (e) {
    if (token !== renderToken) return;
    if (e.status === 401) { saveSession(null); return render(); }
    view.innerHTML = `<div class="empty"><b>تعذّر تحميل البيانات</b><p class="muted" style="margin:.5rem 0 1rem">تحقق من الاتصال بالإنترنت ثم حاول مجدداً.</p><button class="btn outline" id="retry">إعادة المحاولة</button></div>`;
    $("#retry").onclick = () => { cache.clear(); render(); };
  }
}

/* ===================== الشاشات ===================== */
function monthBar(month, to) {
  const next = month === currentMonth() ? `<span class="ph"></span>` : `<a href="#${to}?month=${shiftMonth(month, 1)}" aria-label="الشهر التالي">‹</a>`;
  return `<div class="monthbar"><a href="#${to}?month=${shiftMonth(month, -1)}" aria-label="الشهر السابق">›</a><button type="button" class="mb-pick" data-pick-month data-month="${month}" data-to="${to}" aria-label="اختيار الشهر">${monthLabel(month)} <span aria-hidden="true">▾</span></button>${next}</div>`;
}
function openMonthPicker(month, to) {
  const list = Array.from({ length: 36 }, (_, i) => shiftMonth(currentMonth(), -i));
  const years = [...new Set(list.map((m) => m.slice(0, 4)))];
  const mname = (m) => new Intl.DateTimeFormat(LOCALE, { month: "long" }).format(new Date(Number(m.slice(0, 4)), Number(m.slice(5, 7)) - 1, 1));
  openSheet(`<h2>اختر الشهر</h2>${years.map((y) => `<div class="mp-year"><b class="num">${y}</b><div class="mp-grid">${list.filter((m) => m.startsWith(y)).map((m) => `<button type="button" class="mp-month" data-m="${m}" aria-pressed="${m === month}">${mname(m)}</button>`).join("")}</div></div>`).join("")}`, (sheet) => {
    sheet.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { closeSheet(); location.hash = `#${to}?month=${b.dataset.m}`; }));
    const sel = sheet.querySelector('[aria-pressed="true"]'); if (sel) sel.scrollIntoView({ block: "center" });
  });
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-pick-month]"); if (b) openMonthPicker(b.dataset.month, b.dataset.to); });
// فترة سجل العمليات: آخر 7 أيام أو الشهر الحالي
let opsPeriod = "week";
// تقويم بهوية التطبيق (بديل تقويم النظام)
const time12 = (value) => {
  const [h, m] = String(value || "00:00").split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "صباحاً" : "مساءً"}`;
};
// اختيار الوقت بعجلة تمرير: الساعة والدقيقة وصباحاً/مساءً
function openTimePicker({ value, onPick }) {
  const [h, m] = String(value || "00:00").split(":").map(Number);
  const two = (n) => String(n).padStart(2, "0");
  const ROW = 44;
  const cols = [
    { label: "الساعة", items: Array.from({ length: 12 }, (_, i) => String(i + 1)), index: (h % 12 || 12) - 1 },
    { label: "الدقيقة", items: Array.from({ length: 60 }, (_, i) => two(i)), index: m },
    { label: "الفترة", items: ["صباحاً", "مساءً"], index: h < 12 ? 0 : 1 },
  ];
  // ترتيب العرض: الساعة ثم الدقيقة من اليسار، والفترة على يمينهما
  openSheet(`<h2>اختر الوقت</h2><div class="wh" dir="ltr">${cols.map((c, n) => `<div class="wh-col" data-col="${n}" tabindex="0" role="listbox" aria-label="${c.label}">${c.items.map((t, i) => `<button type="button" class="wh-item" role="option" tabindex="-1" data-i="${i}">${t}</button>`).join("")}</div>`).join("")}</div><div class="cal-foot"><button type="button" class="btn primary" id="wh-ok">تم</button></div>`, (sheet) => {
    const boxes = [...sheet.querySelectorAll(".wh-col")];
    const current = (n) => Math.max(0, Math.min(cols[n].items.length - 1, Math.round(boxes[n].scrollTop / ROW)));
    const mark = (n) => boxes[n].querySelectorAll(".wh-item").forEach((el, i) => el.setAttribute("aria-selected", String(i === current(n))));
    boxes.forEach((box, n) => {
      box.scrollTop = cols[n].index * ROW;
      mark(n);
      box.addEventListener("scroll", () => mark(n), { passive: true });
      box.querySelectorAll(".wh-item").forEach((el) => (el.onclick = () => box.scrollTo({ top: Number(el.dataset.i) * ROW, behavior: "smooth" })));
      box.onkeydown = (e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); box.scrollTop = (current(n) + (e.key === "ArrowDown" ? 1 : -1)) * ROW; } };
    });
    sheet.querySelector("#wh-ok").onclick = () => {
      const v = `${two(((current(0) + 1) % 12) + current(2) * 12)}:${two(current(1))}`;
      closeSheet(); onPick(v);
    };
  });
}

function openCalendar({ value, max, title, onPick }) {
  const todayStr = toDateString(new Date());
  let month = (value || todayStr).slice(0, 7);
  openSheet(`<h2>${title || "اختر اليوم"}</h2><div id="cal"></div>`, (sheet) => {
    const box = sheet.querySelector("#cal");
    const pick = (ds) => { closeSheet(); onPick(ds); };
    const draw = () => {
      const [y, m] = month.split("-").map(Number);
      const offset = (new Date(y, m - 1, 1).getDay() + 1) % 7, count = new Date(y, m, 0).getDate();
      let cells = "";
      for (let i = 0; i < offset; i++) cells += "<span></span>";
      for (let d = 1; d <= count; d++) {
        const ds = `${month}-${String(d).padStart(2, "0")}`;
        cells += `<button type="button" class="cal-day num" data-day="${ds}" aria-pressed="${ds === value}" ${ds === todayStr ? "data-today" : ""} ${max && ds > max ? "disabled" : ""}>${d}</button>`;
      }
      const nextOff = max && shiftMonth(month, 1) > max.slice(0, 7);
      box.innerHTML = `<div class="cal-head"><button type="button" class="close-btn" data-cal="-1" aria-label="الشهر السابق">›</button><b>${monthLabel(month)}</b><button type="button" class="close-btn" data-cal="1" aria-label="الشهر التالي" ${nextOff ? "disabled" : ""}>‹</button></div><div class="cal-week">${["س", "ح", "ن", "ث", "ر", "خ", "ج"].map((w) => `<span>${w}</span>`).join("")}</div><div class="cal-grid">${cells}</div><div class="cal-foot"><button type="button" class="btn outline" id="cal-today" ${max && todayStr > max ? "disabled" : ""}>اليوم</button></div>`;
      box.querySelectorAll("[data-cal]").forEach((b) => (b.onclick = () => { month = shiftMonth(month, Number(b.dataset.cal)); draw(); }));
      box.querySelectorAll("[data-day]").forEach((b) => (b.onclick = () => pick(b.dataset.day)));
      box.querySelector("#cal-today").onclick = () => pick(todayStr);
    };
    draw();
  });
}
// ملخص ميزانية الشهر (أيقونة الدفتر في الرئيسية)
async function openBudgetSummary() {
  const month = currentMonth();
  const [limits, cats, txs] = await Promise.all([dataBudgets(), dataCategories(), dataMonth(month)]);
  const catById = new Map(cats.map((c) => [c.id, c]));
  const byCat = new Map(totalsByCategory(txs).map((c) => [c.category, c.total]));
  const spent = spentOf(txs), overall = limits[OVERALL_BUDGET];
  const now = new Date(), dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(), daysLeft = dim - now.getDate() + 1;
  const row = (label, s, limit, ic) => {
    const pct = limit > 0 ? Math.min(100, Math.round((s / limit) * 100)) : 0, rem = round2(limit - s);
    const level = s > limit ? "over" : s >= limit * 0.8 ? "warn" : "ok";
    return `<li class="bs-row ${level}"><div class="bs-top"><span class="bs-name">${ic}<span>${esc(label)}</span></span><span class="num" dir="ltr">${formatAmount(s)} / ${formatAmount(limit)}</span></div><div class="bs-bar"><i style="width:${pct}%"></i></div><small>${rem >= 0 ? `باقي ${formatAmount(rem)} ${CURRENCY}` : `تجاوزت بـ ${formatAmount(Math.abs(rem))} ${CURRENCY}`}</small></li>`;
  };
  const rows = [];
  if (overall !== undefined) rows.push({ pct: overall > 0 ? spent / overall : 0, html: row("الشهر كله", spent, overall, icon("target")) });
  for (const [key, limit] of Object.entries(limits)) {
    if (key === OVERALL_BUDGET || !catById.has(key)) continue;
    const s = byCat.get(key) || 0;
    rows.push({ pct: limit > 0 ? s / limit : 0, html: row(catById.get(key).name, s, limit, iconFor(catById.get(key).icon)) });
  }
  rows.sort((a, b) => b.pct - a.pct);
  const left = overall !== undefined ? round2(overall - spent) : null;
  const stats = left !== null
    ? [["صرفت", formatAmount(spent)], [left >= 0 ? "باقي" : "تجاوز", formatAmount(Math.abs(left))], ["يوميًا", formatAmount(left > 0 ? round2(left / daysLeft) : 0)]]
    : [["صرفت", formatAmount(spent)], ["متوسط اليوم", formatAmount(round2(spent / Math.max(1, now.getDate())))], ["باقي من الشهر", `${daysLeft} يوم`]];
  openSheet(`<h2>ميزانية الشهر</h2><p class="muted" style="margin-top:.25rem;font-size:.875rem">${monthLabel(month)}</p>
    <div class="bs-stats">${stats.map(([l, v]) => `<div><b class="num" dir="ltr">${v}</b><small>${l}</small></div>`).join("")}</div>
    ${rows.length ? `<ul class="bs-list">${rows.slice(0, 5).map((r) => r.html).join("")}</ul>` : `<p class="muted" style="margin:.5rem 0 1rem;font-size:.875rem;line-height:1.7">ما حدّدت ميزانية بعد. حدّد حداً للشهر أو لفئة ونتابعه لك هنا.</p>`}
    <div class="btns"><button type="button" class="btn primary" id="bs-open">${rows.length ? "فتح الميزانية كاملة" : "حدّد ميزانيتك"}</button></div>`, (sheet) => {
    sheet.querySelector("#bs-open").onclick = () => { closeSheet(); go("/budget"); };
   }, { noX: true });
}
// عمليات اليوم (الأيقونة الثالثة في الرئيسية)
async function openTodaySheet() {
  const now = new Date(), today = toDateString(now), month = currentMonth();
  const [all, cats, recent] = await Promise.all([dataMonth(month), dataCategories(), dataRecent()]);
  const items = all.filter((t) => t.date === today).sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
  const catById = new Map(cats.map((c) => [c.id, c]));
  const catName = (id) => (catById.get(id) || {}).name || "عملية";
  const timeOf = (iso) => { try { return new Intl.DateTimeFormat("ar-u-nu-latn", { hour: "numeric", minute: "2-digit" }).format(new Date(iso)); } catch { return ""; } };
  const streak = loggingStreak(recent.map((t) => t.date), now);
  const list = items.map((t) => {
    const inc = t.kind === "income", tr = t.kind === "transfer";
    const title = t.note || (tr ? "تحويل" : catName(t.category_id));
    const sub = tr ? "تحويل بين الحسابات" : `${t.note ? catName(t.category_id) + " · " : ""}${timeOf(t.created_at)}`;
    return `<li><button type="button" class="td-item" data-td="${esc(t.id)}"><span class="td-ico ${inc ? "is-income" : ""}">${tr ? icon("arrows") : iconFor((catById.get(t.category_id || "") || {}).icon)}</span><span class="td-copy"><b>${esc(title)}</b><small>${esc(sub)}</small></span><strong class="num td-amt ${inc ? "is-income" : ""}" dir="ltr">${inc ? "+" : ""}${formatAmount(t.amount)}</strong></button></li>`;
  }).join("");
  const dayText = new Intl.DateTimeFormat("ar", { weekday: "long", day: "numeric", month: "long" }).format(now);
  openSheet(`<h2>عمليات اليوم</h2><p class="muted" style="margin-top:.25rem;font-size:.875rem">${dayText}${streak > 0 ? ` · تسجيل متتالي ${daysWord(streak)}` : ""}</p>
    <div class="bs-stats">${[["الصرف", formatAmount(spentOf(items))], ["الدخل", formatAmount(incomeOf(items))], ["العمليات", items.length]].map(([l, v]) => `<div><b class="num" dir="ltr">${v}</b><small>${l}</small></div>`).join("")}</div>
    ${items.length ? `<ul class="td-list">${list}</ul>` : `<p class="muted" style="margin:.25rem 0 1rem;font-size:.875rem;line-height:1.7">ما سجّلت أي عملية اليوم. أول عملية تسجّلها تبدأ بها سلسلتك.</p>`}
    <div class="btns"><button type="button" class="btn primary" id="td-add">أضف عملية</button></div>`, (sheet) => {
    sheet.querySelector("#td-add").onclick = () => { closeSheet(); openEntry(null, month); };
    sheet.querySelectorAll("[data-td]").forEach((b) => (b.onclick = () => { const e = items.find((t) => t.id === b.dataset.td); if (e) { closeSheet(); openEntry(e, monthOf(e.date)); } }));
   }, { noX: true });
}
// دخل ثابت شهري: يُضاف تلقائياً لحساب في يومه من كل شهر
let fixedBusy = false;
async function applyFixedIncome() {
  if (fixedBusy) return; fixedBusy = true;
  try {
    const recs = (await rest("recurring")).filter((r) => r.kind === "income");
    if (!recs.length) return;
    const cur = currentMonth(), todayDay = new Date().getDate();
    let posted = 0;
    for (const r of recs) {
      let m = r.last_logged ? shiftMonth(r.last_logged, 1) : r.start_month || cur;
      for (let guard = 0; m <= cur && guard < 24; m = shiftMonth(m, 1), guard++) {
        if (m === cur && todayDay < r.day) break;
        const row = toTxRow({ kind: "income", amount: Number(r.amount), account_id: r.account_id, category_id: r.category_id, note: r.name, occurred_on: `${m}-${String(r.day).padStart(2, "0")}` });
        await rest("transactions", { method: "POST", body: row, headers: { Prefer: "return=minimal" } });
        await rest(`recurring?id=eq.${encodeURIComponent(r.id)}`, { method: "PATCH", body: { last_logged: m }, headers: { Prefer: "return=minimal" } });
        posted++;
      }
    }
    if (posted) { refreshMoney(); toast(posted === 1 ? "أُضيف دخلك الثابت لهذا الشهر" : `أُضيف ${posted} دخل ثابت`); }
  } catch {} finally { fixedBusy = false; }
}
// تم إلغاء صفحة إضافة/تعديل الدخل الثابت؛ تبقى السجلات الحالية وتُضاف تلقائياً حسب إعداداتها.

let opsDay = null;
const opsData = async () => {
  if (opsPeriod === "day") { const all = await dataMonth(monthOf(opsDay)); return all.filter((t) => t.date === opsDay); }
  return opsPeriod === "month" ? dataMonth(currentMonth()) : dataLast7Days();
};
const opsPeriodLabel = () => opsPeriod === "month" ? "هذا الشهر" : opsPeriod === "day" ? new Intl.DateTimeFormat("ar", { weekday: "long", day: "numeric", month: "long" }).format(parseDate(opsDay)) : "آخر 7 أيام";
async function viewOperations() {
  // محوّل وقت محلي للعمليات؛ لا يعتمد على الدالة المحلية داخل الصفحة الرئيسية.
  const timeOf = (iso) => {
    try { return new Intl.DateTimeFormat("ar-u-nu-latn", { hour: "numeric", minute: "2-digit" }).format(new Date(iso)); }
    catch { return ""; }
  };
  if (opsPeriod === "day" && !opsDay) opsDay = toDateString(new Date());
  const [txs, cats] = await Promise.all([opsData(), dataCategories()]);
  const catById = new Map(cats.map((c) => [c.id, c]));
  const catName = (id) => (catById.get(id) || {}).name || "عملية";
  const days = groupByDay(txs);
  const today = toDateString(new Date());
  // صفوف تفاصيل اليوم بنفس شكل «سجل الحركات» في كشف الحساب، مع الرصيد بعد كل حركة
  const dates = txs.map((t) => t.date).sort();
  const ledger = new Map(txs.length ? buildStatement("all", { start: dates[0], end: dates[dates.length - 1] }, "all").rows.map((r) => [r.id, r]) : []);
  let h = `<div class="ops-heading"><div><h1 class="page-title">سجل عملياتك</h1><p class="muted">${opsPeriodLabel()}</p></div><button type="button" class="btn outline small" id="ops-statement">كشف الحساب</button></div>`;
  h += `<div class="ops-period" role="group" aria-label="الفترة">${[["week", "آخر 7 أيام"], ["month", "هذا الشهر"], ["day", "يوم محدد"]].map(([k, l]) => `<button type="button" data-op-period="${k}" aria-pressed="${opsPeriod === k}">${l}</button>`).join("")}</div>`;
  if (opsPeriod === "day") h += `<div class="ops-dayrow"><button type="button" class="close-btn" data-op-step="-1" aria-label="اليوم السابق">›</button><button type="button" class="ops-datebtn" id="ops-date-btn" aria-label="اختر اليوم">${icon("calendar")}<span>${opsPeriodLabel()}</span></button><button type="button" class="close-btn" data-op-step="1" aria-label="اليوم التالي" ${opsDay >= today ? "disabled" : ""}>‹</button></div>`;
  h += `<dl class="ops-summary">${[["الصرف", formatAmount(spentOf(txs))], ["الدخل", formatAmount(incomeOf(txs))], ["العمليات", txs.length]].map(([l, v]) => `<div><dt>${l}</dt><dd class="num" dir="ltr">${v}</dd></div>`).join("")}</dl>`;
  h += `<label class="ops-search"><span class="sr-only">ابحث بالاسم أو المبلغ أو الملاحظة أو التاريخ</span><input id="operations-search" type="search" placeholder="ابحث بالمحل أو المبلغ أو التاريخ"><span>${icon("search")}</span></label>`;
  h += `<div class="ops-filters" role="group" aria-label="تصفية العمليات"><button type="button" data-op-filter="all" aria-pressed="true">الكل</button><button type="button" data-op-filter="expense" aria-pressed="false">صرف</button><button type="button" data-op-filter="income" aria-pressed="false">دخل</button><button type="button" data-op-filter="transfer" aria-pressed="false">تحويلات</button></div>`;
  if (!days.length) h += `<div class="empty"><b>لا توجد عمليات</b><p class="muted" style="margin-top:.5rem">ستظهر عملياتك المسجلة في هذه الفترة هنا.</p></div>`;
  for (const [dayIndex, day] of days.entries()) {
    const net = round2(day.items.reduce((sum, t) => sum + (t.kind === "income" ? t.amount : t.kind === "expense" ? -t.amount : 0), 0));
    const id = `ops-day-${day.date}`;
    const d = parseDate(day.date);
    const dayName = day.date === today ? "اليوم" : new Intl.DateTimeFormat("ar", { weekday: "long" }).format(d);
    const dd = String(d.getDate()).padStart(2, "0"), mm = String(d.getMonth() + 1).padStart(2, "0"), yy = d.getFullYear();
    const monthName = new Intl.DateTimeFormat("ar", { month: "long" }).format(d), yest = toDateString(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() - 1));
    const dateSearch = [day.date, `${dd}/${mm}/${yy}`, `${d.getDate()}/${d.getMonth() + 1}`, `${dd}/${mm}`, `${dd}-${mm}`, `${d.getDate()} ${monthName}`, monthName, dayName, day.date === today ? "اليوم" : "", day.date === yest ? "أمس امس" : ""].join(" ");
    const countLabel = `${day.items.length} ${day.items.length === 1 ? "حركة" : "حركات"}`;
    h += `<section class="ops-day" data-op-day><button type="button" class="ops-day-head" data-op-toggle="${id}" aria-expanded="${opsPeriod === "day"}"><span class="ops-chevron">${icon("chevron-down")}</span><strong class="num" dir="ltr">${net < 0 ? "−" : net > 0 ? "+" : ""}${formatAmount(Math.abs(net))}</strong><span class="ops-day-title"><b>${dayName}</b><small>${countLabel}</small></span><span class="ops-date"><b>${d.getDate()}</b><small>${new Intl.DateTimeFormat("ar", { month: "long" }).format(d)}</small></span></button><ul class="ops-items" id="${id}" ${opsPeriod === "day" ? "" : "hidden"}>`;
    for (const t of day.items) {
      const inc = t.kind === "income", transfer = t.kind === "transfer";
      const title = t.note || (transfer ? "تحويل" : catName(t.category_id));
      const subtitle = transfer ? "تحويل بين الحسابات" : `${t.note ? catName(t.category_id) : inc ? "عملية دخل" : "عملية يدوية"} · ${timeOf(t.created_at)}`;
      const search = normSearch(`${title} ${subtitle} ${t.amount} ${catName(t.category_id || "")} ${dateSearch}`);
      // العمليات التي لا تخص حساباً (خارج الرصيد) تظهر بدون رصيد
      const r = ledger.get(t.id) || { desc: title, category: catName(t.category_id), account: "خارج الحسابات", no: "—", inAmt: inc ? t.amount : null, outAmt: t.kind === "expense" ? t.amount : null, balance: null };
      h += `<li data-op-kind="${t.kind}" data-search="${esc(search)}"><button type="button" class="ls-tap" data-tx="${esc(t.id)}">${bkRow(r, true)}</button></li>`;
    }
    h += `</ul></section>`;
  }
  if (days.length) h += `<div class="empty" id="operations-empty" hidden><b>لا توجد نتائج</b><p class="muted" style="margin-top:.5rem">جرّب تغيير البحث أو نوع العملية.</p></div>`;
  h += `<div style="height:2rem"></div>`;
  return h;
}

async function viewApp(monthParam) {
  const month = monthParam || currentMonth(), isCur = month === currentMonth();
  const [txs, cats, accounts, limits] = await Promise.all([dataMonth(month), dataCategories(), dataAccounts(), dataBudgets()]);
  const catById = new Map(cats.map((c) => [c.id, c]));
  const catName = (id) => (catById.get(id) || {}).name || "فئة محذوفة";
  const accName = (id) => (accounts.find((a) => a.id === id) || {}).name || "حساب محذوف";
  const spent = spentOf(txs), income = incomeOf(txs), expenseCount = txs.filter((t) => t.kind === "expense").length, balance = balanceOf(income, spent);
  const byCat = totalsByCategory(txs), days = groupByDay(txs), alerts = budgetAlerts(txs, limits);
  const ml = limits[OVERALL_BUDGET], mb = ml === undefined ? null : { limit: ml, ...budgetStatus(spent, ml) };
  let h = `<h1 class="page-title" style="margin-bottom:1rem">كل العمليات</h1>` + monthBar(month, "/history");
  h += `<section class="hero" aria-label="إجمالي الشهر"><p class="lbl">صرفت ${month === currentMonth() ? "هذا الشهر" : "في " + monthLabel(month)}</p><p class="big"><b class="num" dir="ltr">${formatAmount(spent)}</b><span>${CURRENCY}</span></p>`;
  if (mb) {
    const pct = Math.min(100, Math.round(mb.ratio * 100));
    h += `<div class="ring ${mb.level === "over" ? "over" : mb.level === "near" ? "near" : ""}" style="--p:${pct}" role="img" aria-label="المتبقي من الميزانية"><div><small>${mb.level === "over" ? "تجاوزت بـ" : "بقي من ميزانيتك"}</small><b class="num" dir="ltr">${formatAmount(Math.abs(mb.remaining))}</b><em>${CURRENCY}</em></div></div>`;
  }
  h += income > 0
    ? `<dl><div><dt>${icon("trending-up")} الدخل</dt><dd class="num"><span dir="ltr">${formatAmount(income)}</span> ${CURRENCY}</dd></div><div><dt>${icon("wallet")} ${balance < 0 ? "صرفت فوق دخلك" : "المتبقي"}</dt><dd class="num"><span dir="ltr">${formatAmount(Math.abs(balance))}</span> ${CURRENCY}</dd></div></dl>`
    : `<p class="sub">${expenseCount === 0 ? "لا توجد مصاريف بعد." : expenseCount + " عملية."} أضف دخلك لترى المتبقي.</p>`;
  h += `</section>`;
  if (alerts.length) h += `<ul class="alerts" aria-label="تنبيهات الميزانية">${alerts.map((a) => `<li class="alert ${a.level}"><span>${icon("alert")}</span><span>${esc(budgetAlertText(a, catName))}</span></li>`).join("")}</ul>`;
  h += `<section aria-label="ميزانية الشهر" style="margin-top:1rem">`;
  h += mb
    ? `<a class="link-card" href="#/budget"><div class="rowline"><span style="font-weight:500">ميزانية الشهر</span><span class="num muted">${mb.level === "over" ? "تجاوزتها بمقدار " : "بقي "}<span dir="ltr">${formatAmount(Math.abs(mb.remaining))}</span> من <span dir="ltr">${formatAmount(mb.limit)}</span> ${CURRENCY}</span></div><div style="margin-top:.75rem">${meter(mb.ratio, mb.level)}</div></a>`
    : `<a class="dashed" href="#/budget">حدّد ميزانية للشهر لتعرف كم بقي لك</a>`;
  h += `</section>`;
  if (byCat.length) {
    h += `<section class="section" aria-label="التوزيع على الفئات"><h2>أين ذهب المصروف</h2><ul class="card cat-list">`;
    for (const { category, total } of byCat) {
      const limit = limits[category], share = spent > 0 ? Math.max(4, Math.round((total / spent) * 100)) : 0;
      h += `<li class="cat"><span class="ico">${iconFor((catById.get(category) || {}).icon)}</span><div style="min-width:0"><div class="rowline"><span style="font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(catName(category))}</span><span class="num muted" style="white-space:nowrap"><span dir="ltr">${formatAmount(total)}</span>${limit === undefined ? "" : ` من <span dir="ltr">${formatAmount(limit)}</span>`} ${CURRENCY}</span></div><div style="margin-top:.375rem">${limit === undefined ? `<div class="meter plain"><i style="width:${share}%"></i></div>` : (() => { const s = budgetStatus(total, limit); return meter(s.ratio, s.level); })()}</div></div></li>`;
    }
    h += `</ul></section>`;
  }
  h += `<section class="section" aria-label="العمليات">`;
  if (!days.length) h += `<div class="empty"><b>صفحة بيضاء</b><p class="muted" style="margin-top:.5rem;font-size:.875rem">${isCur ? "اضغط «إضافة» لتسجيل أول مصروف أو دخل." : "لم تسجّل شيئاً في هذا الشهر."}</p></div>`;
  else {
    h += `<div style="display:grid;gap:1.5rem">`;
    for (const day of days) {
      h += `<div><div class="day-h"><h2>${dayLabel(day.date)}</h2>${day.spent > 0 ? `<span class="num"><span dir="ltr">${formatAmount(day.spent)}</span> ${CURRENCY}</span>` : ""}</div><ul class="txs">`;
      for (const e of day.items) {
        const inc = e.kind === "income", tr = e.kind === "transfer";
        const kindLabel = tr ? `تحويل من ${accName(e.account_id)} إلى ${accName(e.to_account_id)}` : catName(e.category_id || "") + (accounts.length > 1 ? ` · ${accName(e.account_id)}` : "");
        h += `<li><button type="button" class="tx" data-tx="${esc(e.id)}"><span class="ico lg ${inc ? "income" : ""}">${tr ? icon("arrows") : iconFor((catById.get(e.category_id || "") || {}).icon)}</span><span style="min-width:0"><span class="t">${esc(e.note || kindLabel)}</span>${e.note ? `<span class="s">${esc(kindLabel)}</span>` : ""}</span><span class="a num ${inc ? "income" : ""}"><span dir="ltr">${inc ? "+" : ""}${formatAmount(e.amount)}</span> <small>${CURRENCY}</small></span></button></li>`;
      }
      h += `</ul></div>`;
    }
    h += `</div>`;
  }
  h += `</section><div style="height:4rem"></div><div class="fab-wrap"><div class="fab-in"><button class="fab" id="add-btn">＋ إضافة</button></div></div>`;
  return h;
}

/* ===================== الواجهة الرئيسية الجديدة ===================== */
const PREFS_KEY = "masroofi_prefs_v1";
const loadPrefs = () => { try { return { payday: 27, daily: null, ...JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") }; } catch { return { payday: 27, daily: null }; } };
const savePrefs = (p) => { try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch {} };
const HOME_COLORS = ["var(--seg-1)", "var(--seg-2)", "var(--seg-3)", "var(--seg-4)", "var(--seg-5)"];
function greeting(d = new Date()) { const h = d.getHours(); return h < 12 ? "صباح الخير" : h < 18 ? "مساء الخير" : "مساء النور"; }
function daysWord(n) { return n <= 0 ? "ابدأ" : n === 1 ? "يوم" : n === 2 ? "يومين" : n <= 10 ? `${n} أيام` : `${n} يوماً`; }
/** عدد الأيام المتتالية التي سُجّلت فيها عملية حتى اليوم أو أمس */
function loggingStreak(dates, today = new Date()) {
  const set = new Set(dates); let d = new Date(today), n = 0;
  if (!set.has(toDateString(d))) d.setDate(d.getDate() - 1);
  while (set.has(toDateString(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
/** الأيام الباقية حتى يوم الراتب القادم (لا يتجاوز آخر الشهر) */
function nextPayday(payday, today = new Date()) {
  const mk = (y, m) => new Date(y, m, Math.min(payday, new Date(y, m + 1, 0).getDate()));
  const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let p = mk(t0.getFullYear(), t0.getMonth()); if (p <= t0) p = mk(t0.getFullYear(), t0.getMonth() + 1);
  return { date: p, days: Math.round((p - t0) / 86400000) };
}
/** الحد اليومي: المحدد يدوياً، أو (الميزانية/الدخل − ما صُرف قبل اليوم) ÷ الأيام الباقية حتى نهاية الشهر */
function dailyLimit({ manual, monthBudget, income, spentBeforeToday, today = new Date() }) {
  if (manual > 0) return manual;
  const pool = monthBudget ?? (income > 0 ? income : null);
  if (pool === null) return 0;
  const left = daysInMonth(currentMonth(today)) - today.getDate() + 1;
  return Math.max(0, Math.round((pool - spentBeforeToday) / left));
}
/** المعادلة الوحيدة لحدّ اليوم (الرئيسية، التحليل، صفحة الإضافة) بما فيها خطة توزيع التجاوز */
function limitFor({ prefs, limits, txs, pendingInc, today = new Date() }) {
  const key = toDateString(today);
  const spentToday = totalOf(txs.filter((t) => t.kind === "expense" && t.date === key && !t.outside_limit));
  const limit = dailyLimit({ manual: prefs.daily, monthBudget: limits[OVERALL_BUDGET] ?? null, income: round2(incomeOf(txs) + pendingInc), spentBeforeToday: round2(spentOf(txs) - spentToday), today });
  const p = prefs.overrunPlan;
  if (p && p.startDate <= key && p.endDate >= key) return Math.max(0, round2(Number(p.baseDaily || limit) - Number(p.dailyReduction || 0)));
  return limit;
}
function ringSvg(ratio, segs, isOver = false) {
  // حلقة من 60 علامة: المصروف برتقالي والباقي رمادي فاتح
  const N = 60, on = Math.round(Math.min(1, Math.max(0, ratio)) * N);
  let t = "";
  for (let i = 0; i < N; i++) {
    const a = (i / N) * 2 * Math.PI - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    const col = i < on ? (isOver ? "var(--destructive)" : "var(--primary)") : "var(--ring-track)";
    t += `<line x1="${(100 + 75 * c).toFixed(2)}" y1="${(100 + 75 * s).toFixed(2)}" x2="${(100 + 93 * c).toFixed(2)}" y2="${(100 + 93 * s).toFixed(2)}" stroke="${col}" stroke-width="3.4" stroke-linecap="round"/>`;
  }
  return `<svg class="home-ring-svg" viewBox="0 0 200 200" aria-hidden="true">${t}</svg>`;
}
/** دخل ثابت لهذا الشهر لم يحن يومه بعد: يُحسب في الباقي من الراتب إلى أن يُسجَّل تلقائياً في يومه */
async function pendingFixedIncome(now = new Date()) {
  const cur = currentMonth(now), todayDay = now.getDate();
  const recs = (await rest("recurring")).filter((r) => r.kind === "income");
  return round2(recs.reduce((sum, r) => {
    const started = !r.start_month || r.start_month <= cur;
    const postedThisMonth = r.last_logged && r.last_logged >= cur;
    return started && !postedThisMonth && todayDay < Number(r.day) ? sum + Number(r.amount) : sum;
  }, 0));
}
async function viewHome(draft = null, preview = false) {
  const month = currentMonth(), now = new Date(), today = toDateString(now), prefs = draft || loadPrefs();
  const [txs, cats, accounts, limits, recent] = await Promise.all([dataMonth(month), dataCategories(), dataAccounts(), dataBudgets(), dataRecent()]);
  const catById = new Map(cats.map((c) => [c.id, c]));
  const spent = spentOf(txs), income = round2(incomeOf(txs) + await pendingFixedIncome(now));
  // إجمالي الأموال المتبقية في جميع الحسابات، بما فيها المؤرشفة.
  // رصيد الحساب يتضمن الرصيد الافتتاحي وكل الحركات والتحويلات.
  const totalAccountsBalance = round2(accounts.reduce((sum, account) => sum + Number(account.balance || 0), 0));
  const todayExp = txs.filter((t) => t.kind === "expense" && t.date === today && !t.outside_limit), spentToday = totalOf(todayExp);
  const limit = limitFor({ prefs, limits, txs, pendingInc: round2(income - incomeOf(txs)), today: now });
  const spreadPlan = prefs.overrunPlan || null;
  const spreadActive = !!(spreadPlan && spreadPlan.startDate <= today && spreadPlan.endDate >= today);
  const spreadScheduled = !!(spreadPlan && today < spreadPlan.startDate && spreadPlan.endDate >= today);
  const spreadIsSet = spreadActive || spreadScheduled;
  if (!spreadActive && !preview && spreadPlan && spreadPlan.endDate < today) { delete prefs.overrunPlan; savePrefs(prefs); }
  const left = round2(limit - spentToday), ratio = limit > 0 ? spentToday / limit : 0;
  const segs = totalsByCategory(todayExp).slice(0, 5).map((c, i) => ({ color: HOME_COLORS[i], share: spentToday > 0 ? c.total / spentToday : 0 }));
  const pay = nextPayday(prefs.payday, now), payLabel = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "long" }).format(pay.date);
  const streak = loggingStreak(recent.map((t) => t.date), now);
  const activeAcc = accounts.filter((a) => !a.archived).length;
  const last = [...txs].sort((a, b) => (b.date + b.created_at).localeCompare(a.date + a.created_at));
  const timeOf = (iso) => { try { return new Intl.DateTimeFormat("ar-u-nu-latn", { hour: "numeric", minute: "2-digit" }).format(new Date(iso)); } catch { return ""; } };
  const hv = homeVis(prefs);
  let h = `<section class="home-head"><div><h1>${greeting(now)}${hv.name && prefs.name ? "، " + esc(prefs.name) : ""}</h1>`;
  if (hv.balance) h += `<p class="home-meta">${icon("banknote")}<span>إجمالي أرصدة الحسابات <b class="num ${totalAccountsBalance < 0 ? "neg-amt" : "pos"}"><span dir="ltr">${formatAmount(totalAccountsBalance)}</span> ${CURRENCY}</b></span><button type="button" class="info-btn" id="home-info" aria-label="كيف يُحسب">${icon("info")}</button></p>`;
  if (hv.payday) h += `<p class="home-meta small">${icon("calendar")}<span>باقي ${pay.days === 1 ? "يوم واحد" : pay.days === 2 ? "يومان" : pay.days + " يوماً"} على الراتب، ${payLabel}</span></p>`;
  h += `</div>`;
  h += `<div class="home-actions">${hv.today ? `<button type="button" class="soft-btn" id="home-today" aria-label="عمليات اليوم">${icon("list")}${txs.filter((t) => t.date === today).length ? `<i class="badge num">${txs.filter((t) => t.date === today).length}</i>` : ""}</button>` : ""}${hv.budget ? `<button type="button" class="soft-btn" id="home-budget" aria-label="ملخص ميزانية الشهر">${icon("notebook")}</button>` : ""}${hv.accounts ? `<a href="#/accounts" class="soft-btn" aria-label="الحسابات">${icon("credit-card")}${activeAcc ? `<i class="badge num">${activeAcc}</i>` : ""}</a>` : ""}</div></section>`;
  if (hv.ring) h += `<section class="home-ring ${left < 0 ? "over" : ""}" aria-label="مصروف اليوم">${ringSvg(ratio, segs, left < 0)}<div class="ring-c"><small>${left < 0 ? "تجاوزت حدّ اليوم بـ" : "باقي لك اليوم"}</small><b class="num" dir="ltr">${formatAmount(Math.abs(left))}</b><span>${left < 0 ? CURRENCY : `صرفت <span class="num" dir="ltr">${formatAmount(spentToday)}</span> من <span class="num" dir="ltr">${formatAmount(limit)}</span> ${CURRENCY}`}</span></div></section>`;
  if (hv.limitBtn) h += `<button type="button" class="daily-btn" id="daily-btn">${icon("sun")} حدّ يومي <span class="num" dir="ltr">${formatAmount(limit)}</span> ${icon("chevron-down")}</button>`;
  const overBlock = limit > 0 && left < 0, planBlock = !overBlock && spreadIsSet && hv.spreadCard;
  if ((overBlock && (hv.overrun || hv.spreadCard)) || planBlock) {
    const overrun = Math.abs(left), spreadDays = 10, dailyReduction = Math.max(.01, round2(overrun / spreadDays));
    h += `<section class="overrun-section">${overBlock && hv.overrun ? `<h2>تجاوزت حدّ اليوم</h2><p>بكرة يبدأ حدّ جديد، وإذا حبيت نوزّع التجاوز على الأيام الجاية</p>` : ""}${hv.spreadCard ? `<div class="overrun-card"><span class="overrun-icon">${icon("repeat")}</span><span class="overrun-copy"><b>${spreadIsSet ? "تم تفعيل توزيع التجاوز" : "وزّع التجاوز على أيامك"}</b><small>${spreadActive ? `تم خفض حدّك اليومي بمقدار ${formatAmount(Number(spreadPlan.dailyReduction || 0))} ${CURRENCY}` : spreadScheduled ? `سيُخفض حدّك اليومي بمقدار ${formatAmount(Number(spreadPlan.dailyReduction || 0))} ${CURRENCY} بدءاً من الغد` : `${formatAmount(dailyReduction)} ${CURRENCY} أقل يومياً لمدة ${spreadDays} أيام`}</small></span><button type="button" class="overrun-activate" id="spread-overrun" data-base-daily="${limit}" data-daily-reduction="${dailyReduction}" data-set="${spreadIsSet ? 1 : 0}">${spreadIsSet ? "إلغاء" : "فعّل"}</button></div>` : ""}</section>`;
  }
  if (hv.ring && limit > 0 && left >= 0 && ratio >= .7) {
    h += `<div class="home-status is-near"><span class="home-status-dot"></span>اقتربت من حدّك — أنت تتحكم</div>`;
  }
  if (hv.recent) h += `<section class="section" aria-label="آخر العمليات"><div class="rowline"><h2>آخر العمليات</h2><a class="all-link" href="#/history">الكل <span class="muted num">(${txs.length})</span></a></div>`;
  if (!hv.recent) { /* مخفية */ } else if (!last.length) h += `<div class="empty" style="margin-top:.75rem"><b>لا عمليات بعد هذا الشهر</b><p class="muted" style="margin-top:.5rem;font-size:.875rem">اضغط ＋ لتسجيل أول مصروف.</p></div>`;
  else h += `<ul class="home-list">${last.slice(0, hv.recentCount).map((e, i) => { const c = catById.get(e.category_id || "") || {}, inc = e.kind === "income", tr = e.kind === "transfer"; return `<li><button type="button" data-tx="${esc(e.id)}"><span class="hico" style="--c:${inc ? "var(--income)" : HOME_COLORS[i % 5]}">${tr ? icon("arrows") : iconFor(c.icon)}</span><span class="ht"><b>${esc(tr ? "تحويل" : c.name || KIND_LABELS[e.kind])}</b><small>${esc(e.note || "عملية يدوية")}، ${timeOf(e.created_at)}</small></span><span class="ha num ${inc ? "pos" : ""}" dir="ltr">${inc ? "+" : ""}${formatAmount(e.amount)}</span></button></li>`; }).join("")}</ul>`;
  if (hv.recent) h += `</section>`;
  if (preview) return h;
  h += `<div style="height:5rem"></div><div class="fab-wrap"><div class="fab-in"><button class="fab round" id="add-btn" aria-label="إضافة عملية">${icon("plus")}</button></div></div>`;
  return h;
}
const HOME_SHOW = { overrun: true, spreadCard: true, name: true, balance: true, payday: true, ring: true, limitBtn: true, recent: true, today: true, budget: true, accounts: true, recentCount: 3 };
const homeVis = (p) => ({ ...HOME_SHOW, ...(p.home || {}) });
const HOME_GROUPS = [
  ["المعلومات", [["name", "الاسم في التحية"], ["balance", "الباقي من دخلك"], ["payday", "الأيام الباقية على الراتب"], ["ring", "حلقة «باقي لك اليوم»"], ["limitBtn", "زر الحد اليومي"], ["recent", "آخر العمليات"]]],
  ["عند تجاوز حدّ اليوم", [["overrun", "رسالة «تجاوزت حدّ اليوم»", "تظهر فقط عند تجاوز حدّ اليوم"], ["spreadCard", "بطاقة توزيع التجاوز", "تظهر فقط عند تجاوز حدّ اليوم"]]],
  ["الأيقونات العلوية", [["today", "عمليات اليوم"], ["budget", "ميزانية الشهر"], ["accounts", "الحسابات"]]],
];
function homePrefsHtml(p) {
  const v = homeVis(p);
  const sw = ([k, l, hint]) => { const sub = k === "name" ? (p.name ? esc(p.name) : "أضف اسمك من المزيد ← ملفي") : hint; return `<label class="ep-switch hp-row">${sub ? `<span><b>${l}</b><small>${sub}</small></span>` : `<b>${l}</b>`}<input type="checkbox" data-hv="${k}" ${v[k] ? "checked" : ""}></label>`; };
  return `${HOME_GROUPS.map(([t, items]) => `<div class="ep-sec"><span class="ep-label">${t}</span><div class="hp-group">${items.map(sw).join("")}</div></div>`).join("")}
  <div class="ep-sec"><span class="ep-label">عدد العمليات في «آخر العمليات»</span><div class="ep-chips">${[3, 5, 10].map((n) => `<button type="button" class="ep-chip" data-count="${n}" aria-pressed="${v.recentCount === n}">${n}</button>`).join("")}</div></div>
  <div class="ep-sec"><label class="ep-label" for="p-daily">الحد اليومي (${CURRENCY})</label><input id="p-daily" class="ep-input num" inputmode="decimal" dir="ltr" placeholder="تلقائي من ميزانية الشهر أو دخلك" value="${p.daily ? esc(String(p.daily)) : ""}"></div>
  <div class="ep-sec"><label class="ep-label" for="p-pay">يوم الراتب في الشهر</label><input id="p-pay" class="ep-input num" inputmode="numeric" dir="ltr" value="${esc(String(p.payday))}"></div>
  <p class="err" id="p-err" role="alert" hidden></p>
  <div class="ep-savebar"><button type="submit" class="btn primary">حفظ</button></div>`;
}
function bindHomePrefs(root) {
  root.querySelectorAll("[data-count]").forEach((b) => (b.onclick = () => root.querySelectorAll("[data-count]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)))));
}
/** يقرأ النموذج دون حفظ: يرجع التفضيلات (مسودة) ونص الخطأ إن وُجد */
function readHomePrefs(root, p) {
  const q = (sel) => root.querySelector(sel);
  const dRaw = normalizeDigits(q("#p-daily").value.trim()), day = Number(normalizeDigits(q("#p-pay").value.trim()));
  let daily = null, error = null;
  if (dRaw) { const a = parseAmount(dRaw); if (a.error) error = a.error; else daily = a.value; }
  if (!error && (!Number.isInteger(day) || day < 1 || day > 31)) error = "اكتب يوماً بين 1 و31.";
  const on = q('[data-count][aria-pressed="true"]'), home = { recentCount: on ? Number(on.dataset.count) : 3 };
  root.querySelectorAll("[data-hv]").forEach((i) => (home[i.dataset.hv] = i.checked));
  return { error, prefs: { ...p, daily, payday: error ? p.payday : day, home } };
}
function saveHomePrefs(root, p) { const r = readHomePrefs(root, p); if (r.error) return r.error; savePrefs(r.prefs); return null; }
/** معاينة حية: أي تعديل في النموذج يعيد رسم الرئيسية فوراً دون حفظ */
function bindLivePreview(root, p) {
  const box = $("#hp-preview"); if (!box) return;
  let tok = 0;
  const update = async () => { const t = ++tok; const html = await viewHome(readHomePrefs(root, p).prefs, true); if (t === tok) box.innerHTML = html; };
  root.addEventListener("input", update); root.addEventListener("change", update);
  root.querySelectorAll("[data-count]").forEach((b) => b.addEventListener("click", update));
}
async function viewCustomize() {
  const p = loadPrefs();
  return `<h1>خصّص رئيستك</h1><div class="hp-preview-wrap"><div class="hp-preview" id="hp-preview" inert aria-hidden="true">${await viewHome(p, true)}</div></div><p class="hp-hint">هكذا تظهر رئيستك الآن، وأي تعديل تحته يظهر هنا مباشرة.</p><form id="pref-page-form" class="sub-form" novalidate>${homePrefsHtml(p)}</form>`;
}
function openHomePrefs() { go("/more-prefs"); }
function openDailySheet() {
  const p = loadPrefs();
  openSheet(`<h2>الحد اليومي</h2><p class="desc">اكتب مبلغاً ثابتاً تصرفه كل يوم، أو اتركه فارغاً ليُحسب تلقائياً من ميزانية الشهر أو دخلك.</p><form id="daily-form" novalidate><div class="ep-sec"><label class="ep-label" for="d-limit">الحد اليومي (${CURRENCY})</label><input id="d-limit" class="ep-input num" inputmode="decimal" dir="ltr" placeholder="تلقائي" value="${p.daily ? esc(String(p.daily)) : ""}"></div><p class="err" id="d-err" role="alert" hidden></p><div class="ep-savebar"><button type="submit" class="btn primary">حفظ</button></div></form>`, (sheet) => {
    $("#daily-form", sheet).addEventListener("submit", (ev) => {
      ev.preventDefault();
      const raw = normalizeDigits($("#d-limit", sheet).value.trim()), err = $("#d-err", sheet);
      let daily = null;
      if (raw) { const a = parseAmount(raw); if (a.error) { err.hidden = false; err.textContent = a.error; return; } daily = a.value; }
      savePrefs({ ...loadPrefs(), daily }); toast("تم حفظ الحد اليومي"); closeSheet(); render();
    });
  });
}
function bindHome() {
  const c = $("#customize"); if (c) c.onclick = openHomePrefs;
  const d = $("#daily-btn"); if (d) d.onclick = openDailySheet;
  const i = $("#home-info"); if (i) i.onclick = () => toast("الإجمالي = مجموع الأرصدة الحالية لجميع الحسابات، بما فيها الحسابات المؤرشفة.");
  const spread = $("#spread-overrun");
  if (spread) spread.onclick = () => {
    const p = loadPrefs();
    if (spread.dataset.set === "1") { delete p.overrunPlan; savePrefs(p); toast("تم إلغاء توزيع التجاوز"); render(); return; }
    const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() + 1);
    const end = new Date(start); end.setDate(end.getDate() + 9);
    const baseDaily = Number(spread.dataset.baseDaily), dailyReduction = Number(spread.dataset.dailyReduction);
    if (!(baseDaily > 0) || !(dailyReduction > 0)) { toast("تعذّر إعداد توزيع التجاوز", "warn"); return; }
    p.overrunPlan = { startDate: toDateString(start), endDate: toDateString(end), baseDaily, dailyReduction, days: 10 };
    savePrefs(p); toast("تم تفعيل توزيع التجاوز لمدة 10 أيام"); render();
  };
}

function moreRow(href, iconName, title, description, cls = "") {
  return `<a class="more-row ${cls}" href="#${href}"><span class="more-icon">${icon(iconName)}</span><span class="more-copy"><b>${title}</b><small>${description}</small></span><span class="more-arrow">${icon("chevron-left")}</span></a>`;
}
const APP_VERSION = 276;
const LAST_BACKUP_KEY = "masroofi-last-backup";
function downloadFile(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a"); a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function confirmBox({ title, text, yes, danger }, onYes) {
  const wrap = document.createElement("div");
  wrap.className = "overlay"; wrap.style.zIndex = 70; wrap.style.alignItems = "center"; wrap.style.padding = "1rem";
  wrap.innerHTML = `<div class="sheet" style="border-radius:22px;max-width:22rem;padding:1.5rem"><h2>${esc(title)}</h2><p class="desc">${esc(text)}</p><div class="btns" style="margin-top:1.25rem"><button class="btn outline" id="c-no" style="flex:1">إلغاء</button><button class="btn primary" id="c-yes" style="${danger ? "background:var(--destructive);" : ""}flex:1">${esc(yes)}</button></div></div>`;
  document.body.appendChild(wrap);
  wrap.querySelector("#c-no").onclick = () => wrap.remove();
  wrap.querySelector("#c-yes").onclick = () => { wrap.remove(); onYes(); };
}
function exportBackup() {
  let prefs = {}; try { prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}"); } catch {}
  const data = { app: "masroofi", version: APP_VERSION, exported_at: nowIso(), currency: currencyCode, prefs, db };
  downloadFile(`masroofi-backup-${toDateString(new Date())}.json`, JSON.stringify(data), "application/json");
  try { localStorage.setItem(LAST_BACKUP_KEY, nowIso()); } catch {}
  toast("تم حفظ النسخة الاحتياطية"); render();
}
/** يرفض الملف كاملاً عند أي صف غير صالح: لا استعادة جزئية لبيانات مالية */
function validBackup(data) {
  const obj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  const id = (x) => typeof x === "string" && /^[\w-]{1,64}$/.test(x);
  const optId = (x) => x == null || x === "" || id(x);
  const num = (x) => x != null && x !== "" && Number.isFinite(Number(x));
  const text = (x) => x == null || (typeof x === "string" && x.length <= 2000);
  const month = (x) => x == null || /^\d{4}-\d{2}$/.test(x);
  const date = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x) && toDateString(parseDate(x)) === x;
  const list = (rows, ok, unique = true) => Array.isArray(rows) && rows.every((r) => obj(r) && ok(r)) && (!unique || new Set(rows.map((r) => r.id)).size === rows.length);
  if (!obj(data) || data.app !== "masroofi" || !obj(data.db)) return false;
  const d = data.db, p = data.prefs ?? {};
  return list(d.accounts, (a) => id(a.id) && text(a.name) && text(a.kind) && num(a.opening_balance ?? 0))
    && list(d.categories, (c) => id(c.id) && text(c.name) && text(c.icon) && ["expense", "income"].includes(c.kind))
    && list(d.transactions, (t) => id(t.id) && ["expense", "income", "transfer"].includes(t.kind) && num(t.amount) && Number(t.amount) > 0 && date(t.occurred_on) && id(t.account_id) && optId(t.category_id) && text(t.note)
      && (t.kind === "transfer" ? id(t.to_account_id) && t.to_account_id !== t.account_id : optId(t.to_account_id)))
    && list(d.budgets ?? [], (b) => id(b.category) && num(b.amount) && Number(b.amount) >= 0, false)
    && list(d.recurring ?? [], (r) => id(r.id) && text(r.name) && num(r.amount) && num(r.day) && Number(r.day) >= 1 && Number(r.day) <= 31 && optId(r.account_id) && optId(r.category_id) && month(r.last_logged) && month(r.start_month))
    && obj(p) && text(p.name) && (p.daily == null || num(p.daily)) && (p.payday == null || num(p.payday));
}
function restoreBackup(file) {
  const rd = new FileReader();
  rd.onload = () => {
    let data; try { data = JSON.parse(String(rd.result)); } catch { data = null; }
    const ok = validBackup(data);
    if (!ok) return toast("الملف ليس نسخة Masroofi صالحة", "error");
    confirmBox({ title: "استعادة النسخة؟", text: `ستحل ${data.db.transactions.length} عملية و${data.db.accounts.length} حساب محل بياناتك الحالية. لا يمكن التراجع.`, yes: "استعادة", danger: true }, () => {
      db = Object.assign({ accounts: [], categories: [], transactions: [], budgets: [], recurring: [] }, data.db);
      for (const k of ["accounts", "categories", "transactions", "budgets", "recurring"]) if (!Array.isArray(db[k])) db[k] = [];
      try { dbSave(); localStorage.setItem(PREFS_KEY, JSON.stringify(data.prefs || {})); } catch { return toast("تعذّر الحفظ، المساحة ممتلئة", "error"); }
      if (data.currency && CURRENCIES[data.currency]) { setCurrency(data.currency); try { localStorage.setItem("masroofi-currency", currencyCode); } catch {} }
      cache.clear(); toast("تمت استعادة بياناتك"); render();
    });
  };
  rd.readAsText(file);
}
function exportCsv() {
  if (!db.transactions.length) return toast("لا توجد عمليات لتصديرها");
  const cat = new Map(db.categories.map((c) => [c.id, c.name])), acc = new Map(db.accounts.map((x) => [x.id, x.name]));
  const q = (v) => `"${String(v ?? "").replace(/^(?=[=+\-@\t\r])(?!-?\d+(\.\d+)?$)/, "'").replace(/"/g, '""')}"`;
  const rows = [...db.transactions].sort((x, y) => (y.occurred_on || "").localeCompare(x.occurred_on || ""));
  const lines = [["التاريخ", "النوع", "الفئة", "الحساب", "المبلغ", "ملاحظة"].map(q).join(",")]
    .concat(rows.map((t) => [t.occurred_on, KIND_LABELS[t.kind] || t.kind, cat.get(t.category_id) || "", acc.get(t.account_id) || "", t.amount, t.note].map(q).join(",")));
  downloadFile(`masroofi-operations-${toDateString(new Date())}.csv`, "\ufeff" + lines.join("\r\n"), "text/csv;charset=utf-8");
  toast("تم تصدير العمليات");
}
function resetAll() {
  confirmBox({ title: "مسح كل البيانات؟", text: "ستُحذف كل العمليات والحسابات والميزانيات من هذا الجهاز. خذ نسخة احتياطية أولاً إن أردت.", yes: "امسح كل شيء", danger: true }, () => {
    db = { accounts: [], categories: [], transactions: [], budgets: [], recurring: [] };
    try { localStorage.removeItem(PREFS_KEY); localStorage.removeItem(LAST_BACKUP_KEY); } catch {}
    seedDefaults(); cache.clear(); toast("تم مسح البيانات"); go("/app"); render();
  });
}
function openName() {
  const p = loadPrefs();
  openSheet(`<h2>اسمك</h2><p class="desc">يظهر في تحية الصفحة الرئيسية.</p><input id="name-in" maxlength="20" value="${esc(p.name || "")}" placeholder="مثال: خالد" style="width:100%;height:3.25rem;padding:0 1rem;border:1px solid var(--input);border-radius:14px;background:var(--background)"><div class="btns" style="margin-top:1.25rem"><button class="btn primary" id="name-save">حفظ</button></div>`, (sheet) => {
    sheet.querySelector("#name-save").onclick = () => { savePrefs({ ...loadPrefs(), name: sheet.querySelector("#name-in").value.trim() }); closeSheet(); toast("تم الحفظ"); render(); };
  });
}
function setThemeMode(mode) {
  try { mode === "auto" ? localStorage.removeItem("masroofi-theme") : localStorage.setItem("masroofi-theme", mode); } catch {}
  document.documentElement.classList.toggle("dark", mode === "auto" ? matchMedia("(prefers-color-scheme: dark)").matches : mode === "dark");
}
const themeMode = () => { try { return localStorage.getItem("masroofi-theme") || "auto"; } catch { return "auto"; } };
const THEME_LABELS = { light: "فاتح", dark: "داكن", auto: "تلقائي" };
function lastBackupText() {
  let last = null; try { last = localStorage.getItem(LAST_BACKUP_KEY); } catch {}
  return last ? "آخر نسخة: " + new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "long" }).format(new Date(last)) : "لم تأخذ نسخة بعد";
}
function viewMore() {
  const p = loadPrefs(), month = currentMonth();
  const monthTx = db.transactions.filter((t) => (t.occurred_on || "").startsWith(month)).length;
  const accs = db.accounts.filter((x) => !x.archived).length;
  return `<h1 class="page-title">المزيد</h1>
    <section class="more-profile"><a class="mp-id" href="#/more-profile"><span class="mp-logo">${LOGO}</span><span class="mp-copy"><b>${p.name ? esc(p.name) : "أضف اسمك"}</b><small>Masroofi · الإصدار ${APP_VERSION}</small></span><span class="mp-edit">${icon("pencil")}</span></a>
      <div class="mp-stats"><div><b class="num">${monthTx}</b><small>عملية هذا الشهر</small></div><div><b class="num">${accs}</b><small>حساب نشط</small></div><div><b>${currencyCode}</b><small>العملة</small></div></div></section>
    <section class="more-group"><h2>إدارة المصروفات</h2><div class="more-list">
      ${moreRow("/more-accounts", "credit-card", "الحسابات", "الأرصدة والتحويلات بين الحسابات")}
      ${moreRow("/more-budget", "wallet", "الميزانية", "إدارة الميزانية ومتابعة حدود الصرف")}
      ${moreRow("/more-categories", "tag", "الفئات", "عرض الفئات وإضافتها وإدارتها")}
    </div></section>
    <section class="more-group"><h2>التقارير المالية</h2><div class="more-list">
      ${moreRow("/statement", "landmark", "كشف الحساب", "حركات حساباتك وأرصدتها")}
      ${moreRow("/report-center", "chart-no-axes-combined", "التقارير", "تقرير شامل أو أقسام محددة بصيغة PDF")}
    </div></section>
    <section class="more-group"><h2>المظهر والتفضيلات</h2><div class="more-list">
      ${moreRow("/more-theme", themeMode() === "dark" ? "moon" : "sun", "المظهر", THEME_LABELS[themeMode()])}
      ${moreRow("/more-currency", "banknote", "عملتي", `${CURRENCIES[currencyCode][1]} · ${currencyCode}`)}
      ${moreRow("/more-prefs", "sliders", "خصّص رئيستك", "ما يظهر في رئيستك، الحد اليومي ويوم الراتب")}
    </div></section>
    <section class="more-group"><h2>البيانات</h2><div class="more-list">
      ${moreRow("/more-data", "file-text", "بياناتي", `${db.transactions.length} عملية · ${lastBackupText()}`)}
    </div></section>`;
}
async function viewMoreSub(path) {
  const bar = "";
  const head = (t, d) => `<h1 class="page-title">${t}</h1>${d ? `<p class="muted sub-desc">${d}</p>` : ""}`;
  const card = (ic, body) => `<div class="sub-card"><span class="more-icon">${icon(ic)}</span><div>${body}</div></div>`;
  const pickList = (items) => `<div class="cur-list">${items.map(([attr, key, glyph, t, d, on]) => `<button type="button" ${attr}="${key}" aria-pressed="${on}"><span class="cur-flag" aria-hidden="true">${glyph}</span><span class="cur-name"><b>${t}</b><small>${d}</small></span><span class="cur-check" aria-hidden="true">✓</span></button>`).join("")}</div>`;
  if (path === "/more-accounts") return bar + (await viewAccounts());
  if (path === "/more-budget") return bar + (await viewBudget("limits"));
  if (path === "/more-categories") return bar + (await viewBudget("categories"));
  if (path === "/more-profile") {
    const p = loadPrefs();
    return bar + head("ملفي", "اسمك يظهر في تحية الصفحة الرئيسية.") + `<form id="name-form" class="sub-form" novalidate><label for="name-in">الاسم</label><input id="name-in" maxlength="20" value="${esc(p.name || "")}" placeholder="مثال: خالد"><div class="btns"><button type="submit" class="btn primary">حفظ</button></div></form>`;
  }
  if (path === "/more-theme") {
    const m = themeMode();
    return bar + head("المظهر", "اختر شكل التطبيق.") + pickList([["data-theme", "light", icon("sun"), "فاتح", "خلفية بيضاء مريحة نهاراً", m === "light"], ["data-theme", "dark", icon("moon"), "داكن", "أنسب للإضاءة المنخفضة", m === "dark"], ["data-theme", "auto", icon("settings"), "تلقائي", "يتبع إعداد جوالك", m === "auto"]]);
  }
  if (path === "/more-currency") {
    const flags = { QAR: "🇶🇦", SAR: "🇸🇦", AED: "🇦🇪", KWD: "🇰🇼", BHD: "🇧🇭", OMR: "🇴🇲" };
    return bar + head("عملتي", "يتغير اسم العملة فقط، دون تحويل المبالغ المسجلة.") + pickList(Object.entries(CURRENCIES).map(([k, c]) => ["data-currency", k, flags[k], c[1], k, k === currencyCode]));
  }
  if (path === "/more-prefs") return await viewCustomize();
  if (path === "/more-data") return bar + head("بياناتي") + `<p class="more-note" style="margin-top:1rem">بياناتك محفوظة على هذا الجهاز فقط. خذ نسخة احتياطية قبل مسح بيانات المتصفح أو تغيير الجوال.</p><div class="more-list">
      ${moreRow("/more-backup", "download", "نسخة احتياطية", lastBackupText())}
      ${moreRow("/more-restore", "upload", "استعادة نسخة", "من ملف نسخة احتياطية سابقة")}
      ${moreRow("/more-csv", "file-text", "تصدير العمليات", "ملف CSV يفتح في إكسل")}
      ${moreRow("/more-reset", "trash", "مسح كل البيانات", "يحذف كل شيء من هذا الجهاز", "danger")}
    </div>`;
  if (path === "/more-backup") return bar + head("نسخة احتياطية") + card("download", `<b>${db.transactions.length} عملية · ${db.accounts.length} حساب</b><p>ينزّل ملفاً فيه كل عملياتك وحساباتك وميزانياتك وإعداداتك لتحفظه في مكان آمن.</p><p>${lastBackupText()}</p><div class="btns"><button type="button" class="btn primary" id="m-backup">حفظ النسخة الآن</button></div>`);
  if (path === "/more-restore") return bar + head("استعادة نسخة") + card("upload", `<b>من ملف نسخة احتياطية</b><p>اختر ملف Masroofi بصيغة JSON. ستستبدل بياناته بياناتك الحالية بعد تأكيدك.</p><div class="btns"><button type="button" class="btn primary" id="m-restore">اختيار ملف</button></div><input type="file" id="m-file" accept="application/json,.json" hidden>`);
  if (path === "/more-csv") return bar + head("تصدير العمليات") + card("file-text", `<b>${db.transactions.length} عملية</b><p>ملف CSV بالتاريخ والنوع والفئة والحساب والمبلغ والملاحظة، يفتح في إكسل وجداول جوجل.</p><div class="btns"><button type="button" class="btn primary" id="m-csv">تصدير الآن</button></div>`);
  if (path === "/more-reset") return bar + head("مسح كل البيانات") + card("trash", `<b>إجراء لا يمكن التراجع عنه</b><p>تُحذف كل العمليات والحسابات والميزانيات من هذا الجهاز. خذ نسخة احتياطية أولاً إن أردت.</p><div class="btns"><button type="button" class="btn primary" id="m-reset" style="background:var(--destructive)">مسح كل البيانات</button></div>`);
  return bar + head("الصفحة غير موجودة");
}
function bindMoreSub() {
  const v = $("#view");
  const cl = $("#more-close"); if (cl) cl.onclick = () => go("/more");
  const nf = $("#name-form"); if (nf) nf.onsubmit = (e) => { e.preventDefault(); savePrefs({ ...loadPrefs(), name: $("#name-in").value.trim() }); toast("تم الحفظ"); go("/more"); };
  v.querySelectorAll("[data-theme]").forEach((b) => (b.onclick = () => { setThemeMode(b.dataset.theme); render(); }));
  v.querySelectorAll("[data-currency]").forEach((b) => (b.onclick = () => { setCurrency(b.dataset.currency); try { localStorage.setItem("masroofi-currency", currencyCode); } catch {} toast("تم تغيير العملة"); render(); }));
  const pf = $("#pref-page-form"); if (pf) {
    bindHomePrefs(pf); bindLivePreview(pf, loadPrefs());
    pf.onsubmit = (e) => { e.preventDefault(); const er = saveHomePrefs(pf, loadPrefs()), err = $("#p-err", pf); if (er) { err.hidden = false; err.textContent = er; return; } toast("تم الحفظ"); go("/more"); };
  }
}
function viewSettings() {
  const prefs = loadPrefs();
  const dark = document.documentElement.classList.contains("dark");
  return `<h1 class="page-title">الإعدادات</h1>
    <section class="more-group"><h2>المظهر</h2><div class="more-list">
      <button type="button" class="more-row more-action" id="settings-theme"><span class="more-icon">${icon(dark ? "moon" : "sun")}</span><span class="more-copy"><b>الوضع ${dark ? "الداكن" : "الفاتح"}</b><small>التبديل بين المظهر الفاتح والداكن</small></span><span class="more-arrow">${icon("chevron-left")}</span></button>
    </div></section>
    <section class="more-group"><h2>التفضيلات</h2><div class="more-list">
      <button type="button" class="more-row more-action" id="settings-prefs"><span class="more-icon">${icon("sliders")}</span><span class="more-copy"><b>تخصيص التطبيق</b><small>الحد اليومي ويوم الراتب</small></span><span class="more-arrow">${icon("chevron-left")}</span></button>
    </div></section>`;
}

async function viewAccounts() {
  const accounts = await dataAccounts();
  const fixed = (await rest("recurring")).filter((r) => r.kind === "income");
  const accNames = new Map(accounts.map((a) => [a.id, a.name])), curMonth = currentMonth();
  const active = accounts.filter((a) => !a.archived), archived = accounts.filter((a) => a.archived);
  // The wallet total includes every account, including archived accounts, exactly once.
  const total = totalOf(accounts.map((a) => ({ amount: a.balance })));
  // Geometry is taken 1:1 from the reference image (1312 × 897 units).
  const scene = (list, key) => {
    const e = 0, H = 897; // wallet keeps the reference proportions for any number of accounts
    const step = list.length > 1 ? 58 / (list.length - 1) : 0;
    const pct = (v, of) => (v / of * 100).toFixed(3) + "%";
    const top = list.length === 1 ? 219 : 161;
    const cards = list.slice().reverse().map((a, i) => {
      const tone = ["onyx", "platinum", "navy", "gold"][Math.max(0, accounts.findIndex((x) => x.id === a.id)) % 4]; // fixed colour per account
      return `<button type="button" class="wl-card bk wl-${tone}${i === list.length - 1 ? " wl-first wl-current" : ""}" data-acc="${esc(a.id)}" style="top:${pct(top + i * step - 41, H)};height:${pct(700, H)};--dy:${((183 - (list.length - 1 - i) * 180 - top - i * step) / 13.12).toFixed(2)}cqw" aria-label="${esc(a.name)}، ${accountKindLabel(a.kind)}، الرصيد ${formatAmount(a.balance)} ${CURRENCY}"><span class="wl-row"><span class="wl-name">${icon(KIND_ICONS[a.kind] || "wallet")}<span>${esc(a.name)}</span></span><span dir="ltr">${formatAmount(a.balance)} ${CURRENCY}</span></span><span class="wl-line">${CARD_CHIP}<span class="wl-meta"><span>${accountKindLabel(a.kind)}</span><span dir="ltr">•••• ••••</span></span></span><span class="wl-detail">${cardFace(accountKindLabel(a.kind), a.name, formatAmount(a.balance), a.created_at)}</span></button>`;
    }).join("");
    const y = (v) => v + e;
    const pocket = `M122 ${y(465)}H262C292 ${y(465)} 296 ${y(448)} 306 ${y(423)}C318 ${y(394)} 332 ${y(383)} 362 ${y(383)}H1195C1225 ${y(383)} 1240 ${y(394)} 1252 ${y(423)}C1264 ${y(452)} 1276 ${y(465)} 1308 ${y(465)}H1434V${y(828)}Q1434 ${y(938)} 1322 ${y(938)}H234Q122 ${y(938)} 122 ${y(828)}Z`;
    const svg = (cls, body) => `<svg class="${cls}" viewBox="122 41 1312 ${H}" aria-hidden="true">${body}</svg>`;
    const grain = `<filter id="wl-g-${key}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="3" result="n"/><feDiffuseLighting in="n" surfaceScale="1.6" lighting-color="#fff"><feDistantLight azimuth="235" elevation="62"/></feDiffuseLighting><feComposite in2="SourceAlpha" operator="in"/></filter>`;
    const box = `x="122" y="41" width="1312" height="${H}" rx="115"`;
    return `<div class="wl" data-idx="${Math.max(0, list.length - 1)}" data-pocket-panel="${key}"${key === "archived" ? " hidden" : ""} style="aspect-ratio:1312/${H};--lift:${pct(list.length ? Math.max(0, (list.length - 1) * 180 - 142) : 0, 1312)}">
      ${svg("wl-back", `<defs>${grain}</defs><rect class="wl-skin" ${box}/><rect class="wl-grain" ${box} filter="url(#wl-g-${key})"/><rect class="wl-stitch" x="144" y="63" width="1268" height="${H - 44}" rx="95"/>`)}
      ${cards}
      ${svg("wl-pocket", `<path class="wl-skin wl-lip" d="${pocket}"/><path class="wl-grain" d="${pocket}" filter="url(#wl-g-${key})"/><path class="wl-stitch" d="M144 ${y(478)}V${y(828)}Q144 ${y(916)} 234 ${y(916)}H1322Q1412 ${y(916)} 1412 ${y(828)}V${y(478)}"/>`)}
      <div class="wl-total" style="top:${pct(y(500) - 41, H)}"><span>${key === "archived" ? "إجمالي المؤرشفة" : "إجمالي أرصدتك"}</span><b dir="ltr">${formatAmount(key === "archived" ? totalOf(list.map((a) => ({ amount: a.balance }))) : total).replace(/\.\d+$/, "")}<em>${(formatAmount(key === "archived" ? totalOf(list.map((a) => ({ amount: a.balance }))) : total).match(/\.\d+$/) || [".00"])[0]}</em> <small>${CURRENCY}</small></b></div>
      <div class="acc-dots" role="group" aria-label="اختيار البطاقة">${list.map((a, i) => `<button type="button" class="acc-dot${i === list.length - 1 ? " is-on" : ""}" data-i="${i}" aria-label="البطاقة ${i + 1} من ${list.length}"></button>`).join("")}</div>
      <span class="acc-hint">${list.length > 1 ? "اسحب للتنقل، واضغط البطاقة لتفاصيلها" : "اضغط البطاقة لعرض تفاصيلها"}</span>
    </div>`;
  };
  const fixedTotal = totalOf(fixed.map((r) => ({ amount: Number(r.amount) })));
  const fixedRows = fixed.map((r) => `<li><div class="acc-row">
        <span class="acc-row-main"><b>${esc(r.name)}</b><small>يوم ${esc(r.day)} · ${esc(accNames.get(r.account_id) || "حساب غير متاح")}${r.last_logged === curMonth ? " · سُجّل هذا الشهر" : ""}</small></span>
        <span class="acc-row-amount" dir="ltr">+${formatAmount(r.amount)}</span></div></li>`).join("");
  return `<div class="acc-page">
    <section class="acc-section" aria-label="المحفظة">
      <div class="acc-section-head"><h2><span class="acc-section-title-icon" aria-hidden="true">${icon("wallet")}</span>المحفظة</h2><button type="button" class="acc-add-btn" id="acc-add">${icon("plus")} إضافة حساب</button></div>
      <div class="pocket-wallet acc-wallet">
        ${scene(active, "active")}
        ${scene(archived, "archived")}
        <p class="acc-hint">اضغط على المحفظة لعرض البطاقات</p>
      </div>
      <div class="acc-seg" role="tablist" aria-label="قوائم الحسابات">
        <button type="button" class="acc-seg-btn is-active" data-pocket-tab="active" role="tab" aria-selected="true">النشطة<span class="acc-count num">${active.length}</span></button>
        <button type="button" class="acc-seg-btn" data-pocket-tab="archived" role="tab" aria-selected="false">المؤرشفة<span class="acc-count num">${archived.length}</span></button>
      </div>
    </section>
    <section class="acc-section" aria-labelledby="acc-fixed-title">
      <div class="acc-section-head"><h2 id="acc-fixed-title">الدخل الثابت</h2></div>
      ${fixed.length
        ? `<div class="acc-sum"><span>إجمالي الدخل الشهري</span><b class="num" dir="ltr">${formatAmount(fixedTotal)} ${CURRENCY}</b></div><ul class="acc-list">${fixedRows}</ul>`
        : `<p class="acc-empty">لا يوجد دخل ثابت مسجّل حالياً.</p>`}
    </section>
  </div>`;
}

async function viewBudget(mode = "all", monthParam) {
  const month = monthParam || currentMonth();
  const [limits, cats, txs] = await Promise.all([dataBudgets(), dataCategories(), dataMonth(month)]);
  const byCat = new Map(totalsByCategory(txs).map((c) => [c.category, c.total]));
  const rows = [{ key: OVERALL_BUDGET, label: "الشهر كله", icon: icon("target"), spent: spentOf(txs) }, ...cats.filter((c) => c.kind === "expense" && (!c.hidden || limits[c.id] !== undefined)).map((c) => ({ key: c.id, label: c.name, icon: iconFor(c.icon), spent: byCat.get(c.id) || 0 }))];
  const [recsAll, allCats] = await Promise.all([rest("recurring?order=created_at,id"), dataCategories()]);
  const recs = recsAll.filter((r) => r.kind !== "income");
  const catById = new Map(allCats.map((c) => [c.id, c]));
  const accById = new Map((await dataAccounts()).map((a) => [a.id, a]));
  const recHtml = recs.length
    ? recs.map((r) => {
        const done = r.last_logged === month, c = catById.get(r.category_id) || {}, a = accById.get(r.account_id) || {};
        return `<div class="rec"><button type="button" class="rec-main" data-rec="${esc(r.id)}">${iconFor(c.icon)}<span style="min-width:0;flex:1"><span class="rec-name">${esc(r.name)}</span><span class="muted" style="display:block;font-size:.75rem">يوم ${esc(r.day)} من كل شهر · ${esc(c.name || "")} · ${esc(a.name || "")}</span></span><span class="num" style="white-space:nowrap"><span dir="ltr">${formatAmount(r.amount)}</span> ${CURRENCY}</span></button><div class="rec-foot">${done ? `<span class="muted">${icon("check")} سُجّل هذا الشهر</span>` : `<span class="muted">لم يُسجَّل هذا الشهر</span><button type="button" class="rec-log" data-reclog="${esc(r.id)}">سجّل الآن</button>`}</div></div>`;
      }).join("")
    : `<p class="muted" style="margin-top:.75rem;font-size:.875rem;line-height:1.7">لا توجد مصاريف متكررة. أضف إيجاراً أو اشتراكاً ليُسجَّل بمبلغه في يومه.</p>`;
  const catHtml = `<ul class="list">${allCats.map((c) => `<li><button type="button" data-cat-edit="${esc(c.id)}"><span class="ico">${iconFor(c.icon)}</span><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.name)}</span><span class="muted" style="font-size:.75rem">${c.kind === "income" ? "دخل" : "مصروف"}${c.hidden ? " · مخفية" : ""}</span></button></li>`).join("")}</ul>`;
  const overallLimit = limits[OVERALL_BUDGET], overallStatus = overallLimit === undefined ? null : budgetStatus(spentOf(txs), overallLimit);
  const limitedRows = rows.slice(1).filter((row) => limits[row.key] !== undefined);
  const exceededRows = limitedRows.filter((row) => budgetStatus(row.spent, limits[row.key]).level === "over");
  const unbudgeted = rows.slice(1).filter((row) => limits[row.key] === undefined).reduce((sum, row) => sum + row.spent, 0);
  const budgetIntro = mode !== "categories" ? `${monthBar(month, "/budget")}<section class="budget-overview an-card" aria-label="ملخص الميزانية"><div class="rowline"><div><span class="muted" style="font-size:.75rem">إجمالي الصرف</span><div class="budget-total num" dir="ltr">${formatAmount(spentOf(txs))} <small>${CURRENCY}</small></div></div><span class="budget-status-pill ${overallStatus?.level || "plain"}">${overallStatus ? (overallStatus.level === "over" ? "تم تجاوز الحد" : overallStatus.level === "near" ? "اقتربت من الحد" : "ضمن الميزانية") : "لم تحدد حداً عاماً"}</span></div>${overallLimit !== undefined ? `<div class="budget-overview-meta"><span>الحد الشهري <b class="num" dir="ltr">${formatAmount(overallLimit)}</b></span><span>${overallStatus.level === "over" ? "التجاوز" : "المتبقي"} <b class="num" dir="ltr">${formatAmount(Math.abs(overallStatus.remaining))}</b></span></div><div class="budget-overview-meter">${meter(overallStatus.ratio, overallStatus.level)}</div>` : `<p class="muted" style="font-size:.8rem;margin-top:.5rem">حدّد ميزانيتك الشهرية لمتابعة الصرف والمتبقي.</p>`}<div class="budget-overview-foot"><span>${limitedRows.length} فئة لها حدود</span><span>${exceededRows.length} فئة تجاوزت حدها</span><span>غير محدد: <b class="num" dir="ltr">${formatAmount(unbudgeted)}</b></span></div></section>` : "";
  return `<h1 class="page-title">${mode === "categories" ? "الفئات" : "الميزانية"}</h1><p class="muted" style="margin-top:.5rem;font-size:.875rem;line-height:1.7">${mode === "categories" ? "اعرض فئات الدخل والمصروف وأضف فئاتك أو عدّلها وأدرها." : `حدّد أقصى ما تريد صرفه في الشهر، ولكل فئة إن شئت. الحد يتكرر كل شهر، وننبّهك عند بلوغ 80% منه وعند تجاوزه. الأرقام أدناه لشهر ${monthLabel(month)}.`}</p>
  ${budgetIntro}
  ${mode !== "categories" ? `<div class="budget-list-heading"><h2>حدود الصرف</h2><span class="muted">اضغط على أي بند لتعديل حده</span></div><ul class="budget-list" style="margin-top:.75rem;display:grid;gap:.75rem">${rows.map((row) => {
    const limit = limits[row.key], st = limit === undefined ? null : budgetStatus(row.spent, limit);
    return `<li><button type="button" class="budget-item" data-bkey="${esc(row.key)}" data-blabel="${esc(row.label)}" aria-label="حد ${esc(row.label)}"><span class="ico" style="border-radius:.75rem">${row.icon}</span><span style="min-width:0"><span class="rowline"><span style="font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(row.label)}</span><span class="num muted" style="white-space:nowrap">${limit === undefined ? "بدون حد" : `<span dir="ltr">${formatAmount(row.spent)}</span> من <span dir="ltr">${formatAmount(limit)}</span> ${CURRENCY}`}</span></span>${st ? `<span style="display:block;margin-top:.5rem">${meter(st.ratio, st.level)}</span><span style="display:block;margin-top:.375rem;font-size:.75rem" class="${st.level === "over" ? "neg" : "muted"}">${st.level === "over" ? "تجاوزته بمقدار " : "بقي "}<span dir="ltr">${formatAmount(Math.abs(st.remaining))}</span> ${CURRENCY}</span>` : ""}</span></button></li>`;
  }).join("")}</ul>` : ""}
  ${mode === "all" ? `<section class="section"><div class="rowline"><h2>المصاريف المتكررة</h2><button type="button" class="link-btn" id="new-rec" style="width:auto;padding:0 .25rem">＋ جديد</button></div>${recHtml}</section>` : ""}
  ${mode !== "limits" ? `<section class="section" style="margin-top:1.5rem"><div class="rowline"><h2>الفئات</h2><button type="button" class="link-btn" id="new-cat" style="width:auto;padding:0 .25rem">＋ فئة جديدة</button></div>${catHtml}</section>` : ""}`;
}

// بطاقة الصرف اليومي: آخر 7 أيام مقارنةً بالحد اليومي
async function weekCard() {
  const now = new Date(), today = toDateString(now), prefs = loadPrefs();
  const days = [6, 5, 4, 3, 2, 1, 0].map((n) => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - n); return { key: toDateString(d), letter: "حنثرخجس"[d.getDay()] }; });
  const months = [...new Set([...days.map((d) => monthOf(d.key)), currentMonth()])];
  const [limits, ...lists] = await Promise.all([dataBudgets(), ...months.map((m) => dataMonth(m))]);
  const txs = lists.flat(), cur = txs.filter((t) => monthOf(t.date) === currentMonth());
  const sumDay = (key) => totalOf(txs.filter((t) => t.kind === "expense" && t.date === key && !t.outside_limit));
  const limit = limitFor({ prefs, limits, txs: cur, pendingInc: await pendingFixedIncome(now), today: now });
  const values = days.map((d) => sumDay(d.key)), peak = Math.max(1, limit || 0, ...values), px = (v) => Math.round((v / peak) * 130);
  const overDays = limit > 0 ? values.filter((v) => v > limit).length : 0;
  const tone = (v) => !(limit > 0) || v < limit * 0.8 ? "ok" : v <= limit ? "near" : "over";
  return `<section class="week-card" aria-label="الصرف اليومي"><header><h2>الصرف اليومي</h2><span>آخر ٧ أيام</span></header><div class="week-bars">${days.map((d, i) => { const v = values[i], isToday = d.key === today, over = limit > 0 && v > limit; return `<div class="week-day${isToday ? " today" : ""}"><div class="week-col">${v > 0 ? `<small class="num${over ? " ov" : ""}">${formatAmount(v)}</small>${over ? `<small class="num ex">+${formatAmount(v - limit)}</small><div class="week-stack" style="height:${px(v)}px"><i class="over" style="height:${Math.max(3, px(v - limit))}px"></i><i class="ok" style="height:${px(limit)}px"></i></div>` : `<i class="${tone(v)}" style="height:${Math.max(8, px(v))}px"></i>`}` : `<i class="none"></i>`}${limit > 0 ? `<em style="bottom:${px(limit)}px"></em>` : ""}${i === 0 && limit > 0 ? `<span class="week-tag" style="bottom:${px(limit) + 4}px">الحد ${formatAmount(limit)}</span>` : ""}</div><b>${d.letter}</b></div>`; }).join("")}</div>${limit > 0 ? `<p class="week-sum ${overDays ? "has-over" : ""}">${overDays ? `تجاوزت حدّك في ${overDays} ${overDays === 1 ? "يوم" : "أيام"} من آخر ٧ أيام` : "لم تتجاوز حدّك خلال آخر ٧ أيام"}</p>` : ""}<footer><span><i class="ok"></i>ضمن حدّك</span><span><i class="near"></i>اقتراب</span><span><i class="over"></i>تجاوز</span><span class="week-limit"><i></i>خط الحد</span></footer></section>`;
}

/* بطاقة آخر ستة أشهر: أعمدة مصروف/دخل بقيم ظاهرة وخط متوسط وتفاصيل الشهر المختار */
function monthsCard({ months, month, spentBy, incomeBy }) {
  const MAXH = 96, peak = Math.max(1, ...spentBy, ...incomeBy), hpx = (v) => (v > 0 ? Math.max(4, Math.round((v / peak) * MAXH)) : 0);
  const k = (v) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, "")}k` : String(Math.round(v)));
  const filled = spentBy.filter((v) => v > 0), avg = filled.length ? round2(filled.reduce((a, b) => a + b, 0) / filled.length) : 0;
  const topI = spentBy.indexOf(Math.max(...spentBy));
  const details = months.map((m, i) => {
    const net = round2(incomeBy[i] - spentBy[i]), c = i > 0 && spentBy[i - 1] > 0 ? changePercent(spentBy[i], spentBy[i - 1]) : null;
    return `<b>${esc(monthLabel(m))}</b><div class="m6-d"><span>صرفت <b class="num" dir="ltr">${formatAmount(spentBy[i])}</b></span><span>دخلك <b class="num" dir="ltr">${formatAmount(incomeBy[i])}</b></span><span>الصافي <b class="num ${net < 0 ? "neg" : "pos"}" dir="ltr">${net > 0 ? "+" : net < 0 ? "−" : ""}${formatAmount(Math.abs(net))}</b></span></div>${c === null ? "" : `<small class="${c > 0 ? "up" : "down"}">${c > 0 ? "↗ أعلى" : c < 0 ? "↘ أقل" : "مثل"} من الشهر السابق${c === 0 ? "" : ` بنسبة <span dir="ltr">${Math.abs(c)}%</span>`}</small>`}`;
  });
  const sel = Math.max(0, months.indexOf(month));
  return `<section class="an-card m6-section" aria-label="آخر ستة أشهر" data-details="${esc(JSON.stringify(details))}"><div class="rowline"><h2 style="margin:0">آخر ${HISTORY_MONTHS} أشهر</h2><span class="m6-legend"><i class="sp"></i>المصروف<i class="in"></i>الدخل</span></div>
  <div class="m6">${avg > 0 ? `<span class="m6-avg" style="bottom:calc(1.8rem + ${hpx(avg)}px)"><em>المتوسط ${k(avg)}</em></span>` : ""}${months.map((m, i) => `<button type="button" class="m6-col" data-m6-i="${i}" aria-pressed="${i === sel}" aria-label="${esc(monthLabel(m))}"><span class="m6-bars"><span class="m6-v num">${spentBy[i] > 0 ? k(spentBy[i]) : ""}</span><span class="m6-pair"><i class="sp" style="height:${hpx(spentBy[i])}px"></i><i class="in" style="height:${hpx(incomeBy[i])}px"></i></span></span><b>${shortMonthLabel(m)}</b></button>`).join("")}</div>
  <div class="m6-detail" id="m6-detail">${details[sel]}</div>
  ${avg > 0 ? `<p class="m6-sum">متوسط صرفك الشهري <b class="num" dir="ltr">${formatAmount(avg)}</b> ${CURRENCY}${filled.length > 1 ? ` · أعلى شهر ${esc(shortMonthLabel(months[topI]))} (<span class="num" dir="ltr">${formatAmount(spentBy[topI])}</span>)` : ""}</p>` : ""}</section>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-m6-i]"); if (!b) return;
  const box = b.closest(".m6-section"), i = Number(b.dataset.m6I);
  try { const d = JSON.parse(box.dataset.details); const t = box.querySelector("#m6-detail"); if (t && d[i]) t.innerHTML = d[i]; } catch {}
  box.querySelectorAll("[data-m6-i]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
});
/* ===================== تحليل احترافي ===================== */
const WD_NAMES = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat("ar", { weekday: "long" }).format(new Date(2023, 0, 1 + i)));
function analysisModel({ expenses, spentBy, incomeBy, month }) {
  const N = daysInMonth(month), isCur = month === currentMonth(), todayN = new Date().getDate(), upTo = isCur ? todayN : N;
  const prevMonth = shiftMonth(month, -1), prevN = daysInMonth(prevMonth);
  const monthExp = expenses.filter((e) => monthOf(e.date) === month), prevExp = expenses.filter((e) => monthOf(e.date) === prevMonth);
  const spent = totalOf(monthExp), income = incomeBy[incomeBy.length - 1] || 0;
  const dayArr = (list, n) => { const a = Array(n).fill(0); for (const e of list) a[Number(e.date.slice(8, 10)) - 1] += e.amount; return a; };
  const cumOf = (a, upto) => { let run = 0; return a.slice(0, upto).map((v) => (run = round2(run + v))); };
  const cum = cumOf(dayArr(monthExp, N), upTo), prevCum = cumOf(dayArr(prevExp, prevN), prevN);
  const projected = isCur && todayN > 0 ? round2((spent / todayN) * N) : spent;
  const older = spentBy.slice(0, -1).filter((v) => v > 0), avgOlder = older.length ? round2(older.reduce((a, b) => a + b, 0) / older.length) : 0;
  const wd = Array(7).fill(0); for (const e of monthExp) wd[parseDate(e.date).getDay()] += e.amount;
  const byCat = totalsByCategory(monthExp), prevByCat = new Map(totalsByCategory(prevExp).map((x) => [x.category, x.total]));
  const rate = income > 0 ? Math.round(((income - spent) / income) * 100) : null;
  return { N, isCur, todayN, spent, income, projected, cum, prevCum, prevN, prevMonth, avgOlder, wd, byCat, prevByCat, monthExp, prevExp, rate };
}
function analysisHealth(m) {
  const lvl = m.rate === null ? null : m.rate >= 20 ? ["ممتاز", "good"] : m.rate >= 10 ? ["جيد", "good"] : m.rate >= 0 ? ["ضعيف", "warn"] : ["عجز", "bad"];
  const vs = m.avgOlder > 0 ? changePercent(m.projected, m.avgOlder) : null;
  const kpis = [
    ["معدل الادخار", m.rate === null ? "—" : `<span dir="ltr">${m.rate}%</span>`, lvl ? lvl[0] : "أضف دخلك لحسابه", lvl ? lvl[1] : ""],
    [m.isCur ? "المتوقع آخر الشهر" : "إجمالي الشهر", `<span dir="ltr">${formatAmount(m.projected)}</span> <small>${CURRENCY}</small>`, m.isCur ? "حسب معدل صرفك الحالي" : "", ""],
    ["مقارنة بمتوسطك", vs === null ? "—" : `<span dir="ltr">${vs > 0 ? "+" : ""}${vs}%</span>`, vs === null ? "لا أشهر سابقة كافية" : vs > 0 ? "أعلى من المعتاد" : "أقل من المعتاد", vs === null ? "" : vs > 0 ? "warn" : "good"],
    ["عمليات الصرف", `<span dir="ltr">${m.monthExp.length}</span>`, `بمتوسط <span dir="ltr">${formatAmount(m.monthExp.length ? round2(m.spent / m.monthExp.length) : 0)}</span> للعملية`, ""],
  ];
  const meter = m.rate === null ? "" : `<div class="an-meter ${lvl[1]}" role="img" aria-label="معدل الادخار"><i style="width:${Math.max(0, Math.min(100, m.rate))}%"></i></div><p class="an-note">تُعدّ نسبة ادخار 20% فأكثر ممتازة.</p>`;
  return `<section class="an-card" aria-label="الصحة المالية"><h2>الصحة المالية</h2><div class="an-kpis">${kpis.map(([l, v, n, t]) => `<div class="an-kpi"><span>${l}</span><b class="num">${v}</b><small class="${t}">${n}</small></div>`).join("")}</div>${meter}</section>`;
}
function analysisInsightsHtml(m, catName) {
  const out = [], pct = (a, b) => Math.round((a / b) * 100);
  if (m.byCat[0]) out.push(["info", `${esc(catName(m.byCat[0].category))} أكبر بنودك: ${pct(m.byCat[0].total, m.spent)}% من مصروف الشهر.`]);
  if (m.isCur && m.income > 0 && m.todayN >= 3) {
    const gap = round2(m.income - m.projected);
    out.push(gap >= 0 ? ["good", `بمعدل صرفك الحالي ستنهي الشهر بحوالي ${formatAmount(m.projected)} ${CURRENCY}، ويبقى لك نحو ${formatAmount(gap)} ${CURRENCY}.`]
      : ["warn", `بمعدل صرفك الحالي سيصل مصروفك إلى حوالي ${formatAmount(m.projected)} ${CURRENCY}، أعلى من دخلك بنحو ${formatAmount(-gap)} ${CURRENCY}.`]);
  }
  if (m.avgOlder > 0) { const c = changePercent(m.projected, m.avgOlder); if (c !== null && Math.abs(c) >= 10) out.push([c > 0 ? "warn" : "good", `${m.isCur ? "المتوقع لهذا الشهر" : "مصروفك"} ${c > 0 ? "أعلى" : "أقل"} من متوسط الأشهر السابقة بنسبة ${Math.abs(c)}%.`]); }
  let best = null;
  for (const x of m.byCat) { const prev = m.prevByCat.get(x.category) || 0, diff = x.total - prev, c = changePercent(x.total, prev); if (c !== null && diff > 0 && c >= 25 && (!best || diff > best.diff)) best = { x, c, diff }; }
  if (best) out.push(["warn", `صرفك على ${esc(catName(best.x.category))} ارتفع ${best.c}% عن الشهر السابق (+${formatAmount(round2(best.diff))} ${CURRENCY}).`]);
  const top = Math.max(...m.wd);
  if (m.monthExp.length >= 7 && top > 0) out.push(["info", `أكثر أيامك صرفاً هو ${WD_NAMES[m.wd.indexOf(top)]} بنسبة ${pct(top, m.spent)}% من المصروف.`]);
  if (!out.length) return "";
  return `<section class="an-card" aria-label="رؤى"><h2>رؤى من بياناتك</h2><ul class="an-insights">${out.slice(0, 5).map(([t, x]) => `<li class="${t}"><span class="dot"></span><span>${x}</span></li>`).join("")}</ul></section>`;
}
function analysisCharts(m, catName, color) {
  let h = "";
  // مسار الصرف التراكمي مقابل الشهر السابق
  const W = 320, H = 150, P = 14, nMax = Math.max(m.N, m.prevN);
  const maxV = Math.max(1, m.cum[m.cum.length - 1] || 0, m.prevCum[m.prevCum.length - 1] || 0, m.projected);
  const X = (d) => round2(P + (d / Math.max(1, nMax - 1)) * (W - 2 * P)), Y = (v) => round2(H - P - (v / maxV) * (H - 2 * P));
  const pts = (a) => a.map((v, d) => `${X(d)},${Y(v)}`).join(" ");
  const last = m.cum.length - 1;
  const proj = m.isCur && last >= 0 && m.cum.length < m.N ? `<line class="an-proj" x1="${X(last)}" y1="${Y(m.cum[last])}" x2="${X(m.N - 1)}" y2="${Y(m.projected)}"/>` : "";
  const hasPrev = m.prevCum.length && m.prevCum[m.prevCum.length - 1] > 0;
  h += `<section class="an-card" aria-label="مسار الصرف"><h2>مسار الصرف خلال الشهر</h2><div dir="ltr"><svg viewBox="0 0 ${W} ${H}" class="an-svg" role="img" aria-label="الصرف التراكمي"><line class="an-axis" x1="${P}" y1="${H - P}" x2="${W - P}" y2="${H - P}"/>${hasPrev ? `<polyline class="an-prev" points="${pts(m.prevCum)}"/>` : ""}<polyline class="an-cur" points="${pts(m.cum)}"/>${proj}${last >= 0 ? `<circle class="an-dot" cx="${X(last)}" cy="${Y(m.cum[last])}" r="4"/>` : ""}<text class="an-tick" x="${P}" y="${H - 2}">1</text><text class="an-tick" x="${X(Math.round((nMax - 1) / 2))}" y="${H - 2}" text-anchor="middle">${Math.round((nMax + 1) / 2)}</text><text class="an-tick" x="${W - P}" y="${H - 2}" text-anchor="end">${nMax}</text></svg></div><p class="an-legend"><span><i class="cur"></i>${m.isCur ? "هذا الشهر" : esc(monthLabel(shiftMonth(m.prevMonth, 1)))}</span>${hasPrev ? `<span><i class="prev"></i>${esc(monthLabel(m.prevMonth))}</span>` : ""}${proj ? `<span><i class="proj"></i>التوقع</span>` : ""}</p></section>`;
  // الصرف حسب أيام الأسبوع
  const order = [6, 0, 1, 2, 3, 4, 5], mx = Math.max(1, ...m.wd), peak = m.wd.indexOf(Math.max(...m.wd));
  h += `<section class="an-card" aria-label="أيام الأسبوع"><h2>الصرف حسب أيام الأسبوع</h2><div class="an-wd">${order.map((k) => `<div class="${k === peak && m.wd[k] > 0 ? "peak" : ""}"><small class="num">${m.wd[k] > 0 ? formatAmount(m.wd[k]) : ""}</small><i style="height:${m.wd[k] > 0 ? Math.max(6, Math.round((m.wd[k] / mx) * 90)) : 3}px"></i><b>${WD_NAMES[k].replace(/^ال/, "")}</b></div>`).join("")}</div></section>`;
  // مقارنة الفئات بالشهر السابق
  if (m.prevExp.length && m.byCat.length) {
    h += `<section class="an-card" aria-label="مقارنة الفئات"><h2>الفئات مقارنةً بالشهر السابق</h2><ul class="an-cmp">${m.byCat.slice(0, 6).map(({ category, total }) => {
      const prev = m.prevByCat.get(category) || 0, c = changePercent(total, prev);
      const badge = prev <= 0 ? `<em class="new">جديد</em>` : c === 0 ? `<em>ثابت</em>` : `<em class="${c > 0 ? "up" : "down"}" dir="ltr">${c > 0 ? "↗ +" : "↘ "}${c}%</em>`;
      return `<li><span class="dot" style="background:${color(category)}"></span><span class="nm">${esc(catName(category))}</span><span class="num" dir="ltr">${formatAmount(total)}</span>${badge}</li>`;
    }).join("")}</ul></section>`;
  }
  return h;
}
async function viewReports(monthParam) {
  const month = monthParam || currentMonth();
  const [history, cats, allMonthTxs, accounts] = await Promise.all([dataHistory(month), dataCategories(), dataMonth(month), dataAccounts()]);
  const months = lastMonths(month, HISTORY_MONTHS), catName = (id) => (cats.find((c) => c.id === id) || {}).name || "فئة محذوفة";
  const expenses = history.filter((r) => r.kind === "expense"), incomes = history.filter((r) => r.kind === "income");
  const spentBy = totalsByMonth(expenses, months), incomeBy = totalsByMonth(incomes, months), peak = Math.max(1, ...spentBy, ...incomeBy);
  const monthExp = expenses.filter((e) => monthOf(e.date) === month), spent = totalOf(monthExp), income = incomeBy[incomeBy.length - 1] || 0;
  const prev = spentBy[spentBy.length - 2] || 0, change = changePercent(spent, prev), byCat = totalsByCategory(monthExp);
  const largest = monthExp.reduce((m, e) => Math.max(m, e.amount), 0), balance = balanceOf(income, spent);
  const color = (c) => { const rank = byCat.findIndex((x) => x.category === c); return `var(--chart-${Math.min(rank < 0 ? 8 : rank + 1, 8)})`; };
  let angle = 0; const slices = byCat.map(({ category, total }) => { const from = angle; angle += spent > 0 ? (total / spent) * 100 : 0; return `${color(category)} ${from}% ${angle}%`; });
  const monthOperations = allMonthTxs.length;
  const transferCount = allMonthTxs.filter((t) => t.kind === "transfer").length;
  const stats = [["المتوسط اليومي", dailyAverage(spent, month)], ["أكبر مصروف", largest], ["الدخل", income], [balance < 0 ? "صرفت فوق دخلك" : "المتبقي من الدخل", Math.abs(balance)], ["عدد العمليات", monthOperations], ["التحويلات", transferCount]];
  let h = monthBar(month, "/reports");
  h += `<button type="button" class="reports-entry-card" id="open-report-center"><span class="reports-entry-icon">${icon("chart-no-axes-combined")}</span><span class="reports-entry-copy"><b>التقارير</b><small>تقرير شامل، وتقارير الدخل والمصروفات والأداء والحسابات والتحويلات</small></span><span class="reports-entry-arrow">${icon("chevron-left")}</span></button>`;
  h += `<section class="hero" aria-label="ملخص الشهر"><p class="lbl">صرفت في ${month === currentMonth() ? "هذا الشهر" : monthLabel(month)}</p><p class="big"><b class="num" dir="ltr">${formatAmount(spent)}</b><span>${CURRENCY}</span></p><p class="sub">${change === null ? "لا توجد مصاريف في الشهر السابق للمقارنة." : change === 0 ? "مثل الشهر السابق تماماً." : `${change > 0 ? "↗ أكثر من" : "↘ أقل من"} الشهر السابق بنسبة <span dir="ltr">${Math.abs(change)}%</span>`}</p></section>`;
  h += `<section style="margin-top:1rem" aria-label="أرقام الشهر"><dl class="stat-grid" style="margin-top:0">${stats.map(([l, v], i) => `<div class="stat"><dt>${l}</dt><dd class="num"><span dir="ltr">${i >= 4 ? v : formatAmount(v)}</span>${i >= 4 ? "" : ` <small class="muted">${CURRENCY}</small>`}</dd></div>`).join("")}</dl></section>`;
  const am = analysisModel({ expenses, spentBy, incomeBy, month });
  if (spent > 0) h += analysisHealth(am) + analysisInsightsHtml(am, catName);
  if (month === currentMonth()) h += await weekCard();
  h += monthsCard({ months, month, spentBy, incomeBy });
  h += `<section class="section" aria-label="التوزيع على الفئات"><h2 class="muted" style="font-size:.875rem;font-weight:600">أين ذهب المصروف</h2>`;
  h += byCat.length === 0 ? `<p class="dashed" style="margin-top:.75rem;padding:2.5rem 1.5rem">لا توجد مصاريف في هذا الشهر.</p>`
    : `<div class="bordered" style="margin-top:.75rem"><div class="donut" style="background:conic-gradient(${slices.join(", ")})" aria-hidden="true"><div><b class="num" dir="ltr" style="font-size:1.5rem">${formatAmount(spent)}</b><span class="muted" style="font-size:.75rem">${CURRENCY}</span></div></div><ul class="legend">${byCat.map(({ category, total }) => `<li><span class="dot" style="background:${color(category)}"></span><span style="font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(catName(category))}</span><span class="num muted" dir="ltr">${Math.round((total / spent) * 100)}%</span><span class="num" style="min-width:6rem;text-align:end"><span dir="ltr">${formatAmount(total)}</span> <small class="muted">${CURRENCY}</small></span></li>`).join("")}</ul></div>`;
  h += `</section>`;
  const accName = new Map(accounts.map((a) => [a.id, a.name]));
  const byAccount = new Map();
  for (const t of allMonthTxs) if (t.kind === "expense" && t.account_id) byAccount.set(t.account_id, (byAccount.get(t.account_id) || 0) + Number(t.amount));
  const accountRows = [...byAccount.entries()].sort((a, b) => b[1] - a[1]);
  if (accountRows.length) h += `<section class="an-card" aria-label="الصرف حسب الحساب"><h2>الصرف حسب الحساب</h2><ul class="an-cmp an-account-list">${accountRows.map(([id, total]) => `<li><span class="nm">${esc(accName.get(id) || "حساب محذوف")}</span><span class="num" dir="ltr">${formatAmount(total)}</span><span class="an-account-share">${spent ? Math.round(total / spent * 100) : 0}%</span></li>`).join("")}</ul></section>`;
  if (spent > 0) h += analysisCharts(am, catName, color);
  return h;
}

/* ===================== كشف الحساب والتقارير وتصدير PDF ===================== */
// هذه الوظائف تقرأ من `db` مباشرة (مصدر البيانات الوحيد) ولا تكتب فيه أبداً.
const WEEK_START_DAY = 6; // السبت أول أيام الأسبوع، وهو المعتاد في دول الخليج
// يتذكّر من أين فُتحت صفحة الكشف أو التقارير ليعيد زر الإغلاق إليها
const openedFrom = {};
window.addEventListener("hashchange", (e) => {
  repState.panel = ""; stmtOpts.panel = "";
  const path = (url) => (url.split("#")[1] || "").split("?")[0];
  openedFrom[path(e.newURL)] = path(e.oldURL);
});
const PERIOD_OPTIONS = [["salary", "دورة الراتب"], ["month", "هذا الشهر"], ["prev_month", "الشهر السابق"], ["last3", "آخر 3 أشهر"], ["year", "هذه السنة"], ["all", "كل العمليات"], ["custom", "فترة مخصصة"]];
const TYPE_OPTIONS = [["all", "جميع العمليات"], ["income", "الدخل فقط"], ["expense", "المصروفات فقط"], ["transfer", "التحويلات فقط"]];
const REPORT_OPTIONS = [["full", "الشامل"], ["income", "الدخل"], ["expenses", "المصروفات"], ["performance", "الأداء المالي"], ["accounts", "الحسابات"], ["transfers", "التحويلات"]];
const DAY_MS = 86400000;
const dayNum = (s) => { const [y, m, d] = s.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / DAY_MS); };
const dayStr = (n) => new Date(n * DAY_MS).toISOString().slice(0, 10);
const daySpan = (a, b) => dayNum(b) - dayNum(a) + 1;
const nextDay = (s) => dayStr(dayNum(s) + 1);
const isDateStr = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && toDateString(parseDate(s)) === s;
const rangeIsValid = (r) => !!r && isDateStr(r.start) && isDateStr(r.end) && r.start <= r.end;
const rangeLabel = (r) => `من ${r.start} إلى ${r.end}`;
const nowStamp = () => { const d = new Date(); return `${toDateString(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const sumAmt = (list) => round2(list.reduce((s, t) => s + (Number(t.amount) || 0), 0));
const sumMap = (m) => round2([...m.values()].reduce((s, v) => s + v, 0));
const shareOf = (a, b) => (b > 0 ? `${+((a / b) * 100).toFixed(1)}%` : "—");
const pdfNum = (v) => Number(v || 0).toLocaleString("en-US", { minimumFractionDigits: DECIMALS, maximumFractionDigits: DECIMALS });
const isNumericText = (s) => /^[\d\s.,+\-−%]+$/.test(String(s));
const nameMap = (list) => new Map(list.map((x) => [x.id, x.name]));
const isAllScope = (accountId) => !accountId || accountId === "all";
const scopeIds = (accountId) => new Set((isAllScope(accountId) ? db.accounts : db.accounts.filter((a) => a.id === accountId)).map((a) => a.id));
const kp = (l, v, m = false) => ({ l, v, m });
const changeText = (cur, prev) => { const c = changePercent(cur, prev); return c === null ? "لا توجد بيانات للمقارنة" : `${c > 0 ? "+" : ""}${c}%`; };
const changeSentence = (cur, prev) => { const c = changePercent(cur, prev); return c === null ? "لا يمكن حساب نسبة التغير لعدم وجود بيانات في فترة المقارنة." : c > 0 ? `بزيادة ${c}%.` : c < 0 ? `بانخفاض ${-c}%.` : "دون تغير."; };

/* ----- الفترات ----- */
function periodRange(key, custom = {}) {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
  let start, end;
  if (key === "salary") {
    // من آخر يوم راتب إلى اليوم السابق للراتب القادم
    const payday = Number(loadPrefs().payday) || 27;
    const payOn = (mm) => new Date(y, mm, Math.min(payday, new Date(y, mm + 1, 0).getDate()));
    const from = now.getDate() >= payOn(m).getDate() ? m : m - 1;
    const next = payOn(from + 1);
    start = toDateString(payOn(from)); end = toDateString(new Date(next.getFullYear(), next.getMonth(), next.getDate() - 1));
  }
  else if (key === "last3") { start = toDateString(new Date(y, m - 2, 1)); end = toDateString(new Date(y, m + 1, 0)); }
  else if (key === "prev_month") { start = toDateString(new Date(y, m - 1, 1)); end = toDateString(new Date(y, m, 0)); }
  else if (key === "year") { start = `${y}-01-01`; end = `${y}-12-31`; }
  else if (key === "all") {
    const dates = db.transactions.map((t) => t.occurred_on).filter(Boolean).sort();
    start = dates[0] || toDateString(now); end = dates[dates.length - 1] || start;
  }
  else if (key === "custom") { start = custom.from || ""; end = custom.to || ""; }
  else { start = toDateString(new Date(y, m, 1)); end = toDateString(new Date(y, m + 1, 0)); }
  return { key, start, end };
}
// الفترة المقارنة: الشهر الكامل يُقارن بالشهر السابق، والسنة الكاملة بالسنة السابقة،
// وغير ذلك تُقارن بفترة بالعدد نفسه من الأيام تنتهي قبل بداية الفترة مباشرة
function previousRange(r) {
  const y = +r.start.slice(0, 4), mo = +r.start.slice(5, 7);
  if (r.start === `${y}-${pad(mo)}-01` && r.end === toDateString(new Date(y, mo, 0)))
    return { key: "prev", start: toDateString(new Date(y, mo - 2, 1)), end: toDateString(new Date(y, mo - 1, 0)) };
  if (r.start === `${y}-01-01` && r.end === `${y}-12-31`) return { key: "prev", start: `${y - 1}-01-01`, end: `${y - 1}-12-31` };
  const n = daySpan(r.start, r.end), end = dayStr(dayNum(r.start) - 1);
  return { key: "prev", start: dayStr(dayNum(end) - n + 1), end };
}
function periodSlug(r) {
  const mo = r.start.slice(0, 7);
  return r.start === `${mo}-01` && r.end === toDateString(new Date(+mo.slice(0, 4), +mo.slice(5, 7), 0)) ? mo : `${r.start}_${r.end}`;
}
function customDefaults(o) {
  const n = new Date();
  if (!o.from) o.from = toDateString(new Date(n.getFullYear(), n.getMonth(), 1));
  if (!o.to) o.to = toDateString(n);
}

/* ----- الأرصدة والحركات (مطابقة لمنطق localBalance) ----- */
// الرصيد عند بداية يوم معين، أي بعد كل العمليات السابقة له
function balancesAt(dateStr, ids) {
  const bal = new Map(db.accounts.filter((a) => ids.has(a.id)).map((a) => [a.id, Number(a.opening_balance) || 0]));
  for (const t of db.transactions) {
    if (t.occurred_on >= dateStr) continue;
    const amt = Number(t.amount) || 0;
    if (bal.has(t.account_id)) bal.set(t.account_id, bal.get(t.account_id) + (t.kind === "income" ? amt : -amt));
    if (t.to_account_id && bal.has(t.to_account_id)) bal.set(t.to_account_id, bal.get(t.to_account_id) + amt);
  }
  for (const k of bal.keys()) bal.set(k, round2(bal.get(k)));
  return bal;
}
// إجماليات كل حساب داخل الفترة. التحويل يُحسب مرة في الصادر ومرة في الوارد لحسابيهما فقط.
function accountFlows(ids, range) {
  const f = new Map([...ids].map((id) => [id, { income: 0, expense: 0, tin: 0, tout: 0 }]));
  for (const t of db.transactions) {
    if (t.occurred_on < range.start || t.occurred_on > range.end) continue;
    const amt = Number(t.amount) || 0, src = f.get(t.account_id), dst = t.to_account_id ? f.get(t.to_account_id) : null;
    if (src) {
      if (t.kind === "income") src.income += amt;
      else if (t.kind === "expense") src.expense += amt;
      else if (t.kind === "transfer") src.tout += amt;
    }
    if (dst && t.kind === "transfer") dst.tin += amt;
  }
  for (const v of f.values()) for (const k of Object.keys(v)) v[k] = round2(v[k]);
  return f;
}
const sortTxs = (list) => [...list].sort((x, y) => x.occurred_on.localeCompare(y.occurred_on) || String(x.created_at || "").localeCompare(String(y.created_at || "")) || String(x.id).localeCompare(String(y.id)));

/* ----- كشف الحساب ----- */
function buildStatement(accountId, range, type) {
  const isAll = isAllScope(accountId), ids = scopeIds(accountId), accs = db.accounts.filter((a) => ids.has(a.id));
  const accName = nameMap(db.accounts), catName = nameMap(db.categories);
  const open = balancesAt(range.start, ids), close = balancesAt(nextDay(range.end), ids), flows = accountFlows(ids, range);
  const openingTotal = sumMap(open), closingTotal = sumMap(close);
  let run = openingTotal;
  const rows = [];
  for (const t of sortTxs(db.transactions.filter((x) => x.occurred_on >= range.start && x.occurred_on <= range.end))) {
    const amt = Number(t.amount) || 0, inA = ids.has(t.account_id), inB = !!t.to_account_id && ids.has(t.to_account_id);
    const from = accName.get(t.account_id) || "حساب محذوف", to = accName.get(t.to_account_id) || "حساب محذوف";
    if (t.kind === "transfer" && (inA || inB)) {
      if (inA) run -= amt;
      if (inB) run += amt;
      rows.push({
        id: t.id, kind: "transfer", date: t.occurred_on,
        desc: isAll ? `تحويل من ${from} إلى ${to}` : inA ? `تحويل إلى ${to}` : `تحويل من ${from}`,
        account: isAll ? "بين حساباتك" : inA ? from : to, category: "تحويل",
        inAmt: !isAll && inB ? amt : null, outAmt: !isAll && inA ? amt : null, balance: round2(run),
      });
    } else if ((t.kind === "income" || t.kind === "expense") && inA) {
      run += t.kind === "income" ? amt : -amt;
      const category = catName.get(t.category_id) || "فئة محذوفة";
      rows.push({
        id: t.id, kind: t.kind, date: t.occurred_on, desc: String(t.note ?? "").trim() || category, account: from, category,
        inAmt: t.kind === "income" ? amt : null, outAmt: t.kind === "expense" ? amt : null, balance: round2(run),
      });
    }
  }
  const shown = rows.filter((r) => type === "all" || r.kind === type).map((r, i) => ({ ...r, no: i + 1 }));
  let income = 0, expenses = 0, tin = 0, tout = 0;
  for (const f of flows.values()) { income += f.income; expenses += f.expense; tin += f.tin; tout += f.tout; }
  const summary = { opening: openingTotal, income: round2(income), expenses: round2(expenses), transfersIn: round2(tin), transfersOut: round2(tout), net: round2(closingTotal - openingTotal), closing: closingTotal };
  const integrity = round2(run) === closingTotal && round2(openingTotal + income - expenses + tin - tout) === closingTotal;
  return {
    isAll, accountId: isAll ? null : accountId, accounts: accs, range, type, summary, rows: shown, totalRows: rows.length, integrity,
    perAccount: accs.map((a) => ({ id: a.id, name: a.name, kind: a.kind, opening: round2(open.get(a.id)), closing: round2(close.get(a.id)), ...flows.get(a.id) })),
  };
}
function statementNotes(st) {
  const out = [];
  if (st.isAll) out.push("التحويلات بين حساباتك لا تُحسب دخلاً أو مصروفاً، وتظهر في الجدول مرة واحدة بدون مبالغ في عمودي الدخل والمصروف.");
  else out.push("تظهر التحويلات الواردة في عمود الدخل والصادرة في عمود المصروف لبيان أثرها على رصيد الحساب، ولا تُحسب ضمن إجمالي الدخل والمصروفات.");
  if (st.type !== "all") out.push("الجدول معروض حسب النوع المختار، أما الملخص والأرصدة فتشمل كل حركات الحساب في الفترة.");
  if (!st.integrity) out.push("تنبيه: الأرصدة المحسوبة لا تتطابق تماماً، راجع البيانات قبل الاعتماد على هذا الكشف.");
  return out;
}

/* ----- التقارير ----- */
function groupTable(list, keyOf, nameFn, total, firstHead) {
  const g = new Map();
  for (const t of list) {
    const k = keyOf(t), x = g.get(k) || { name: nameFn(t), count: 0, amount: 0 };
    x.count++; x.amount = round2(x.amount + (Number(t.amount) || 0)); g.set(k, x);
  }
  const groups = [...g.values()].sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name, "ar"));
  return tblBlk([{ h: firstHead, w: 330 }, { h: "العمليات", w: 120, num: true }, { h: `المبلغ (${CURRENCY})`, w: 130, num: true }, { h: "النسبة", w: 134, num: true }],
    groups.map((x) => [x.name, String(x.count), pdfNum(x.amount), shareOf(x.amount, total)]),
    { total: ["الإجمالي", String(list.length), pdfNum(total), total > 0 ? "100%" : "—"] });
}
function bucketMapOf(list, gran) {
  const m = new Map();
  for (const t of list) {
    const k = gran === "day" ? t.occurred_on : t.occurred_on.slice(0, 7), x = m.get(k) || { count: 0, amount: 0 };
    x.count++; x.amount = round2(x.amount + (Number(t.amount) || 0)); m.set(k, x);
  }
  return m;
}
const bucketLabel = (k, gran) => (gran === "day" ? k : monthLabel(k));
function bucketTable(m, gran, what, total) {
  let run = 0, cnt = 0;
  const keys = [...m.keys()].sort();
  const rows = keys.map((k) => { const x = m.get(k); run = round2(run + x.amount); cnt += x.count; return [bucketLabel(k, gran), String(x.count), pdfNum(x.amount), pdfNum(run)]; });
  return tblBlk([{ h: "الفترة", w: 330 }, { h: "العمليات", w: 120, num: true }, { h: `${what} (${CURRENCY})`, w: 130, num: true }, { h: "التراكمي", w: 134, num: true }],
    rows, { total: ["الإجمالي", String(cnt), pdfNum(total), ""] });
}
function buildReportRaw(type, accountId, range) {
  const ids = scopeIds(accountId), isAll = isAllScope(accountId), prev = previousRange(range);
  const accName = nameMap(db.accounts), catName = nameMap(db.categories);
  const scopeName = isAll ? "جميع الحسابات" : accName.get(accountId) || "حساب محذوف";
  const within = (r, t) => t.occurred_on >= r.start && t.occurred_on <= r.end;
  const ofKind = (r, kind) => db.transactions.filter((t) => t.kind === kind && ids.has(t.account_id) && within(r, t));
  const meta = kvBlk([["الفترة المحددة", rangeLabel(range)], ["فترة المقارنة", rangeLabel(prev)], ["نطاق التقرير", scopeName], ["تاريخ الإصدار", nowStamp()]]);
  const gran = daySpan(range.start, range.end) <= 62 ? "day" : "month";
  const todayS = toDateString(new Date()), elapsedEnd = range.end < todayS ? range.end : todayS;
  const elapsedDays = Math.max(1, elapsedEnd >= range.start ? daySpan(range.start, elapsedEnd) : 1);

  if (type === "income") {
    const inc = ofKind(range, "income"), total = sumAmt(inc), prevTotal = sumAmt(ofKind(prev, "income"));
    return {
      title: "تقرير الدخل", slug: "income",
      kpis: [kp("إجمالي الدخل", total, true), kp("عدد عمليات الدخل", inc.length), kp("متوسط الدخل للعملية", inc.length ? round2(total / inc.length) : 0, true), kp("مقارنة بالفترة السابقة", changeText(total, prevTotal))],
      blocks: [
        meta, headBlk("مصادر الدخل"),
        groupTable(inc, (t) => t.category_id || "", (t) => catName.get(t.category_id) || "فئة محذوفة", total, "المصدر"),
        headBlk("الدخل حسب الفترة"), bucketTable(bucketMapOf(inc, gran), gran, "الدخل", total),
        headBlk("مقارنة بالفترة السابقة"),
        paraBlk(`بلغ إجمالي الدخل في فترة المقارنة ${pdfNum(prevTotal)} ${CURRENCY}، ${changeSentence(total, prevTotal)}`),
      ],
    };
  }

  if (type === "expenses") {
    const exp = ofKind(range, "expense"), total = sumAmt(exp), prevTotal = sumAmt(ofKind(prev, "expense"));
    const largest = exp.reduce((m, t) => Math.max(m, Number(t.amount) || 0), 0);
    const top = [...exp].sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0)).slice(0, 10);
    const blocks = [meta, headBlk("المصروفات حسب التصنيف"),
      groupTable(exp, (t) => t.category_id || "", (t) => catName.get(t.category_id) || "فئة محذوفة", total, "التصنيف")];
    blocks.push(headBlk("المصروفات حسب الحساب"), groupTable(exp, (t) => t.account_id, (t) => accName.get(t.account_id) || "حساب محذوف", total, "الحساب"));
    blocks.push(headBlk("أكبر المصروفات"),
      tblBlk([{ h: "التاريخ", w: 90 }, { h: "البيان", w: 230 }, { h: "التصنيف", w: 120 }, { h: "الحساب", w: 94 }, { h: `المبلغ (${CURRENCY})`, w: 180, num: true }],
        top.map((t) => [t.occurred_on, String(t.note ?? "").trim() || catName.get(t.category_id) || "", catName.get(t.category_id) || "فئة محذوفة", accName.get(t.account_id) || "حساب محذوف", pdfNum(t.amount)]),
        { empty: "لا توجد مصروفات في هذه الفترة" }));
    blocks.push(headBlk("الصرف حسب الفترة"), bucketTable(bucketMapOf(exp, gran), gran, "المصروف", total));
    blocks.push(headBlk("المقارنة بالفترة السابقة"), paraBlk(`بلغ إجمالي المصروفات في فترة المقارنة ${pdfNum(prevTotal)} ${CURRENCY}، ${changeSentence(total, prevTotal)}`));
    blocks.push(paraBlk("متوسط الصرف اليومي = إجمالي المصروفات ÷ عدد الأيام المنقضية في الفترة، ولا تُحسب التحويلات بين الحسابات ضمن المصروفات."));
    return {
      title: "تقرير المصروفات", slug: "expenses",
      kpis: [kp("إجمالي المصروفات", total, true), kp("عدد عمليات الصرف", exp.length), kp("متوسط الصرف اليومي", round2(total / elapsedDays), true), kp("أكبر مصروف", largest, true), kp("مقارنة بالفترة السابقة", changeText(total, prevTotal))],
      blocks,
    };
  }

  if (type === "performance") {
    const inc = ofKind(range, "income"), exp = ofKind(range, "expense"), pInc = ofKind(prev, "income"), pExp = ofKind(prev, "expense");
    const totalInc = sumAmt(inc), totalExp = sumAmt(exp), pIncT = sumAmt(pInc), pExpT = sumAmt(pExp);
    const net = round2(totalInc - totalExp), pNet = round2(pIncT - pExpT);
    const bi = bucketMapOf(inc, gran), be = bucketMapOf(exp, gran), keys = [...new Set([...bi.keys(), ...be.keys()])].sort();
    const perfRows = keys.map((k) => {
      const a = bi.get(k)?.amount || 0, b = be.get(k)?.amount || 0;
      return [bucketLabel(k, gran), pdfNum(a), pdfNum(b), pdfNum(round2(a - b)), shareOf(b, a)];
    });
    return {
      title: "تقرير الأداء المالي", slug: "performance",
      kpis: [kp("إجمالي الدخل", totalInc, true), kp("إجمالي المصروفات", totalExp, true), kp(net >= 0 ? "صافي الفائض" : "صافي العجز", Math.abs(net), true), kp("نسبة المصروفات إلى الدخل", shareOf(totalExp, totalInc))],
      blocks: [
        meta, headBlk("الأداء حسب الفترة"),
        tblBlk([{ h: "الفترة", w: 210 }, { h: "الدخل", w: 120, num: true }, { h: "المصروفات", w: 120, num: true }, { h: "الصافي", w: 124, num: true }, { h: "نسبة الصرف", w: 140, num: true }], perfRows,
          { total: ["الإجمالي", pdfNum(totalInc), pdfNum(totalExp), pdfNum(net), shareOf(totalExp, totalInc)], empty: "لا توجد عمليات في هذه الفترة" }),
        headBlk("مقارنة الأداء المالي بالفترة السابقة"),
        tblBlk([{ h: "المؤشر", w: 300 }, { h: "الفترة الحالية", w: 140, num: true }, { h: "فترة المقارنة", w: 140, num: true }, { h: "التغير", w: 134, num: true }],
          [["الدخل", pdfNum(totalInc), pdfNum(pIncT), changeText(totalInc, pIncT)], ["المصروفات", pdfNum(totalExp), pdfNum(pExpT), changeText(totalExp, pExpT)], ["الصافي", pdfNum(net), pdfNum(pNet), "—"]]),
        paraBlk("صافي الفائض أو العجز = إجمالي الدخل − إجمالي المصروفات، ولا تُحتسب التحويلات بين الحسابات دخلاً أو مصروفاً."),
      ],
    };
  }

  if (type === "accounts") {
    const accs = db.accounts.filter((a) => ids.has(a.id)), flows = accountFlows(ids, range);
    const open = balancesAt(range.start, ids), close = balancesAt(nextDay(range.end), ids);
    const openT = sumMap(open), closeT = sumMap(close);
    let fi = 0, fe = 0, fin = 0, fout = 0;
    const rows = accs.map((a) => {
      const f = flows.get(a.id); fi += f.income; fe += f.expense; fin += f.tin; fout += f.tout;
      return [a.name, accountKindLabel(a.kind), pdfNum(open.get(a.id)), pdfNum(f.income), pdfNum(f.expense), pdfNum(f.tin), pdfNum(f.tout), pdfNum(close.get(a.id))];
    });
    return {
      title: "تقرير الحسابات", slug: "accounts",
      kpis: [kp("إجمالي الأرصدة الختامية", closeT, true), kp("إجمالي الرصيد الافتتاحي", openT, true), kp("صافي الحركة", round2(closeT - openT), true), kp("عدد الحسابات", accs.length)],
      blocks: [
        meta, headBlk("أرصدة الحسابات وحركتها"),
        tblBlk([{ h: "الحساب", w: 150 }, { h: "النوع", w: 95 }, { h: "الافتتاحي", w: 85, num: true }, { h: "دخل", w: 70, num: true }, { h: "مصروف", w: 70, num: true }, { h: "تحويل وارد", w: 70, num: true }, { h: "تحويل صادر", w: 70, num: true }, { h: "الختامي", w: 104, num: true }], rows,
          { total: ["الإجمالي", "", pdfNum(openT), pdfNum(fi), pdfNum(fe), pdfNum(fin), pdfNum(fout), pdfNum(closeT)], empty: "لا توجد حسابات" }),
        paraBlk("الرصيد الختامي = الرصيد الافتتاحي + الدخل − المصروفات + التحويلات الواردة − التحويلات الصادرة، وذلك لكل حساب داخل الفترة."),
        ...(isAll ? [paraBlk("في التقرير الموحد تُلغي التحويلات بين حساباتك بعضها بعضاً، فلا تؤثر في الإجمالي ولا تُحسب دخلاً أو مصروفاً.")] : []),
      ],
    };
  }

  // type === "transfers"
  const list = sortTxs(db.transactions.filter((t) => t.kind === "transfer" && within(range, t) && (ids.has(t.account_id) || ids.has(t.to_account_id))));
  const total = sumAmt(list), outT = sumAmt(list.filter((t) => ids.has(t.account_id))), inT = sumAmt(list.filter((t) => ids.has(t.to_account_id)));
  const pairs = new Map();
  for (const t of list) {
    const k = `${t.account_id}|${t.to_account_id}`, x = pairs.get(k) || { from: accName.get(t.account_id) || "حساب محذوف", to: accName.get(t.to_account_id) || "حساب محذوف", count: 0, amount: 0 };
    x.count++; x.amount = round2(x.amount + (Number(t.amount) || 0)); pairs.set(k, x);
  }
  const pairRows = [...pairs.values()].sort((a, b) => b.amount - a.amount).map((x) => [x.from, x.to, String(x.count), pdfNum(x.amount)]);
  return {
    title: "تقرير التحويلات", slug: "transfers",
    kpis: [kp("عدد التحويلات", list.length), kp("إجمالي المبالغ المحوّلة", total, true), kp("الوارد إلى الحسابات المحددة", inT, true), kp("الصادر من الحسابات المحددة", outT, true)],
    blocks: [
      meta, headBlk("الحسابات المرتبطة بالتحويلات"),
      tblBlk([{ h: "من", w: 230 }, { h: "إلى", w: 230 }, { h: "العمليات", w: 90, num: true }, { h: `المبلغ (${CURRENCY})`, w: 164, num: true }], pairRows,
        { empty: "لا توجد تحويلات في هذه الفترة" }),
      headBlk("سجل التحويلات"),
      tblBlk([{ h: "التاريخ", w: 90 }, { h: "من", w: 190 }, { h: "إلى", w: 190 }, { h: "ملاحظة", w: 124 }, { h: `المبلغ (${CURRENCY})`, w: 120, num: true }],
        list.map((t) => [t.occurred_on, accName.get(t.account_id) || "حساب محذوف", accName.get(t.to_account_id) || "حساب محذوف", String(t.note ?? "").trim() || "—", pdfNum(t.amount)]),
        { empty: "لا توجد تحويلات في هذه الفترة" }),
      ...(isAll ? [paraBlk("التحويلات بين حساباتك لا تُحسب دخلاً أو مصروفاً، ويلغي كل تحويل أثره في الإجمالي الموحد.")] : []),
    ],
  };
}

/* ----- كتل التقرير المستقلة عن العرض ----- */
// يضيف المؤشرات الرئيسية إلى أعلى التقرير داخل PDF، بعد بيانات الفترة مباشرة
const REPORT_SECTIONS = ["income", "expenses", "performance", "accounts", "transfers"];
// التقرير الشامل يعيد استخدام حسابات كل قسم كما هي، فتتطابق أرقامه مع التقارير المستقلة
function buildFullReport(accountId, range, keys = REPORT_SECTIONS) {
  if (keys.length < REPORT_SECTIONS.length) {
    const parts = keys.map((key) => buildReportRaw(key, accountId, range)), blocks = [parts[0].blocks[0]];
    parts.forEach((s, i) => blocks.push(...(i ? [{ t: "page" }] : []), headBlk(s.title), kvBlk(kvItemsOf(s.kpis)), ...s.blocks.slice(1)));
    return { title: "تقرير مالي مخصص", slug: "custom", blocks };
  }
  const sections = REPORT_SECTIONS.map((key) => ({ key, ...buildReportRaw(key, accountId, range) }));
  const [inc, exp, , accs, trs] = sections;
  const income = inc.kpis[0].v, spent = exp.kpis[0].v, net = round2(income - spent);
  const kpis = [kp(net >= 0 ? "صافي الفائض" : "صافي العجز", Math.abs(net), true), kp("إجمالي الدخل", income, true), kp("إجمالي المصروفات", spent, true), kp("إجمالي الأرصدة الختامية", accs.kpis[0].v, true), kp("إجمالي المبالغ المحوّلة", trs.kpis[1].v, true)];
  const blocks = [inc.blocks[0], headBlk("الملخص العام"), kvBlk(kvItemsOf(kpis))];
  for (const s of sections) blocks.push({ t: "page" }, headBlk(s.title), kvBlk(kvItemsOf(s.kpis)), ...s.blocks.slice(1));
  return { title: "التقرير المالي الشامل", slug: "full", kpis, blocks, sections };
}
function buildReport(type, accountId, range) {
  if (type === "full") return buildFullReport(accountId, range);
  const r = buildReportRaw(type, accountId, range);
  r.blocks = [r.blocks[0], headBlk("المؤشرات الرئيسية"), kvBlk(kvItemsOf(r.kpis)), ...r.blocks.slice(1)];
  return r;
}
const kvBlk = (items) => ({ t: "kv", items });
const headBlk = (text) => ({ t: "h", text });
const paraBlk = (text) => ({ t: "p", text });
const tblBlk = (cols, rows, opts = {}) => ({ t: "table", cols, rows, total: opts.total, empty: opts.empty || "لا توجد بيانات في هذه الفترة" });
const kvItemsOf = (kpis) => kpis.map((k) => [k.m ? `${k.l} (${CURRENCY})` : k.l, k.m ? pdfNum(k.v) : String(k.v)]);
function statementBlocks(st) {
  const s = st.summary, a = st.accounts[0];
  const info = [
    ["اسم الحساب", st.isAll ? `جميع الحسابات (${st.accounts.length})` : a ? a.name : "حساب محذوف"],
    ["نوع الحساب", st.isAll ? "حسابات متعددة" : accountKindLabel(a ? a.kind : "")],
    ["العملة", `${CURRENCIES[currencyCode][1]} (${currencyCode})`],
    ["الفترة المحددة", rangeLabel(st.range)],
    ["تاريخ إصدار الكشف", nowStamp()],
  ];
  const sumItems = [
    [`الرصيد الافتتاحي (${CURRENCY})`, pdfNum(s.opening)], [`إجمالي الدخل (${CURRENCY})`, pdfNum(s.income)],
    [`إجمالي المصروفات (${CURRENCY})`, pdfNum(s.expenses)], [`إجمالي التحويلات الواردة (${CURRENCY})`, pdfNum(s.transfersIn)],
    [`إجمالي التحويلات الصادرة (${CURRENCY})`, pdfNum(s.transfersOut)], [`صافي الحركة (${CURRENCY})`, pdfNum(s.net)],
    [`الرصيد الختامي (${CURRENCY})`, pdfNum(s.closing)],
  ];
  const blocks = [kvBlk(info), headBlk("الملخص المالي"), kvBlk(sumItems), ...statementNotes(st).map(paraBlk)];
  if (st.isAll) {
    blocks.push(headBlk("أرصدة الحسابات"), tblBlk(
      [{ h: "الحساب", w: 250 }, { h: "النوع", w: 150 }, { h: "الافتتاحي", w: 157, num: true }, { h: "الختامي", w: 157, num: true }],
      st.perAccount.map((x) => [x.name, accountKindLabel(x.kind), pdfNum(x.opening), pdfNum(x.closing)]),
      { total: ["الإجمالي", "", pdfNum(s.opening), pdfNum(s.closing)], empty: "لا توجد حسابات" }));
  }
  const rowsOut = st.rows.map((r) => [r.date, String(r.no), r.desc, ...(st.isAll ? [r.account] : []), r.category, r.inAmt == null ? "" : pdfNum(r.inAmt), r.outAmt == null ? "" : pdfNum(r.outAmt), pdfNum(r.balance)]);
  const cols = st.isAll
    ? [{ h: "التاريخ", w: 80 }, { h: "رقم العملية", w: 60, num: true }, { h: "البيان", w: 160 }, { h: "الحساب", w: 100 }, { h: "التصنيف", w: 86 }, { h: "دخل", w: 62, num: true }, { h: "مصروف", w: 62, num: true }, { h: "الرصيد", w: 104, num: true }]
    : [{ h: "التاريخ", w: 88 }, { h: "رقم العملية", w: 60, num: true }, { h: "البيان", w: 214 }, { h: "التصنيف", w: 120 }, { h: "دخل", w: 74, num: true }, { h: "مصروف", w: 74, num: true }, { h: "الرصيد", w: 84, num: true }];
  blocks.push(headBlk(`تفاصيل العمليات (${CURRENCY})`), tblBlk(cols, rowsOut, { empty: "لا توجد عمليات في هذه الفترة" }));
  return blocks;
}

/* ----- واجهة كشف الحساب (قسم العمليات) ----- */
let stmtOpts = { account: "all", period: "salary", from: "", to: "", type: "all" };
let repState = { mode: "full", picked: [], open: "", panel: "", type: "full", period: "salary", from: "", to: "", account: "all" };
function accountOptions(selected) {
  return [`<option value="all"${isAllScope(selected) ? " selected" : ""}>جميع الحسابات</option>`]
    .concat(db.accounts.map((a) => `<option value="${esc(a.id)}"${selected === a.id ? " selected" : ""}>${esc(a.name)}${a.archived ? " (مؤرشف)" : ""}</option>`)).join("");
}
const periodChips = (attr, current) => PERIOD_OPTIONS.map(([k, l]) => `<button type="button" class="chip" ${attr}="${k}" aria-pressed="${current === k}">${l}</button>`).join("");
const dateInputs = (prefix, o) => `<div class="rep-dates"><label class="rep-field">من<input type="date" id="${prefix}-from" value="${esc(o.from)}"></label><label class="rep-field">إلى<input type="date" id="${prefix}-to" value="${esc(o.to)}"></label></div>`;
function bindDateInputs(root, prefix, state, onChange) {
  const f = root.querySelector(`#${prefix}-from`), t = root.querySelector(`#${prefix}-to`);
  if (f) f.onchange = () => { state.from = f.value; if (onChange) onChange(); };
  if (t) t.onchange = () => { state.to = t.value; if (onChange) onChange(); };
}
let stmtPreviewRange = null;
function openStatement() {
  if (!db.accounts.length) { toast("أضف حساباً أولاً"); return; }
  stmtPreviewRange = null; go("/statement");
}
const bkPeriodChips = (attr, current) => PERIOD_OPTIONS.map(([k, l]) => `<button type="button" class="bk-chip" ${attr}="${k}" aria-pressed="${current === k}">${l}</button>`).join("");
const bkTypeChips = (attr, current) => TYPE_OPTIONS.map(([k, l]) => `<button type="button" class="bk-chip" ${attr}="${k}" aria-pressed="${current === k}">${l}</button>`).join("");
const bkDates = (prefix, o) => `<div class="bk-dates"><label class="bk-field"><span>من</span><input type="date" id="${prefix}-from" value="${esc(o.from)}"></label><label class="bk-field"><span>إلى</span><input type="date" id="${prefix}-to" value="${esc(o.to)}"></label></div>`;
function bkBalanceChart(opening, rows) {
  const pts = [Number(opening), ...rows.map((r) => Number(r.balance))];
  if (pts.length < 2) return "";
  const W = 320, H = 120, min = Math.min(...pts), max = Math.max(...pts), span = (max - min) || 1;
  const xy = pts.map((v, i) => [(i / (pts.length - 1)) * W, H - ((v - min) / span) * (H - 14) - 7]);
  const d = xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  return `<div class="bk-chart"><div class="bk-axis"><span dir="ltr">${formatAmount(max)}</span><span dir="ltr">${formatAmount(min)}</span></div><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="تطور الرصيد خلال الفترة"><path d="${d} L${W} ${H} L0 ${H} Z" class="bk-area"/><path d="${d}" class="bk-line"/></svg></div>`;
}
function bkCategoryBars(rows) {
  const m = new Map();
  for (const r of rows) if (r.kind !== "transfer" && r.outAmt != null) { const k = r.category || "—"; m.set(k, (m.get(k) || 0) + Number(r.outAmt)); }
  const items = [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (!items.length) return "";
  const max = items[0][1] || 1, total = items.reduce((s, x) => s + x[1], 0) || 1;
  return items.map(([name, v]) => `<div class="bk-cat"><div class="bk-cat-top"><span>${esc(name)}</span><b class="num" dir="ltr">${formatAmount(v)}<small>${((v / total) * 100).toFixed(0)}%</small></b></div><div class="bk-track"><i style="width:${(v / max * 100).toFixed(1)}%"></i></div></div>`).join("");
}
const bkRow = (r, all) => {
  const isIn = r.inAmt != null, isOut = !isIn && r.outAmt != null, amount = isIn ? r.inAmt : r.outAmt;
  // بدون تكرار: لا يُعاد التصنيف إذا كان هو الوصف، ولا كلمة «تحويل» بعد ظهورها كنوع للحركة
  const transfer = r.kind === "transfer" || (!isIn && !isOut);
  const title = transfer ? String(r.desc || "").replace(/^تحويل\s+/, "") : r.desc;
  const details = [transfer || r.category === r.desc ? "" : r.category, all && !(transfer && r.account === "بين حساباتك") ? r.account : "", `رقم ${r.no}`].filter(Boolean).join(" · ");
  return `<article class="ls-row${isIn ? " is-in" : isOut ? " is-out" : ""}">
    <div class="ls-row-main"><span class="ls-row-kind">${isIn ? "إيراد" : isOut ? "مصروف" : "تحويل"}</span><b>${esc(title) || "—"}</b><small>${esc(details)}</small></div>
    <div class="ls-row-amount num" dir="ltr">${amount == null ? "—" : `${isIn ? "+" : "−"}${formatAmount(amount)}`}</div>
    <div class="ls-row-balance"><small>الرصيد بعد الحركة</small><b class="num" dir="ltr">${r.balance == null ? "—" : formatAmount(r.balance)}</b></div>
  </article>`;
};
const bkGroups = (rows, all) => {
  const groups = [];
  for (const r of rows) {
    const last = groups[groups.length - 1];
    if (last && last.date === r.date) last.items.push(r); else groups.push({ date: r.date, items: [r] });
  }
  return groups.map((g) => `<div class="ls-date"><span>${esc(g.date)}</span><small>${g.items.length} ${g.items.length === 1 ? "حركة" : "حركات"}</small></div>${g.items.map((i) => bkRow(i, all)).join("")}`).join("");
};
// صفحة واحدة: المعايير ثم الرصيد ثم الحركات، وتتحدّث النتيجة فور تغيير أي معيار
function viewStatementPage() {
  const o = stmtOpts, range = periodRange(o.period, { from: o.from, to: o.to }), valid = rangeIsValid(range);
  let body = `<p class="bk-empty bk-panel">اختر تاريخ بداية ونهاية صحيحين لعرض الكشف.</p>`;
  if (valid) {
    const st = buildStatement(o.account, range, o.type), sm = st.summary;
    const figure = (label, v) => `<div><dt>${label}</dt><dd>${amt(v)}</dd></div>`;
    const extra = (title, content) => (content ? `<details class="st-more"><summary>${title}${icon("chevron-left")}</summary><div>${content}</div></details>` : "");
    body = `<div class="rp-hero">
      <header><h2>الرصيد الختامي</h2><span>${st.rows.length} عملية</span></header>
      <p><strong>${amt(sm.closing)}</strong></p>
      <dl>${figure("الرصيد الافتتاحي", sm.opening)}${figure("صافي الحركة", sm.net)}${figure("إجمالي الدخل", sm.income)}${figure("إجمالي المصروفات", sm.expenses)}</dl>
    </div>
    ${statementNotes(st).map((n) => `<p class="rp-hint">${esc(n)}</p>`).join("")}
    <div>${extra("تطور الرصيد", bkBalanceChart(sm.opening, st.rows))}${extra("المصروفات حسب التصنيف", bkCategoryBars(st.rows))}${extra("التحويلات", `<dl class="bk-kv">${figure("تحويلات واردة", sm.transfersIn)}${figure("تحويلات صادرة", sm.transfersOut)}</dl>`)}${extra("سجل الحركات", `<div class="st-ledger">${st.rows.length ? bkGroups(st.rows, st.isAll) : `<p class="bk-empty">لا توجد عمليات في الفترة المحددة</p>`}</div>`)}</div>
    <div class="bk-dock"><button type="button" class="bk-cta" id="st-pdf">${icon("download")} تصدير كشف الحساب PDF</button></div>`;
  }
  return `<section class="bk-page rp st" dir="rtl"><h1 class="st-h1">كشف الحساب</h1>${repFiltersHtml(o, valid ? range : null, "st")}${body}</section>`;
}
function drawStatementForm() { render(); }
function drawStatementPreview() { render(); }

/* ----- مركز التقارير (قسم التحليل) ----- */
const kpiUi = (k) => (k.m ? `<span dir="ltr">${formatAmount(k.v)}</span> <small class="muted">${CURRENCY}</small>` : `<span dir="ltr">${esc(k.v)}</span>`);
function reportCenterHtml() {
  const o = repState, range = periodRange(o.period, { from: o.from, to: o.to }), valid = rangeIsValid(range);
  const err = o.period === "custom" && !valid ? "اختر تاريخ بداية ونهاية صحيحين، وأن تكون البداية قبل النهاية." : "";
  const rep = valid ? buildReport(o.type, o.account, range) : null;
  return `<section class="an-card rep-center" aria-label="مركز التقارير"><h2>مركز التقارير</h2>
    <p class="an-note">اختر نوع التقرير والفترة والحساب، واطّلع على الأرقام الرئيسية، ثم صدّر التقرير PDF.</p>
    <div class="rep-form">
      <div class="rep-field"><span>نوع التقرير</span><div class="chips rep-chips" role="group" aria-label="نوع التقرير">${REPORT_OPTIONS.map(([k, l]) => `<button type="button" class="chip" data-rep-type="${k}" aria-pressed="${o.type === k}">${l}</button>`).join("")}</div></div>
      <div class="rep-field"><span>الفترة</span><div class="chips rep-chips" role="group" aria-label="الفترة">${periodChips("data-rep-period", o.period)}</div></div>
      ${o.period === "custom" ? dateInputs("rep", o) : ""}
      <label class="rep-field">الحساب<select id="rep-account">${accountOptions(o.account)}</select></label>
      ${err ? `<p class="st-error" role="alert">${esc(err)}</p>` : ""}
    </div>
    ${rep ? `<div class="an-kpis rep-kpis">${rep.kpis.map((k) => `<div class="an-kpi"><span>${esc(k.l)}</span><b class="num">${kpiUi(k)}</b></div>`).join("")}</div><p class="an-note">${esc(rangeLabel(range))}</p>` : ""}
    <button type="button" class="btn primary" id="rep-pdf" ${rep ? "" : "disabled"}>تصدير التقرير PDF</button>
  </section>`;
}
function bkNum(v) { const s = String(v ?? "").trim(); if (!s) return NaN; const n = Number(s.replace(/[^0-9.\-]/g, "")); return /[0-9]/.test(s) && Number.isFinite(n) && !/^\d{4}-\d{2}-\d{2}$/.test(s) ? n : NaN; }
function bkChart(blocks, title) {
  const t = blocks.find((b) => b.t === "table" && b.rows && b.rows.length && b.cols && b.cols.length > 1);
  if (!t) return "";
  const ci = [1, 2, 3].find((c) => c < t.cols.length && t.rows.every((r) => !Number.isNaN(bkNum(r[c]))));
  if (ci === undefined) return "";
  const vals = t.rows.map((r) => bkNum(r[ci]));
  const max = Math.max(...vals.map((v) => Math.abs(v)), 1);
  return `<div class="bk-panel"><div class="bk-panel-head"><b>${esc(title)}</b><small>${esc(t.cols[ci].h)}</small></div>${t.rows.slice(0, 12).map((r, i) => `<div class="bk-cat"><div class="bk-cat-top"><span>${esc(r[0])}</span><b class="num" dir="ltr">${esc(r[ci])}</b></div><div class="bk-track"><i class="${vals[i] < 0 ? "is-neg" : ""}" style="width:${(Math.abs(vals[i]) / max * 100).toFixed(1)}%"></i></div></div>`).join("")}</div>`;
}
function reportBlocksWebHtml(blocks) {
  return blocks.map((b) => {
    if (b.t === "h") return `<h3 class="bk-h">${esc(b.text)}</h3>`;
    if (b.t === "p") return `<p class="bk-note">${esc(b.text)}</p>`;
    if (b.t === "kv") return `<dl class="bk-kv bk-panel">${b.items.map((x) => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join("")}</dl>`;
    if (b.t === "table") return `<div class="bk-panel bk-tbl"><div class="bk-table-wrap"><table class="bk-table"><thead><tr>${b.cols.map((c) => `<th>${esc(c.h)}</th>`).join("")}</tr></thead><tbody>${(b.rows || []).map((r) => `<tr>${r.map((v) => `<td>${esc(v)}</td>`).join("")}</tr>`).join("")}${b.total ? `<tr class="bk-total">${b.total.map((v) => `<td>${esc(v)}</td>`).join("")}</tr>` : ""}</tbody></table></div>${(!b.rows || !b.rows.length) ? `<p class="bk-empty">${esc(b.empty || "لا توجد بيانات")}</p>` : ""}</div>`;
    return "";
  }).join("");
}
const REPORT_ICONS = { income: "trending-up", expenses: "trending-down", performance: "chart-no-axes-combined", accounts: "landmark", transfers: "repeat" };
const repKeys = () => (repState.mode === "full" ? REPORT_SECTIONS : REPORT_SECTIONS.filter((k) => repState.picked.includes(k)));
const repButtonLabel = (keys) => (!keys.length ? "اختر قسماً للتصدير" : keys.length === REPORT_SECTIONS.length ? "تصدير التقرير الشامل PDF" : keys.length === 1 ? `تصدير ${REPORT_OPTIONS.find((o) => o[0] === keys[0])[1]} PDF` : `تصدير الأقسام المحددة (${keys.length}) PDF`);
const CALENDAR_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
function repFiltersHtml(o, range, prefix = "rep") {
  const accounts = [["all", "جميع الحسابات"], ...db.accounts.map((a) => [a.id, `${a.name}${a.archived ? " (مؤرشف)" : ""}`])];
  const account = accounts.find(([id]) => id === o.account) || accounts[0];
  const period = PERIOD_OPTIONS.find(([k]) => k === o.period) || PERIOD_OPTIONS[0];
  const type = TYPE_OPTIONS.find(([k]) => k === o.type) || TYPE_OPTIONS[0];
  const cell = (key, label, value, note = "") => `<button type="button" class="fx-cell fx-${key}" data-${prefix}-panel="${key}" aria-haspopup="dialog"><small>${label}</small><b>${esc(value)}</b>${note ? `<small>${esc(note)}</small>` : ""}${icon("chevron-down")}</button>`;
  return `<div class="fx-bar${prefix === "st" ? "" : " no-type"}">
    ${cell("period", "الفترة", period[1], range ? rangeLabel(range) : "")}
    ${cell("account", "الحساب", account[1])}
    ${prefix === "st" ? cell("type", "نوع الحركة", type[1]) : ""}
  </div>${o.panel ? filterSheetHtml(o, range, prefix, accounts) : ""}`;
}
function filterSheetHtml(o, range, prefix, accounts) {
  const key = o.panel;
  const title = key === "period" ? "اختر الفترة" : key === "account" ? "اختر الحساب" : "نوع الحركة";
  let items;
  if (key === "period") items = PERIOD_OPTIONS.map(([k, l]) => [k, l, k === "custom" ? "حدّد تاريخ البداية والنهاية" : rangeLabel(periodRange(k, {}))]);
  else if (key === "account") items = accounts.map(([id, name]) => [id, name, range ? `الرصيد الختامي ${formatAmount(buildStatement(id, range, "all").summary.closing)} ${CURRENCY}` : ""]);
  else items = TYPE_OPTIONS.map(([k, l]) => [k, l, ""]);
  const current = key === "account" ? (accounts.some(([id]) => id === o.account) ? o.account : "all") : o[key];
  return `<div class="fx-layer">
    <button type="button" class="fx-backdrop" data-${prefix}-panel="" aria-label="إغلاق" tabindex="-1"></button>
    <div class="fx-sheet" role="dialog" aria-modal="true" aria-label="${title}">
      <header><h2>${title}</h2><button type="button" class="fx-close" data-${prefix}-panel="">إغلاق</button></header>
      <div class="fx-list">${items.map(([k, l, note]) => `<button type="button" data-${prefix}-${key}="${esc(k)}" aria-pressed="${k === current}"><span><b>${esc(l)}</b>${note ? `<small>${esc(note)}</small>` : ""}</span><i>${k === current ? icon("check") : ""}</i></button>`).join("")}</div>
      ${key === "period" && o.period === "custom" ? `<div class="fx-custom">${bkDates(prefix, o)}<button type="button" class="bk-cta" data-${prefix}-panel="">تطبيق</button></div>` : ""}
    </div>
  </div>`;
}
function reportPageHtml() {
  const o = repState, range = periodRange(o.period, { from: o.from, to: o.to }), valid = rangeIsValid(range);
  const full = valid ? buildFullReport(o.account, range) : null, custom = o.mode === "custom", keys = repKeys();
  const figure = (label, v, cls = "") => `<div class="${cls}"><dt>${label}</dt><dd><span class="num" dir="ltr">${formatAmount(v)}</span> <small>${CURRENCY}</small></dd></div>`;
  let body = `<p class="bk-empty bk-panel">اختر تاريخ بداية ونهاية صحيحين لعرض التقرير.</p>`;
  if (full) {
    const [inc, exp, , accs] = full.sections, income = inc.kpis[0].v, spent = exp.kpis[0].v, net = round2(income - spent);
    const ratio = income > 0 ? Math.min(100, Math.round((spent / income) * 100)) : spent > 0 ? 100 : 0;
    body = `<div class="rp-hero">
      <header><h2>البيان المالي</h2><span class="num" dir="ltr">${esc(range.start)} / ${esc(range.end)}</span></header>
      <p><span>${net >= 0 ? "صافي الفائض" : "صافي العجز"}</span><strong><span class="num" dir="ltr">${formatAmount(Math.abs(net))}</span> <small>${CURRENCY}</small></strong></p>
      <div class="rp-meter" role="img" aria-label="المصروفات ${ratio}% من الدخل"><i style="width:${ratio}%"></i></div>
      <dl>${figure("الدخل", income)}${figure("المصروفات", spent)}${figure("الأرصدة الختامية", accs.kpis[0].v, "is-wide")}</dl>
    </div>
    <h2 class="rp-title">محتوى التقرير</h2>
    <div class="rp-mode" role="group" aria-label="محتوى التقرير">${[["full", "تقرير شامل"], ["custom", "أقسام محددة"]].map(([k, l]) => `<button type="button" data-rep-mode="${k}" aria-pressed="${o.mode === k}">${l}</button>`).join("")}</div>
    <p class="rp-hint">${custom ? "حدّد قسماً أو أكثر ليُصدَّر في ملف واحد." : "يتضمن الملف الأقسام الخمسة كاملة."}</p>
    <ul class="rp-list">${full.sections.map((s) => `<li>
      <div class="rp-row">${custom ? `<input type="checkbox" data-rep-pick="${s.key}" aria-label="${esc(s.title)}"${o.picked.includes(s.key) ? " checked" : ""}>` : ""}
        <button type="button" class="rp-open" data-rep-open="${s.key}" aria-expanded="${o.open === s.key}"><i class="rp-icon">${icon(REPORT_ICONS[s.key])}</i><span><b>${esc(s.title)}</b><small>${esc(s.kpis[0].l)}: ${kpiUi(s.kpis[0])}</small></span><em>${icon("chevron-left")}</em></button></div>
      ${o.open === s.key ? `<div class="rp-detail"><dl class="bk-kv bk-panel">${s.kpis.slice(1).map((k) => `<div><dt>${esc(k.l)}</dt><dd class="num">${kpiUi(k)}</dd></div>`).join("")}</dl>${reportBlocksWebHtml(s.blocks.slice(1))}</div>` : ""}
    </li>`).join("")}</ul>
    <div class="bk-dock"><button type="button" class="bk-cta" id="rep-pdf"${keys.length ? "" : " disabled"}>${icon("download")} <span>${repButtonLabel(keys)}</span></button></div>`;
  }
  return `<section class="bk-page rp">
    ${repFiltersHtml(o, valid ? range : null)}
        ${body}
  </section>`;
}

function exportReportPdf(btn) {
  const o = repState, keys = repKeys(), range = periodRange(o.period, { from: o.from, to: o.to });
  if (!rangeIsValid(range)) return toast("اختر فترة صحيحة أولاً");
  if (!keys.length) return;
  const rep = keys.length === 1 ? buildReport(keys[0], o.account, range) : buildFullReport(o.account, range, keys);
  exportPdf({ title: rep.title, fileName: `Masroofi_Financial_Report_${rep.slug}_${periodSlug(range)}.pdf`, blocks: rep.blocks, btn, report: rep.slug === "full" ? rep : null });
}

/* ===================== محرك PDF ===================== */
// كل صفحة ترسم على لوحة بحجم A4 بالتقنية نفسها التي يعرض بها المتصفح العربية (تشكيل وربط صحيح)،
// ثم تُحفظ كصورة JPEG داخل ملف PDF. لا تعتمد على window.print، فهي غير موثوقة داخل WebView.
const PDF = { W: 794, H: 1123, S: 2, X0: 40, X1: 754, TOP: 112, BOTTOM: 1040 };
const PDF_FONT = '"IBM Plex Sans Arabic","Noto Naskh Arabic","Noto Sans Arabic","Segoe UI",Tahoma,Arial,"DejaVu Sans",sans-serif';
const PDF_INK = "#1d1a18", PDF_MUTED = "#68615c", PDF_ACCENT = "#c2480f", PDF_LINE = "#ece5df", PDF_HEAD = "#f3ede8", PDF_ZEBRA = "#faf8f6", PDF_TILE = "#faf8f6", PDF_ON_ACCENT = "#faf8f6";
const pdfFont = (w, px) => `${w} ${px}px ${PDF_FONT}`;
let pdfMeasureCtx = null;
// يقسم النص على أسطر بحسب عرض المساحة. الكلمة الأطول من العرض تُكسر على الحروف فقط عند الضرورة.
function pdfWrap(text, maxW, font) {
  if (!pdfMeasureCtx) pdfMeasureCtx = document.createElement("canvas").getContext("2d");
  pdfMeasureCtx.font = font; pdfMeasureCtx.direction = "rtl";
  const fits = (s) => pdfMeasureCtx.measureText(s).width <= maxW;
  const words = String(text ?? "").split(/\s+/).filter(Boolean);
  if (!words.length) return [""];
  const lines = []; let cur = "";
  for (const w of words) {
    const cand = cur ? `${cur} ${w}` : w;
    if (fits(cand)) { cur = cand; continue; }
    if (cur) lines.push(cur);
    cur = "";
    for (const ch of w) {
      const next = cur + ch;
      if (cur && !fits(next)) { lines.push(cur); cur = ch; } else cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
// ترتيب الأعمدة من اليمين إلى اليسار (لغة RTL). كل عمود يحاذي نصه إلى يمينه أو مركزه.
const PDF_PLAIN = { ink: PDF_INK, accent: PDF_ACCENT, line: PDF_LINE, head: PDF_HEAD, headInk: PDF_INK, total: PDF_HEAD, zebra: PDF_ZEBRA, tile: PDF_TILE };
const PDF_OFFICIAL = { ...PDF_PLAIN, head: PDF_ACCENT, headInk: PDF_ON_ACCENT };
// غلاف التقرير الشامل: البيانات والملخص التنفيذي والمحتويات، ثم قسم مرقّم في صفحة جديدة لكل تقرير
function layoutOfficial(rep) {
  const T = PDF_OFFICIAL, L = PDF.X0, R = PDF.X1, W = R - L, blocks = [];
  rep.sections.forEach((x, i) => blocks.push({ t: "section", n: i + 1, text: x.title }, { t: "strip", items: kvItemsOf(x.kpis) }, ...x.blocks.slice(1)));
  const starts = [], body = layoutPdf(blocks, T, starts), cover = [];
  const text = (str, x, y, w, px, c = T.ink, a = "right", d = "rtl", fam = "") => cover.push({ op: "text", s: str, x, y, f: fam ? `${w} ${px}px ${fam}` : pdfFont(w, px), c, a, d });
  const line = (y, c = T.line, lw = 0.7) => cover.push({ op: "line", x1: L, y1: y, x2: R, y2: y, c, lw });
  const title = (str, y) => { text(str, R, y, 700, 16, T.accent); line(y + 17, T.ink, 1.2); };
  const row = (label, value, y, strong) => {
    if (strong) cover.push({ op: "rect", x: L, y: y - 15, w: W, h: 30, c: T.total });
    text(label, R - 10, y, strong ? 700 : 400, 12); text(value, L + 10, y, 700, 12.5, T.ink, "left", isNumericText(value) ? "ltr" : "rtl"); line(y + 15);
  };
  cover.push({ op: "rect", x: 0, y: 0, w: PDF.W, h: 250, c: T.head });
  text("مصروفي", R, 55, 700, 22, PDF_ON_ACCENT); text("MASROOFI", L, 55, 700, 12, PDF_ON_ACCENT, "left", "ltr");
  text(rep.title, R, 138, 700, 36, PDF_ON_ACCENT, "right", "rtl", '"El Messiri",' + PDF_FONT);
  text(rep.blocks[0].items[0][1], R, 190, 500, 14, PDF_ON_ACCENT);
  text(rep.ref, L, 220, 600, 11, PDF_ON_ACCENT, "left", "ltr");
  rep.blocks[0].items.forEach(([k, v], i) => row(k, v, 295 + i * 30));
  title("الملخص التنفيذي", 448);
  kvItemsOf(rep.kpis).forEach(([k, v], i) => row(k, v, 482 + i * 30, i === 0));
  title("محتويات التقرير", 672);
  rep.sections.forEach((x, i) => row(`${i + 1}.  ${x.title}`, `صفحة ${starts[i] + 2}`, 706 + i * 30));
  pdfWrap("أُعدّ هذا التقرير آلياً من البيانات المسجّلة في تطبيق مصروفي للفترة والحسابات المبيّنة أعلاه.", W, pdfFont(400, 10.5))
    .forEach((ln, i) => text(ln, R, 900 + i * 18, 400, 10.5, PDF_MUTED));
  return [cover, ...body];
}
function layoutPdf(blocks, T = PDF_PLAIN, starts = []) {
  const pages = [];
  let ops = null, y = 0;
  const openPage = () => { ops = []; pages.push(ops); y = PDF.TOP; };
  const ensure = (h) => { if (y + h > PDF.BOTTOM && y > PDF.TOP) openPage(); };
  const W = PDF.X1 - PDF.X0;
  openPage();
  for (const b of blocks) {
    if (b.t === "page") {
      if (y > PDF.TOP) openPage();
    } else if (b.t === "section") {
      if (y > PDF.TOP) openPage();
      starts.push(pages.length - 1);
      ops.push({ op: "rect", x: PDF.X1 - 34, y, w: 34, h: 34, c: T.head });
      ops.push({ op: "text", s: String(b.n), x: PDF.X1 - 17, y: y + 18, f: pdfFont(700, 16), c: PDF_ON_ACCENT, a: "center", d: "ltr" });
      ops.push({ op: "text", s: b.text, x: PDF.X1 - 46, y: y + 18, f: pdfFont(700, 20), c: T.ink, a: "right", d: "rtl" });
      ops.push({ op: "line", x1: PDF.X0, y1: y + 44, x2: PDF.X1, y2: y + 44, c: T.ink, lw: 1.2 });
      y += 60;
    } else if (b.t === "strip") {
      // المؤشرات في أعمدة متساوية، ثلاثة في الصف كحد أقصى
      for (let i = 0; i < b.items.length; i += 3) {
        const group = b.items.slice(i, i + 3), w = W / group.length;
        ops.push({ op: "rect", x: PDF.X0, y, w: W, h: 56, c: T.tile });
        group.forEach(([label, value], j) => {
          const x = PDF.X1 - j * w - 12;
          ops.push({ op: "text", s: label, x, y: y + 17, f: pdfFont(400, 10), c: PDF_MUTED, a: "right", d: "rtl" });
          ops.push({ op: "text", s: value, x, y: y + 39, f: pdfFont(700, 15), c: T.ink, a: "right", d: isNumericText(value) ? "ltr" : "rtl" });
        });
        ops.push({ op: "line", x1: PDF.X0, y1: y + 56, x2: PDF.X1, y2: y + 56, c: T.line, lw: 0.8 });
        y += 56;
      }
      y += 18;
    } else if (b.t === "h") {
      ensure(40);
      ops.push({ op: "text", s: b.text, x: PDF.X1, y: y + 12, f: pdfFont(700, 14), c: T.accent, a: "right", d: "rtl" });
      ops.push({ op: "line", x1: PDF.X0, y1: y + 24, x2: PDF.X1, y2: y + 24, c: T.line, lw: 0.8 });
      y += 34;
    } else if (b.t === "p") {
      const font = pdfFont(400, 11.5), lines = pdfWrap(b.text, W, font);
      for (const ln of lines) {
        ensure(18);
        ops.push({ op: "text", s: ln, x: PDF.X1, y: y + 9, f: font, c: PDF_MUTED, a: "right", d: "rtl" });
        y += 18;
      }
      y += 6;
    } else if (b.t === "kv") {
      const gap = 8, tileW = (W - gap) / 2, tileH = 46, rows = Math.ceil(b.items.length / 2);
      ensure(rows * (tileH + gap));
      b.items.forEach(([label, value], i) => {
        const r = Math.floor(i / 2), col = i % 2, x1 = PDF.X1 - col * (tileW + gap), x0 = x1 - tileW, ty = y + r * (tileH + gap);
        ops.push({ op: "rect", x: x0, y: ty, w: tileW, h: tileH, c: T.tile });
        ops.push({ op: "text", s: label, x: x1 - 10, y: ty + 13, f: pdfFont(400, 10), c: PDF_MUTED, a: "right", d: "rtl" });
        ops.push({ op: "text", s: value, x: x1 - 10, y: ty + 32, f: pdfFont(700, 13), c: PDF_INK, a: "right", d: isNumericText(value) ? "ltr" : "rtl" });
      });
      y += rows * (tileH + gap) + 10;
    } else if (b.t === "table") {
      const total = b.cols.reduce((s, c) => s + c.w, 0), k = W / total;
      let xr = PDF.X1;
      const xs = b.cols.map((c) => { const w = c.w * k, col = { r: xr, w, c }; xr -= w; return col; });
      const padX = 6, padY = 5, lh = 14, headFont = pdfFont(700, 10.5), cellFont = pdfFont(400, 11), boldFont = pdfFont(700, 11);
      const headLines = xs.map(({ w, c }) => pdfWrap(c.h, w - padX * 2, headFont));
      const headH = Math.max(24, Math.max(...headLines.map((l) => l.length)) * 13 + 10);
      const drawHeader = () => {
        if (y + headH + 40 > PDF.BOTTOM) openPage();
        ops.push({ op: "rect", x: PDF.X0, y, w: W, h: headH, c: T.head });
        xs.forEach(({ r }, i) => headLines[i].forEach((ln, j) => ops.push({ op: "text", s: ln, x: r - padX, y: y + 5 + 6.5 + j * 13, f: headFont, c: T.headInk, a: "right", d: "rtl" })));
        y += headH;
      };
      const emit = (cells, opts = {}) => {
        const font = opts.bold ? boldFont : cellFont;
        const wrapped = xs.map(({ w, c }, i) => pdfWrap(cells[i] ?? "", w - padX * 2, font));
        const h = Math.max(22, Math.max(...wrapped.map((l) => l.length)) * lh + padY * 2);
        if (y + h > PDF.BOTTOM) { openPage(); drawHeader(); }
        if (opts.bold) ops.push({ op: "rect", x: PDF.X0, y, w: W, h, c: T.total });
        else if (opts.zebra) ops.push({ op: "rect", x: PDF.X0, y, w: W, h, c: T.zebra });
        xs.forEach(({ r, c }, i) => wrapped[i].forEach((ln, j) => ops.push({ op: "text", s: ln, x: r - padX, y: y + padY + lh / 2 + j * lh, f: font, c: PDF_INK, a: "right", d: c.num ? "ltr" : "rtl" })));
        ops.push({ op: "line", x1: PDF.X0, y1: y + h, x2: PDF.X1, y2: y + h, c: T.line, lw: 0.5 });
        y += h;
      };
      drawHeader();
      if (!b.rows.length) emit([b.empty]);
      b.rows.forEach((row, idx) => emit(row, { zebra: idx % 2 === 1 }));
      if (b.total) emit(b.total, { bold: true });
      y += 12;
    } else if (b.t === "gap") {
      y += b.h || 8;
    }
  }
  return pages;
}
function pdfChromeOps(meta, no, count) {
  const L = PDF.X0, R = PDF.X1, C = PDF.W / 2;
  if (meta.ref) {
    const t = (str, x, y, a, d = "rtl") => ({ op: "text", s: str, x, y, f: pdfFont(400, 10), c: PDF_MUTED, a, d });
    const rule = (y) => ({ op: "line", x1: L, y1: y, x2: R, y2: y, c: PDF_OFFICIAL.line, lw: 0.8 });
    const foot = [rule(1056), t("مصروفي", R, 1076, "right"), t(`صفحة ${no} من ${count}`, C, 1076, "center"), t(meta.ref, L, 1076, "left", "ltr")];
    return no === 1 ? foot : [t(meta.title, R, 55, "right"), t(`تاريخ الإصدار ${meta.stamp}`, L, 55, "left"), rule(80), ...foot];
  }
  return [
    { op: "text", s: "مصروفي", x: R, y: 30, f: pdfFont(700, 17), c: PDF_ACCENT, a: "right", d: "rtl" },
    { op: "text", s: "MASROOFI", x: L, y: 30, f: pdfFont(700, 12), c: PDF_INK, a: "left", d: "ltr" },
    { op: "text", s: meta.title, x: R, y: 57, f: pdfFont(600, 12), c: PDF_INK, a: "right", d: "rtl" },
    { op: "text", s: `تاريخ الإصدار ${meta.stamp}`, x: L, y: 57, f: pdfFont(400, 10.5), c: PDF_MUTED, a: "left", d: "rtl" },
    { op: "line", x1: L, y1: 80, x2: R, y2: 80, c: PDF_ACCENT, lw: 1.4 },
    { op: "line", x1: L, y1: 1056, x2: R, y2: 1056, c: PDF_LINE, lw: 0.6 },
    { op: "text", s: "مصروفي | MASROOFI", x: C, y: 1072, f: pdfFont(600, 10), c: PDF_INK, a: "center", d: "ltr" },
    { op: "text", s: `صفحة ${no} من ${count}`, x: C, y: 1090, f: pdfFont(400, 10), c: PDF_MUTED, a: "center", d: "rtl" },
    { op: "text", s: `تاريخ إنشاء المستند ${meta.stamp}`, x: L, y: 1090, f: pdfFont(400, 9.5), c: PDF_MUTED, a: "left", d: "rtl" },
  ];
}
function drawPdfOps(ctx, ops) {
  for (const o of ops) {
    if (o.op === "rect") { ctx.fillStyle = o.c; ctx.fillRect(o.x, o.y, o.w, o.h); }
    else if (o.op === "line") { ctx.strokeStyle = o.c; ctx.lineWidth = o.lw; ctx.beginPath(); ctx.moveTo(o.x1, o.y1); ctx.lineTo(o.x2, o.y2); ctx.stroke(); }
    else { ctx.font = o.f; ctx.fillStyle = o.c; ctx.textAlign = o.a; ctx.direction = o.d; ctx.textBaseline = "middle"; ctx.fillText(o.s, o.x, o.y); }
  }
}
async function renderPdfPages(pages, meta) {
  const cv = document.createElement("canvas");
  cv.width = PDF.W * PDF.S; cv.height = PDF.H * PDF.S;
  const ctx = cv.getContext("2d"), out = [];
  for (let i = 0; i < pages.length; i++) {
    ctx.setTransform(PDF.S, 0, 0, PDF.S, 0, 0);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, PDF.W, PDF.H);
    drawPdfOps(ctx, pdfChromeOps(meta, i + 1, pages.length));
    drawPdfOps(ctx, pages[i]);
    const blob = await new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("canvas"))), "image/jpeg", 0.9));
    out.push(new Uint8Array(await blob.arrayBuffer()));
    await new Promise((r) => setTimeout(r, 0)); // لا نجمّد الواجهة أثناء إنشاء الصفحات
  }
  return out;
}
// ملف PDF صالح بجدول مراجع (xref) ومعلومات المستند. كل صفحة صورة JPEG بحجم A4.
function buildPdfFile(jpegs, meta) {
  const enc = new TextEncoder(), parts = [], offs = [];
  let len = 0;
  const put = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const N = jpegs.length, total = 3 + 3 * N;
  const pageId = (i) => 4 + 3 * i, contId = (i) => 5 + 3 * i, imgId = (i) => 6 + 3 * i;
  const obj = (n, body) => { offs[n] = len; put(`${n} 0 obj\n${body}\nendobj\n`); };
  const utf16Hex = (s) => "FEFF" + Array.from(s, (c) => c.charCodeAt(0).toString(16).padStart(4, "0")).join("").toUpperCase();
  put("%PDF-1.4\n"); put(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, `<< /Type /Pages /Count ${N} /Kids [${Array.from({ length: N }, (_, i) => `${pageId(i)} 0 R`).join(" ")}] >>`);
  obj(3, `<< /Title <${utf16Hex(meta.title)}> /Creator (Masroofi) /Producer (Masroofi) >>`);
  for (let i = 0; i < N; i++) {
    const content = "q 595.28 0 0 841.89 0 0 cm /Im1 Do Q\n";
    obj(pageId(i), `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im1 ${imgId(i)} 0 R >> >> /Contents ${contId(i)} 0 R >>`);
    obj(contId(i), `<< /Length ${content.length} >>\nstream\n${content}endstream`);
    offs[imgId(i)] = len;
    put(`${imgId(i)} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${PDF.W * PDF.S} /Height ${PDF.H * PDF.S} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegs[i].length} >>\nstream\n`);
    put(jpegs[i]); put("\nendstream\nendobj\n");
  }
  const xref = len;
  let x = `xref\n0 ${total + 1}\n0000000000 65535 f\r\n`;
  for (let n = 1; n <= total; n++) x += `${String(offs[n]).padStart(10, "0")} 00000 n\r\n`;
  put(x);
  put(`trailer\n<< /Size ${total + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}
let pdfBusy = false;
// يمنع الضغط المتكرر، ويعرض حالة التحميل، ثم يفتح المعاينة
async function exportPdf({ title, fileName, blocks, btn, report }) {
  if (pdfBusy) return;
  pdfBusy = true;
  const label = btn ? btn.innerHTML : "";
  if (btn) { btn.disabled = true; btn.textContent = "جارٍ إنشاء PDF…"; }
  try {
    try { await document.fonts.load(pdfFont(400, 12)); await document.fonts.load(pdfFont(700, 12)); } catch {}
    const meta = { title, stamp: nowStamp() };
    if (report) {
      try { await document.fonts.load('700 36px "El Messiri"', "التقرير"); } catch {}
      report.ref = meta.ref = `MSR-${meta.stamp.replace(/\D/g, "")}`;
    }
    const pages = report ? layoutOfficial(report) : layoutPdf(blocks);
    const jpegs = await renderPdfPages(pages, meta);
    openPdfPreview({ title, fileName, pdf: buildPdfFile(jpegs, meta), jpegs });
  } catch (e) {
    console.error("PDF export failed:", e);
    toast("تعذّر إنشاء ملف PDF. حاول مرة أخرى.");
  } finally {
    pdfBusy = false;
    if (btn && btn.isConnected) { btn.disabled = false; btn.innerHTML = label; }
  }
}
function saveBlob(name, blob) {
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function openPdfPreview({ title, fileName, pdf, jpegs }) {
  const file = typeof File === "function" ? new File([pdf], fileName, { type: "application/pdf" }) : null;
  const canShare = !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] }));
  const pageUrls = jpegs.map((j) => URL.createObjectURL(new Blob([j], { type: "image/jpeg" })));
  const pdfUrl = URL.createObjectURL(pdf);
  setTimeout(() => { pageUrls.forEach((u) => URL.revokeObjectURL(u)); URL.revokeObjectURL(pdfUrl); }, 15 * 60000);
  openSheet(`<h2>${esc(title)}</h2><p class="desc">${jpegs.length} صفحة · ${esc(fileName)}</p>
    <div class="pdf-thumbs" aria-label="معاينة الصفحات">${pageUrls.map((u, i) => `<img src="${u}" alt="الصفحة ${i + 1}">`).join("")}</div>
    <div class="st-actions">${canShare ? `<button type="button" class="btn primary" id="pdf-share">مشاركة الملف</button>` : ""}<button type="button" class="btn ${canShare ? "outline" : "primary"}" id="pdf-save">حفظ PDF</button><a class="btn outline" href="${pdfUrl}" target="_blank" rel="noopener" id="pdf-open">فتح الملف</a></div>`,
  (sheet) => {
    sheet.querySelector("#pdf-save").onclick = () => { saveBlob(fileName, pdf); toast("تم تجهيز الملف للحفظ"); };
    const sh = sheet.querySelector("#pdf-share");
    if (sh) sh.onclick = async () => {
      try { await navigator.share({ files: [file], title: fileName }); }
      catch (e) { if (e && e.name !== "AbortError") toast("تعذّرت المشاركة. استخدم حفظ PDF بدلاً منها."); }
    };
  });
}

/* ===================== النماذج ===================== */
// نافذة اختيار العملة
function openCurrency() {
  const flags = { QAR: "🇶🇦", SAR: "🇸🇦", AED: "🇦🇪", KWD: "🇰🇼", BHD: "🇧🇭", OMR: "🇴🇲" };
  openSheet(`<h2>عملتي</h2><p class="desc">يتغير اسم العملة فقط، دون تحويل المبالغ المسجلة.</p><div class="cur-list">${Object.entries(CURRENCIES).map(([k, c]) => `<button type="button" data-currency="${k}" aria-pressed="${k === currencyCode}"><span class="cur-flag" aria-hidden="true">${flags[k]}</span><span class="cur-name"><b>${c[1]}</b><small>${k}</small></span><span class="cur-check" aria-hidden="true">✓</span></button>`).join("")}</div>`, (sheet) => {
    sheet.querySelectorAll("[data-currency]").forEach((b) => (b.onclick = () => {
      setCurrency(b.dataset.currency); try { localStorage.setItem("masroofi-currency", currencyCode); } catch {}
      closeSheet(); toast("تم تغيير العملة"); render();
    }));
  });
}

function bindView(r) {
  const view = $("#view");
  bindMoreSub(r.path);
  const cur = $("#currency-open"); if (cur) cur.onclick = openCurrency;
  const add = $("#add-btn"); if (add) add.onclick = () => openEntry(null, r.month || currentMonth());
  const opsStatement = $("#ops-statement"); if (opsStatement) opsStatement.onclick = openStatement;
  const reportEntry = $("#open-report-center"); if (reportEntry) reportEntry.onclick = () => go("/report-center");
  const sheet = view.querySelector(".fx-sheet");
  if (sheet) {
    sheet.onkeydown = (e) => { if (e.key === "Escape") sheet.querySelector(".fx-close").click(); };
    (sheet.querySelector('[aria-pressed="true"]') || sheet.querySelector(".fx-close")).focus({ preventScroll: true });
  }
  view.querySelectorAll("[data-st-panel]").forEach((b) => (b.onclick = () => { stmtOpts.panel = stmtOpts.panel === b.dataset.stPanel ? "" : b.dataset.stPanel; render(); }));
  for (const key of ["period", "account", "type"]) view.querySelectorAll(`button[data-st-${key}]`).forEach((b) => (b.onclick = () => { stmtOpts[key] = b.getAttribute(`data-st-${key}`); stmtOpts.panel = key === "period" && stmtOpts.period === "custom" ? "period" : ""; if (key === "period" && stmtOpts.period === "custom") customDefaults(stmtOpts); render(); }));
  if (stmtOpts.period === "custom" && $("#st-from")) bindDateInputs(view, "st", stmtOpts, render);
  const stPdf=$("#st-pdf"); if(stPdf) stPdf.onclick=()=>{const range=periodRange(stmtOpts.period,{from:stmtOpts.from,to:stmtOpts.to}); const st=buildStatement(stmtOpts.account,range,stmtOpts.type);exportPdf({title:"كشف الحساب",fileName:`Masroofi_Account_Statement_${periodSlug(range)}.pdf`,blocks:statementBlocks(st),btn:stPdf});};
  view.querySelectorAll("[data-rep-mode]").forEach((b) => (b.onclick = () => { repState.mode = b.dataset.repMode; render(); }));
  view.querySelectorAll("[data-rep-open]").forEach((b) => (b.onclick = () => { repState.open = repState.open === b.dataset.repOpen ? "" : b.dataset.repOpen; render(); }));
  view.querySelectorAll("[data-rep-pick]").forEach((c) => (c.onchange = () => {
    repState.picked = [...view.querySelectorAll("[data-rep-pick]:checked")].map((x) => x.dataset.repPick);
    const btn = $("#rep-pdf"), keys = repKeys(); btn.disabled = !keys.length; btn.querySelector("span").textContent = repButtonLabel(keys);
  }));
  view.querySelectorAll("[data-rep-panel]").forEach((b) => (b.onclick = () => { repState.panel = repState.panel === b.dataset.repPanel ? "" : b.dataset.repPanel; render(); }));
  view.querySelectorAll("button[data-rep-period]").forEach((b) => (b.onclick = () => { repState.period = b.dataset.repPeriod; repState.panel = repState.period === "custom" ? "period" : ""; if (repState.period === "custom") customDefaults(repState); render(); }));
  view.querySelectorAll("button[data-rep-account]").forEach((b) => (b.onclick = () => { repState.account = b.dataset.repAccount; repState.panel = ""; render(); }));
  const repAccount = $("#rep-account"); if (repAccount) repAccount.onchange = () => { repState.account = repAccount.value; render(); };
  bindDateInputs(view, "rep", repState, () => render());
  const repPdf = $("#rep-pdf"); if (repPdf) repPdf.onclick = () => exportReportPdf(repPdf);
  const closeOps = $("#operations-close"); if (closeOps) closeOps.onclick = () => go("/app");
  view.querySelectorAll("[data-op-period]").forEach((b) => (b.onclick = () => { opsPeriod = b.dataset.opPeriod; if (opsPeriod === "day" && !opsDay) opsDay = toDateString(new Date()); render(); }));
  const odb = $("#ops-date-btn"); if (odb) odb.onclick = () => openCalendar({ value: opsDay, max: toDateString(new Date()), onPick: (d) => { opsDay = d; render(); } });
  view.querySelectorAll("[data-op-step]").forEach((b) => (b.onclick = () => { const d = parseDate(opsDay); d.setDate(d.getDate() + Number(b.dataset.opStep)); const s = toDateString(d); if (s <= toDateString(new Date())) { opsDay = s; render(); } }));
  const searchOps = $("#operations-search");
  const opsFilter = { value: "all" };
  let searching = false;
  const opsPeriodNow = () => opsPeriod;
  const applyOpsFilter = () => {
    const q = normSearch((searchOps?.value || "").trim());
    view.querySelectorAll("[data-op-day]").forEach((day) => {
      let shown = 0;
      day.querySelectorAll("[data-op-kind]").forEach((row) => {
        const matchesKind = opsFilter.value === "all" || row.dataset.opKind === opsFilter.value;
        const matchesText = !q || row.dataset.search.includes(q);
        row.hidden = !(matchesKind && matchesText); if (!row.hidden) shown++;
      });
      day.hidden = shown === 0;
      const panel = day.querySelector(".ops-items"), head = day.querySelector("[data-op-toggle]");
      if (panel && head && opsPeriodNow() !== "day") { if (q && shown > 0) { panel.hidden = false; head.setAttribute("aria-expanded", "true"); } else if (!q && searching) { panel.hidden = true; head.setAttribute("aria-expanded", "false"); } }
    });
    searching = !!q;
    const empty = $("#operations-empty"); if (empty) empty.hidden = [...view.querySelectorAll("[data-op-day]")].some((d) => !d.hidden);
  };
  if (searchOps) searchOps.addEventListener("input", applyOpsFilter);
  view.querySelectorAll("[data-op-filter]").forEach((b) => b.onclick = () => {
    view.querySelectorAll("[data-op-filter]").forEach((x) => x.setAttribute("aria-pressed", "false"));
    b.setAttribute("aria-pressed", "true"); opsFilter.value = b.dataset.opFilter; applyOpsFilter();
  });
  view.querySelectorAll("[data-op-toggle]").forEach((b) => b.onclick = () => {
    const panel = $("#" + b.dataset.opToggle); if (panel) panel.hidden = !panel.hidden;
    b.setAttribute("aria-expanded", String(panel && !panel.hidden));
  });
  view.querySelectorAll("[data-tx]").forEach((b) => (b.onclick = async () => {
    const txs = r.path === "/history" ? await opsData() : await dataMonth(r.month || currentMonth()); const e = txs.find((t) => t.id === b.dataset.tx); if (e) openEntry(e, monthOf(e.date));
  }));
  
  const addAccountBtn = view.querySelector("#acc-add"); if (addAccountBtn) addAccountBtn.onclick = () => openAccount();
  view.querySelectorAll("[data-pocket-tab]").forEach((b) => b.onclick = () => {
    view.querySelectorAll("[data-pocket-tab]").forEach((x) => { const on = x === b; x.classList.toggle("is-active", on); x.setAttribute("aria-selected", String(on)); });
    view.querySelectorAll("[data-pocket-panel]").forEach((panel) => { panel.hidden = panel.dataset.pocketPanel !== b.dataset.pocketTab; });
  });
  view.querySelectorAll("[data-acc]").forEach((b) => (b.onclick = async () => {
    const wallet = b.closest(".wl");
    if (wallet && !wallet.classList.contains("is-open")) return; // first tap opens the wallet (handled below)
    if (wallet && wallet.closest(".acc-wallet") && !b.classList.contains("wl-current")) return showCarouselCard(wallet, [...wallet.querySelectorAll(".wl-card")].indexOf(b));
    accountTones[b.dataset.acc] = [...b.classList].find((c) => /^wl-(onyx|platinum|navy|gold)$/.test(c));
    openAccountDetails((await dataAccounts()).find((a) => a.id === b.dataset.acc));
  }));
  view.querySelectorAll(".wl").forEach(bindLeafing);
  view.querySelectorAll(".acc-wallet .wl").forEach((w) => showCarouselCard(w, Number(w.dataset.idx) || 0));
  view.querySelectorAll(".acc-dot").forEach((d) => (d.onclick = (ev) => {
    ev.stopPropagation();
    const w = d.closest(".wl");
    if (w && w.classList.contains("is-open")) showCarouselCard(w, Number(d.dataset.i));
  }));
  view.querySelectorAll(".wl").forEach((w) => (w.onclick = (ev) => {
    if (ev.target.closest(".wl-add") || !w.querySelector(".wl-card")) return;
    if (ev.target.closest(".wl-card") && w.classList.contains("is-open")) return;
    w.classList.toggle("is-open");
  }));
  view.querySelectorAll("[data-bkey]").forEach((b) => (b.onclick = async () => openLimit(b.dataset.bkey, b.dataset.blabel, (await dataBudgets())[b.dataset.bkey])));
  const nr = $("#new-rec"); if (nr) nr.onclick = () => openRecurring(null);
  view.querySelectorAll("[data-rec]").forEach((b) => (b.onclick = async () => openRecurring((await rest("recurring")).find((x) => x.id === b.dataset.rec))));
  view.querySelectorAll("[data-reclog]").forEach((b) => (b.onclick = () => logRecurring(b.dataset.reclog)));
  bindHome(r);
  const st = $("#settings-theme"); if (st) st.onclick = () => { toggleTheme(); render(); };
  const sp = $("#settings-prefs"); if (sp) sp.onclick = openHomePrefs;
  const hb = $("#home-budget"); if (hb) hb.onclick = openBudgetSummary;
  const ht = $("#home-today"); if (ht) ht.onclick = openTodaySheet;
  const mn = $("#m-name"); if (mn) mn.onclick = openName;
  const mb = $("#m-backup"); if (mb) mb.onclick = exportBackup;
  const mr = $("#m-restore"), mf = $("#m-file"); if (mr && mf) { mr.onclick = () => mf.click(); mf.onchange = () => { if (mf.files[0]) restoreBackup(mf.files[0]); mf.value = ""; }; }
  const mc = $("#m-csv"); if (mc) mc.onclick = exportCsv;
  const mz = $("#m-reset"); if (mz) mz.onclick = resetAll;
  const nc = $("#new-cat"); if (nc) nc.onclick = () => openCategory(null);
  view.querySelectorAll("[data-cat-edit]").forEach((b) => (b.onclick = async () => openCategory((await dataCategories()).find((c) => c.id === b.dataset.catEdit))));
}

const KIND_LABELS = { expense: "مصروف", income: "دخل", transfer: "تحويل" };
const ADDED = { expense: "تمت إضافة المصروف", income: "تمت إضافة الدخل", transfer: "تم تسجيل التحويل" };
const REMOVED = { expense: "تم حذف المصروف", income: "تم حذف الدخل", transfer: "تم حذف التحويل" };
const SAVE_LABELS = { expense: "حفظ المصروف", income: "حفظ الدخل", transfer: "حفظ التحويل" };
const DELETE_Q = { expense: "حذف هذا المصروف؟", income: "حذف هذا الدخل؟", transfer: "حذف هذا التحويل؟" };

// صفحة إضافة/تعديل العملية صفحة من صفحات التطبيق (المسار #/entry) تُعرض داخل #view وبشريطها العلوي نفسه.
let entryReturnHash = "#/app";
function openEntry(entry, month) {
  closeSheet();
  if (!location.hash.startsWith("#/entry")) entryReturnHash = location.hash || "#/app";
  const q = new URLSearchParams();
  if (entry) q.set("id", entry.id);
  q.set("month", month || currentMonth());
  location.hash = "#/entry?" + q.toString();
}
function leaveEntry() {
  const target = entryReturnHash || "#/app";
  if (location.hash === target) render(); else location.hash = target;
}
async function renderEntry(token) {
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  const entryId = params.get("id");
  const monthParam = params.get("month");
  const month = monthParam && /^\d{4}-(0[1-9]|1[0-2])$/.test(monthParam) ? monthParam : currentMonth();
  const [cats, accounts, recent] = await Promise.all([dataCategories(), dataAccounts(), dataRecent()]);
  const entry = entryId ? (await dataMonth(month)).find((t) => t.id === entryId) : null;
  if (token !== renderToken) return;
  if (entryId && !entry) { toast("تعذّر فتح العملية"); leaveEntry(); return; }
  const isCur = month === currentMonth();
  const offeredAccounts = accounts.filter((a) => !a.archived || a.id === (entry && entry.account_id) || a.id === (entry && entry.to_account_id));
  const catsOf = (k) => cats.filter((c) => c.kind === k && (!c.hidden || c.id === (entry && entry.category_id)));
  const startCat = () => ""; // لا فئة افتراضية: الاختيار إجباري عند الحفظ
  const catById = new Map(cats.map((c) => [c.id, c])), catName = (id) => (catById.get(id) || {}).name || "فئة محذوفة";
  const today = toDateString(new Date());
  const [monthTxs, budgetLimits, pendingInc] = await Promise.all([dataMonth(currentMonth()), dataBudgets(), pendingFixedIncome()]);
  const prefsE = loadPrefs();
  const yesterdayDate = new Date(); yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = toDateString(yesterdayDate);
  const nowForNewEntry = new Date();
  const currentLocalTime = `${pad(nowForNewEntry.getHours())}:${pad(nowForNewEntry.getMinutes())}`;
  const st = {
    kind: entry ? entry.kind : "expense", amount: entry ? String(entry.amount) : "", category: entry ? entry.category_id || "" : startCat("expense"),
    account: entry ? entry.account_id : defaultChoice(recent[0] && recent[0].account_id, offeredAccounts), toAccount: entry ? entry.to_account_id || "" : "",
    note: entry ? entry.note : "", date: entry ? entry.date : isCur ? today : monthRange(month).start,
    time: entry && entry.created_at && !Number.isNaN(new Date(entry.created_at).getTime()) ? `${pad(new Date(entry.created_at).getHours())}:${pad(new Date(entry.created_at).getMinutes())}` : currentLocalTime,
    customDate: !!entry && entry.date !== today && entry.date !== yesterday, fromPicked: !!entry && entry.kind === "transfer", outsideLimit: !!(entry && entry.outside_limit), error: null, busy: false,
  };
  const kinds = offeredAccounts.length >= 2 ? ["expense", "income", "transfer"] : ["expense", "income"];
  const kindLabel = { expense: "صرفت", income: "وصلني", transfer: "تحويل" };
  const picks = entry ? [] : quickPicks(recent).filter((p) => catsOf("expense").some((c) => c.id === p.category_id)).slice(0, 4);
  const storeNames = entry ? [] : [...new Set(recent.map((t) => (t.note || "").trim()).filter(Boolean))].slice(0, 5);
  const afterText = () => {
    const a = st.amount ? parseAmount(st.amount) : { value: 0 }, acc = offeredAccounts.find((x) => x.id === st.account);
    if (a.error || !acc || (st.kind === "transfer" && !st.fromPicked)) return "";
    let base = Number(acc.balance);
    if (entry && entry.account_id === acc.id) base += entry.kind === "income" ? -Number(entry.amount) : Number(entry.amount);
    const after = round2(base + (st.kind === "income" ? a.value : -a.value));
    return `رصيد ${esc(acc.name)} بعد العملية: <b class="num ${after < 0 ? "neg" : ""}" dir="ltr">${formatAmount(after)}</b> ${CURRENCY}`;
  };
  const dayLeftText = () => {
    if (st.kind !== "expense" || st.outsideLimit || st.date !== today) return "";
    const a = st.amount ? parseAmount(st.amount) : { value: 0 }; if (a.error) return "";
    const others = monthTxs.filter((t) => !(entry && t.id === entry.id));
    const spentTodayE = totalOf(others.filter((t) => t.kind === "expense" && t.date === today && !t.outside_limit));
    const limit = limitFor({ prefs: prefsE, limits: budgetLimits, txs: others, pendingInc });
    if (!(limit > 0)) return "";
    const left = round2(limit - spentTodayE - a.value);
    return left >= 0 ? `يبقى لك اليوم <b class="num" dir="ltr">${formatAmount(left)}</b> ${CURRENCY}` : `تتجاوز حدّ اليوم بـ <b class="num neg" dir="ltr">${formatAmount(-left)}</b> ${CURRENCY}`;
  };
  const afterAll = () => [afterText(), dayLeftText()].filter(Boolean).join(" · ");
  const kindWord = { expense: "المصروف", income: "الدخل", transfer: "التحويل" };
  const accRow = (label, list, value, attr) => `<div class="em-row" role="group" aria-label="${label}"><span>${label}</span><div class="em-accs">${list.map((a) => `<button type="button" class="ep-chip" ${attr}="${esc(a.id)}" aria-pressed="${value === a.id}">${esc(a.name)}</button>`).join("")}</div></div>`;
  const dateLabel = () => st.date === today ? "اليوم" : st.date === yesterday ? "أمس" : new Intl.DateTimeFormat("ar", { weekday: "long", day: "numeric", month: "long" }).format(parseDate(st.date));
  const body = () => `
    <div class="ep-scroll"><div class="em-tabs" role="group" aria-label="نوع العملية" style="grid-template-columns:repeat(${kinds.length},1fr)">${kinds.map((k) => `<button type="button" data-kind="${k}" aria-pressed="${st.kind === k}">${kindLabel[k]}</button>`).join("")}</div>
    <section class="em-card ${st.kind}">
      <div class="em-head">قيمة العملية (إدخال يدوي)</div>
      <div class="em-amount"><span>${CURRENCY}</span><input id="f-amount" class="num" inputmode="decimal" autocomplete="off" dir="ltr" placeholder="0" aria-label="المبلغ" value="${esc(st.amount)}"></div>
      ${entry ? "" : `<div class="em-quick">${[5, 10, 20, 50, 100].map((n) => `<button type="button" data-quick="${n}" dir="ltr">+${n}</button>`).join("")}</div>`}
      <p class="em-after" id="ep-after">${afterAll()}</p>
      <div class="em-rows">
        ${st.kind === "transfer" ? "" : `<button type="button" class="em-row" id="f-cat-row"><span>الفئة</span><b class="${st.category ? "" : "em-empty"}">${st.category ? esc(catName(st.category)) : "اختر فئة"}</b></button>`}
        <button type="button" class="em-row" id="f-date-btn"><span>التاريخ</span><b>${esc(dateLabel())}</b></button>
        <button type="button" class="em-row" id="f-time-btn"><span>الوقت</span><b>${time12(st.time || currentLocalTime)}</b></button>
        <input id="f-time" type="hidden" value="${esc(st.time || currentLocalTime)}">
        ${st.kind === "transfer"
          ? accRow("من حساب", offeredAccounts, st.fromPicked ? st.account : "", "data-from") + (st.fromPicked ? accRow("إلى حساب", offeredAccounts.filter((a) => a.id !== st.account), st.toAccount, "data-to") : "")
          : offeredAccounts.length > 1 ? accRow(st.kind === "expense" ? "من حساب" : "إلى حساب", offeredAccounts, st.account, "data-from") : ""}
        <label class="em-row"><span>${st.kind === "expense" ? "اسم المتجر" : "ملاحظة"}</span><input id="f-note" type="text" maxlength="200" placeholder="اختياري" autocomplete="off" value="${esc(st.note)}"></label>
        ${st.kind === "expense" && storeNames.length ? `<div class="em-accs em-stores" role="group" aria-label="متاجر سابقة">${storeNames.map((n) => `<button type="button" class="ep-chip" data-store="${esc(n)}">${esc(n)}</button>`).join("")}</div>` : ""}
        <input id="f-date" type="hidden" value="${esc(st.date)}">
      </div>
    </section>
    ${entry ? "" : `<button type="button" class="em-paste" id="f-paste-bank">${icon("clipboard-paste")}<span>لصق رسالة البنك</span></button><p class="em-status" id="f-bank-status" aria-live="polite"></p>`}
    ${st.kind === "transfer" ? "" 
      : `<fieldset class="ep-sec ${st.error && st.error.startsWith("اختر الفئة") ? "missing" : ""}" id="ep-catwrap"><legend>الفئة</legend><div class="em-cats">${catsOf(st.kind).map((c) => `<button type="button" class="em-cat" data-cat="${esc(c.id)}" aria-pressed="${st.category === c.id}"><span>${iconFor(c.icon)}</span>${esc(c.name)}</button>`).join("")}</div></fieldset>`}
    ${st.kind === "expense" ? `<label class="em-switch"><span><b>خارج الحدّ</b><small>لا يُحسب على حدّ اليوم</small></span><input type="checkbox" data-outside ${st.outsideLimit ? "checked" : ""}></label>` : ""}
    </div>
    <div class="em-save"><button type="submit" class="btn primary" ${st.busy ? "disabled" : ""}>${st.busy ? "جارٍ الحفظ…" : entry ? "حفظ التعديل" : "حفظ " + kindWord[st.kind]}</button></div>`;
  const title = entry ? (entry.kind === "income" ? "تعديل الدخل" : entry.kind === "transfer" ? "تعديل التحويل" : "تعديل المصروف") : "أضف عملية";

  // الصفحة تُرسم داخل #view، مثل بقية الصفحات، بالعنوان وزر الإغلاق نفسيهما
  const page = $("#view");
  page.innerHTML = `<div class="entry-page"><div class="pg-bar"><h1 class="tb-title">${title}</h1><div class="ep-actions">${entry ? `<button type="button" class="close-btn ep-trash" id="f-del" aria-label="حذف العملية">${icon("trash")}</button>` : ""}<button type="button" class="close-btn" id="ep-close" aria-label="إغلاق">${icon("x")}</button></div></div><form id="entry-form" class="ep-form" novalidate></form></div>`;
  const finish = () => leaveEntry();
  $("#ep-close", page).onclick = finish;

  const form = $("#entry-form", page);
  const sync = () => { st.amount = $("#f-amount", form)?.value ?? st.amount; st.note = $("#f-note", form)?.value ?? st.note; st.date = $("#f-date", form)?.value || st.date; st.time = $("#f-time", form)?.value || st.time; };
  const parseBankMessage = (raw) => {
    const text = String(raw || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/،/g, ",");
    const amountMatch = text.match(/(?:Debit|Credit|خصم|إيداع|مبلغ)\s*:?\s*(?:QAR\s*)?([+-]?\d+(?:\.\d{1,2})?)/i) || text.match(/QAR\s*([+-]?\d+(?:\.\d{1,2})?)/i);
    // Bank SMS formats vary: "Time: 21/12/2026, 19:21" or "Time: 19:21, 21/12/2026".
    // Capture the 24-hour clock independently of the date order, then show it in 12-hour Arabic format.
    const bankStamp = text.match(/Time\s*:\s*(?:(\d{1,2})\/(\d{1,2})\/(\d{4})\s*,?\s*(\d{1,2}):(\d{2})|(\d{1,2}):(\d{2})\s*,?\s*(\d{1,2})\/(\d{1,2})\/(\d{4}))/i);
    const timeMatch = bankStamp
      ? (bankStamp[4] ? [bankStamp[0], bankStamp[4], bankStamp[5]] : [bankStamp[0], bankStamp[6], bankStamp[7]])
      : text.match(/Time\s*:\s*(\d{1,2}):(\d{2})/i);
    const dateMatch = bankStamp
      ? (bankStamp[1] ? [bankStamp[0], bankStamp[1], bankStamp[2], bankStamp[3]] : [bankStamp[0], bankStamp[7], bankStamp[8], bankStamp[9]])
      : text.match(/Time\s*:\s*\d{1,2}:\d{2}\s*,?\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
    const merchantMatch = text.match(/(?:at|لدى)\s+([^,\n]+)/i);
    if (amountMatch) { st.amount = String(Math.abs(Number(amountMatch[1]))); st.kind = /Credit|إيداع/i.test(text) ? "income" : "expense"; st.category = startCat(st.kind); }
    if (timeMatch) st.time = `${String(timeMatch[1]).padStart(2,"0")}:${timeMatch[2]}`;
    if (dateMatch) { const [,d,m,y] = dateMatch; st.date = `${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`; st.customDate = st.date !== today && st.date !== yesterday; }
    if (merchantMatch) {
      // Keep the recognizable store name; remove common legal/business suffixes.
      st.note = merchantMatch[1].trim()
        .replace(/\s+(?:Trading(?:\s+(?:Company|Co\.?)?)?|W\.?L\.?L\.?|L\.?L\.?C\.?|Limited|Ltd\.?|Company|Co\.?)\s*$/i, "")
        .replace(/\s{2,}/g, " ").trim();
    }
    return !!amountMatch;
  };
  const pickDate = () => openCalendar({ value: st.date, max: today, onPick: (d) => { st.date = d; draw(); } });
  let shownError = null;
  const draw = (focus) => {
    const rowsSel = ".em-cats, .em-accs";
    const kept = [...form.querySelectorAll(rowsSel)].map((el) => el.scrollLeft);
    form.innerHTML = body();
    // يحافظ على موضع السحب بعد إعادة الرسم، ويبهّت الطرف إذا بقي عناصر مخفية
    form.querySelectorAll(rowsSel).forEach((el, i) => {
      const mark = () => el.classList.toggle("has-more", Math.abs(el.scrollLeft) + el.clientWidth < el.scrollWidth - 2);
      el.scrollLeft = kept[i] || 0;
      el.addEventListener("scroll", mark, { passive: true });
      requestAnimationFrame(mark);
    });
    if (st.error && st.error !== shownError) noticePopup(st.error);
    shownError = st.error;
    const pasteBtn = $("#f-paste-bank", form);
    if (pasteBtn) pasteBtn.onclick = async () => {
      const status = $("#f-bank-status", form);
      if (!navigator.clipboard || typeof navigator.clipboard.readText !== "function") {
        if (status) status.textContent = "ميزة اللصق المباشر غير متاحة في هذا المتصفح. افتح التطبيق عبر اتصال آمن ثم أعد المحاولة.";
        return;
      }
      pasteBtn.disabled = true;
      if (status) status.textContent = "جارٍ لصق الرسالة وتحليلها…";
      try {
        const raw = await navigator.clipboard.readText();
        if (!raw.trim()) {
          if (status) status.textContent = "الحافظة فارغة. انسخ رسالة البنك أولاً ثم اضغط هنا.";
          return;
        }
        sync();
        if (!parseBankMessage(raw)) {
          if (status) status.textContent = "لم أتعرف على مبلغ العملية في الرسالة. تأكد من نسخ رسالة البنك كاملة.";
          return;
        }
        st.error = null;
        draw();
        const result = $("#f-bank-status", form);
        if (result) result.textContent = "تم تحليل الرسالة. راجع المبلغ واسم المتجر والتاريخ والوقت قبل الحفظ.";
      } catch (error) {
        if (status) status.textContent = "تعذّر الوصول إلى الحافظة. اسمح باللصق من المتصفح ثم أعد المحاولة.";
      } finally {
        const currentButton = $("#f-paste-bank", form);
        if (currentButton) currentButton.disabled = false;
      }
    };
    form.querySelectorAll("[data-quick]").forEach((b) => (b.onclick = () => { sync(); st.amount = b.dataset.quick === "clear" ? "" : String(round2((Number(normalizeDigits(st.amount)) || 0) + Number(b.dataset.quick))); draw(true); }));
    form.querySelectorAll("[data-pick]").forEach((b) => (b.onclick = () => { sync(); const p = picks[+b.dataset.pick]; st.category = p.category_id; st.note = p.note || ""; st.amount = String(p.amount); draw(); }));
    form.querySelectorAll("[data-kind]").forEach((b) => (b.onclick = () => { sync(); if (st.kind !== b.dataset.kind) { st.fromPicked = false; st.toAccount = ""; } st.kind = b.dataset.kind; if (st.kind !== "transfer") st.category = startCat(st.kind); st.error = null; draw(); }));
    const liveAfter = () => { sync(); const el = $("#ep-after", form); if (el) el.innerHTML = afterAll(); };
    const fa = $("#f-amount", form); if (fa) fa.addEventListener("input", liveAfter);
    // اقتراحات المتاجر السابقة: أزرار ظاهرة تتصفّى أثناء الكتابة
    const note = $("#f-note", form), stores = $(".em-stores", form);
    if (note && stores) {
      const filter = () => {
        const q = note.value.trim().toLowerCase();
        stores.querySelectorAll("[data-store]").forEach((b) => (b.hidden = !!q && !b.dataset.store.toLowerCase().includes(q)));
        stores.hidden = !stores.querySelector("[data-store]:not([hidden])");
        stores.dispatchEvent(new Event("scroll"));
      };
      note.addEventListener("input", filter);
      stores.querySelectorAll("[data-store]").forEach((b) => (b.onclick = () => { note.value = b.dataset.store; sync(); filter(); }));
      filter();
    }
    form.querySelectorAll("[data-cat]").forEach((b) => (b.onclick = () => { sync(); st.category = b.dataset.cat; if (st.error && st.error.startsWith("اختر الفئة")) st.error = null; draw(); }));
    form.querySelectorAll("[data-from]").forEach((b) => (b.onclick = () => { sync(); st.account = b.dataset.from; if (st.kind === "transfer") st.fromPicked = true; if (st.toAccount === st.account) st.toAccount = ""; draw(); }));
    form.querySelectorAll("[data-to]").forEach((b) => (b.onclick = () => { sync(); st.toAccount = b.dataset.to; draw(); }));
    const ft = $("#f-time-btn", form); if (ft) ft.onclick = () => { sync(); openTimePicker({ value: st.time || currentLocalTime, onPick: (v) => { st.time = v; draw(); } }); };
    const fdb = $("#f-date-btn", form); if (fdb) fdb.onclick = () => { sync(); pickDate(); };
    const fcr = $("#f-cat-row", form); if (fcr) fcr.onclick = () => $("#ep-catwrap", form).scrollIntoView({ block: "center", behavior: "smooth" });
    form.querySelectorAll("[data-outside]").forEach((b) => (b.onclick = () => { sync(); st.outsideLimit = !st.outsideLimit; draw(); }));
    if (st.error && st.error.startsWith("اختر الفئة")) { const c = $("#ep-catwrap", form); if (c) c.scrollIntoView({ block: "nearest" }); }
    if (focus && !entry) { const x = $("#f-amount", form); if (x) x.focus(); }
  };
  const delBtn = $("#f-del", page); if (delBtn) delBtn.onclick = () => { sync(); confirmDelete(entry, form, st, draw); };
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault(); sync();
    shownError = null;
    const a = parseAmount(st.amount); if (a.error) { st.error = a.error; return draw(); }
    if (!st.account) { st.error = "اختر الحساب"; return draw(); }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(st.date)) { st.error = "اختر التاريخ"; return draw(); }
    if (st.note.trim().length > 200) { st.error = "اسم المتجر طويل جداً"; return draw(); }
    const localTransactionDate = new Date(`${st.date}T${st.time || currentLocalTime}:00`);
    const input = { kind: st.kind, amount: a.value, account_id: st.account, note: st.note.trim(), occurred_on: st.date,
      created_at: Number.isNaN(localTransactionDate.getTime()) ? nowIso() : localTransactionDate.toISOString() };
    if (st.kind === "transfer") {
      if (!st.fromPicked) { st.error = "اختر الحساب المحوّل منه"; return draw(); }
      if (!st.toAccount) { st.error = "اختر الحساب المستلم"; return draw(); }
      if (st.toAccount === st.account) { st.error = "اختر حسابين مختلفين للتحويل"; return draw(); }
      input.to_account_id = st.toAccount;
    } else { if (!st.category) { st.error = "اختر الفئة قبل الحفظ"; return draw(); } input.category_id = st.category; }
    st.busy = true; st.error = null; draw();
    try {
      const row = { ...toTxRow(input), outside_limit: input.kind === "expense" && st.outsideLimit };
      if (entry) await rest(`transactions?id=eq.${encodeURIComponent(entry.id)}`, { method: "PATCH", body: row, headers: { Prefer: "return=minimal" } });
      else await rest("transactions", { method: "POST", body: row, headers: { Prefer: "return=minimal" } });
    } catch (e) { st.busy = false; st.error = "تعذّر الحفظ. حاول مرة أخرى."; return draw(); }
    refreshMoney(); toast(entry ? "تم حفظ التعديل" : ADDED[input.kind]); finish();
    if (input.kind === "expense") {
      try { const [txs, limits] = await Promise.all([dataMonth(monthOf(input.occurred_on)), dataBudgets()]); for (const al of budgetAlerts(txs, limits).filter((x) => x.key === OVERALL_BUDGET || x.key === input.category_id)) toast(budgetAlertText(al, catName), al.level === "over" ? "bad" : "warn"); } catch {}
    }
  });
  // لا تفتح لوحة المفاتيح تلقائياً عند فتح صفحة إضافة العملية؛ اترك التركيز للمستخدم.
  draw();
}

function confirmDelete(entry, form, st, draw) {
  const wrap = document.createElement("div");
  wrap.className = "overlay"; wrap.style.zIndex = 70; wrap.style.alignItems = "center"; wrap.style.padding = "1rem";
  wrap.innerHTML = `<div class="sheet" style="border-radius:1.5rem;max-width:22rem;padding:1.5rem"><h2>${DELETE_Q[entry.kind]}</h2><p class="desc"><span dir="ltr">${formatAmount(entry.amount)}</span> ${CURRENCY}${entry.note ? " · " + esc(entry.note) : ""}. لا يمكن التراجع بعد الحذف.</p><div class="btns" style="margin-top:1.25rem"><button class="btn outline" id="c-no" style="flex:1">إلغاء</button><button class="btn primary" id="c-yes" style="background:var(--destructive)">نعم، احذف</button></div></div>`;
  document.body.appendChild(wrap);
  $("#c-no", wrap).onclick = () => wrap.remove();
  $("#c-yes", wrap).onclick = async () => {
    wrap.remove();
    try { await rest(`transactions?id=eq.${encodeURIComponent(entry.id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }); }
    catch { st.error = "تعذّر الحذف. حاول مرة أخرى."; return draw(); }
    refreshMoney(); toast(REMOVED[entry.kind]); closeSheet(); leaveEntry();
  };
}


const CARD_CHIP = `<span class="bk-chip" aria-hidden="true"><svg viewBox="0 0 46 35"><rect width="46" height="35" rx="7" fill="#d8b56c"/><path d="M0 12H14Q18 12 18 8V0M0 23H14Q18 23 18 27V35M46 12H32Q28 12 28 8V0M46 23H32Q28 23 28 27V35M14 12V23M32 12V23M18 17.5H28" fill="none" stroke="#7d6128"/></svg><svg viewBox="0 0 24 28" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 9q4 5 0 10M11 6q6 8 0 16M17 3q8 11 0 22"/></svg></span>`;
const cardDate = (iso) => { const d = iso ? new Date(iso) : new Date(), v = Number.isNaN(d.getTime()) ? new Date() : d; return `${String(v.getMonth() + 1).padStart(2, "0")}/${String(v.getFullYear()).slice(-2)}`; };
const cardFace = (kind, name, balance, created, editableName = false) => `<span class="cf" dir="ltr"><span class="cf-type" dir="rtl">${esc(kind)}</span>${CARD_CHIP}<span class="cf-balance"><b class="num" data-live="amount">${balance}</b><small>${CURRENCY}</small></span><span class="cf-since"><small dir="rtl">تاريخ الإنشاء</small><span class="num">${cardDate(created)}</span></span>${editableName ? `<input id="a-name" class="cf-name acc2-cname" type="text" dir="rtl" maxlength="40" placeholder="اسم الحساب" aria-label="اسم الحساب" data-live="name" value="${esc(name === "اسم الحساب" ? "" : name)}" autocomplete="off">` : `<span class="cf-name" dir="rtl" data-live="name">${esc(name)}</span>`}<span class="cf-brand" dir="rtl">مصروفي</span></span>`;
// Open wallet: swipe sideways to leaf through the cards. Positions stay, cards rotate through them.
// Carousel mode (accounts page): one full card at a time, swipe or dots to change.
function showCarouselCard(w, idx) {
  const cards = [...w.querySelectorAll(".wl-card")];
  if (!cards.length) return;
  cards.forEach((c, i) => c.classList.toggle("wl-current", i === idx));
  w.querySelectorAll(".acc-dot").forEach((d, i) => { d.classList.toggle("is-on", i === idx); d.setAttribute("aria-current", String(i === idx)); });
  const n = cards.length, half = Math.floor((n - 1) / 2);
  cards.forEach((c, i) => { const o = ((i - idx + half + n) % n) - half; c.style.setProperty("--o", o); c.dataset.o = String(o); });
  w.dataset.idx = String(idx);
}
function stepCarousel(w, delta) {
  const n = w.querySelectorAll(".wl-card").length;
  if (n) showCarouselCard(w, (((Number(w.dataset.idx) || 0) + delta) % n + n) % n);
}
function leafCards(w, dir) {
  if (w.closest(".acc-wallet")) return stepCarousel(w, dir < 0 ? 1 : -1);
  const cards = [...w.querySelectorAll(".wl-card")];
  if (cards.length < 2) return;
  const slots = cards.map((c) => [c.style.top, c.style.getPropertyValue("--dy")]);
  if (dir < 0) { const front = cards.pop(); cards.unshift(front); w.insertBefore(front, cards[1]); }
  else { const back = cards.shift(); cards.push(back); w.insertBefore(back, cards[cards.length - 2].nextSibling); }
  cards.forEach((c, i) => { c.style.top = slots[i][0]; c.style.setProperty("--dy", slots[i][1]); c.classList.toggle("wl-first", i === cards.length - 1); });
}
function bindLeafing(w) {
  let x = null, y = 0, swiped = false;
  w.onpointerdown = (e) => { x = e.clientX; y = e.clientY; swiped = false; };
  w.onpointerup = (e) => {
    if (x === null) return;
    const dx = e.clientX - x, dy = e.clientY - y; x = null;
    if (!w.classList.contains("is-open") || Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    swiped = true; leafCards(w, dx < 0 ? -1 : 1);
  };
  w.onpointercancel = () => { x = null; };
  // A swipe must not also count as a tap on a card.
  w.addEventListener("click", (e) => { if (swiped) { swiped = false; e.stopPropagation(); e.preventDefault(); } }, true);
}
const accountTones = {}; // tone of the wallet card that was tapped
async function openAccountDetails(account) {
  const [accounts, rows, cats] = await Promise.all([
    dataAccounts(),
    rest("transactions?order=occurred_on.desc,created_at.desc"),
    dataCategories()
  ]);
  const current = accounts.find((a) => a.id === account.id);
  if (!current) return;
  const txs = rows.map(toTx).filter((t) => t.account_id === current.id || t.to_account_id === current.id);
  const sum = (items) => round2(items.reduce((s, t) => s + t.amount, 0));
  const income = sum(txs.filter((t) => t.kind === "income" && t.account_id === current.id));
  const expenses = sum(txs.filter((t) => t.kind === "expense" && t.account_id === current.id));
  const incoming = sum(txs.filter((t) => t.kind === "transfer" && t.to_account_id === current.id));
  const outgoing = sum(txs.filter((t) => t.kind === "transfer" && t.account_id === current.id));
  const net = round2(income + incoming - expenses - outgoing);
  const catMap = new Map(cats.map(c => [c.id, c.name]));
  const label = t => t.kind === "income" ? "دخل" : t.kind === "transfer" ? (t.account_id === current.id ? "تحويل صادر" : "تحويل وارد") : "مصروف";
  const amountFor = t => t.kind === "transfer" ? (t.account_id === current.id ? -t.amount : t.amount) : (t.kind === "income" ? t.amount : -t.amount);
  const ledger = [...txs].sort((a,b)=>(a.date + a.created_at).localeCompare(b.date + b.created_at));
  let running = Number(current.opening_balance);
  const balances = new Map();
  for (const t of ledger) { running = round2(running + amountFor(t)); balances.set(t.id, running); }
  const fmtDate = d => { try { return new Intl.DateTimeFormat("ar", {day:"numeric",month:"short",year:"numeric"}).format(parseDate(d)); } catch { return d; } };
  const rowsHtml = [...txs].map(t => {
    const delta = amountFor(t), positive = delta >= 0;
    const title = t.note || (t.kind === "transfer" ? "تحويل بين الحسابات" : catMap.get(t.category_id) || label(t));
    return `<li class="account-ledger-item" data-ledger-kind="${esc(t.kind)}"><button type="button" data-ledger-tx="${esc(t.id)}" class="account-ledger-row">
      <span class="account-ledger-icon ${positive ? "is-positive" : "is-negative"}">${icon(t.kind === "income" ? "trending-up" : t.kind === "transfer" ? "arrow-left-right" : "shopping-bag")}</span>
      <span class="account-ledger-copy"><b>${esc(title)}</b><small><span>${esc(label(t))}</span><i>•</i><span>${esc(fmtDate(t.date))}</span></small></span>
      <span class="account-ledger-amount ${positive ? "pos" : "neg-amt"}"><b dir="ltr">${positive ? "+" : "−"}${formatAmount(Math.abs(delta))}</b><small>الرصيد ${formatAmount(balances.get(t.id))}</small></span>
    </button></li>`;
  }).join("");
  openSheet(`<div class="account-detail">
    <header class="account-detail-top">
      <button type="button" class="account-detail-close-icon" id="account-header-close" aria-label="إغلاق التفاصيل" title="إغلاق">${icon("x")}</button>
      <div class="account-detail-identity"><span class="account-detail-avatar-wrap"><span class="account-detail-avatar">${icon(KIND_ICONS[current.kind] || "wallet")}</span><i class="account-detail-avatar-dot" aria-hidden="true"></i></span><div class="account-detail-name-block"><span class="account-detail-kicker"><span class="account-kicker-mark">${icon("wallet-cards")}</span>حسابك</span><h2>${esc(current.name)}</h2><span class="account-detail-kind">${icon("layers-2")}<span>${esc(accountKindLabel(current.kind))}</span></span></div></div>
      <div class="account-detail-head-actions"><button type="button" class="account-more-button" id="account-more-action" aria-label="خيارات الحساب" title="خيارات الحساب">${icon("ellipsis-vertical")}</button></div>
    </header>
    <section class="account-balance-panel wl-tone bk ${accountTones[current.id] || "wl-" + ["onyx", "platinum", "navy", "gold"][Math.max(0, accounts.findIndex((x) => x.id === current.id)) % 4]}">
      ${cardFace(accountKindLabel(current.kind), current.name, formatAmount(current.balance), current.created_at)}
    </section>
    <div class="cf-opening"><span>الرصيد عند بداية الاستخدام</span><b dir="ltr">${formatAmount(current.opening_balance)} ${CURRENCY}</b></div>
    <section class="account-activity-section">
      <div class="account-section-title"><div><h3>ملخص الحركة</h3><p>إجمالي العمليات المسجلة على الحساب</p></div><span class="account-count">${txs.length} عملية</span></div>
      <div class="account-metrics-grid">
        <article class="account-metric metric-income"><span class="account-metric-icon">${icon("trending-up")}</span><small>الدخل</small><b dir="ltr">+${formatAmount(income)}</b><em>${CURRENCY}</em></article>
        <article class="account-metric metric-expense"><span class="account-metric-icon">${icon("trending-down")}</span><small>المصروفات</small><b dir="ltr">−${formatAmount(expenses)}</b><em>${CURRENCY}</em></article>
        <article class="account-metric metric-transfer-in"><span class="account-metric-icon">${icon("arrow-down-left")}</span><small>تحويلات واردة</small><b dir="ltr">+${formatAmount(incoming)}</b><em>${CURRENCY}</em></article>
        <article class="account-metric metric-transfer-out"><span class="account-metric-icon">${icon("arrow-up-right")}</span><small>تحويلات صادرة</small><b dir="ltr">−${formatAmount(outgoing)}</b><em>${CURRENCY}</em></article>
      </div>
      <div class="account-net-card"><span><small>صافي الحركة</small><b>${net >= 0 ? "زيادة في رصيد الحساب" : "انخفاض في رصيد الحساب"}</b></span><strong class="${net >= 0 ? "pos" : "neg-amt"}" dir="ltr">${net > 0 ? "+" : net < 0 ? "−" : ""}${formatAmount(Math.abs(net))} <small>${CURRENCY}</small></strong></div>
    </section>
    <section class="account-ledger-section">
      <div class="account-section-title"><div><h3>سجل العمليات</h3><p>اضغط على أي عملية لعرضها وتعديلها</p></div><span class="account-count">${txs.length}</span></div>
      ${rowsHtml ? `<div class="account-ledger-filters" role="group" aria-label="تصفية سجل العمليات"><button type="button" class="active" data-ledger-filter="all">الكل <b>${txs.length}</b></button><button type="button" data-ledger-filter="expense">مصروفات</button><button type="button" data-ledger-filter="income">دخل</button><button type="button" data-ledger-filter="transfer">تحويلات</button></div><ul class="account-ledger">${rowsHtml}</ul><div class="account-ledger-empty" hidden><span>${icon("filter")}</span><b>لا توجد عمليات مطابقة</b><small>جرّب اختيار تصنيف آخر.</small></div>` : `<div class="account-ledger-empty-state"><span class="account-empty-icon">${icon("receipt-text")}</span><b>لا توجد عمليات حتى الآن</b><p>عند تسجيل دخل أو مصروف أو تحويل مرتبط بهذا الحساب، سيظهر هنا تلقائياً.</p></div>`}
    </section>
    <div class="account-detail-actions">
      <button type="button" class="account-detail-close" id="account-close">إغلاق التفاصيل</button>
      <button type="button" class="account-hidden-action" id="account-archive-action" tabindex="-1" aria-hidden="true">${current.archived ? "استعادة الحساب" : "أرشفة الحساب"}</button>
      <button type="button" class="account-hidden-action" id="account-delete-action" tabindex="-1" aria-hidden="true">حذف نهائي</button>
    </div>
  </div>`, sheet => {
    $("#account-close", sheet).onclick = closeSheet;
    $("#account-header-close", sheet).onclick = closeSheet;
    const moreAction = $("#account-more-action", sheet);
    if (moreAction) moreAction.onclick = () => {
      const menu = document.createElement("div");
      menu.className = "account-actions-overlay";
      const archivedOptions = current.archived
        ? `<button type="button" class="account-action-option" data-action="restore"><span class="account-action-option-icon">${icon("archive-restore")}</span><span><b>استعادة الحساب</b><small>إعادة الحساب إلى قائمة الحسابات النشطة</small></span>${icon("chevron-left")}</button><div class="account-actions-divider"></div><button type="button" class="account-action-option is-danger" data-action="delete"><span class="account-action-option-icon">${icon("trash")}</span><span><b>حذف الحساب</b><small>حذف نهائي بعد التحقق من ارتباط العمليات</small></span>${icon("chevron-left")}</button>`
        : `<button type="button" class="account-action-option" data-action="edit"><span class="account-action-option-icon">${icon("pencil")}</span><span><b>تعديل الحساب</b><small>تغيير اسم الحساب أو بياناته</small></span>${icon("chevron-left")}</button><div class="account-actions-divider"></div><button type="button" class="account-action-option" data-action="archive"><span class="account-action-option-icon">${icon("archive")}</span><span><b>أرشفة الحساب</b><small>إخفاء الحساب مع الاحتفاظ بالرصيد والعمليات</small></span>${icon("chevron-left")}</button>`;
      menu.innerHTML = `<div class="account-actions-panel" role="dialog" aria-modal="true" aria-label="خيارات الحساب"><div class="account-actions-grabber"></div><div class="account-actions-heading"><b>خيارات الحساب</b><button type="button" class="account-actions-dismiss" aria-label="إغلاق">${icon("x")}</button></div>${archivedOptions}</div>`;
      document.body.appendChild(menu);
      const dismiss = () => menu.remove();
      menu.addEventListener("click", e => { if (e.target === menu) dismiss(); });
      menu.querySelector(".account-actions-dismiss").onclick = dismiss;
      menu.querySelector('[data-action="edit"]')?.addEventListener("click", () => { dismiss(); closeSheet(); openAccount(current); });
      menu.querySelector('[data-action="archive"], [data-action="restore"]')?.addEventListener("click", () => { dismiss(); $("#account-archive-action", sheet)?.click(); });
      menu.querySelector('[data-action="delete"]')?.addEventListener("click", () => { dismiss(); $("#account-delete-action", sheet)?.click(); });
    };
    const deleteAction = $("#account-delete-action", sheet);
    if (deleteAction) deleteAction.onclick = async () => {
      deleteAction.disabled = true;
      try {
        // فحص جميع العمليات، بما فيها التحويلات الواردة والصادرة، قبل السماح بالحذف.
        const linked = await rest("transactions?select=id,account_id,to_account_id");
        const related = linked.filter(t => t.account_id === current.id || t.to_account_id === current.id);
        if (related.length) {
          toast(`لا يمكن حذف الحساب: توجد ${related.length} عملية مرتبطة به. انقل العمليات إلى حساب آخر أو احذفها أولاً.`);
          deleteAction.disabled = false;
          return;
        }
        const overlay = document.createElement("div");
        overlay.className = "overlay"; overlay.style.zIndex = 80; overlay.style.alignItems = "center"; overlay.style.padding = "1rem";
        overlay.innerHTML = `<div class="sheet" style="border-radius:22px;max-width:23rem;padding:1.4rem"><div style="color:var(--destructive);font-size:1.4rem;margin-bottom:.5rem">${icon("alert-triangle")}</div><h2>حذف الحساب نهائياً؟</h2><p class="desc">سيتم حذف حساب «${esc(current.name)}» نهائياً. لا يمكن التراجع عن هذا الإجراء. اكتب كلمة <b>حذف</b> للتأكيد.</p><label for="account-delete-confirm">تأكيد الحذف</label><input id="account-delete-confirm" type="text" autocomplete="off" placeholder="اكتب حذف" style="margin-top:.4rem"><div class="btns" style="margin-top:1.1rem"><button type="button" class="btn outline" id="account-delete-cancel" style="flex:1">إلغاء</button><button type="button" class="btn primary" id="account-delete-confirm-btn" disabled style="background:var(--destructive);flex:1">حذف نهائي</button></div></div>`;
        document.body.appendChild(overlay);
        const input = overlay.querySelector("#account-delete-confirm"), confirm = overlay.querySelector("#account-delete-confirm-btn");
        input.addEventListener("input", () => { confirm.disabled = normalizeDigits(input.value).trim() !== "حذف"; });
        overlay.querySelector("#account-delete-cancel").onclick = () => overlay.remove();
        confirm.onclick = async () => {
          if (normalizeDigits(input.value).trim() !== "حذف") return;
          confirm.disabled = true; confirm.textContent = "جارٍ الحذف…";
          try {
            await rest(`accounts?id=eq.${encodeURIComponent(current.id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
            overlay.remove(); invalidate("accounts"); invalidate("tx:"); toast("تم حذف الحساب نهائياً"); closeSheet(); render();
          } catch (e) {
            confirm.disabled = false; confirm.textContent = "حذف نهائي";
            toast("تعذّر حذف الحساب. قد تكون هناك بيانات أخرى مرتبطة به؛ تأكد من نقلها أو حذفها أولاً.");
          }
        };
        input.focus();
      } catch (e) {
        toast("تعذّر التحقق من العمليات المرتبطة. لم يتم حذف الحساب.");
      } finally { deleteAction.disabled = false; }
    };
    const archiveAction = $("#account-archive-action", sheet);
    if (archiveAction) archiveAction.onclick = async () => {
      const allAccounts = await dataAccounts();
      if (!current.archived && allAccounts.filter(a => !a.archived).length <= 1) {
        toast("يجب الاحتفاظ بحساب نشط واحد على الأقل"); return;
      }
      const nextArchived = !current.archived;
      confirmBox({
        title: nextArchived ? "أرشفة هذا الحساب؟" : "استعادة هذا الحساب؟",
        text: nextArchived
          ? "سيختفي الحساب من قائمة الحسابات المستخدمة عند تسجيل العمليات الجديدة، وستبقى جميع أرصدته وعملياته السابقة محفوظة ويمكنك استعادته لاحقاً."
          : "سيعود الحساب إلى قائمة الحسابات النشطة ويمكنك استخدامه مجدداً. ستبقى جميع عملياته السابقة كما هي.",
        yes: nextArchived ? "أرشفة الحساب" : "استعادة الحساب",
        danger: nextArchived
      }, async () => {
        archiveAction.disabled = true;
        try {
          await rest(`accounts?id=eq.${encodeURIComponent(current.id)}`, {
            method: "PATCH", body: { archived: nextArchived }, headers: { Prefer: "return=minimal" }
          });
          invalidate("accounts");
          toast(nextArchived ? "تمت أرشفة الحساب مع الاحتفاظ ببياناته" : "تمت استعادة الحساب");
          closeSheet(); render();
        } catch {
          archiveAction.disabled = false;
          toast("تعذّر تحديث حالة الحساب. حاول مرة أخرى.");
        }
      });
    };
    sheet.querySelectorAll("[data-ledger-filter]").forEach(b => b.onclick = () => {
      const filter = b.dataset.ledgerFilter;
      sheet.querySelectorAll("[data-ledger-filter]").forEach(x => x.classList.toggle("active", x === b));
      let visible = 0;
      sheet.querySelectorAll("[data-ledger-kind]").forEach(row => {
        const show = filter === "all" || row.dataset.ledgerKind === filter;
        row.hidden = !show; if (show) visible++;
      });
      const empty = sheet.querySelector(".account-ledger-empty"); if (empty && rowsHtml) empty.hidden = visible !== 0;
    });
    sheet.querySelectorAll("[data-ledger-tx]").forEach(b => b.onclick = async () => {
      const entry = txs.find(t => t.id === b.dataset.ledgerTx);
      if (entry) { closeSheet(); await openEntry(entry, monthOf(entry.date)); }
    });
  }, { className: "account-detail-sheet", fullScreen: true, noX: true });
}

// صفحة كاملة موحدة لإضافة/تعديل الحساب والدخل الثابت
function openPgx(title, cls) {
  closeSheet();
  const page = document.createElement("div");
  page.className = "pgx " + cls; page.setAttribute("role", "dialog"); page.setAttribute("aria-modal", "true"); page.setAttribute("aria-label", title);
  page.innerHTML = `<div class="pgx-top"><span class="pgx-spacer" aria-hidden="true"></span><h2>${title}</h2><button type="button" class="pgx-x" id="pgx-close" aria-label="إغلاق">${icon("x")}</button></div><div class="pgx-scroll"><form class="pgx-form" novalidate><p class="pgx-loading">جارٍ التحميل…</p></form></div>`;
  document.body.appendChild(page); document.body.style.overflow = "hidden";
  history.pushState({ pgxPage: true }, "");
  let closed = false;
  const onPop = () => finish(true);
  const finish = (fromPop) => {
    if (closed) return; closed = true;
    window.removeEventListener("popstate", onPop); page.remove(); document.body.style.overflow = "";
    if (!fromPop && history.state && history.state.pgxPage) history.back();
  };
  window.addEventListener("popstate", onPop);
  $("#pgx-close", page).onclick = () => finish(false);
  return { form: $(".pgx-form", page), finish };
}
// أيقونات الحسابات الجديدة (خطوط بسيطة بنفس أسلوب باقي التطبيق)
const svgI = (paths) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
const ACC_ICON = {
  cash: svgI('<rect x="2.5" y="6" width="19" height="12" rx="3"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>'),
  bank: svgI('<path d="M3 9.5 12 4l9 5.5"/><path d="M5 10.5V18M9.5 10.5V18M14.5 10.5V18M19 10.5V18"/><path d="M3 20.5h18"/>'),
  debit_card: svgI('<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 9.5h19"/><path d="M6 15.5h4"/>'),
  credit_card: svgI('<path d="M12 3.5 19 6v5.5c0 4.2-3 7.4-7 8.9-4-1.5-7-4.7-7-8.9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>'),
  wallet: svgI('<path d="M4 8h14.5A1.5 1.5 0 0 1 20 9.5V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18z"/><path d="M4 8 15 4.5"/><circle cx="16" cy="13.5" r="1.2"/>'),
  savings: svgI('<path d="M5 19c0-8 5-13.5 14-14.5 0 9-5.5 14.5-13.5 14.5"/><path d="M5 19l6-6"/>'),
  other: svgI('<path d="M12 4v4M12 16v4M4 12h4M16 12h4"/><path d="m6.8 6.8 2.1 2.1M15.1 15.1l2.1 2.1M6.8 17.2l2.1-2.1M15.1 8.9l2.1-2.1"/>'),
};
const KIND_DESC = { cash: "مال موجود معك", bank: "حساب في البنك", debit_card: "يُخصم منه مباشرة", credit_card: "بطاقة بحد ائتماني", wallet: "محفظة رقمية", savings: "مدخرات بعيدة عن الصرف", other: "نوع آخر" };
const ACC2_TONES = ["onyx", "platinum", "navy", "gold"];
function openAccount(account = null) {
  const isNew = !account;
  const st = { name: account ? account.name : "", kind: account ? account.kind : "cash", opening: account ? String(account.opening_balance) : "0", error: null, busy: false };
  const { form, finish } = openPgx("إضافة حساب", "pgx-account acc2-page");
  (async () => {
    const accounts = await dataAccounts(), activeCount = accounts.filter((a) => !a.archived).length;
    const toneOf = () => ACC2_TONES[Math.max(0, isNew ? accounts.length : accounts.findIndex((x) => x.id === account.id)) % 4];
    const kindName = (k) => (ACCOUNT_KINDS.find(([id]) => id === k) || ["", "حساب"])[1];
    const amountText = () => { const v = Number(normalizeDigits(st.opening)); return Number.isFinite(v) ? formatAmount(v) : "0.00"; };
    const sync = () => {
      const n = $("#a-name", form), o = $("#a-open", form);
      if (n) st.name = n.value;
      if (o) st.opening = o.value;
    };
    const live = () => {
      sync();
      const n = form.querySelector('[data-live="name"]'), a = form.querySelector('[data-live="amount"]');
      if (n) { if (n.tagName === "INPUT") n.value = st.name; else n.textContent = st.name.trim() || "اسم الحساب"; }
      if (a) a.textContent = amountText();
    };
    let shownError = null;
    const draw = () => {
      if (st.error && st.error !== shownError) noticePopup(st.error);
      shownError = st.error;
      form.innerHTML = `
        <div class="acc2-wrap">
          <div class="acc2-hero">
            <div class="wl-card bk wl-${toneOf()} acc2-face" aria-label="معاينة البطاقة البنكية">
              <span class="wl-detail">${cardFace(kindName(st.kind), st.name.trim() || "اسم الحساب", amountText(), account && account.created_at)}
              </span>
            </div>
          </div>
          <div class="am-card">
            <label class="am-row"><span>اسم الحساب</span><input id="a-name" type="text" maxlength="40" placeholder="مثال: الراتب" value="${esc(st.name)}" autocomplete="off"></label>
            <label class="am-row"><span>الرصيد الحالي</span><span class="am-money"><input id="a-open" class="num" type="text" inputmode="decimal" autocomplete="off" placeholder="0.00" dir="ltr" value="${esc(st.opening)}"><small>${CURRENCY}</small></span></label>
          </div>
          <div class="am-block"><span class="am-cap">نوع الحساب</span><div class="am-kinds" role="group" aria-label="نوع الحساب">${ACCOUNT_KINDS.map(([id, l]) => `<button type="button" class="am-kind" data-k="${id}" aria-pressed="${st.kind === id}">${ACC_ICON[id] || ACC_ICON.wallet}<span>${esc(l)}</span></button>`).join("")}</div></div>
          <p class="am-note">لن يُحسب الرصيد الافتتاحي دخلاً، بل رصيداً سابقاً للحساب.</p>
        </div>
        <div class="acc2-foot">${!isNew && (account.archived || activeCount > 1) ? `<button type="button" class="acc2-archive" id="a-arch" ${st.busy ? "disabled" : ""}>${account.archived ? "إعادة الحساب" : "أرشفة"}</button>` : ""}<button type="submit" class="acc2-save" ${st.busy ? "disabled" : ""}>${st.busy ? "جارٍ الحفظ…" : isNew ? "إضافة الحساب" : "حفظ التعديلات"}</button></div>`;
      form.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { sync(); st.kind = b.dataset.k; st.error = null; draw(); }));
      const nameEl = $("#a-name", form), openEl = $("#a-open", form);
      if (nameEl) nameEl.addEventListener("input", live);
      if (openEl) openEl.addEventListener("input", live);
      const arch = $("#a-arch", form);
      if (arch) arch.onclick = async () => {
        st.busy = true; draw();
        try { await rest(`accounts?id=eq.${encodeURIComponent(account.id)}`, { method: "PATCH", body: { archived: !account.archived }, headers: { Prefer: "return=minimal" } }); }
        catch { st.busy = false; st.error = "تعذّر الحفظ. حاول مرة أخرى."; return draw(); }
        invalidate("accounts"); toast(account.archived ? "تمت إعادة الحساب" : "تمت أرشفة الحساب"); finish(false); render();
      };
    };
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault(); sync();
      shownError = null;
      const name = st.name.trim();
      if (!name) { st.error = "اكتب اسم الحساب"; return draw(); }
      if (name.length > 40) { st.error = "اسم الحساب طويل جداً"; return draw(); }
      const raw = normalizeDigits(st.opening), n = raw === "" ? 0 : Number(raw);
      if (!Number.isFinite(n)) { st.error = "اكتب الرصيد بالأرقام"; return draw(); }
      if (n < -999999999 || n > 999999999) { st.error = "الرصيد غير صحيح"; return draw(); }
      st.busy = true; st.error = null; draw();
      const body = { name, kind: st.kind, opening_balance: round2(n) };
      try {
        if (isNew) await rest("accounts", { method: "POST", body, headers: { Prefer: "return=minimal" } });
        else await rest(`accounts?id=eq.${encodeURIComponent(account.id)}`, { method: "PATCH", body, headers: { Prefer: "return=minimal" } });
      } catch (e) { st.busy = false; st.error = e.code === "23505" ? "يوجد حساب بهذا الاسم." : "تعذّر الحفظ. حاول مرة أخرى."; return draw(); }
      invalidate("accounts"); toast(isNew ? "تمت إضافة الحساب" : "تم حفظ الحساب"); finish(false); render();
    });
    draw();
  })();
}

function openLimit(key, label, current) {
  const st = { amount: current === undefined ? "" : String(current), error: null, busy: false };
  openSheet(`<h2>حد ${esc(label)}</h2><p class="desc">اكتب أقصى مبلغ تريد صرفه في الشهر.</p><form id="lim-form" novalidate></form>`, (sheet) => {
    const form = $("#lim-form", sheet);
    const draw = () => {
      form.innerHTML = `<div><label for="l-amt">الحد الشهري (${CURRENCY})</label><input id="l-amt" class="amount num" inputmode="decimal" autocomplete="off" dir="ltr" placeholder="0" value="${esc(st.amount)}"></div>
      ${st.error ? `<p class="err" role="alert">${esc(st.error)}</p>` : ""}
      <div class="btns">${current === undefined ? "" : `<button type="button" class="btn outline danger" id="l-del" ${st.busy ? "disabled" : ""}>إزالة الحد</button>`}<button type="submit" class="btn primary" ${st.busy ? "disabled" : ""}>${st.busy ? "جارٍ الحفظ…" : "حفظ الحد"}</button></div>`;
      const del = $("#l-del", form);
      if (del) del.onclick = async () => {
        st.busy = true; draw();
        try { await rest(`budgets?category=eq.${encodeURIComponent(key)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }); }
        catch { st.busy = false; st.error = "تعذّر الحذف. حاول مرة أخرى."; return draw(); }
        invalidate("budgets"); toast("تمت إزالة الحد"); closeSheet(); render();
      };
      const a = $("#l-amt", form); if (a) a.focus();
    };
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault(); st.amount = ($("#l-amt", form) || {}).value ?? st.amount;
      const p = parseAmount(st.amount); if (p.error) { st.error = p.error; return draw(); }
      st.busy = true; st.error = null; draw();
      try { await rest("budgets?on_conflict=user_id,category", { method: "POST", body: { category: key, amount: p.value }, headers: { Prefer: "resolution=merge-duplicates,return=minimal" } }); }
      catch { st.busy = false; st.error = "تعذّر الحفظ. حاول مرة أخرى."; return draw(); }
      invalidate("budgets"); toast("تم حفظ الحد"); closeSheet(); render();
    });
    draw();
  });
}

/* ===================== الفئات ===================== */
const CATEGORY_ICON_CHOICES = ["tag", "home", "utensils", "shopping-basket", "bus", "fuel", "shopping-bag", "heart-pulse", "graduation-cap", "receipt-text", "repeat", "clapperboard", "plane", "users", "gift", "banknote", "award", "briefcase", "trending-up", "circle-plus"];

function openCategory(cat) {
  const st = { name: cat ? cat.name : "", kind: cat ? cat.kind : "expense", icon: cat ? cat.icon : "tag", error: null, busy: false };
  openSheet(`<h2>${cat ? "تعديل الفئة" : "فئة جديدة"}</h2><p class="desc">اختر اسماً وأيقونة.</p><form id="cat-form" novalidate></form>`, (sheet) => {
    const form = $("#cat-form", sheet);
    const sync = () => { st.name = ($("#c-name", form) || {}).value ?? st.name; };
    const draw = () => {
      form.innerHTML = `${cat ? "" : `<div class="seg" role="group" aria-label="النوع" style="grid-template-columns:repeat(2,1fr)">${[["expense", "مصروف"], ["income", "دخل"]].map(([k, l]) => `<button type="button" data-ckind="${k}" aria-pressed="${st.kind === k}">${l}</button>`).join("")}</div>`}
      <div><label for="c-name">اسم الفئة</label><input id="c-name" type="text" maxlength="40" value="${esc(st.name)}" placeholder="مثال: القهوة"></div>
      <fieldset><legend>الأيقونة</legend><div class="cats">${CATEGORY_ICON_CHOICES.map((n) => `<button type="button" class="catbtn" data-cicon="${n}" aria-label="${n}" aria-pressed="${st.icon === n}">${icon(n)}</button>`).join("")}</div></fieldset>
      ${cat ? `<button type="button" class="link-btn" id="c-hide">${cat.hidden ? "إظهار الفئة في القوائم" : "إخفاء الفئة من القوائم"}</button>` : ""}
      ${st.error ? `<p class="err" role="alert">${esc(st.error)}</p>` : ""}
      <div class="btns">${cat ? `<button type="button" class="btn outline danger" id="c-del" ${st.busy ? "disabled" : ""}>${icon("trash")} حذف</button>` : ""}<button type="submit" class="btn primary" ${st.busy ? "disabled" : ""}>${st.busy ? "جارٍ الحفظ…" : "حفظ"}</button></div>`;
      form.querySelectorAll("[data-ckind]").forEach((b) => (b.onclick = () => { sync(); st.kind = b.dataset.ckind; draw(); }));
      form.querySelectorAll("[data-cicon]").forEach((b) => (b.onclick = () => { sync(); st.icon = b.dataset.cicon; draw(); }));
      const hide = $("#c-hide", form);
      if (hide) hide.onclick = async () => {
        try { await rest(`categories?id=eq.${encodeURIComponent(cat.id)}`, { method: "PATCH", body: { hidden: !cat.hidden }, headers: { Prefer: "return=minimal" } }); }
        catch { st.error = "تعذّر الحفظ. حاول مرة أخرى."; return draw(); }
        invalidate("categories"); invalidate("budgets"); toast(cat.hidden ? "ظهرت الفئة" : "أُخفيت الفئة"); closeSheet(); render();
      };
      const del = $("#c-del", form);
      if (del) del.onclick = async () => {
        st.busy = true; draw();
        let used = 0;
        try {
          used = (await rest(`transactions?category_id=eq.${encodeURIComponent(cat.id)}&limit=1`)).length
            + (await rest(`recurring?category_id=eq.${encodeURIComponent(cat.id)}&limit=1`)).length;
        } catch { st.busy = false; st.error = "تعذّر الحذف. حاول مرة أخرى."; return draw(); }
        if (used) { st.busy = false; st.error = "هذه الفئة مستخدمة في عمليات. أخفِها بدلاً من حذفها."; return draw(); }
        try {
          await rest(`budgets?category=eq.${encodeURIComponent(cat.id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
          await rest(`categories?id=eq.${encodeURIComponent(cat.id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
        } catch { st.busy = false; st.error = "تعذّر الحذف. حاول مرة أخرى."; return draw(); }
        invalidate("categories"); invalidate("budgets"); toast("تم حذف الفئة"); closeSheet(); render();
      };
    };
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault(); sync();
      const name = st.name.trim();
      if (!name) { st.error = "اكتب اسم الفئة"; return draw(); }
      const dup = (await dataCategories()).some((c) => c.kind === st.kind && String(c.name).trim() === name && (!cat || c.id !== cat.id));
      if (dup) { st.error = "يوجد فئة بهذا الاسم"; return draw(); }
      st.busy = true; st.error = null; draw();
      try {
        if (cat) await rest(`categories?id=eq.${encodeURIComponent(cat.id)}`, { method: "PATCH", body: { name, icon: st.icon }, headers: { Prefer: "return=minimal" } });
        else await rest("categories", { method: "POST", body: { kind: st.kind, name, icon: st.icon, hidden: false, sort_order: 100 }, headers: { Prefer: "return=minimal" } });
      } catch { st.busy = false; st.error = "تعذّر الحفظ. حاول مرة أخرى."; return draw(); }
      invalidate("categories"); invalidate("budgets"); toast(cat ? "تم حفظ الفئة" : "تمت إضافة الفئة"); closeSheet(); render();
    });
    draw();
  });
}

/* ===================== المصاريف المتكررة ===================== */
async function openRecurring(rec) {
  const [cats, accs] = await Promise.all([dataCategories(), dataAccounts()]);
  const expenseCats = cats.filter((c) => c.kind === "expense" && (!c.hidden || (rec && c.id === rec.category_id)));
  const offered = accs.filter((a) => !a.archived || (rec && a.id === rec.account_id));
  const st = {
    name: rec ? rec.name : "", amount: rec ? String(rec.amount) : "", day: rec ? String(rec.day) : "1",
    category: rec ? rec.category_id : (expenseCats[0] || {}).id || "", account: rec ? rec.account_id : (offered[0] || {}).id || "",
    error: null, busy: false,
  };
  openSheet(`<h2>${rec ? "تعديل المصروف المتكرر" : "مصروف متكرر جديد"}</h2><p class="desc">يُسجَّل بمبلغه في اليوم الذي تحدده من كل شهر، بضغطة واحدة.</p><form id="rec-form" novalidate></form>`, (sheet) => {
    const form = $("#rec-form", sheet);
    const sync = () => {
      st.name = ($("#r-name", form) || {}).value ?? st.name;
      st.amount = ($("#r-amt", form) || {}).value ?? st.amount;
      st.day = ($("#r-day", form) || {}).value ?? st.day;
    };
    const draw = () => {
      form.innerHTML = `<div><label for="r-name">الاسم</label><input id="r-name" type="text" maxlength="40" value="${esc(st.name)}" placeholder="مثال: الإيجار"></div>
      <div class="grid2"><div style="min-width:0"><label for="r-amt">المبلغ (${CURRENCY})</label><input id="r-amt" class="amount num" inputmode="decimal" autocomplete="off" dir="ltr" placeholder="0" value="${esc(st.amount)}"></div>
      <div style="min-width:0"><label for="r-day">يوم الشهر (1-28)</label><input id="r-day" class="num" inputmode="numeric" autocomplete="off" dir="ltr" value="${esc(st.day)}"></div></div>
      <fieldset><legend>الفئة</legend><div class="cats">${expenseCats.map((c) => `<button type="button" class="catbtn" data-rcat="${esc(c.id)}" aria-pressed="${st.category === c.id}">${iconFor(c.icon)}<span>${esc(c.name)}</span></button>`).join("")}</div></fieldset>
      <fieldset><legend>الحساب</legend><div class="chips">${offered.map((a) => `<button type="button" class="chip" data-racc="${esc(a.id)}" aria-pressed="${st.account === a.id}">${esc(a.name)}</button>`).join("")}</div></fieldset>
      ${st.error ? `<p class="err" role="alert">${esc(st.error)}</p>` : ""}
      <div class="btns">${rec ? `<button type="button" class="btn outline danger" id="r-del" ${st.busy ? "disabled" : ""}>${icon("trash")} حذف</button>` : ""}<button type="submit" class="btn primary" ${st.busy ? "disabled" : ""}>${st.busy ? "جارٍ الحفظ…" : "حفظ"}</button></div>`;
      form.querySelectorAll("[data-rcat]").forEach((b) => (b.onclick = () => { sync(); st.category = b.dataset.rcat; draw(); }));
      form.querySelectorAll("[data-racc]").forEach((b) => (b.onclick = () => { sync(); st.account = b.dataset.racc; draw(); }));
      const del = $("#r-del", form);
      if (del) del.onclick = async () => {
        st.busy = true; draw();
        try { await rest(`recurring?id=eq.${encodeURIComponent(rec.id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }); }
        catch { st.busy = false; st.error = "تعذّر الحذف. حاول مرة أخرى."; return draw(); }
        toast("تم حذف المصروف المتكرر"); closeSheet(); render();
      };
    };
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault(); sync();
      const name = st.name.trim();
      if (!name) { st.error = "اكتب اسم المصروف"; return draw(); }
      const p = parseAmount(st.amount); if (p.error) { st.error = p.error; return draw(); }
      const day = Number(normalizeDigits(st.day));
      if (!Number.isInteger(day) || day < 1 || day > 28) { st.error = "اليوم يجب أن يكون بين 1 و 28"; return draw(); }
      if (!st.category) { st.error = "اختر الفئة"; return draw(); }
      if (!st.account) { st.error = "اختر الحساب"; return draw(); }
      const body = { name, amount: p.value, account_id: st.account, category_id: st.category, day };
      st.busy = true; st.error = null; draw();
      try {
        if (rec) await rest(`recurring?id=eq.${encodeURIComponent(rec.id)}`, { method: "PATCH", body, headers: { Prefer: "return=minimal" } });
        else await rest("recurring", { method: "POST", body, headers: { Prefer: "return=minimal" } });
      } catch { st.busy = false; st.error = "تعذّر الحفظ. حاول مرة أخرى."; return draw(); }
      toast(rec ? "تم حفظ التعديل" : "تمت إضافة المصروف المتكرر"); closeSheet(); render();
    });
    draw();
  });
}

async function logRecurring(id) {
  const month = currentMonth();
  const rec = (await rest(`recurring?id=eq.${encodeURIComponent(id)}`))[0];
  if (!rec) return;
  if (rec.last_logged === month) { toast("سُجّل هذا الشهر بالفعل"); return; }
  const day = Math.min(rec.day, daysInMonth(month));
  try {
    await rest("transactions", { method: "POST", body: { kind: "expense", amount: rec.amount, account_id: rec.account_id, category_id: rec.category_id, note: rec.name, occurred_on: `${month}-${pad(day)}` }, headers: { Prefer: "return=minimal" } });
    await rest(`recurring?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: { last_logged: month }, headers: { Prefer: "return=minimal" } });
  } catch { toast("تعذّر التسجيل. حاول مرة أخرى."); return; }
  refreshMoney(); toast("تم تسجيل المصروف المتكرر"); await render();
}

/* ===================== التشغيل ===================== */
window.addEventListener("hashchange", () => render());
(async function boot() {
  try {
    seedDefaults();
    await render();
  } catch (error) {
    console.error("Masroofi startup failed:", error);
    const app = document.getElementById("app");
    if (app) app.innerHTML = '<main dir="rtl" style="font-family:Tahoma, sans-serif;padding:24px;text-align:center;color:#263449"><h2>تعذّر تشغيل مصروفي</h2><p>أغلق التطبيق وافتحه مجدداً. إذا استمرت المشكلة، أرسل هذه الشاشة للدعم.</p><p style="font-size:12px;color:#778">' + String(error && error.message || error).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c])) + '</p></main>';
  }
  // AppMint runs inside a native WebView: deliberately do not register a PWA service worker.
})();
