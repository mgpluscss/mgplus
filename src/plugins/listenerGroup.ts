export interface ListenerGroup {
  add<K extends keyof DocumentEventMap>(
    target: Document,
    type: K,
    listener: (ev: DocumentEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions
  ): void;
  add<K extends keyof HTMLElementEventMap>(
    target: HTMLElement,
    type: K,
    listener: (ev: HTMLElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions
  ): void;
  add<K extends keyof WindowEventMap>(
    target: Window,
    type: K,
    listener: (ev: WindowEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions
  ): void;
  add(
    target: EventTarget,
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ): void;
  clear(): void;
}

/**
 * Array-converted querySelectorAll compatible with pre-Firefox-50 browsers
 * where NodeList.prototype.forEach is unavailable.
 */
export function queryAll<T extends Element = HTMLElement>(
  root: ParentNode,
  selector: string
): T[] {
  return Array.prototype.slice.call(root.querySelectorAll<T>(selector));
}

/**
 * Safe Element.closest traversal with fallback for legacy engines and non-Element targets.
 */
export function closestElement<T extends Element = HTMLElement>(
  target: EventTarget | null,
  selector: string
): T | null {
  if (!target || typeof (target as Node).nodeType !== "number") return null;
  let el: Element | null =
    (target as Node).nodeType === 1 ? (target as Element) : (target as Node).parentElement;
  if (!el) return null;
  if (typeof el.closest === "function") {
    return el.closest<T>(selector);
  }
  while (el) {
    if (typeof el.matches === "function" && el.matches(selector)) {
      return el as T;
    }
    el = el.parentElement;
  }
  return null;
}

/**
 * Lightweight event listener registry compatible with pre-AbortController browsers
 * (e.g. Firefox < 57, Chrome < 66, Safari < 12.1).
 */
export function createListenerGroup(): ListenerGroup {
  const cleanups: Array<() => void> = [];

  function add(
    target: EventTarget,
    type: string,
    listener: EventListenerOrEventListenerObject | ((ev: never) => void),
    options?: boolean | AddEventListenerOptions
  ): void {
    const fn = listener as EventListenerOrEventListenerObject;
    target.addEventListener(type, fn, options);
    cleanups.push(() => {
      target.removeEventListener(type, fn, options);
    });
  }

  return {
    add: add as ListenerGroup["add"],
    clear() {
      while (cleanups.length > 0) {
        cleanups.pop()?.();
      }
    },
  };
}
