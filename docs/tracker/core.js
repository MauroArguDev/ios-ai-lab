const Tracker = (() => {
  "use strict";

  const STORAGE_KEY = "ios-ai-lab-tracker-v1";
  const CORRUPT_KEY = `${STORAGE_KEY}.corrupt`;
  const UNDO_LIMIT = 30;
  const TOAST_MS = 4500;

  const STATUS_LABEL = {
    done: "Hecho", minimum: "Mínimo", missed: "Perdido", blocked: "Bloqueado",
    unlogged: "Sin registrar", today: "Hoy", planned: "Planeado"
  };
  const STATUS_MARK = {
    done: "✓", minimum: "½", missed: "✕", blocked: "⊘", unlogged: "!", today: "●", planned: "·"
  };
  const STAR_DONE = ["recorded", "polished"];

  const TOPICS_BY_ID = new Map(PLAN.topics.map(t => [t.id, t]));
  const isObject = v => v !== null && typeof v === "object" && !Array.isArray(v);

  const SHAPE = {
    log: isObject, events: Array.isArray, testResults: isObject, topics: isObject, neetcode: Array.isArray,
    star: isObject, efset: Array.isArray, ideas: Array.isArray, reviews: Array.isArray, blog: Array.isArray,
    settings: isObject, drafts: isObject
  };

  let state;
  let current;
  let bannerMessage = null;
  let persistTimer = null;
  let idSeq = 0;
  const undoStack = [];
  const dismissed = new Set();
  const views = new Map();
  const alertProviders = [];
  const startHooks = [];
  const actions = { click: {}, submit: {}, change: {}, input: {} };

  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
  const uid = prefix => `${prefix}-${Date.now()}-${idSeq++}`;
  const nowISO = () => new Date().toISOString();
  const plural = (n, one, many) => `${n} ${Math.abs(n) === 1 ? one : many}`;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const round1 = n => Math.round(n * 10) / 10;
  const isISODate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
  const byDate = (a, b) => a.date.localeCompare(b.date);

  const parseISO = iso => {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  };
  const fmtDate = (iso, options) => parseISO(iso).toLocaleDateString("es", options);
  const fmtShort = iso => fmtDate(iso, { day: "numeric", month: "short" });
  const fmtLong = iso => fmtDate(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  function safeUrl(url) {
    const value = String(url ?? "").trim();
    return /^https?:\/\//i.test(value) ? value : null;
  }

  function linkHtml(url, label) {
    const external = safeUrl(url);
    if (external) return `<a href="${esc(external)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
    if (/^\.{1,2}\//.test(url)) return `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
    return esc(label);
  }

  const chip = (text, tone = "neutral") => `<span class="chip chip-${tone}">${esc(text)}</span>`;
  const statusChip = status =>
    `<span class="chip st-${status}"><span aria-hidden="true">${STATUS_MARK[status]}</span> ${STATUS_LABEL[status]}</span>`;
  const bar = (value, label) =>
    `<div class="bar" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(value)}"><span style="--v:${clamp(value, 0, 100)}%"></span></div>`;

  function hasValidShape(value) {
    return isObject(value) && value.version === 1 &&
      Object.entries(SHAPE).every(([key, valid]) => value[key] === undefined || valid(value[key]));
  }

  function normalizeState(raw) {
    const empty = Engine.emptyState();
    return { ...empty, ...raw, settings: { ...empty.settings, ...raw.settings }, drafts: raw.drafts ?? {} };
  }

  function loadState() {
    let raw;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch {
      return { loaded: normalizeState(Engine.emptyState()), notice: "Este navegador no permite guardar datos: tu progreso no se conservará. Exporta con frecuencia." };
    }
    if (raw === null) return { loaded: normalizeState(Engine.emptyState()) };
    try {
      const parsed = JSON.parse(raw);
      if (!hasValidShape(parsed)) throw new Error("invalid shape");
      return { loaded: normalizeState(parsed) };
    } catch {
      try { localStorage.setItem(CORRUPT_KEY, raw); } catch { }
      return {
        loaded: normalizeState(Engine.emptyState()),
        notice: `Los datos guardados estaban dañados. Guardé una copia en «${CORRUPT_KEY}» (localStorage) y empecé de cero.`
      };
    }
  }

  function persist() {
    clearTimeout(persistTimer);
    persistTimer = null;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      toast("No se pudo guardar (modo privado o sin espacio). Exporta tus datos desde «Datos».", "error");
    }
  }

  function persistSoon() {
    clearTimeout(persistTimer);
    persistTimer = setTimeout(persist, 300);
  }

  function replaceState(next) {
    Object.keys(state).forEach(key => delete state[key]);
    Object.assign(state, normalizeState(next));
  }

  function update(mutator, message) {
    const snapshot = JSON.stringify(state);
    try {
      mutator(state);
    } catch (error) {
      console.error(error);
      replaceState(JSON.parse(snapshot));
      toast("No se pudo aplicar el cambio.", "error");
      return false;
    }
    undoStack.push(snapshot);
    if (undoStack.length > UNDO_LIMIT) undoStack.shift();
    persist();
    render();
    if (message) toast(message);
    return true;
  }

  function undo() {
    const snapshot = undoStack.pop();
    if (!snapshot) { toast("No hay nada que deshacer."); return; }
    replaceState(JSON.parse(snapshot));
    persist();
    render();
    toast("Cambio deshecho.");
  }

  function setDraft(date, patch) {
    const draft = { checks: {}, ...state.drafts[date], ...patch };
    const empty = !draft.note && !Object.keys(draft.checks).length;
    if (empty) delete state.drafts[date]; else state.drafts[date] = draft;
    persistSoon();
  }

  function buildContext() {
    const today = Engine.todayISO();
    const schedule = Engine.computeSchedule(PLAN, state, today);
    return {
      state, today, schedule,
      slotByDate: new Map(schedule.slots.map(slot => [slot.date, slot])),
      sessionsById: new Map(schedule.sessions.map(s => [s.id, s])),
      tests: Engine.listTests(PLAN, schedule, state)
    };
  }

  function currentPhase(ctx) {
    const { phases, todaySlot, nextSlot } = ctx.schedule.metrics;
    const id = (todaySlot?.session ?? nextSlot?.session)?.phase;
    return phases.find(p => p.id === id) ?? phases.find(p => ctx.today <= p.end) ?? phases.at(-1);
  }

  const isFailedTest = entry =>
    entry.outcome && !entry.outcome.passed && ["quiz", "exam"].includes(entry.test.type);
  const hasTestRepeat = (ctx, key) => ctx.state.events.some(e => e.type === "repeat" && e.forTest === key);
  const userBlocks = ctx => ctx.state.events.filter(e => e.type === "block");

  function delayLabel(days) {
    if (days > 0) return plural(days, "día de retraso", "días de retraso");
    if (days < 0) return plural(-days, "día adelantado", "días adelantados");
    return "Al día";
  }

  function renderDashboard(ctx) {
    const m = ctx.schedule.metrics;
    const phase = currentPhase(ctx);
    const pct = round1(m.progress * 100);
    const weekPct = (m.weekHours / m.weekTarget) * 100;
    const delayTone = m.delayDays > 0 ? "warn" : "good";
    const endText = phase.slipDays > 0
      ? `Termina el ${fmtShort(phase.projectedEnd)} (plan: ${fmtShort(phase.end)})`
      : `Termina el ${fmtShort(phase.end)}`;
    return `
      <div class="stat">
        <span class="stat-label">Progreso</span>
        <strong class="stat-value">${pct}%</strong>
        ${bar(pct, "Progreso general")}
        <span class="stat-sub">${m.doneCount} de ${m.totalCount} sesiones</span>
      </div>
      <div class="stat">
        <span class="stat-label">Ritmo</span>
        <span class="stat-value">${chip(delayLabel(m.delayDays), delayTone)}</span>
        <span class="stat-sub">Racha: ${plural(m.streak, "día", "días")}</span>
      </div>
      <div class="stat">
        <span class="stat-label">Esta semana</span>
        <strong class="stat-value">${round1(m.weekHours)} / ${m.weekTarget} h</strong>
        ${bar(weekPct, "Horas de la semana")}
      </div>
      <div class="stat stat-wide">
        <span class="stat-label">Fase ${phase.id}</span>
        <strong class="stat-value stat-phase">${esc(phase.name)}</strong>
        <span class="stat-sub ${phase.slipDays > 0 ? "text-warn" : ""}">${endText}</span>
      </div>`;
  }

  const sortedViews = () => [...views.values()].sort((a, b) => a.order - b.order);

  function parseRoute() {
    const [view, arg] = location.hash.replace(/^#/, "").split("/");
    return { view: views.has(view) ? view : "hoy", arg };
  }

  function renderNav() {
    const active = parseRoute().view;
    return sortedViews().map(({ id, label }) =>
      `<a href="#${id}" ${id === active ? 'aria-current="page"' : ""}>${label}</a>`).join("");
  }

  function renderAlerts(ctx) {
    const found = [];
    const add = (key, tone, html) => found.push({ key, tone, html });
    alertProviders.forEach(provider => provider(ctx, add));
    return found.filter(a => !dismissed.has(a.key)).map(a => `
      <div class="alert alert-${a.tone}">
        <p>${a.html}</p>
        <button type="button" class="icon-btn" data-action="dismiss-alert" data-key="${esc(a.key)}" aria-label="Descartar aviso">×</button>
      </div>`).join("");
  }

  function render() {
    current = buildContext();
    const { view, arg } = parseRoute();
    const active = views.get(view);
    $("dashboard").innerHTML = renderDashboard(current);
    $("nav").innerHTML = renderNav();
    $("banner").innerHTML = bannerMessage
      ? `<div class="alert alert-warn"><p>${esc(bannerMessage)}</p><button type="button" class="icon-btn" data-action="dismiss-banner" aria-label="Cerrar aviso">×</button></div>` : "";
    $("alerts").innerHTML = renderAlerts(current);
    $("view").innerHTML = active ? active.render(current, arg) : "";
    $("undo-btn").disabled = undoStack.length === 0;
    document.title = `${active ? `${active.label} · ` : ""}Plan Senior iOS (AI/ML)`;
  }

  function toast(message, tone = "info") {
    const el = document.createElement("div");
    el.className = `toast toast-${tone}`;
    el.textContent = message;
    $("toasts").append(el);
    setTimeout(() => el.remove(), TOAST_MS);
  }

  function addRepeat(session, extra = {}) {
    update(s => {
      s.events.push({ type: "repeat", id: session.id, ...Engine.nextDayPlacement(current.schedule, current.today), session, ...extra, at: nowISO() });
    }, "Repaso agregado para mañana.");
  }

  function repeatSession(sessionId) {
    const source = current.sessionsById.get(sessionId);
    if (source) addRepeat(Engine.makeRepeat(source, uid("r")));
  }

  function repeatTopic(topicId) {
    const topic = TOPICS_BY_ID.get(topicId);
    if (topic) addRepeat(Engine.makeTopicRepeat(topic, topic.phase, uid("r")));
  }

  function addToCollection(collection, item, message) {
    update(s => { s[collection].push({ id: uid(collection[0]), ...item }); }, message);
  }

  Object.assign(actions.click, {
    "undo": undo,
    "dismiss-alert": el => { dismissed.add(el.dataset.key); render(); },
    "dismiss-banner": () => { bannerMessage = null; render(); },
    "remove-block": el => update(s => { s.events = s.events.filter(e => e.id !== el.dataset.id); }, "Bloqueo eliminado.")
  });

  function onClick(event) {
    const el = event.target.closest("[data-action]");
    actions.click[el?.dataset.action]?.(el);
  }

  function onSubmit(event) {
    const form = event.target.closest("form[data-action]");
    if (!form) return;
    event.preventDefault();
    actions.submit[form.dataset.action]?.(form);
  }

  function onChange(event) {
    const { target } = event;
    actions.change[target.dataset.action]?.(target);
  }

  function onInput(event) {
    const { target } = event;
    actions.input[target.dataset.action]?.(target);
  }

  function onKeydown(event) {
    const isUndo = (event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === "z";
    if (!isUndo || event.target.closest("input, textarea, select, [contenteditable]")) return;
    event.preventDefault();
    undo();
  }

  function registerView(view) {
    views.set(view.id, view);
  }

  function registerActions({ click, submit, change, input } = {}) {
    Object.assign(actions.click, click);
    Object.assign(actions.submit, submit);
    Object.assign(actions.change, change);
    Object.assign(actions.input, input);
  }

  function registerAlerts(...providers) {
    alertProviders.push(...providers);
  }

  function onStart(fn) {
    startHooks.push(fn);
  }

  function start() {
    const { loaded, notice } = loadState();
    state = loaded;
    bannerMessage = notice ?? null;
    document.addEventListener("click", onClick);
    document.addEventListener("submit", onSubmit);
    document.addEventListener("change", onChange);
    document.addEventListener("input", onInput);
    document.addEventListener("keydown", onKeydown);
    window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
    window.addEventListener("pagehide", () => { if (persistTimer) persist(); });
    startHooks.forEach(hook => hook());
    render();
  }

  return {
    esc, uid, nowISO, plural, clamp, round1, isISODate, byDate, fmtShort, fmtLong, safeUrl, linkHtml,
    chip, statusChip, bar,
    STATUS_LABEL, STATUS_MARK, STAR_DONE, TOPICS_BY_ID, STORAGE_KEY,
    currentPhase, isFailedTest, hasTestRepeat, userBlocks,
    context: () => current,
    update, render, persist, toast, setDraft,
    loadState, hasValidShape, replaceState, clearUndo: () => { undoStack.length = 0; },
    addToCollection, repeatSession, repeatTopic,
    registerView, registerActions, registerAlerts, onStart, start
  };
})();
