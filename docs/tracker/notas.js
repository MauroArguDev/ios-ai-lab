(() => {
  "use strict";

  const {
    esc, byDate, fmtShort, safeUrl, linkHtml, chip, context, update, toast, addToCollection, registerView, registerActions
  } = Tracker;

  const BLOG_WARN_DAYS = 14;
  const DELETABLE = ["ideas", "reviews", "blog"];

  function dated(items, collection, render) {
    return [...items].sort(byDate).reverse().map(item => `
      <li class="note-item">
        <div>${render(item)}</div>
        <button type="button" class="btn btn-small" data-action="delete-item" data-collection="${collection}" data-id="${esc(item.id)}">Eliminar</button>
      </li>`).join("");
  }

  function ideasSection(ctx) {
    const gate = ctx.tests.find(t => t.test.type === "gate" && t.test.phase === 2);
    const unlocked = Boolean(gate?.outcome?.passed);
    return `
      <section class="card">
        <h2>Ideas para la segunda app ${unlocked ? chip("Desbloqueada", "good") : chip("En pausa", "warn")}</h2>
        <p class="muted">${unlocked
          ? "Aprobaste la prueba de paso de la Fase 2: ya puedes empezar la segunda app."
          : "La segunda app se desbloquea cuando apruebes la prueba de paso de la Fase 2. Mientras tanto, anota aquí las ideas y no escribas código."}</p>
        <form class="inline-form" data-action="add-idea">
          <label class="grow">Idea <input type="text" name="text" required maxlength="300"></label>
          <button type="submit" class="btn btn-primary">Guardar</button>
        </form>
        <ul class="plain-list">${dated(ctx.state.ideas, "ideas", i => `${esc(fmtShort(i.date))} · ${esc(i.text)}`)}</ul>
      </section>`;
  }

  function reviewsSection(ctx) {
    return `
      <section class="card">
        <h2>Revisiones mensuales</h2>
        <form class="stack-form" data-action="add-review">
          <label>Fecha <input type="date" name="date" required value="${ctx.today}"></label>
          <label>Revisión <textarea name="text" rows="4" required maxlength="4000"></textarea></label>
          <button type="submit" class="btn btn-primary">Guardar revisión</button>
        </form>
        <ul class="plain-list">${dated(ctx.state.reviews, "reviews", r => `<strong>${esc(fmtShort(r.date))}</strong><p class="note-text">${esc(r.text)}</p>`)}</ul>
      </section>`;
  }

  function blogSection(ctx) {
    const posts = ctx.state.blog;
    const latest = posts.map(p => p.date).sort().at(-1);
    let status = `<p class="muted">Aún no hay posts.</p>`;
    if (latest) {
      const days = Engine.diffDays(ctx.today, latest);
      const late = days > BLOG_WARN_DAYS;
      status = `<p class="${late ? "text-warn" : ""}">Días desde el último post: <strong>${days}</strong>${late ? ` · Pasaron más de ${BLOG_WARN_DAYS} días: toca publicar.` : ""}</p>`;
    }
    const list = dated(posts, "blog", p => {
      const label = esc(p.title);
      return `${esc(fmtShort(p.date))} · ${p.url ? linkHtml(p.url, p.title) : label}`;
    });
    return `
      <section class="card">
        <h2>Blog</h2>
        ${status}
        <form class="inline-form" data-action="add-blog">
          <label>Fecha <input type="date" name="date" required value="${ctx.today}"></label>
          <label class="grow">Título <input type="text" name="title" required maxlength="160"></label>
          <label class="grow">URL <input type="url" name="url" placeholder="https://"></label>
          <button type="submit" class="btn btn-primary">Agregar</button>
        </form>
        <ul class="plain-list">${list}</ul>
      </section>`;
  }

  const renderNotes = ctx => `
    <div class="view-head"><h1>Notas</h1></div>
    ${ideasSection(ctx)}${reviewsSection(ctx)}${blogSection(ctx)}`;

  function addBlog(form) {
    const data = new FormData(form);
    const rawUrl = String(data.get("url")).trim();
    if (rawUrl && !safeUrl(rawUrl)) { toast("La URL debe empezar con http:// o https://.", "error"); return; }
    addToCollection("blog", { date: data.get("date"), title: String(data.get("title")).trim(), url: rawUrl }, "Post agregado.");
  }

  registerView({ id: "notas", label: "Notas", order: 6, render: renderNotes });

  registerActions({
    click: {
      "delete-item": el => {
        if (!DELETABLE.includes(el.dataset.collection)) return;
        update(s => { s[el.dataset.collection] = s[el.dataset.collection].filter(i => i.id !== el.dataset.id); }, "Elemento eliminado.");
      }
    },
    submit: {
      "add-idea": form => addToCollection("ideas", { date: context().today, text: String(new FormData(form).get("text")).trim() }, "Idea guardada."),
      "add-review": form => {
        const d = new FormData(form);
        addToCollection("reviews", { date: d.get("date"), text: String(d.get("text")).trim() }, "Revisión guardada.");
      },
      "add-blog": addBlog
    }
  });
})();
