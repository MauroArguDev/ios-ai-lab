(() => {
  "use strict";

  const {
    esc, uid, nowISO, isISODate, fmtShort, chip, statusChip, STATUS_LABEL, STATUS_MARK, userBlocks,
    update, render, toast, registerView, registerActions
  } = Tracker;

  const BLOCK_REASONS = ["Vacaciones", "Enfermedad", "Trabajo", "Otro"];
  const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const ui = { phase: "all" };

  function agendaCell(slot) {
    const { session } = slot;
    const title = Engine.sessionsOf(slot).map(x => x.title).join(" + ");
    const shift = session?.baseDate && slot.date !== session.baseDate ? Engine.diffDays(slot.date, session.baseDate) : 0;
    const label = `${fmtShort(slot.date)}: ${STATUS_LABEL[slot.status]}${title ? `, ${title}` : ""}`;
    const text = slot.status === "blocked" ? slot.blockReason : title;
    return `
      <a class="cell st-${slot.status} ${slot.status === "today" ? "is-today" : ""}" href="#hoy/${slot.date}" aria-label="${esc(label)}" title="${esc(label)}">
        <span class="cell-top">
          <span class="cell-day">${Number(slot.date.slice(8))}</span>
          ${shift ? `<span class="cell-shift">${shift > 0 ? "+" : ""}${shift}</span>` : ""}
          ${slot.extra ? `<span class="cell-extra">+1<span class="cell-extra-word"> extra</span></span>` : ""}
          <span class="cell-mark" aria-hidden="true">${STATUS_MARK[slot.status]}</span>
        </span>
        <span class="cell-status">${STATUS_LABEL[slot.status]}</span>
        <span class="cell-title">${esc(text)}</span>
      </a>`;
  }

  function groupWeeks(slots) {
    const weeks = new Map();
    for (const slot of slots) {
      const monday = Engine.startOfWeek(slot.date);
      if (!weeks.has(monday)) weeks.set(monday, new Map());
      weeks.get(monday).set(slot.date, slot);
    }
    return weeks;
  }

  function dominantWeek(slots) {
    const counts = new Map();
    for (const { session } of slots) {
      if (session) counts.set(session.week, (counts.get(session.week) ?? 0) + 1);
    }
    return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
  }

  function agendaRow(monday, slotsByDay) {
    const week = dominantWeek(slotsByDay.values());
    const cells = Array.from({ length: 7 }, (_, i) => {
      const slot = slotsByDay.get(Engine.addDays(monday, i));
      return slot ? agendaCell(slot) : `<div class="cell cell-empty" aria-hidden="true"></div>`;
    }).join("");
    return `
      <div class="week-row">
        <div class="week-label"><strong>${week ? `Semana ${esc(week)}` : "Sin sesiones"}</strong><span>${esc(fmtShort(monday))}</span></div>
        <div class="week-cells">${cells}</div>
      </div>`;
  }

  function blockSection(ctx) {
    const rest = PLAN.restDays.map(r => `<li><span>${esc(fmtShort(r.date))} · ${esc(r.reason)}</span> ${chip("Descanso del plan")}</li>`).join("");
    const mine = userBlocks(ctx).sort((a, b) => a.from.localeCompare(b.from)).map(b => `
      <li><span>${esc(fmtShort(b.from))} a ${esc(fmtShort(b.to))} · ${esc(b.reason)}</span>
        <button type="button" class="btn btn-small" data-action="remove-block" data-id="${esc(b.id)}">Eliminar</button></li>`).join("");
    return `
      <section class="card">
        <h2>Bloquear días</h2>
        <p class="muted">Vacaciones, enfermedad u otros días sin estudiar. El plan se corre en lugar de apilar sesiones.</p>
        <form class="inline-form" data-action="add-block">
          <label>Desde <input type="date" name="from" required value="${ctx.today}"></label>
          <label>Hasta <input type="date" name="to" required value="${ctx.today}"></label>
          <label>Motivo <select name="reason">${BLOCK_REASONS.map(r => `<option>${r}</option>`).join("")}</select></label>
          <button type="submit" class="btn btn-primary">Bloquear</button>
        </form>
        <ul class="plain-list">${mine}${rest}</ul>
      </section>`;
  }

  function renderAgenda(ctx) {
    const filter = ui.phase;
    const rows = [...groupWeeks(ctx.schedule.slots)]
      .filter(([, days]) => filter === "all" || [...days.values()].some(s => String(s.session?.phase) === filter))
      .map(([monday, days]) => agendaRow(monday, days)).join("");
    const legend = ["done", "minimum", "missed", "blocked", "unlogged", "today", "planned"].map(statusChip).join(" ");
    return `
      <div class="view-head">
        <h1>Agenda</h1>
        <div class="actions">
          <label>Fase <select data-action="agenda-phase">
            <option value="all">Todas</option>
            ${PLAN.phases.map(p => `<option value="${p.id}" ${String(p.id) === filter ? "selected" : ""}>Fase ${p.id}</option>`).join("")}
          </select></label>
          <button type="button" class="btn" data-action="scroll-today">Ir a hoy</button>
        </div>
      </div>
      <p class="legend">${legend}</p>
      <div class="week-head" aria-hidden="true"><span></span><div>${WEEKDAYS.map(d => `<span>${d}</span>`).join("")}</div></div>
      <div class="agenda">${rows || `<p class="muted">No hay semanas para esta fase.</p>`}</div>
      ${blockSection(ctx)}`;
  }

  function addBlock(form) {
    const data = new FormData(form);
    const from = data.get("from"), to = data.get("to");
    if (!isISODate(from) || !isISODate(to) || to < from) { toast("La fecha final debe ser igual o posterior a la inicial.", "error"); return; }
    update(s => { s.events.push({ type: "block", id: uid("b"), from, to, reason: data.get("reason"), at: nowISO() }); }, "Días bloqueados. El plan se corrió.");
  }

  registerView({ id: "agenda", label: "Agenda", order: 2, render: renderAgenda });

  registerActions({
    click: {
      "scroll-today": () => document.querySelector(".cell.is-today")?.scrollIntoView({ block: "center", behavior: "smooth" })
    },
    submit: { "add-block": addBlock },
    change: { "agenda-phase": el => { ui.phase = el.value; render(); } }
  });
})();
