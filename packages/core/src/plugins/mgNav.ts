import { createListenerGroup, queryAll, type ListenerGroup } from "./listenerGroup";

let navListeners: ListenerGroup | null = null;

export function registerNavs() {
  if (typeof document === "undefined") return;

  unregisterNavs();
  navListeners = createListenerGroup();

  queryAll(document, "[data-toggle~=nav]").forEach(setupNav);

  function setupNav(nav: HTMLElement) {
    if (nav.dataset.mgNavInitialized === "true") return;
    nav.dataset.mgNavInitialized = "true";

    const listItems = queryAll(nav, "li");
    const items = listItems.length > 0 ? listItems : queryAll(nav, "a");

    items.forEach((item) => {
      if (
        item.classList.contains("active") ||
        item.getAttribute("data-active") === "true" ||
        item.getAttribute("aria-current") === "page"
      ) {
        item.setAttribute("data-active", "true");
        item.classList.add("active");
      }
    });

    navListeners?.add(nav, "click", (e: MouseEvent) => {
      const target = e.target;
      if (!(target instanceof Element) || typeof target.closest !== "function") return;

      const matched = target.closest(listItems.length > 0 ? "li" : "a");
      if (!matched || !nav.contains(matched)) return;

      if (matched.getAttribute("data-active") !== "true") {
        items.forEach((item) => {
          item.classList.remove("active");
          item.setAttribute("data-active", "false");
        });

        matched.classList.add("active");
        matched.setAttribute("data-active", "true");
      }
    });
  }
}

export function unregisterNavs() {
  if (navListeners) {
    navListeners.clear();
    navListeners = null;
  }
  if (typeof document !== "undefined") {
    queryAll(document, "[data-toggle~=nav]").forEach((el) => {
      delete el.dataset.mgNavInitialized;
    });
  }
}
