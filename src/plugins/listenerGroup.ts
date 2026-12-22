export interface ListenerGroup {
  add: <K extends keyof DocumentEventMap>(
    target: EventTarget,
    type: K | string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ) => void;
  clear: () => void;
}

/**
 * Lightweight event listener registry compatible with pre-AbortController browsers
 * (e.g. Firefox < 57, Chrome < 66, Safari < 12.1).
 */
export function createListenerGroup(): ListenerGroup {
  const cleanups: Array<() => void> = [];

  return {
    add(target, type, listener, options) {
      target.addEventListener(type, listener, options);
      cleanups.push(() => {
        target.removeEventListener(type, listener, options);
      });
    },
    clear() {
      while (cleanups.length > 0) {
        cleanups.pop()?.();
      }
    },
  };
}
