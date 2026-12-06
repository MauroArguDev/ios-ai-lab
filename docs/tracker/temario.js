(() => {
  "use strict";

  const { esc, plural, linkHtml, chip, context, update, render, toast, repeatTopic, registerView, registerActions } = Tracker;

  const TOPIC_STATUS = { pending: "Pendiente", learning: "Aprendiendo", understood: "Entendido", review: "Por repasar" };
  const ui = { filter: "all" };

  function topicStats(ctx) {
    const stats = new Map(PLAN.topics.map(t => [t.id, { done: 0, total: 0, repeats: 0 }]));
    for (const slot of ctx.schedule.slots) {
      for (const session of Engine.sessionsOf(slot)) {
        const stat = !session.repeatOf && stats.get(session.topic);
        if (!stat) continue;
        stat.total++;
        if (slot.status === "done") stat.done++;
      }
    }
    for (const event of ctx.state.events) {
      if (event.type === "repeat") {
        const stat = stats.get(event.session?.topic);
        if (stat) stat.repeats++;
      }
    }
    return stats;
  }

  function topicCard(topic, stat, record) {
    const refs = topic.refs.map(r => `<li>${linkHtml(r.url, r.label)}</li>`).join("");
    const status = record?.status ?? "pending";
    return `
      <article class="card topic">
        <header class="card-head">
          <h3>${esc(topic.title)}</h3>
          <div class="badges">${chip(`Semana ${topic.weeks}`)} ${chip(`${stat.done}/${stat.total} sesiones`, stat.done === stat.total && stat.total ? "good" : "neutral")} ${stat.repeats ? chip(`${plural(stat.repeats, "repaso", "repasos")}`, "warn") : ""}</div>
        </header>
        <p class="muted">${esc(topic.how)}</p>
        <ul class="refs">${refs}</ul>
        <div class="inline-form">
          <label>Estado <select data-action="topic-status" data-id="${esc(topic.id)}">
            ${Object.entries(TOPIC_STATUS).map(([v, l]) => `<option value="${v}" ${v === status ? "selected" : ""}>${l}</option>`).join("")}
          </select></label>
          <label class="grow">Nota <input type="text" data-action="topic-note" data-id="${esc(topic.id)}" maxlength="300" value="${esc(record?.note ?? "")}"></label>
          <button type="button" class="btn" data-action="repeat-topic" data-id="${esc(topic.id)}">Repetir mañana</button>
        </div>
      </article>`;
  }

  function renderTemario(ctx) {
    const stats = topicStats(ctx);
    const filter = ui.filter;
    const matches = topic => {
      const status = ctx.state.topics[topic.id]?.status ?? "pending";
      return filter === "all" || (filter === "review" ? status === "review" : status === "pending");
    };
    const sections = PLAN.phases.map(phase => {
      const cards = PLAN.topics.filter(t => t.phase === phase.id && matches(t))
        .map(t => topicCard(t, stats.get(t.id), ctx.state.topics[t.id])).join("");
      return cards ? `<section><h2>Fase ${phase.id}: ${esc(phase.name)}</h2>${cards}</section>` : "";
    }).join("");
    const options = [["all", "Todos"], ["review", "Por repasar"], ["pending", "Sin empezar"]];
    return `
      <div class="view-head">
        <h1>Temario</h1>
        <label>Mostrar <select data-action="temario-filter">
          ${options.map(([v, l]) => `<option value="${v}" ${v === filter ? "selected" : ""}>${l}</option>`).join("")}
        </select></label>
      </div>
      ${sections || `<p class="muted">No hay temas con este filtro.</p>`}`;
  }

  registerView({ id: "temario", label: "Temario", order: 3, render: renderTemario });

  registerActions({
    click: { "repeat-topic": el => repeatTopic(el.dataset.id) },
    change: {
      "topic-status": el => {
        const stat = topicStats(context()).get(el.dataset.id);
        if (el.value === "understood" && (!stat.total || stat.done < stat.total)) {
          toast(`Para marcarlo como entendido completa sus ${stat.total} sesiones. Llevas ${stat.done}.`, "error");
          render();
          return;
        }
        update(s => { s.topics[el.dataset.id] = { ...s.topics[el.dataset.id], status: el.value }; });
      },
      "topic-note": el => update(s => { s.topics[el.dataset.id] = { status: "pending", ...s.topics[el.dataset.id], note: el.value.trim() }; }),
      "temario-filter": el => { ui.filter = el.value; render(); }
    }
  });
})();
