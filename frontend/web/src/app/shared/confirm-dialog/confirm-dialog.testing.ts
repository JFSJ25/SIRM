// Solo para pruebas: jsdom todavía no abre ni cierra <dialog>
export function enableDialogs(): void {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
}
