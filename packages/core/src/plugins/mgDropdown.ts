import {
  closestElement,
  createListenerGroup,
  queryAll,
  type ListenerGroup,
} from "./listenerGroup";

let dropdownListeners: ListenerGroup | null = null;
const DROPDOWN_DETAILS_SELECTOR = "details.mg-dropdown";

function closeOtherDropdowns(active: HTMLDetailsElement) {
  queryAll<HTMLDetailsElement>(document, `${DROPDOWN_DETAILS_SELECTOR}[open]`).forEach(
    (other) => {
      if (other !== active) {
        other.removeAttribute("open");
      }
    }
  );
}

/**
 * Enhances `<details class="mg-dropdown">` elements with Escape-to-close,
 * mutual exclusivity across open dropdowns, and fallback toggle support for
 * legacy browsers lacking native `<details>`.
 */
export function registerDropdowns() {
  if (typeof document === "undefined") return;

  unregisterDropdowns();
  dropdownListeners = createListenerGroup();

  const nativeDetailsSupported =
    typeof HTMLDetailsElement !== "undefined" &&
    "open" in document.createElement("details");

  dropdownListeners.add(
    document,
    "toggle",
    (event: Event) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.matches(DROPDOWN_DETAILS_SELECTOR) &&
        target.hasAttribute("open")
      ) {
        closeOtherDropdowns(target as HTMLDetailsElement);
      }
    },
    true
  );

  if (!nativeDetailsSupported) {
    dropdownListeners.add(document, "click", (event: MouseEvent) => {
      const summary = closestElement(
        event.target,
        `${DROPDOWN_DETAILS_SELECTOR} > summary`
      );
      if (summary && summary.parentElement) {
        event.preventDefault();
        const details = summary.parentElement as HTMLDetailsElement;
        if (details.hasAttribute("open")) {
          details.removeAttribute("open");
        } else {
          closeOtherDropdowns(details);
          details.setAttribute("open", "");
        }
        return;
      }

      const target = event.target as Node | null;
      queryAll<HTMLDetailsElement>(
        document,
        `${DROPDOWN_DETAILS_SELECTOR}[open]`
      ).forEach((dd) => {
        if (!target || !dd.contains(target)) {
          dd.removeAttribute("open");
        }
      });
    });
  }

  dropdownListeners.add(document, "keydown", (event: KeyboardEvent) => {
    if (event.key === "Escape" || event.key === "Esc") {
      queryAll<HTMLDetailsElement>(
        document,
        `${DROPDOWN_DETAILS_SELECTOR}[open]`
      ).forEach((dd) => {
        dd.removeAttribute("open");
      });
    }
  });
}

export function unregisterDropdowns() {
  if (dropdownListeners) {
    dropdownListeners.clear();
    dropdownListeners = null;
  }
}
