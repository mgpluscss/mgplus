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
