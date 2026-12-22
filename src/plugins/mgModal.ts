import { createListenerGroup, type ListenerGroup } from "./listenerGroup";

function isDialogElement(el: unknown): el is HTMLDialogElement {
  return Boolean(el && typeof (el as Element).tagName === "string" && (el as Element).tagName === "DIALOG");
}

function isDialogOpen(dialog: HTMLDialogElement): boolean {
  return Boolean(dialog.open || dialog.hasAttribute("open"));
}

export function openModal(dialog: HTMLDialogElement) {
  if (typeof dialog.showModal === "function" && !isDialogOpen(dialog)) {
    dialog.classList.remove("mg-modal--closing");
    dialog.showModal();
  }

  const focusable = dialog.querySelector<HTMLElement>(
    "input, button, select, textarea, a[href], [tabindex]:not([tabindex='-1'])"
  );
  if (focusable) {
    focusable.focus();
  }
}

export function closeModal(dialog: HTMLDialogElement) {
  if (typeof dialog.close === "function" && isDialogOpen(dialog)) {
    if (dialog.classList.contains("mg-modal--closing")) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      dialog.close();
      return;
    }

    dialog.classList.add("mg-modal--closing");

    let closed = false;
    const finishClose = () => {
      if (closed) return;
      closed = true;
      dialog.classList.remove("mg-modal--closing");
      dialog.removeEventListener("animationend", finishClose);
      if (isDialogOpen(dialog)) {
        dialog.close();
      }
    };

    dialog.addEventListener("animationend", finishClose);

    // Safety fallback in case animationend does not fire
    setTimeout(finishClose, 300);
  }
}

let modalListeners: ListenerGroup | null = null;

export function registerModals() {
  if (typeof document === "undefined") return;

  unregisterModals();
  modalListeners = createListenerGroup();

  // Close native dialog when clicking on its backdrop
  modalListeners.add(document, "click", (e: MouseEvent) => {
    const target = e.target;
    if (
      isDialogElement(target) &&
      (target.classList.contains("mg-modal") || target.classList.contains("mg-dialog")) &&
      isDialogOpen(target)
    ) {
      const rect = target.getBoundingClientRect();
      const isInDialog =
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width;
      if (!isInDialog) {
        closeModal(target);
      }
    }
  });

  // Close on any element with data-action="close"
  modalListeners.add(document, "click", (e: MouseEvent) => {
    const target = e.target;
    if (!(target instanceof Element) || typeof target.closest !== "function") return;
    const closeBtn = target.closest<HTMLElement>("[data-action=close]");
    if (!closeBtn) return;
    const dialog = closeBtn.closest<HTMLDialogElement>("dialog.mg-modal, dialog.mg-dialog");
    if (dialog) {
      e.stopPropagation();
      closeModal(dialog);
    }
  });

  // Close on <form method="dialog"> submission with exit animation
  modalListeners.add(document, "submit", (e: SubmitEvent) => {
    const form = e.target;
    if (form instanceof HTMLFormElement && form.getAttribute("method") === "dialog") {
      const dialog = typeof form.closest === "function"
        ? form.closest<HTMLDialogElement>("dialog.mg-modal, dialog.mg-dialog")
        : null;
      if (dialog && isDialogOpen(dialog) && !dialog.classList.contains("mg-modal--closing")) {
        e.preventDefault();
        closeModal(dialog);
      }
    }
  });

  // Close on Escape key with exit animation
  modalListeners.add(document, "keydown", (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      const openDialogs = document.querySelectorAll<HTMLDialogElement>(
        "dialog.mg-modal[open], dialog.mg-dialog[open]"
      );
      const topDialog = openDialogs[openDialogs.length - 1];
      if (topDialog && !topDialog.classList.contains("mg-modal--closing")) {
        e.preventDefault();
        closeModal(topDialog);
      }
    }
  });

  document.querySelectorAll<HTMLElement>("[data-toggle~=modal]").forEach(setupModal);

  function setupModal(trigger: HTMLElement) {
    if (trigger.dataset.mgModalInitialized === "true") return;
    trigger.dataset.mgModalInitialized = "true";

    const targetId = trigger.getAttribute("data-target");
    if (!targetId) return;

    const modal = document.getElementById(targetId);
    if (!isDialogElement(modal)) return;

    modalListeners?.add(trigger, "click", (e: Event) => {
      e.preventDefault();
      openModal(modal);
    });
  }
}

export function unregisterModals() {
  if (modalListeners) {
    modalListeners.clear();
    modalListeners = null;
  }
  if (typeof document !== "undefined") {
    document.querySelectorAll<HTMLElement>("[data-toggle~=modal]").forEach((el) => {
      delete el.dataset.mgModalInitialized;
    });
  }
}
