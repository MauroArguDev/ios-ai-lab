(() => {
  "use strict";

  const {
    esc, clamp, byDate, fmtShort, chip, bar, STAR_DONE, update, addToCollection, registerView, registerActions
  } = Tracker;

  const RECENT_LIMIT = 15;
  const STAR_STATUS = { pending: "Pendiente", draft: "Borrador", recorded: "Grabada", polished: "Pulida" };
  const EF_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

  function neetcodeProgress(ctx) {
    const total = ctx.state.neetcode.length;
    const milestones = PLAN.neetcode.milestones;
    const milestone = milestones.find(m => m.count > total) ?? milestones.at(-1);
    const span = Engine.diffDays(milestone.date, PLAN.startDate);
    const elapsed = clamp(Engine.diffDays(ctx.today, PLAN.startDate), 0, span);
    return { total, milestone, expected: Math.round((milestone.count * elapsed) / span) };
  }

  function neetcodeSection(ctx) {
    const { total, milestone, expected } = neetcodeProgress(ctx);
    const solvedBy = new Map();
    ctx.state.neetcode.forEach(n => solvedBy.set(n.category, (solvedBy.get(n.category) ?? 0) + 1));
    const onTrack = total >= expected;
    const categories = PLAN.neetcode.categories.map(c => {
      const solved = solvedBy.get(c.name) ?? 0;
      return `<li><span class="cat-name">${esc(c.name)}</span>${bar((solved / c.total) * 100, c.name)}<span class="cat-count">${solved}/${c.total}</span></li>`;
    }).join("");
    const recent = [...ctx.state.neetcode].sort(byDate).reverse().slice(0, RECENT_LIMIT).map(n => `
      <li><span>${esc(fmtShort(n.date))} · ${esc(n.name)} <span class="muted">(${esc(n.category)})</span></span>
        <button type="button" class="btn btn-small" data-action="delete-neetcode" data-id="${esc(n.id)}" aria-label="Eliminar ${esc(n.name)}">Eliminar</button></li>`).join("");
    return `
      <section class="card">
        <h2>NeetCode</h2>
        <p><strong>${total}</strong> resueltos · próxima meta: <strong>${milestone.count}</strong> el ${esc(fmtShort(milestone.date))}
          ${chip(onTrack ? "Vas al día" : `Vas ${expected - total} por debajo`, onTrack ? "good" : "warn")}</p>
        ${bar((total / milestone.count) * 100, "Avance hacia la próxima meta")}
        <p class="muted">Esperado hoy para esa meta: ${expected}.</p>
        <form class="inline-form" data-action="add-neetcode">
          <label class="grow">Problema <input type="text" name="name" required maxlength="120"></label>
          <label>Categoría <select name="category">${PLAN.neetcode.categories.map(c => `<option>${esc(c.name)}</option>`).join("")}</select></label>
          <label>Fecha <input type="date" name="date" required value="${ctx.today}"></label>
          <button type="submit" class="btn btn-primary">Agregar</button>
        </form>
        <ul class="plain-list">${recent || `<li class="muted">Aún no registras problemas.</li>`}</ul>
        <h3>Por categoría</h3>
        <ul class="cat-list">${categories}</ul>
      </section>`;
  }

  function starSection(ctx) {
    const rows = PLAN.star.map(story => {
      const status = ctx.state.star[story.id] ?? "pending";
      const overdue = story.due < ctx.today && !STAR_DONE.includes(status);
      return `
        <tr>
          <td>${esc(story.title)}</td>
          <td>${esc(fmtShort(story.due))} ${overdue ? chip("Vencida", "bad") : ""}</td>
          <td><select data-action="star-status" data-id="${esc(story.id)}" aria-label="Estado de ${esc(story.title)}">
            ${Object.entries(STAR_STATUS).map(([v, l]) => `<option value="${v}" ${v === status ? "selected" : ""}>${l}</option>`).join("")}
          </select></td>
        </tr>`;
    }).join("");
    return `
      <section class="card">
        <h2>Historias STAR</h2>
        <div class="table-wrap"><table>
          <thead><tr><th scope="col">Historia</th><th scope="col">Fecha</th><th scope="col">Estado</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
      </section>`;
  }

  function efsetSection(ctx) {
    const planned = PLAN.efset.map((date, i) => {
      const done = ctx.state.efset.length > i;
      return `<li>${esc(fmtShort(date))} ${done ? chip("Con resultado", "good") : date <= ctx.today ? chip("Pendiente", "bad") : chip("Planeado")}</li>`;
    }).join("");
    const results = ctx.state.efset.map((r, i) => `
      <li><span>${esc(fmtShort(r.date))} · ${esc(r.score)} puntos · nivel ${esc(r.level)}</span>
        <button type="button" class="btn btn-small" data-action="delete-efset" data-index="${i}">Eliminar</button></li>`).join("");
    return `
      <section class="card">
        <h2>EF SET</h2>
        <p class="muted">Fechas planeadas:</p>
        <ul class="plain-list">${planned}</ul>
        <form class="inline-form" data-action="add-efset">
          <label>Fecha <input type="date" name="date" required value="${ctx.today}"></label>
          <label>Puntaje (0 a 100) <input type="number" name="score" min="0" max="100" step="1" required></label>
          <label>Nivel <select name="level">${EF_LEVELS.map(l => `<option>${l}</option>`).join("")}</select></label>
          <button type="submit" class="btn btn-primary">Agregar resultado</button>
        </form>
        <ul class="plain-list">${results}</ul>
      </section>`;
  }

  const renderInterviews = ctx => `
    <div class="view-head"><h1>Entrevistas</h1></div>
    ${neetcodeSection(ctx)}${starSection(ctx)}${efsetSection(ctx)}`;

  registerView({ id: "entrevistas", label: "Entrevistas", order: 5, render: renderInterviews });

  registerActions({
    click: {
      "delete-neetcode": el => update(s => { s.neetcode = s.neetcode.filter(i => i.id !== el.dataset.id); }, "Elemento eliminado."),
      "delete-efset": el => update(s => { s.efset.splice(Number(el.dataset.index), 1); }, "Resultado eliminado.")
    },
    submit: {
      "add-neetcode": form => {
        const d = new FormData(form);
        addToCollection("neetcode", { date: d.get("date"), name: String(d.get("name")).trim(), category: d.get("category") }, "Problema agregado.");
      },
      "add-efset": form => {
        const d = new FormData(form);
        update(s => { s.efset.push({ date: d.get("date"), score: Number(d.get("score")), level: d.get("level") }); }, "Resultado agregado.");
      }
    },
    change: {
      "star-status": el => update(s => { s.star[el.dataset.id] = el.value; })
    }
  });
})();
