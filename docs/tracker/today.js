(() => {
  "use strict";

  const {
    esc, uid, nowISO, plural, round1, isISODate, fmtShort, fmtLong, linkHtml, chip, statusChip,
    TOPICS_BY_ID, isFailedTest, hasTestRepeat, userBlocks, context, update, render, toast, setDraft,
    repeatSession, registerView, registerActions
  } = Tracker;

  const KIND_LABEL = { study: "Estudio", test: "Prueba", sunday: "Domingo", minimum: "Mínimo" };
  const ui = { pending: null, extraOpen: null };
  const extraKey = date => `${date}+extra`;

  const MD_TOOLS = [
    ["h1", "Título", "Título grande"], ["h2", "Subtítulo", "Subtítulo"], ["bold", "B", "Negrita (Cmd+B)"],
    ["italic", "I", "Cursiva (Cmd+I)"], ["ul", "• Lista", "Lista con viñetas"], ["ol", "1. Lista", "Lista numerada"],
    ["code", "Código", "Código en línea"], ["codeblock", "Bloque", "Bloque de código"], ["link", "Enlace", "Enlace"]
  ];
  const MD_WRAP = { bold: ["**", "**"], italic: ["*", "*"], code: ["`", "`"], link: ["[", "](https://)"], codeblock: ["```swift\n", "\n```"] };
  const MD_PREFIX = { h1: "# ", h2: "## ", ul: "- ", ol: "1. " };
  const MD_ANY_PREFIX = /^(#{1,3}\s+|\s*[-*]\s+|\s*\d+[.)]\s+)/;

  const problemSlot = where => `<div class="verify-problem" data-problem="${esc(where)}" role="alert"></div>`;

  const gateOf = phaseId => PLAN.phases.find(p => p.id === phaseId).gate;

  function repeatAnchorAfterTest(ctx, entry) {
    const { slots } = ctx.schedule;
    const next = slots.slice(slots.indexOf(entry.slot) + 1).find(s => s.session);
    return next?.session.kind === "sunday" ? next.session.id : entry.session.id;
  }

  function sessionBadges(session, slot, isExtra = false) {
    const badges = [chip(`Semana ${session.week}`), chip(`Fase ${session.phase}`), chip(KIND_LABEL[session.kind], "accent")];
    if (isExtra) badges.push(chip("Extra", "good"));
    if (session.repeatOf) badges.push(chip("Repaso", "warn"));
    if (session.baseDate && slot.date !== session.baseDate) {
      const shift = Engine.diffDays(slot.date, session.baseDate);
      badges.push(chip(`${shift > 0 ? "+" : ""}${plural(shift, "día", "días")}`, shift > 0 ? "warn" : "good"));
    }
    return badges.join(" ");
  }

  function topicBlock(topic) {
    if (!topic) return "";
    const refs = topic.refs.map(r => `<li>${linkHtml(r.url, r.label)}</li>`).join("");
    return `
      <div class="topic-block">
        <h3>Tema: ${esc(topic.title)}</h3>
        <p class="muted">${esc(topic.how)}</p>
        <ul class="refs">${refs}</ul>
      </div>`;
  }

  function taskList(session, draftKey, checks, editable) {
    const items = session.tasks.map((task, i) => `
      <li><label class="check">
        <input type="checkbox" data-action="draft-check" data-draft-check="${i}" data-date="${draftKey}" ${checks[i] ? "checked" : ""} ${editable ? "" : "disabled"}>
        <span>${esc(task)}</span>
      </label></li>`).join("");
    return `<ul class="tasks">${items}</ul>`;
  }

  function noteEditor(key, label, note) {
    const tools = MD_TOOLS.map(([kind, text, title]) =>
      `<button type="button" class="md-btn md-${kind}" data-action="md" data-md="${kind}" title="${title}" aria-label="${title}">${text}</button>`).join("");
    return `
      <div class="note-editor">
        <span class="note-label">${label}</span>
        <div class="md-toolbar" role="toolbar" aria-label="Formato de la nota">${tools}</div>
        <textarea rows="5" data-action="draft-note" data-draft-note data-date="${key}" aria-label="${label}" placeholder="Qué aprendiste, dudas, enlaces…">${esc(note ?? "")}</textarea>
        <div class="md-preview md-body" data-md-preview ${note ? "" : "hidden"}>${Markdown.render(note)}</div>
      </div>`;
  }

  const noteHtml = note => note ? `<div class="md-body">${Markdown.render(note)}</div>` : "";

  function applyFormat(textarea, kind) {
    const { value, selectionStart: start, selectionEnd: end } = textarea;
    if (MD_WRAP[kind]) {
      let [before, after] = MD_WRAP[kind];
      if (kind === "codeblock" && start > 0 && value[start - 1] !== "\n") before = `\n${before}`;
      const selected = value.slice(start, end) || (kind === "link" ? "texto" : "");
      textarea.setRangeText(before + selected + after, start, end, "end");
      if (start === end) textarea.setSelectionRange(start + before.length, start + before.length + selected.length);
    } else {
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      const nextBreak = value.indexOf("\n", end);
      const lineEnd = nextBreak === -1 ? value.length : nextBreak;
      const lines = value.slice(lineStart, lineEnd).split("\n");
      const prefix = MD_PREFIX[kind];
      const toggleOff = lines.every(line => line.startsWith(prefix) || (kind === "ol" && /^\d+[.)]\s/.test(line)));
      const next = lines.map((line, i) => {
        const bare = line.replace(MD_ANY_PREFIX, "");
        if (toggleOff) return bare;
        return (kind === "ol" ? `${i + 1}. ` : prefix) + bare;
      });
      textarea.setRangeText(next.join("\n"), lineStart, lineEnd, start === end ? "end" : "select");
    }
    textarea.focus();
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function updatePreview(textarea) {
    const preview = textarea.parentElement.querySelector("[data-md-preview]");
    if (!preview) return;
    preview.innerHTML = Markdown.render(textarea.value);
    preview.hidden = !textarea.value.trim();
  }

  function dayNav(date) {
    return `
      <div class="day-nav">
        <a class="btn" href="#hoy/${Engine.addDays(date, -1)}">‹ Anterior</a>
        <a class="btn" href="#hoy">Hoy</a>
        <a class="btn" href="#hoy/${Engine.addDays(date, 1)}">Siguiente ›</a>
      </div>`;
  }

  function logPanel(slot) {
    return `
      <section class="log-panel" aria-label="Registrar el día">
        <h3>Registrar el día</h3>
        <div class="log-fields">
          <label>Horas <input type="number" name="hours" min="0" max="12" step="0.25" value="2"></label>
          <label class="check"><input type="checkbox" name="repeat"> <span>No lo entendí: repetir mañana</span></label>
        </div>
        <div class="actions">
          <button type="button" class="btn btn-primary" data-action="log-done" data-date="${slot.date}">Completada</button>
          <button type="button" class="btn" data-action="log-pending" data-status="minimum" data-date="${slot.date}">Solo hice el mínimo (30 min)</button>
          <button type="button" class="btn" data-action="log-pending" data-status="missed" data-date="${slot.date}">No pude</button>
        </div>
        ${problemSlot(`day:${slot.date}`)}
        <p class="hint">Es una sesión de 2 horas por día. Para marcarla como completada necesitas un commit de estudio de ese día en GitHub. Al completarla puedes adelantar una sesión extra si te sobra tiempo.</p>
      </section>`;
  }

  function confirmPanel(slot, status) {
    const title = esc(slot.session.title);
    const heading = status === "minimum" ? "Solo hiciste el mínimo (30 min)" : "No pudiste hacer la sesión";
    return `
      <section class="log-panel" aria-label="Confirmar registro">
        <h3>${heading}</h3>
        <fieldset class="options">
          <legend>¿Qué hacemos con «${title}»?</legend>
          <label class="option"><input type="radio" name="mode" value="shift" checked>
            <span><strong>Correr el plan un día</strong><br>
            <span class="muted">La sesión pasa al siguiente día disponible y todo lo que sigue se corre un día; la fecha de fin de la fase se mueve.</span></span></label>
          <label class="option"><input type="radio" name="mode" value="skip">
            <span><strong>Saltar esta sesión (recortar alcance)</strong><br>
            <span class="muted">La sesión se elimina del plan y las fechas no se mueven, pero ese contenido queda sin ver.</span></span></label>
        </fieldset>
        <div class="actions">
          <button type="button" class="btn btn-primary" data-action="log-confirm" data-status="${status}" data-date="${slot.date}">Confirmar</button>
          <button type="button" class="btn" data-action="log-cancel">Cancelar</button>
        </div>
      </section>`;
  }

  function loggedSummary(ctx, slot) {
    const { entry } = slot;
    const planned = ctx.sessionsById.get(entry.sessionId);
    const skipped = ctx.state.events.some(e => e.type === "skip" && e.date === slot.date);
    const hours = Engine.hoursOf({ status: entry.status, hours: entry.hours });
    let outcome = "";
    if (entry.status !== "done" && planned) {
      outcome = skipped
        ? `La sesión «${esc(planned.title)}» se saltó y salió del plan.`
        : `La sesión «${esc(planned.title)}» se corrió a un día posterior.`;
    }
    return `
      <section class="log-panel logged" aria-label="Registro del día">
        <h3>${statusChip(entry.status)} ${round1(hours)} h</h3>
        ${outcome ? `<p>${outcome}</p>` : ""}
        ${noteHtml(entry.note)}
        <button type="button" class="btn" data-action="undo-day" data-date="${slot.date}">Deshacer registro</button>
      </section>`;
  }

  function testCard(ctx, slot, session, index) {
    const test = session.tests[index];
    const key = `${session.id}#${index}`;
    const entry = ctx.tests.find(t => t.key === key);
    const result = ctx.state.testResults[key];
    const type = PLAN.testTypes[test.type];
    const outcome = entry?.outcome;
    const editable = slot.date <= ctx.today;
    const markText = type.scale === "checklist" ? "todos los criterios" : `mínimo ${Engine.passMarkOf(PLAN, test)}`;

    const verdict = outcome
      ? chip(outcome.passed ? "Aprobada" : "Reprobada", outcome.passed ? "good" : "bad")
      : chip("Pendiente");
    const scoreText = outcome?.score != null ? ` · ${outcome.score} (${markText})` : ` · ${markText}`;

    return `
      <form class="test-form" data-action="save-test" data-key="${esc(key)}" data-slot="${slot.date}" data-session="${esc(session.id)}" data-index="${index}">
        <h3>${esc(test.label)} ${verdict}</h3>
        <p class="muted">${esc(type.label)}${scoreText}</p>
        ${testFields(test, type, result)}
        <label>Nota <input type="text" name="note" maxlength="300" value="${esc(result?.note ?? "")}" ${editable ? "" : "disabled"}></label>
        <div class="actions">
          ${editable ? `<button type="submit" class="btn btn-primary">Guardar resultado</button>` : ""}
          ${result ? `<button type="button" class="btn" data-action="clear-test" data-key="${esc(key)}">Borrar resultado</button>` : ""}
        </div>
        ${problemSlot(`test:${key}`)}
        ${testConsequences(ctx, session, entry, key)}
      </form>`;
  }

  function testFields(test, type, result) {
    if (type.scale === "checklist") {
      return `<fieldset><legend>Criterios de la prueba de paso</legend>${gateOf(test.phase).map((text, i) => `
        <label class="check"><input type="checkbox" name="check${i}" ${result?.checks?.[i] ? "checked" : ""}> <span>${esc(text)}</span></label>`).join("")}</fieldset>`;
    }
    if (type.scale === "rubric") {
      const avg = result?.rubric ? round1(result.rubric.reduce((a, b) => a + b, 0) / result.rubric.length) : "—";
      return `
        <fieldset data-rubric><legend>Rúbrica (1 a 10)</legend>
          <div class="rubric">${PLAN.rubric.map((name, i) => `
            <label>${esc(name)} <input type="number" data-action="rubric" name="rubric${i}" min="1" max="10" step="0.5" required value="${result?.rubric?.[i] ?? ""}"></label>`).join("")}</div>
          <p>Promedio: <strong data-rubric-avg>${avg}</strong> (mínimo ${Engine.passMarkOf(PLAN, test)})</p>
        </fieldset>`;
    }
    return `<label>Nota (0 a 10) <input type="number" name="score" min="0" max="10" step="0.5" required value="${result?.score ?? ""}"></label>`;
  }

  function testConsequences(ctx, session, entry, key) {
    const phase = ctx.schedule.metrics.phases.find(p => p.id === session.phase);
    const failed = entry && isFailedTest(entry);
    const lines = [];
    if (failed && !hasTestRepeat(ctx, key)) {
      lines.push(`<p class="text-warn">No pasaste. Puedes repetir el tema el lunes.</p>
        <button type="button" class="btn" data-action="repeat-after-test" data-key="${esc(key)}">Repetir el tema el lunes</button>`);
    }
    if (failed && hasTestRepeat(ctx, key)) lines.push(`<p class="muted">El repaso del tema ya está en el plan.</p>`);
    if ((failed && entry.test.type === "exam") || phase.slipDays > 0) {
      lines.push(phase.slipDays > 0
        ? `<p class="text-warn">La Fase ${phase.id} termina el ${fmtShort(phase.projectedEnd)} en vez del ${fmtShort(phase.end)}.</p>`
        : `<p class="text-warn">Reprobar un examen mueve la fecha: si repites el tema, la Fase ${phase.id} termina después del ${fmtShort(phase.end)}.</p>`);
    }
    return lines.join("");
  }

  function sessionCard(ctx, slot) {
    const { session, entry } = slot;
    const open = !entry && slot.date <= ctx.today;
    const source = entry ?? ctx.state.drafts[slot.date];
    const pending = ui.pending?.date === slot.date ? ui.pending : null;
    const note = entry ? entry.note : source?.note;

    const noteBlock = open ? noteEditor(slot.date, "Nota del día", note) : "";
    const tests = (session.tests ?? []).map((_, i) => testCard(ctx, slot, session, i)).join("");
    const preview = slot.date > ctx.today
      ? `<p class="hint">Vista previa: los días futuros no se pueden registrar.</p>` : "";
    let actions = "";
    if (entry) actions = loggedSummary(ctx, slot);
    else if (open) actions = pending ? confirmPanel(slot, pending.status) : logPanel(slot);

    return `
      <article class="card session-card" data-date="${slot.date}">
        <header class="card-head">
          <div class="badges">${statusChip(slot.status)} ${sessionBadges(session, slot)}</div>
          <h2>${esc(session.title)}</h2>
        </header>
        ${topicBlock(TOPICS_BY_ID.get(session.topic))}
        <h3>Tareas</h3>
        ${taskList(session, slot.date, source?.checks ?? {}, open)}
        ${noteBlock}
        ${tests}
        ${preview}
        ${actions}
        <div class="actions card-foot">
          <button type="button" class="btn" data-action="repeat-session" data-id="${esc(session.id)}">Repetir mañana</button>
        </div>
      </article>`;
  }

  function extraOffer(ctx, slot, session) {
    const behind = ctx.schedule.metrics.delayDays;
    const why = behind > 0
      ? `Vas ${plural(behind, "día", "días")} atrasado: con esta sesión recuperas uno.`
      : "Vas al día: con esta sesión adelantas un día del plan.";
    return `
      <section class="card card-quiet">
        <h2>¿Te sobra tiempo?</h2>
        <p>Puedes hacer «${esc(session.title)}» como sesión extra. ${why}</p>
        <p class="hint">Máximo una sesión extra por día.</p>
        <button type="button" class="btn" data-action="open-extra" data-date="${slot.date}">Hacer sesión extra</button>
      </section>`;
  }

  function extraCard(ctx, slot, session, logged) {
    const key = extraKey(slot.date);
    const source = logged ?? ctx.state.drafts[key];
    const tests = (session.tests ?? []).map((_, i) => testCard(ctx, slot, session, i)).join("");
    const panel = logged
      ? `<section class="log-panel logged" aria-label="Registro de la sesión extra">
          <h3>${statusChip("done")} ${round1(Engine.hoursOf({ status: "done", hours: logged.hours }))} h</h3>
          ${noteHtml(logged.note)}
          <button type="button" class="btn" data-action="undo-extra" data-date="${slot.date}">Deshacer sesión extra</button>
        </section>`
      : `${noteEditor(key, "Nota de la sesión extra", source?.note)}
        <section class="log-panel" aria-label="Registrar la sesión extra">
          <div class="log-fields">
            <label>Horas <input type="number" name="hours" min="0" max="12" step="0.25" value="2"></label>
            <label class="check"><input type="checkbox" name="repeat"> <span>No lo entendí: repetir mañana</span></label>
          </div>
          <div class="actions">
            <button type="button" class="btn btn-primary" data-action="log-extra" data-date="${slot.date}" data-id="${esc(session.id)}">Completé la sesión extra</button>
            <button type="button" class="btn" data-action="close-extra" data-date="${slot.date}">Cancelar</button>
          </div>
          ${problemSlot(`extra:${slot.date}`)}
          <p class="hint">Necesitas 2 commits de estudio de ese día en GitHub: uno por cada sesión.</p>
        </section>`;
    return `
      <article class="card session-card" data-date="${slot.date}">
        <header class="card-head">
          <div class="badges">${sessionBadges(session, slot, true)}</div>
          <h2>${esc(session.title)}</h2>
        </header>
        ${topicBlock(TOPICS_BY_ID.get(session.topic))}
        <h3>Tareas</h3>
        ${taskList(session, key, source?.checks ?? {}, !logged)}
        ${tests}
        ${panel}
      </article>`;
  }

  function extraSection(ctx, slot) {
    if (slot.status !== "done" || slot.date > ctx.today) return "";
    if (slot.extra) return extraCard(ctx, slot, slot.extra, slot.entry.extra);
    const session = Engine.nextExtraSession(ctx.schedule, slot.date);
    if (!session) return "";
    const open = ui.extraOpen === slot.date || ctx.state.drafts[extraKey(slot.date)];
    return open ? extraCard(ctx, slot, session, null) : extraOffer(ctx, slot, session);
  }

  function blockedCard(ctx, slot) {
    const blocks = userBlocks(ctx).filter(b => b.from <= slot.date && slot.date <= b.to);
    const buttons = blocks.map(b => `
      <button type="button" class="btn" data-action="remove-block" data-id="${esc(b.id)}">Quitar bloqueo (${fmtShort(b.from)} a ${fmtShort(b.to)})</button>`).join("");
    return `
      <article class="card">
        <div class="badges">${statusChip("blocked")}</div>
        <h2>${esc(slot.blockReason)}</h2>
        <p class="muted">${blocks.length ? "Día bloqueado por ti. El plan se corre." : "Día de descanso del plan. No se puede quitar."}</p>
        ${buttons ? `<div class="actions">${buttons}</div>` : ""}
      </article>`;
  }

  function emptyDay(date) {
    const text = date < PLAN.startDate ? "El plan todavía no empieza." : "No hay sesión asignada a este día.";
    return `<article class="card"><h2>Sin sesión</h2><p class="muted">${text}</p></article>`;
  }

  function loggedWithoutSession(ctx, slot) {
    return `
      <article class="card">
        <div class="badges">${statusChip(slot.status)}</div>
        <h2>${slot.status === "minimum" ? "Día de mínimo" : "Día perdido"}</h2>
        ${loggedSummary(ctx, slot)}
      </article>`;
  }

  function tomorrowCard(ctx, date) {
    const next = ctx.slotByDate.get(Engine.addDays(date, 1));
    if (!next) return "";
    let body = `<p class="muted">Sin sesión.</p>`;
    if (next.status === "blocked") body = `<p>${statusChip("blocked")} ${esc(next.blockReason)}</p>`;
    else if (next.session) {
      body = `<p><a href="#hoy/${next.date}"><strong>${esc(next.session.title)}</strong></a></p>
        <div class="badges">${sessionBadges(next.session, next)}</div>`;
    }
    return `<section class="card card-quiet"><h2>Mañana · ${esc(fmtShort(next.date))}</h2>${body}</section>`;
  }

  function renderToday(ctx, arg) {
    const date = isISODate(arg) ? arg : ctx.today;
    const slot = ctx.slotByDate.get(date);
    let body = emptyDay(date);
    if (slot?.status === "blocked") body = blockedCard(ctx, slot);
    else if (slot?.session) body = sessionCard(ctx, slot) + extraSection(ctx, slot);
    else if (slot?.entry) body = loggedWithoutSession(ctx, slot);
    return `
      <div class="view-head">
        <h1 class="cap">${esc(fmtLong(date))}</h1>
        ${dayNav(date)}
      </div>
      ${body}
      ${tomorrowCard(ctx, date)}`;
  }

  function logDay(date, status, { hours, note, repeat, mode }) {
    const slot = context().slotByDate.get(date);
    const { session } = slot;
    const done = status === "done";
    update(s => {
      const entry = { status, at: nowISO() };
      if (session) entry.sessionId = session.id;
      if (done) entry.hours = hours;
      if (status === "minimum") entry.hours = 0.5;
      if (note) entry.note = note;
      const checks = s.drafts[date]?.checks;
      if (checks && Object.keys(checks).length) entry.checks = checks;
      s.log[date] = entry;
      delete s.drafts[date];
      if (done && repeat) {
        const id = uid("r");
        s.events.push({ type: "repeat", id, afterId: session.id, session: Engine.makeRepeat(session, id), date, at: nowISO() });
      }
      if (!done && mode === "skip" && session) s.events.push({ type: "skip", sessionId: session.id, date, at: nowISO() });
    }, { done: "Día registrado como completado.", minimum: "Día registrado: solo el mínimo.", missed: "Día registrado: no pudiste." }[status]);
    ui.pending = null;
  }

  function logExtra(date, sessionId, { hours, note, repeat }) {
    const ctx = context();
    const slot = ctx.slotByDate.get(date);
    const session = Engine.nextExtraSession(ctx.schedule, date);
    if (slot?.status !== "done" || slot.extra || session?.id !== sessionId) {
      toast("El plan cambió: revisa la sesión extra antes de registrarla.", "error");
      render();
      return;
    }
    update(s => {
      const key = extraKey(date);
      const extra = { sessionId, hours, at: nowISO() };
      if (note) extra.note = note;
      const checks = s.drafts[key]?.checks;
      if (checks && Object.keys(checks).length) extra.checks = checks;
      s.log[date] = { ...s.log[date], extra };
      delete s.drafts[key];
      if (repeat) {
        const id = uid("r");
        s.events.push({ type: "repeat", id, afterId: sessionId, session: Engine.makeRepeat(session, id), date, extra: true, at: nowISO() });
      }
    }, "Sesión extra registrada.");
    ui.extraOpen = null;
  }

  function undoExtra(date) {
    update(s => {
      const { extra, ...entry } = s.log[date];
      s.log[date] = entry;
      s.events = s.events.filter(e => !(e.date === date && e.type === "repeat" && e.extra));
      if (extra?.note || (extra?.checks && Object.keys(extra.checks).length)) {
        s.drafts[extraKey(date)] = { checks: extra.checks ?? {}, note: extra.note };
      }
    }, "Sesión extra deshecha.");
  }

  function undoDay(date) {
    update(s => {
      const entry = s.log[date];
      delete s.log[date];
      s.events = s.events.filter(e => !(e.date === date && (e.type === "skip" || e.type === "repeat")));
      if (entry?.note || (entry?.checks && Object.keys(entry.checks).length)) {
        s.drafts[date] = { checks: entry.checks ?? {}, note: entry.note };
      }
    }, context().state.log[date]?.extra ? "Registro deshecho, incluida la sesión extra." : "Registro deshecho.");
  }

  async function withGitHubCheck(button, where, check, onPass) {
    if (button.disabled) return;
    const label = button.textContent;
    const target = document.querySelector(`[data-problem="${CSS.escape(where)}"]`);
    button.disabled = true;
    button.textContent = "Verificando con GitHub…";
    let problem;
    try {
      problem = await check();
    } catch (error) {
      problem = esc(GitHubCheck.errorMessage(error));
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
    if (!problem) return onPass();
    if (target) target.innerHTML = problem;
    toast("No se guardó: falta evidencia en GitHub.", "error");
  }

  async function commitProblem(date, needed) {
    const commits = await GitHubCheck.fetchStudyCommits(PLAN.github, date);
    if (commits.length >= needed) return null;
    const wanted = needed === 1 ? "un commit de estudio" : `${needed} commits de estudio, uno por sesión,`;
    return `Necesitas ${wanted} del ${esc(fmtShort(date))} en GitHub y encontré ${commits.length}.
      Sube tu trabajo a <code>main</code> o a un PR abierto con un mensaje que empiece por <code>week-NN:</code>, <code>bank:</code> o <code>log:</code> y vuelve a intentarlo.`;
  }

  async function testProblem(test, result) {
    const rows = await GitHubCheck.fetchRegistro(PLAN.github);
    const score = Engine.testOutcome(PLAN, test, result).score;
    const check = GitHubCheck.checkTest(rows, { date: result.date, label: test.label, score });
    if (check.ok) return null;
    const scoreText = score == null ? "Aprobada" : `${score}/10`;
    if (check.reason === "score") {
      return `En registro.md, «${esc(check.row.test)}» del ${esc(fmtShort(result.date))} tiene <strong>${esc(check.row.scoreText)}</strong>, no ${scoreText}. Corrige el que esté mal.`;
    }
    return `registro.md en GitHub no tiene esta prueba. Agrega esta fila en <code>main</code> y vuelve a intentarlo:
      <code class="row-hint">| ${result.date} | ${esc(test.label)} | ${scoreText} | |</code>`;
  }

  function repeatAfterTest(key) {
    const entry = context().tests.find(t => t.key === key);
    const topic = entry && TOPICS_BY_ID.get(entry.session.topic);
    if (!topic) return;
    const id = uid("r");
    const afterId = repeatAnchorAfterTest(context(), entry);
    update(s => {
      s.events.push({ type: "repeat", id, afterId, forTest: key, session: Engine.makeTopicRepeat(topic, topic.phase, id), at: nowISO() });
    }, "Repaso del tema agregado después de este fin de semana.");
  }

  function readTest(form) {
    const { key, slot: date, session: sessionId, index } = form.dataset;
    const test = context().sessionsById.get(sessionId).tests[Number(index)];
    const submit = form.querySelector('[type="submit"]');
    const scale = PLAN.testTypes[test.type].scale;
    const data = new FormData(form);
    const note = String(data.get("note") ?? "").trim();
    const result = { date, ...(note ? { note } : {}) };

    if (scale === "checklist") {
      result.checks = {};
      gateOf(test.phase).forEach((_, i) => { if (data.get(`check${i}`)) result.checks[i] = true; });
    } else if (scale === "rubric") {
      result.rubric = PLAN.rubric.map((_, i) => Number(data.get(`rubric${i}`) || NaN));
      if (!result.rubric.every(v => v >= 1 && v <= 10)) { toast("Completa los 5 criterios con valores de 1 a 10.", "error"); return null; }
    } else {
      const raw = data.get("score");
      result.score = raw === "" ? NaN : Number(raw);
      if (!(result.score >= 0 && result.score <= 10)) { toast("La nota debe estar entre 0 y 10.", "error"); return null; }
    }
    return { key, test, result, submit };
  }

  function saveTest(form) {
    const read = readTest(form);
    if (!read) return;
    const { key, test, result, submit } = read;
    withGitHubCheck(submit, `test:${key}`, () => testProblem(test, result),
      () => update(s => { s.testResults[key] = result; }, "Resultado verificado y guardado."));
  }

  function dayControls(el) {
    const card = el.closest(".session-card");
    const hours = Number(card.querySelector('[name="hours"]')?.value);
    return {
      hours: hours >= 0 && hours <= 12 ? hours : 2,
      note: card.querySelector("[data-draft-note]")?.value.trim() ?? "",
      repeat: Boolean(card.querySelector('[name="repeat"]')?.checked)
    };
  }

  function updateRubricAverage(input) {
    const group = input.closest("[data-rubric]");
    const values = [...group.querySelectorAll("input")].map(i => Number(i.value));
    const complete = values.every(v => v >= 1 && v <= 10);
    group.querySelector("[data-rubric-avg]").textContent = complete ? round1(values.reduce((a, b) => a + b, 0) / values.length) : "—";
  }

  document.addEventListener("keydown", event => {
    const shortcut = { b: "bold", i: "italic" }[event.key.toLowerCase()];
    if (!shortcut || !(event.metaKey || event.ctrlKey) || !event.target.matches?.("[data-draft-note]")) return;
    event.preventDefault();
    applyFormat(event.target, shortcut);
  });

  registerView({ id: "hoy", label: "Hoy", order: 1, render: renderToday });

  registerActions({
    click: {
      "log-done": el => {
        const { date } = el.dataset;
        const controls = dayControls(el);
        withGitHubCheck(el, `day:${date}`, () => commitProblem(date, 1), () => logDay(date, "done", controls));
      },
      "log-pending": el => { ui.pending = { date: el.dataset.date, status: el.dataset.status }; render(); },
      "log-cancel": () => { ui.pending = null; render(); },
      "log-confirm": el => {
        const mode = el.closest(".session-card").querySelector('input[name="mode"]:checked')?.value;
        logDay(el.dataset.date, el.dataset.status, { ...dayControls(el), mode });
      },
      "undo-day": el => undoDay(el.dataset.date),
      "md": el => applyFormat(el.closest(".note-editor").querySelector("textarea"), el.dataset.md),
      "open-extra": el => { ui.extraOpen = el.dataset.date; render(); },
      "close-extra": el => { ui.extraOpen = null; setDraft(extraKey(el.dataset.date), { checks: {}, note: "" }); render(); },
      "log-extra": el => {
        const { date, id } = el.dataset;
        const controls = dayControls(el);
        withGitHubCheck(el, `extra:${date}`, () => commitProblem(date, 2), () => logExtra(date, id, controls));
      },
      "undo-extra": el => undoExtra(el.dataset.date),
      "repeat-session": el => repeatSession(el.dataset.id),
      "repeat-after-test": el => repeatAfterTest(el.dataset.key),
      "clear-test": el => update(s => { delete s.testResults[el.dataset.key]; }, "Resultado borrado.")
    },
    submit: { "save-test": saveTest },
    change: {
      "draft-check": target => {
        const { date, draftCheck } = target.dataset;
        const checks = { ...context().state.drafts[date]?.checks };
        if (target.checked) checks[draftCheck] = true; else delete checks[draftCheck];
        setDraft(date, { checks });
      }
    },
    input: {
      "draft-note": target => { setDraft(target.dataset.date, { note: target.value }); updatePreview(target); },
      "rubric": updateRubricAverage
    }
  });
})();
