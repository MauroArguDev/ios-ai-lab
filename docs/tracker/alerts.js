(() => {
  "use strict";

  const { esc, plural, fmtShort, currentPhase, isFailedTest, hasTestRepeat, STAR_DONE, registerAlerts } = Tracker;

  const BACKUP_DAYS = 7;

  const dayLink = (date, label = fmtShort(date)) => `<a href="#hoy/${date}">${esc(label)}</a>`;

  function unloggedDays(ctx, add) {
    const { unlogged } = ctx.schedule.metrics;
    if (!unlogged.length) return;
    const shown = unlogged.slice(0, 10).map(d => dayLink(d)).join(", ");
    const rest = unlogged.length > 10 ? ` y ${unlogged.length - 10} más` : "";
    add("unlogged", "warn", `Tienes ${plural(unlogged.length, "día sin registrar", "días sin registrar")}: ${shown}${rest}.`);
  }

  function phaseLate(ctx, add) {
    const { metrics } = ctx.schedule;
    const phase = currentPhase(ctx);
    if (phase.slipDays > 0) {
      const extra = metrics.delayDays >= 7 ? "<br>Perdiste una semana completa: la fecha se corre." : "";
      add(`late-${phase.id}`, "warn", `La Fase ${phase.id} termina el ${fmtShort(phase.projectedEnd)} en vez del ${fmtShort(phase.end)}.${extra}`);
    }
  }

  function monthlyReview(ctx, add) {
    const { today } = ctx;
    const nextMonthDay = Engine.addDays(today, 7);
    const isLastSunday = Engine.weekday(today) === 0 && nextMonthDay.slice(5, 7) !== today.slice(5, 7);
    if (isLastSunday && !ctx.state.reviews.some(r => r.date === today)) {
      add("monthly", "info", `Hoy toca la revisión mensual. <a href="#notas">Escríbela en Notas</a>.`);
    }
  }

  function backup(ctx, add) {
    const { lastExport } = ctx.state.settings;
    const hasData = Object.keys(ctx.state.log).length > 0;
    if (hasData && (!lastExport || Engine.diffDays(ctx.today, lastExport.slice(0, 10)) > BACKUP_DAYS)) {
      add("backup", "info", `${lastExport ? `Tu último respaldo fue el ${fmtShort(lastExport.slice(0, 10))}` : "Aún no has exportado un respaldo"}. Tu progreso solo vive en este navegador. <a href="#datos">Exportar</a>.`);
    }
  }

  function failedTests(ctx, add) {
    for (const entry of ctx.tests.filter(isFailedTest)) {
      if (hasTestRepeat(ctx, entry.key)) continue;
      add(`fail-${entry.key}`, "warn", `Reprobaste «${esc(entry.test.label)}» y no hay repaso programado. ${dayLink(entry.slot.date, "Ver el día")}.`);
    }
  }

  function overdueStar(ctx, add) {
    const overdue = PLAN.star.filter(s => s.due < ctx.today && !STAR_DONE.includes(ctx.state.star[s.id]));
    if (overdue.length) {
      add("star", "warn", `${plural(overdue.length, "historia STAR vencida", "historias STAR vencidas")}: ${overdue.map(s => esc(s.title)).join("; ")}. <a href="#entrevistas">Ver</a>.`);
    }
  }

  function efsetDue(ctx, add) {
    PLAN.efset.forEach((date, i) => {
      if (date <= ctx.today && ctx.state.efset.length <= i) {
        add(`ef-${date}`, "warn", `El EF SET del ${fmtShort(date)} ya llegó y no tiene resultado. <a href="#entrevistas">Registrarlo</a>.`);
      }
    });
  }

  function offerDeadline(ctx, add) {
    const phase3 = PLAN.phases.find(p => p.id === 3);
    if (ctx.today < phase3.start) return;
    const days = Engine.diffDays(PLAN.offerDeadline, ctx.today);
    add("offer", days < 30 ? "warn" : "info", days >= 0
      ? `Faltan ${plural(days, "día", "días")} para la fecha límite de oferta (${fmtShort(PLAN.offerDeadline)}).`
      : `La fecha límite de oferta (${fmtShort(PLAN.offerDeadline)}) pasó hace ${plural(-days, "día", "días")}.`);
  }

  registerAlerts(unloggedDays, phaseLate, monthlyReview, backup, failedTests, overdueStar, efsetDue, offerDeadline);
})();
