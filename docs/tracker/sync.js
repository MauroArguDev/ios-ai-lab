(() => {
  "use strict";

  const { STORAGE_KEY, loadState, replaceState, clearUndo, render, toast, onStart } = Tracker;

  function onExternalChange(event) {
    if (event.key !== STORAGE_KEY) return;
    replaceState(loadState().loaded);
    clearUndo();
    render();
    toast("Se cargaron los cambios hechos en otra pestaña.");
  }

  onStart(() => window.addEventListener("storage", onExternalChange));
})();
