(() => {
  "use strict";

  const {
    esc, fmtShort, hasValidShape, replaceState, context, update, render, persist, toast, registerView, registerActions
  } = Tracker;

  const renderData = ctx => `
    <div class="view-head"><h1>Datos</h1></div>
    <section class="card">
      <h2>Respaldo</h2>
      <p>Tu progreso vive solo en este navegador (localStorage). Si borras los datos del sitio o cambias de equipo, se pierde: exportar es tu respaldo.</p>
      <p class="muted">${ctx.state.settings.lastExport ? `Último respaldo: ${esc(fmtShort(ctx.state.settings.lastExport.slice(0, 10)))}.` : "Aún no has exportado."} El archivo incluye tu objetivo salarial.</p>
      <div class="actions">
        <button type="button" class="btn btn-primary" data-action="export">Exportar JSON</button>
        <label class="btn file-btn">Importar JSON <input type="file" accept="application/json,.json" data-action="import-file"></label>
      </div>
    </section>
    <section class="card">
      <h2>Ajustes privados</h2>
      <label>Objetivo salarial <input type="text" data-action="salary" maxlength="60" value="${esc(ctx.state.settings.salaryTarget)}"></label>
      <p class="hint">Solo se guarda en este navegador; no se sube al repo.</p>
    </section>
    <section class="card card-danger">
      <h2>Borrar todo</h2>
      <p class="muted">Elimina todo el progreso de este navegador. Puedes deshacerlo con «Deshacer» mientras no cierres la página.</p>
      <form class="inline-form" data-action="reset-data">
        <label>Escribe BORRAR para confirmar <input type="text" name="confirm" autocomplete="off" required></label>
        <button type="submit" class="btn btn-danger">Borrar todo</button>
      </form>
    </section>`;

  function resetData(form) {
    if (new FormData(form).get("confirm") !== "BORRAR") { toast("Escribe BORRAR en mayúsculas para confirmar.", "error"); return; }
    update(() => replaceState(Engine.emptyState()), "Todos los datos se borraron.");
  }

  function exportData() {
    const ctx = context();
    const { state } = ctx;
    state.settings.lastExport = ctx.today;
    persist();
    render();
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `ios-ai-lab-progreso-${ctx.today}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    toast("Respaldo exportado.");
  }

  async function importFile(input) {
    const [file] = input.files;
    input.value = "";
    if (!file) return;
    let parsed;
    try {
      parsed = JSON.parse(await file.text());
    } catch {
      toast("El archivo no es un JSON válido.", "error");
      return;
    }
    if (!hasValidShape(parsed)) { toast("El archivo no tiene el formato del tracker (version 1).", "error"); return; }
    if (!confirm("Esto reemplaza todo tu progreso actual con el del archivo. Puedes deshacerlo con «Deshacer». ¿Continuar?")) return;
    update(() => replaceState(parsed), "Datos importados.");
  }

  registerView({ id: "datos", label: "Datos", order: 7, render: renderData });

  registerActions({
    click: { "export": exportData },
    submit: { "reset-data": resetData },
    change: {
      "salary": el => update(s => { s.settings.salaryTarget = el.value.trim(); }, "Objetivo guardado."),
      "import-file": importFile
    }
  });
})();
