const Engine = (() => {
  "use strict";

  const DAY_MS = 86400000;
  const DEFAULT_HOURS = { done: 2, minimum: 0.5 };
  const WEEKLY_TARGET_HOURS = 14;
  const MAX_DAYS = 3000;

  function toDayNumber(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return Date.UTC(y, m - 1, d) / DAY_MS;
  }

  function fromDayNumber(n) {
    return new Date(n * DAY_MS).toISOString().slice(0, 10);
  }

  const addDays = (iso, days) => fromDayNumber(toDayNumber(iso) + days);
  const diffDays = (a, b) => toDayNumber(a) - toDayNumber(b);
  const weekday = iso => new Date(toDayNumber(iso) * DAY_MS).getUTCDay();
  const startOfWeek = iso => addDays(iso, -((weekday(iso) + 6) % 7));

  function todayISO(now = new Date()) {
    const pad = n => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }

  function emptyState() {
    return {
      version: 1,
      log: {},
      events: [],
      testResults: {},
      topics: {},
      neetcode: [],
      star: {},
      efset: [],
      ideas: [],
      reviews: [],
      blog: [],
      settings: { salaryTarget: "", lastExport: null }
    };
  }

  function expandPlan(plan) {
    const topicsById = new Map(plan.topics.map(t => [t.id, t]));
    const sessions = plan.days.map(day => ({ ...day, id: `s-${day.date}`, baseDate: day.date }));

    for (const week of plan.weeks) {
      const topic = topicsById.get(week.topic);
      plan.weekTemplate.forEach((step, offset) => {
        const date = addDays(week.start, offset);
        const session = {
          id: `s-${date}`, baseDate: date, week: week.week, phase: week.phase, topic: week.topic, kind: step.kind,
          title: step.kind === "study" ? `${topic.title}: ${step.step}` : step.step,
          tasks: step.tasks.map(t => t.replace("{deliverable}", week.deliverable))
        };
        if (step.kind === "test") {
          session.tests = week.tests;
          session.title = week.tests.map(t => t.label).join(" + ");
        }
        sessions.push(session);
      });
    }
    return sessions;
  }

  function makeRepeat(source, id) {
    return {
      ...source, id, repeatOf: source.id, kind: "study", tests: undefined,
      title: `Repaso: ${source.title}`,
      tasks: ["Volver a la referencia en la parte que no quedó clara", "Rehacer el ejercicio sin mirar la solución", "Explicarlo en voz alta en inglés"]
    };
  }

  function makeTopicRepeat(topic, phase, id) {
    return {
      id, repeatOf: topic.id, baseDate: null, week: topic.weeks, phase, topic: topic.id, kind: "study",
      title: `Repetir tema: ${topic.title}`,
      tasks: ["Volver a la referencia del tema", `Rehacer la práctica: ${topic.how}`, "Explicarlo en voz alta en inglés"]
    };
  }

  function buildQueue(sessions, events) {
    const queue = sessions.slice();
    const skipped = [];
    for (const event of events) {
      if (event.type === "repeat") {
        const anchor = queue.findIndex(s => s.id === (event.beforeId ?? event.afterId));
        const index = anchor === -1 ? queue.length : event.beforeId ? anchor : anchor + 1;
        queue.splice(index, 0, event.session);
      } else if (event.type === "skip") {
        const index = queue.findIndex(s => s.id === event.sessionId);
        if (index !== -1) skipped.push(...queue.splice(index, 1));
      }
    }
    return { queue, skipped };
  }

  function blockedDates(plan, events) {
    const blocked = new Map(plan.restDays.map(r => [r.date, r.reason]));
    for (const event of events) {
      if (event.type !== "block") continue;
      for (let d = event.from; d <= event.to; d = addDays(d, 1)) blocked.set(d, event.reason);
    }
    return blocked;
  }

  function takeById(pending, id) {
    const index = pending.findIndex(s => s.id === id);
    return index === -1 ? null : pending.splice(index, 1)[0];
  }

  function computeSchedule(plan, state, today = todayISO()) {
    const base = expandPlan(plan);
    const { queue, skipped } = buildQueue(base, state.events);
    const allById = new Map([...base, ...queue].map(s => [s.id, s]));
    const blocked = blockedDates(plan, state.events);
    const pending = queue.slice();
    const slots = [];

    for (let date = plan.startDate, i = 0; pending.length && i < MAX_DAYS; date = addDays(date, 1), i++) {
      const entry = state.log[date];
      const slot = { date, entry, session: null, status: "planned" };

      if (entry?.status === "done") {
        slot.session = takeById(pending, entry.sessionId) ?? allById.get(entry.sessionId) ?? pending.shift();
        if (entry.extra) slot.extra = takeById(pending, entry.extra.sessionId) ?? allById.get(entry.extra.sessionId) ?? pending.shift();
        slot.status = "done";
      } else if (entry?.status === "missed" || entry?.status === "minimum") {
        slot.status = entry.status;
      } else if (blocked.has(date)) {
        slot.status = "blocked";
        slot.blockReason = blocked.get(date);
      } else {
        slot.session = pending.shift();
        slot.status = date < today ? "unlogged" : date === today ? "today" : "planned";
      }
      slots.push(slot);
    }

    return { slots, skipped, sessions: [...allById.values()], metrics: computeMetrics(plan, state, slots, today) };
  }

  const sessionsOf = slot => [slot.session, slot.extra].filter(Boolean);

  function nextExtraSession(schedule, date) {
    return schedule.slots.find(s => s.date > date && s.session && s.status !== "done")?.session ?? null;
  }

  function computeMetrics(plan, state, slots, today) {
    const withSession = slots.filter(s => s.session);
    const placed = slots.flatMap(slot => sessionsOf(slot).map(session => ({ slot, session })));
    const done = placed.filter(p => p.slot.status === "done");
    const next = withSession.find(s => s.date >= today && s.status !== "done" && !s.session.repeatOf);
    const delayDays = next ? diffDays(next.date, next.session.baseDate) : 0;

    const phases = plan.phases.map(phase => {
      const last = placed.filter(p => p.session.phase === phase.id).at(-1);
      const projectedEnd = last ? last.slot.date : phase.end;
      return { ...phase, projectedEnd, slipDays: diffDays(projectedEnd, phase.end) };
    });

    const monday = startOfWeek(today);
    const weekHours = Object.entries(state.log)
      .filter(([date]) => date >= monday && date <= addDays(monday, 6))
      .reduce((sum, [, entry]) => sum + hoursOf(entry), 0);

    return {
      delayDays,
      doneCount: done.length,
      totalCount: placed.length,
      progress: placed.length ? done.length / placed.length : 0,
      unlogged: slots.filter(s => s.status === "unlogged").map(s => s.date),
      streak: computeStreak(slots, today),
      weekHours,
      weekTarget: WEEKLY_TARGET_HOURS,
      phases,
      todaySlot: slots.find(s => s.date === today) ?? null,
      nextSlot: next ?? null
    };
  }

  function hoursOf(entry) {
    const extra = entry.extra ? entry.extra.hours ?? DEFAULT_HOURS.done : 0;
    return (entry.hours ?? DEFAULT_HOURS[entry.status] ?? 0) + extra;
  }

  function computeStreak(slots, today) {
    const byDate = new Map(slots.map(s => [s.date, s]));
    let date = byDate.get(today)?.entry ? today : addDays(today, -1);
    let streak = 0;
    for (let slot = byDate.get(date); slot; slot = byDate.get(date = addDays(date, -1))) {
      if (slot.status === "done" || slot.status === "minimum") streak++;
      else if (slot.status !== "blocked") break;
    }
    return streak;
  }

  function nextDayPlacement(schedule, today) {
    const todaySession = schedule.slots.find(s => s.date === today)?.session;
    if (todaySession) return { afterId: todaySession.id };
    const next = schedule.slots.find(s => s.date > today && s.session);
    return next ? { beforeId: next.session.id } : {};
  }

  function passMarkOf(plan, test) {
    return test.passMark ?? plan.testTypes[test.type].passMark;
  }

  function testOutcome(plan, test, result) {
    if (!result) return null;
    const scale = plan.testTypes[test.type].scale;
    if (scale === "checklist") {
      const criteria = plan.phases.find(p => p.id === test.phase).gate;
      const passed = criteria.every((_, i) => result.checks?.[i]);
      return { score: null, passed };
    }
    const score = scale === "rubric"
      ? Math.round((result.rubric.reduce((a, b) => a + b, 0) / result.rubric.length) * 10) / 10
      : result.score;
    return { score, passed: score >= passMarkOf(plan, test) };
  }

  function listTests(plan, schedule, state) {
    return schedule.slots.flatMap(slot => sessionsOf(slot)
      .filter(session => session.tests)
      .flatMap(session => session.tests.map((test, index) => {
        const key = `${session.id}#${index}`;
        const result = state.testResults[key] ?? null;
        return { key, date: result?.date ?? slot.date, slot, session, test, result, outcome: testOutcome(plan, test, result) };
      })));
  }

  return {
    toDayNumber, fromDayNumber, addDays, diffDays, weekday, startOfWeek, todayISO,
    emptyState, expandPlan, makeRepeat, makeTopicRepeat, buildQueue, sessionsOf,
    computeSchedule, nextDayPlacement, nextExtraSession, testOutcome, passMarkOf, listTests, hoursOf
  };
})();

if (typeof module !== "undefined") module.exports = Engine;
