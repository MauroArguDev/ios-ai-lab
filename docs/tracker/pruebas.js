(() => {
  "use strict";

  const { esc, round1, byDate, fmtShort, chip, registerView } = Tracker;

  function scoreChart(ctx) {
    const base = PLAN.baseline;
    const results = ctx.tests.filter(t => t.test.type === "simulacro" && t.outcome)
      .map(t => ({ date: t.date, score: t.outcome.score, label: t.test.label }));
    const points = [{ date: base.date, score: base.score, label: base.label, base: true }, ...results].sort(byDate);
    const W = 640, H = 280, pad = { l: 40, r: 56, t: 16, b: 36 };
    const start = points[0].date;
    const span = Math.max(30, Engine.diffDays(points.at(-1).date, start));
    const x = date => pad.l + (Engine.diffDays(date, start) / span) * (W - pad.l - pad.r);
    const y = value => pad.t + (1 - value / 10) * (H - pad.t - pad.b);

    const grid = [0, 2, 4, 6, 8, 10].map(v => `
      <line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}"/>
      <text x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join("");
    const ticks = [0, 1, 2, 3, 4].map(i => {
      const date = Engine.addDays(start, Math.round((span * i) / 4));
      return `<text x="${x(date)}" y="${H - 12}" text-anchor="middle">${esc(fmtShort(date))}</text>`;
    }).join("");
    const line = points.length > 1
      ? `<polyline class="line" points="${points.map(p => `${x(p.date)},${y(p.score)}`).join(" ")}"/>` : "";
    const dots = points.map(p => `
      <circle class="dot ${p.base ? "dot-base" : ""}" cx="${x(p.date)}" cy="${y(p.score)}" r="5">
        <title>${esc(p.label)}: ${p.score} (${esc(fmtShort(p.date))})</title>
      </circle>`).join("");
    const description = `Simulacros: ${points.map(p => `${p.label} ${p.score}`).join(", ")}. Meta: 8.`;

    return `
      <figure class="chart-box">
        <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(description)}">
          ${grid}${ticks}
          <line class="target" x1="${pad.l}" x2="${W - pad.r}" y1="${y(8)}" y2="${y(8)}"/>
          <text class="target-label" x="${W - pad.r + 6}" y="${y(8) + 4}">Meta 8</text>
          ${line}${dots}
        </svg>
        <figcaption class="muted">Simulacros (nota promedio de la rúbrica). El punto gris es el simulacro base.</figcaption>
      </figure>`;
  }

  function averageOf(ctx, type) {
    const scores = ctx.tests.filter(t => t.test.type === type && t.outcome).map(t => t.outcome.score);
    return scores.length ? `${round1(scores.reduce((a, b) => a + b, 0) / scores.length)} (${scores.length})` : "—";
  }

  function renderTests(ctx) {
    const rows = ctx.tests.map(entry => {
      const { outcome } = entry;
      const verdict = outcome ? chip(outcome.passed ? "Aprobada" : "Reprobada", outcome.passed ? "good" : "bad") : chip("Pendiente");
      return `
        <tr>
          <td><a href="#hoy/${entry.slot.date}">${esc(fmtShort(entry.date))}</a></td>
          <td>${esc(entry.test.label)}</td>
          <td>${esc(PLAN.testTypes[entry.test.type].label)}</td>
          <td>${outcome?.score ?? "—"}</td>
          <td>${verdict}</td>
        </tr>`;
    }).join("");
    return `
      <div class="view-head"><h1>Pruebas</h1></div>
      <section class="card">
        <h2>Evolución de los simulacros</h2>
        ${scoreChart(ctx)}
        <p class="averages">Promedio de quizzes: <strong>${averageOf(ctx, "quiz")}</strong> · Promedio de exámenes: <strong>${averageOf(ctx, "exam")}</strong></p>
      </section>
      <section class="card">
        <h2>Todas las pruebas</h2>
        <div class="table-wrap"><table>
          <thead><tr><th scope="col">Fecha</th><th scope="col">Prueba</th><th scope="col">Tipo</th><th scope="col">Nota</th><th scope="col">Estado</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
      </section>`;
  }

  registerView({ id: "pruebas", label: "Pruebas", order: 4, render: renderTests });
})();
