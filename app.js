"use strict";

const STORAGE_KEY = "basvuru-takip:v1";
const THEME_KEY = "basvuru-takip:tema";
const FOLLOWUP_DAYS = 7;

const STATUSES = [
  { id: "applied", label: "Başvuruldu", color: "var(--s-applied)" },
  { id: "called", label: "Arandım / Görüşme", color: "var(--s-called)" },
  { id: "interview", label: "Mülakat", color: "var(--s-interview)" },
  { id: "offer", label: "Teklif", color: "var(--s-offer)" },
  { id: "rejected", label: "Olumsuz", color: "var(--s-rejected)" },
  { id: "withdrawn", label: "Vazgeçtim", color: "var(--s-withdrawn)" },
];
const SOURCES = ["Kariyer.net", "LinkedIn", "Banka kariyer sitesi", "Şirket sitesi", "Anbean / Youthall", "Tanıdık / referans", "Diğer"];
const ACTIVE = ["applied", "called", "interview"];

const $ = (id) => document.getElementById(id);
const statusOf = (id) => STATUSES.find((s) => s.id === id) || STATUSES[0];

let apps = load();
let editingId = null;

/* ---------- veri ---------- */
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data.filter(isValid) : [];
  } catch (e) {
    return [];
  }
}
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
  } catch (e) {
    toast("Kaydedilemedi: tarayıcı depolaması kapalı olabilir. “Dışa aktar” ile yedek al.");
  }
}
function isValid(a) {
  return a && typeof a === "object" && typeof a.id === "string" && typeof a.company === "string" && typeof a.position === "string";
}
function clean(a) {
  const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  return {
    id: str(a.id, 40) || newId(),
    company: str(a.company, 120).trim(),
    position: str(a.position, 120).trim(),
    source: SOURCES.includes(a.source) ? a.source : "Diğer",
    date: /^\d{4}-\d{2}-\d{2}$/.test(a.date || "") ? a.date : today(),
    status: STATUSES.some((s) => s.id === a.status) ? a.status : "applied",
    cv: str(a.cv, 80),
    interview: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(a.interview || "") ? a.interview.slice(0, 16) : "",
    contact: str(a.contact, 120),
    link: safeUrl(a.link),
    notes: str(a.notes, 1000),
  };
}
function safeUrl(v) {
  if (typeof v !== "string" || !v.trim()) return "";
  try {
    const u = new URL(v.trim());
    return u.protocol === "http:" || u.protocol === "https:" ? u.href.slice(0, 500) : "";
  } catch (e) {
    return "";
  }
}
function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
function pad(n) { return String(n).padStart(2, "0"); }
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function daysSince(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const then = new Date(y, m - 1, d);
  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((base - then) / 86400000);
}
function fmtDate(iso) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}
function fmtDateTime(v) {
  const [date, time] = v.split("T");
  return `${fmtDate(date)} ${time}`;
}

/* ---------- küçük DOM yardımcıları (innerHTML kullanmıyoruz) ---------- */
function el(tag, props, ...kids) {
  const n = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
    }
  }
  for (const k of kids) if (k != null) n.append(k);
  return n;
}
function fillSelect(sel, options, withAll, allLabel) {
  sel.textContent = "";
  if (withAll) sel.append(el("option", { value: "", text: allLabel }));
  for (const o of options) sel.append(el("option", { value: o.value, text: o.label }));
}

/* ---------- görünüm ---------- */
function render() {
  const active = document.activeElement;
  const key = active && active.dataset ? active.dataset.focusKey : "";
  renderStats();
  renderPanels();
  renderList();
  if (key) restoreFocus(key);
}

/* Liste yeniden çizilince odaktaki düğme silinir; klavye kullanıcısı yerini kaybetmesin.
   Kayıt artık görünmüyorsa (silindi, filtre dışında kaldı) odak listeye verilir. */
function restoreFocus(key) {
  const target = [...document.querySelectorAll("[data-focus-key]")].find((n) => n.dataset.focusKey === key);
  (target || $("list")).focus({ preventScroll: true });
}

function renderStats() {
  const total = apps.length;
  const active = apps.filter((a) => ACTIVE.includes(a.status)).length;
  const considered = apps.filter((a) => a.status !== "withdrawn");
  const replied = considered.filter((a) => a.status !== "applied").length;
  const interviews = apps.filter((a) => a.status === "interview" || a.status === "offer").length;
  const rate = considered.length ? Math.round((replied / considered.length) * 100) : 0;

  const box = $("stats");
  box.textContent = "";
  const items = [
    [total, "Toplam başvuru"],
    [active, "Süren başvuru"],
    [interviews, "Mülakat / teklif aşaması"],
    ["%" + rate, "Dönüş oranı"],
  ];
  for (const [n, l] of items) box.append(el("div", { class: "stat" }, el("div", { class: "n", text: String(n) }), el("div", { class: "l", text: l })));
}

function renderPanels() {
  const now = new Date();
  const nowKey = `${today()}T${pad(now.getHours())}:${pad(now.getMinutes())}`;

  const upcoming = apps
    .filter((a) => a.interview && a.interview >= nowKey && ACTIVE.includes(a.status))
    .sort((a, b) => a.interview.localeCompare(b.interview))
    .slice(0, 5);
  const ul = $("upcoming");
  ul.textContent = "";
  if (!upcoming.length) ul.append(el("li", { class: "none", text: "Planlı mülakat yok." }));
  for (const a of upcoming) {
    ul.append(el("li", null,
      el("button", { type: "button", "data-focus-key": "upcoming:" + a.id, text: a.company + " – " + a.position, onclick: () => openDialog(a.id) }),
      el("span", { class: "meta", text: fmtDateTime(a.interview) })));
  }

  const follow = apps
    .filter((a) => a.status === "applied" && daysSince(a.date) >= FOLLOWUP_DAYS)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);
  const fl = $("followup");
  fl.textContent = "";
  if (!follow.length) fl.append(el("li", { class: "none", text: "Şimdilik takip edilecek başvuru yok." }));
  for (const a of follow) {
    fl.append(el("li", null,
      el("button", { type: "button", "data-focus-key": "followup:" + a.id, text: a.company + " – " + a.position, onclick: () => openDialog(a.id) }),
      el("span", { class: "meta", text: daysSince(a.date) + " gündür cevap yok" })));
  }

  bars($("chart-status"), STATUSES.map((s) => ({ label: s.label, color: s.color, count: apps.filter((a) => a.status === s.id).length })));
  bars($("chart-source"), SOURCES.map((s) => ({ label: s, color: "var(--accent)", count: apps.filter((a) => a.source === s).length })).filter((x) => x.count > 0));
}

function bars(box, rows) {
  box.textContent = "";
  const max = Math.max(1, ...rows.map((r) => r.count));
  if (!rows.length) { box.append(el("p", { class: "none", text: "Veri yok." })); return; }
  for (const r of rows) {
    const fill = el("div", { class: "fill" });
    fill.style.width = (r.count / max) * 100 + "%";
    fill.style.background = r.color;
    box.append(el("div", { class: "bar" },
      el("span", { text: r.label }),
      el("div", { class: "track" }, fill),
      el("span", { class: "c", text: String(r.count) })));
  }
}

function filtered() {
  const q = $("q").value.trim().toLocaleLowerCase("tr");
  const fs = $("f-status").value;
  const fsrc = $("f-source").value;
  let rows = apps.filter((a) => {
    if (fs && a.status !== fs) return false;
    if (fsrc && a.source !== fsrc) return false;
    if (q && !(a.company + " " + a.position + " " + a.notes + " " + a.contact).toLocaleLowerCase("tr").includes(q)) return false;
    return true;
  });
  const sort = $("f-sort").value;
  if (sort === "date-desc") rows.sort((a, b) => b.date.localeCompare(a.date));
  if (sort === "date-asc") rows.sort((a, b) => a.date.localeCompare(b.date));
  if (sort === "company") rows.sort((a, b) => a.company.localeCompare(b.company, "tr"));
  if (sort === "interview") rows.sort((a, b) => (a.interview || "9").localeCompare(b.interview || "9"));
  return rows;
}

function renderList() {
  const list = $("list");
  list.textContent = "";
  $("empty").hidden = apps.length > 0;
  const rows = filtered();
  if (apps.length && !rows.length) {
    list.append(el("p", { class: "none", text: "Bu filtreyle eşleşen başvuru yok." }));
    return;
  }
  for (const a of rows) list.append(card(a));
}

function card(a) {
  const st = statusOf(a.status);
  const sel = el("select", { "aria-label": a.company + " – " + a.position + " durumu", "data-focus-key": "status:" + a.id, onchange: (e) => setStatus(a.id, e.target.value) });
  fillSelect(sel, STATUSES.map((s) => ({ value: s.id, label: s.label })));
  sel.value = a.status;

  const meta = el("div", { class: "meta" },
    el("span", { text: "Başvuru: " + fmtDate(a.date) }),
    el("span", { text: a.source }));
  if (a.cv) meta.append(el("span", { text: "CV: " + a.cv }));
  if (a.interview) meta.append(el("span", { text: "Mülakat: " + fmtDateTime(a.interview) }));
  if (a.contact) meta.append(el("span", { text: "Kişi: " + a.contact }));
  if (a.link) meta.append(el("a", { href: a.link, target: "_blank", rel: "noopener noreferrer", text: "İlan" }));
  if (a.status === "applied" && daysSince(a.date) >= FOLLOWUP_DAYS) meta.append(el("span", { class: "tag warn", text: "Takip et" }));

  const edit = el("button", {
    class: "link-btn", type: "button", text: "Düzenle",
    "aria-label": "Düzenle: " + a.company + " – " + a.position,
    "data-focus-key": "edit:" + a.id,
    onclick: () => openDialog(a.id),
  });

  const node = el("article", { class: "item" },
    el("div", null, el("h3", { text: a.company }), el("div", { class: "pos", text: a.position })),
    el("div", { class: "side" }, sel, edit),
    meta);
  if (a.notes) node.append(el("div", { class: "note", text: a.notes }));
  node.style.setProperty("--c", st.color);
  return node;
}

function setStatus(id, status) {
  const a = apps.find((x) => x.id === id);
  if (!a) return;
  a.status = status;
  save();
  render();
}

/* ---------- form ---------- */
const dlg = $("dlg");
function openDialog(id) {
  editingId = id || null;
  const a = id ? apps.find((x) => x.id === id) : null;
  $("dlg-title").textContent = a ? "Başvuruyu düzenle" : "Yeni başvuru";
  $("btn-delete").hidden = !a;
  $("btn-delete").textContent = "Sil";
  delete $("btn-delete").dataset.armed;
  clearErr();
  $("f-company").value = a ? a.company : "";
  $("f-position").value = a ? a.position : "";
  $("f-src").value = a ? a.source : "Kariyer.net";
  $("f-date").value = a ? a.date : today();
  $("f-stat").value = a ? a.status : "applied";
  $("f-cv").value = a ? a.cv : "";
  $("f-interview").value = a ? a.interview : "";
  $("f-contact").value = a ? a.contact : "";
  $("f-link").value = a ? a.link : "";
  $("f-notes").value = a ? a.notes : "";
  if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  $("f-company").focus();
}
function closeDialog() {
  if (typeof dlg.close === "function") dlg.close(); else dlg.removeAttribute("open");
}
function clearErr() {
  $("form-err").hidden = true;
  for (const id of ["f-company", "f-position", "f-link"]) {
    $(id).removeAttribute("aria-invalid");
    $(id).removeAttribute("aria-describedby");
  }
}
function showErr(msg, field) {
  const e = $("form-err");
  e.textContent = msg;
  e.hidden = false;
  field.setAttribute("aria-invalid", "true");
  field.setAttribute("aria-describedby", "form-err");
  field.focus();
}

$("form").addEventListener("submit", (ev) => {
  ev.preventDefault();
  clearErr();
  const company = $("f-company").value.trim();
  const position = $("f-position").value.trim();
  if (!company || !position) return showErr("Şirket ve pozisyon alanları zorunlu.", company ? $("f-position") : $("f-company"));
  const linkRaw = $("f-link").value.trim();
  if (linkRaw && !safeUrl(linkRaw)) return showErr("İlan linki http:// veya https:// ile başlamalı.", $("f-link"));
  const rec = clean({
    id: editingId || newId(),
    company, position,
    source: $("f-src").value,
    date: $("f-date").value || today(),
    status: $("f-stat").value,
    cv: $("f-cv").value,
    interview: $("f-interview").value,
    contact: $("f-contact").value,
    link: linkRaw,
    notes: $("f-notes").value,
  });
  if (editingId) apps = apps.map((x) => (x.id === editingId ? rec : x));
  else apps.push(rec);
  save();
  closeDialog();
  render();
  toast(editingId ? "Güncellendi." : "Başvuru eklendi.");
});
$("btn-cancel").addEventListener("click", closeDialog);
$("btn-delete").addEventListener("click", () => {
  const a = apps.find((x) => x.id === editingId);
  if (!a) return;
  const btn = $("btn-delete");
  if (!btn.dataset.armed) {
    btn.dataset.armed = "1";
    btn.textContent = "Emin misin? Geri alınamaz";
    return;
  }
  apps = apps.filter((x) => x.id !== editingId);
  save();
  closeDialog();
  render();
  toast("Silindi.");
});

/* ---------- dışa / içe aktar ---------- */
const dlgExport = $("dlg-export");
$("btn-export").addEventListener("click", () => {
  if (!apps.length) return toast("Dışa aktarılacak kayıt yok.");
  $("export-text").value = JSON.stringify(apps, null, 2);
  if (typeof dlgExport.showModal === "function") dlgExport.showModal(); else dlgExport.setAttribute("open", "");
});
$("btn-export-close").addEventListener("click", () => (typeof dlgExport.close === "function" ? dlgExport.close() : dlgExport.removeAttribute("open")));
$("btn-copy").addEventListener("click", async () => {
  const ta = $("export-text");
  try {
    await navigator.clipboard.writeText(ta.value);
    toast("Kopyalandı.");
  } catch (e) {
    ta.focus();
    ta.select();
    toast("Metin seçildi; Ctrl+C / Cmd+C ile kopyala.");
  }
});
$("btn-download").addEventListener("click", () => {
  const blob = new Blob([$("export-text").value], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = el("a", { href: url, download: `basvurular-${today()}.json` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$("btn-import").addEventListener("click", () => $("file-import").click());
$("file-import").addEventListener("change", (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) return toast("Dosya çok büyük.");
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!Array.isArray(data)) throw new Error("format");
      const incoming = data.filter(isValid).map(clean).filter((a) => a.company && a.position);
      if (!incoming.length) return toast("Dosyada geçerli kayıt bulunamadı.");
      const known = new Set(apps.map((a) => a.id));
      let added = 0;
      for (const a of incoming) if (!known.has(a.id)) { apps.push(a); added++; }
      save();
      render();
      toast(`${added} yeni kayıt eklendi.`);
    } catch (err) {
      toast("Dosya okunamadı. Bu uygulamadan dışa aktarılmış bir .json dosyası seç.");
    }
  };
  reader.readAsText(file);
});

/* ---------- örnek veri ---------- */
$("btn-demo").addEventListener("click", () => {
  const ago = (n) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  const inDays = (n) => ago(-n) + "T10:30";
  const demo = [
    { company: "Örnek Banka", position: "Müşteri Danışmanı (Yeni Mezun)", source: "Banka kariyer sitesi", date: ago(12), status: "applied", cv: "CV Son.pdf", notes: "Örnek kayıt." },
    { company: "Örnek Teknoloji A.Ş.", position: "Veri Analisti", source: "LinkedIn", date: ago(6), status: "interview", interview: inDays(3), cv: "CV Son.pdf", contact: "İK – Ayşe H.", notes: "SQL sorusu gelebilir; projeyi anlatmaya hazırlan." },
    { company: "Örnek Danışmanlık", position: "SAP Danışman Yardımcısı", source: "Kariyer.net", date: ago(3), status: "called", cv: "CV Son.pdf", contact: "0212 000 00 00" },
    { company: "Örnek Perakende", position: "İş Analisti", source: "Kariyer.net", date: ago(20), status: "rejected", cv: "CV Genel.pdf" },
  ].map((a) => clean({ ...a, id: newId() }));
  apps.push(...demo);
  save();
  render();
  toast("Örnek veriler eklendi. İstediğin zaman düzenleyip silebilirsin.");
});

/* ---------- filtreler, tema, toast ---------- */
for (const id of ["q", "f-status", "f-source", "f-sort"]) $(id).addEventListener("input", renderList);
$("btn-new").addEventListener("click", () => openDialog(null));

let toastTimer;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 3500);
}

function applyTheme(t) {
  if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t);
  else document.documentElement.removeAttribute("data-theme");
}
try {
  const saved = localStorage.getItem(THEME_KEY);
  applyTheme(saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
} catch (e) { /* tarayıcı depolaması kapalı */ }
$("btn-theme").addEventListener("click", () => {
  const dark = document.documentElement.getAttribute("data-theme") === "dark" ||
    (!document.documentElement.hasAttribute("data-theme") && matchMedia("(prefers-color-scheme: dark)").matches);
  const next = dark ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* yoksay */ }
});

/* ---------- başlangıç ---------- */
fillSelect($("f-status"), STATUSES.map((s) => ({ value: s.id, label: s.label })), true, "Tüm durumlar");
fillSelect($("f-source"), SOURCES.map((s) => ({ value: s, label: s })), true, "Tüm kaynaklar");
fillSelect($("f-src"), SOURCES.map((s) => ({ value: s, label: s })));
fillSelect($("f-stat"), STATUSES.map((s) => ({ value: s.id, label: s.label })));
render();
