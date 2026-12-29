import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(cleanup);

// jsdom has no modal dialogs and no popovers. These do the parts of them the components use.
HTMLDialogElement.prototype.showModal = function showModal() {
  this.open = true;
};
HTMLDialogElement.prototype.close = function close() {
  if (!this.open) return;
  this.open = false;
  queueMicrotask(() => this.dispatchEvent(new Event("close")));
};

const openPopover = document.createElement("style");
openPopover.textContent = '[popover][data-state="open"] { display: block !important; }';
document.head.append(openPopover);

function setPopover(popover: HTMLElement, newState: "open" | "closed") {
  popover.dataset.state = newState;
  popover.dispatchEvent(Object.assign(new Event("toggle"), { newState }));
}
HTMLElement.prototype.showPopover = function showPopover() {
  setPopover(this, "open");
};
HTMLElement.prototype.hidePopover = function hidePopover() {
  setPopover(this, "closed");
  document.querySelector<HTMLElement>(`[popovertarget="${this.id}"]`)?.focus();
};
document.addEventListener("click", ({ target }) => {
  const id = target instanceof Element && target.getAttribute("popovertarget");
  if (id) document.getElementById(id)?.showPopover();
});
