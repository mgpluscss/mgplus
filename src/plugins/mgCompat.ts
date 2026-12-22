import { registerCollapses } from "./mgCollapse";
import { registerDropdowns } from "./mgDropdown";
import { registerModals } from "./mgModal";
import { registerNavs } from "./mgNav";
import { registerTabs } from "./mgTabs";
import { registerDarkMode } from "./mgDarkMode";

export type BrowserEngine = "chromium" | "gecko" | "webkit" | "unknown";

export interface BrowserInfo {
  name: string;
  engine: BrowserEngine;
  version: number | null;
}

export interface BrowserSupport {
  /** Native HTML5 <dialog> and showModal() support */
  dialog: boolean;
  /** Native HTML5 Popover API support */
  popover: boolean;
  /** CSS :has() selector support */
  cssHas: boolean;
  /** Native HTML5 <details> and <summary> support */
  details: boolean;
  /** CSS light-dark() color function support */
  lightDark: boolean;
  /** CSS Cascade Layers (@layer) support */
  cascadeLayers: boolean;
}

export interface CompatOptions {
  /** If true, automatically install DOM/CSS polyfills and fallbacks for missing features. Defaults to true. */
  polyfills?: boolean;
  /** Force specific plugins to load even if browser natively supports the feature. */
  forcePlugins?: string[];
  /** Optional base URL to load standalone plugin script files if not bundled. */
  baseUrl?: string;
  /** Optional callback invoked with the detection results */
  onCheck?: (support: BrowserSupport, missing: (keyof BrowserSupport)[]) => void;
  /** If true, suppresses console logging when compat mode is enabled. Defaults to false. */
  silent?: boolean;
}

export interface CompatResult {
  browser: BrowserInfo;
  support: BrowserSupport;
  missingFeatures: (keyof BrowserSupport)[];
  loadedPlugins: string[];
}

/**
 * Minimum engine versions known to ship stable native support for each feature.
 * Used alongside runtime feature probes in hybrid detection.
 */
const MIN_ENGINE_VERSIONS: Record<
  keyof BrowserSupport,
  Record<Exclude<BrowserEngine, "unknown">, number>
> = {
  dialog: { chromium: 37, gecko: 98, webkit: 15.4 },
  popover: { chromium: 114, gecko: 125, webkit: 17 },
  cssHas: { chromium: 105, gecko: 121, webkit: 15.4 },
  details: { chromium: 12, gecko: 49, webkit: 6 },
  lightDark: { chromium: 123, gecko: 120, webkit: 17.5 },
  cascadeLayers: { chromium: 99, gecko: 97, webkit: 15.4 },
};

const MIN_EXCLUSIVE_DETAILS_VERSIONS: Record<Exclude<BrowserEngine, "unknown">, number> = {
  chromium: 120,
  gecko: 130,
  webkit: 17.2,
};

function parseVersionNumber(majorStr: string | undefined, minorStr?: string): number | null {
  if (!majorStr) return null;
  const major = Number(majorStr);
  if (Number.isNaN(major)) return null;
  if (!minorStr) return major;
  const minor = Number(minorStr);
  if (Number.isNaN(minor) || minor === 0) return major;
  return Number(`${major}.${minor}`);
}

function meetsMinVersion(browser: BrowserInfo, feature: keyof BrowserSupport): boolean {
  if (browser.engine === "unknown" || browser.version === null) return true;
  return browser.version >= MIN_ENGINE_VERSIONS[feature][browser.engine];
}

function supportsExclusiveDetails(browser: BrowserInfo): boolean {
  if (typeof HTMLDetailsElement === "undefined" || !("name" in HTMLDetailsElement.prototype)) {
    return false;
  }
  if (browser.engine === "unknown" || browser.version === null) return true;
  return browser.version >= MIN_EXCLUSIVE_DETAILS_VERSIONS[browser.engine];
}

let cachedUa: string | null = null;
let cachedBrowser: BrowserInfo | null = null;

/**
 * Detects browser name, rendering engine, and version using User-Agent Client Hints
 * with a User-Agent string fallback. Unknown browsers return engine "unknown"
 * so compat mode falls back purely to runtime feature probes.
 */
export function detectBrowser(userAgentOverride?: string): BrowserInfo {
  if (typeof navigator === "undefined" && !userAgentOverride) {
    return { name: "unknown", engine: "unknown", version: null };
  }

  const ua = userAgentOverride ?? (typeof navigator !== "undefined" ? navigator.userAgent || "" : "");
  if (!userAgentOverride && cachedBrowser && cachedUa === ua) {
    return cachedBrowser;
  }

  const cacheAndReturn = (info: BrowserInfo): BrowserInfo => {
    if (!userAgentOverride) {
      cachedUa = ua;
      cachedBrowser = info;
    }
    return info;
  };

  // 1. iOS browsers (Safari, CriOS, FxiOS, EdgiOS, OPiOS) all run on Apple WebKit
  if (/iP(?:hone|ad|od)/.test(ua)) {
    const versionMatch = ua.match(/Version\/(\d+)(?:\.(\d+))?/) || ua.match(/OS (\d+)[_.](\d+)/);
    return cacheAndReturn({
      name: "safari",
      engine: "webkit",
      version: versionMatch ? parseVersionNumber(versionMatch[1], versionMatch[2]) : null,
    });
  }

  // 2. Firefox (Gecko)
  const firefoxMatch = ua.match(/Firefox\/(\d+)(?:\.(\d+))?/);
  if (firefoxMatch) {
    return cacheAndReturn({
      name: "firefox",
      engine: "gecko",
      version: parseVersionNumber(firefoxMatch[1], firefoxMatch[2]),
    });
  }

  // 3. Desktop Safari (WebKit) — must exclude Chromium-based UAs that include "Safari/"
  const isChromiumUa = /(?:Chrome|Chromium|CriOS|Edg|OPR|SamsungBrowser)\//.test(ua);
  if (!isChromiumUa && /Safari\//.test(ua)) {
    const safariMatch = ua.match(/Version\/(\d+)(?:\.(\d+))?/);
    return cacheAndReturn({
      name: "safari",
      engine: "webkit",
      version: safariMatch ? parseVersionNumber(safariMatch[1], safariMatch[2]) : null,
    });
  }

  // 4. Chromium-based browsers — prefer UA-CH brands when UA wasn't explicitly overridden
  if (!userAgentOverride && typeof navigator !== "undefined") {
    const uaData = (navigator as Navigator & {
      userAgentData?: { brands?: Array<{ brand: string; version: string }> };
    }).userAgentData;
    if (uaData?.brands?.length) {
      const edgeBrand = uaData.brands.find((b) => /Microsoft Edge/i.test(b.brand));
      const operaBrand = uaData.brands.find((b) => /Opera/i.test(b.brand));
      const chromeBrand = uaData.brands.find((b) => /Google Chrome|Chromium/i.test(b.brand));
      const matched = edgeBrand || operaBrand || chromeBrand;
      if (matched) {
        const version = parseVersionNumber(matched.version);
        if (version !== null) {
          const name = edgeBrand ? "edge" : operaBrand ? "opera" : "chrome";
          return cacheAndReturn({ name, engine: "chromium", version });
        }
      }
    }
  }

  // 5. Chromium UA string fallback (Edge, Opera, Chrome, Chromium, Android WebView)
  const edgeMatch = ua.match(/EdgA?\/(\d+)(?:\.(\d+))?/);
  if (edgeMatch) {
    return cacheAndReturn({
      name: "edge",
      engine: "chromium",
      version: parseVersionNumber(edgeMatch[1], edgeMatch[2]),
    });
  }

  const operaMatch = ua.match(/OPR\/(\d+)(?:\.(\d+))?/);
  if (operaMatch) {
    const chromeMatch = ua.match(/Chrome\/(\d+)(?:\.(\d+))?/);
    return cacheAndReturn({
      name: "opera",
      engine: "chromium",
      version: chromeMatch
        ? parseVersionNumber(chromeMatch[1], chromeMatch[2])
        : parseVersionNumber(operaMatch[1], operaMatch[2]),
    });
  }

  const chromeMatch = ua.match(/(?:Chrome|Chromium)\/(\d+)(?:\.(\d+))?/);
  if (chromeMatch) {
    return cacheAndReturn({
      name: "chrome",
      engine: "chromium",
      version: parseVersionNumber(chromeMatch[1], chromeMatch[2]),
    });
  }

  return cacheAndReturn({ name: "unknown", engine: "unknown", version: null });
}

let isCompatInitialized = false;
const compatCleanups: Array<() => void> = [];
const patchedDialogs = typeof WeakSet !== "undefined" ? new WeakSet<HTMLElement>() : null;

function closestEl<T extends Element = HTMLElement>(target: EventTarget | null, selector: string): T | null {
  if (!target || typeof (target as Element).nodeType !== "number") return null;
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

function escapeAttrValue(val: string): string {
  if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
    return CSS.escape(val);
  }
  return val.replace(/["\\]/g, "\\$&");
}

/**
 * Tears down all event listeners, temporary stylesheets, and transient attributes
 * installed by registerCompat().
 */
export function unregisterCompat(): void {
  while (compatCleanups.length > 0) {
    const cleanup = compatCleanups.pop();
    cleanup?.();
  }
  isCompatInitialized = false;
}

/**
 * Returns whether the compatibility layer has already been initialized.
 */
export function isCompatActive(): boolean {
  return isCompatInitialized;
}

/**
 * Checks the current browser's support for modern HTML5 and CSS features required by MgPlus.
 * Uses hybrid detection: runtime feature probes combined with per-feature engine version floors.
 */
export function checkBrowserSupport(browserOverride?: BrowserInfo): BrowserSupport {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return {
      dialog: true,
      popover: true,
      cssHas: true,
      details: true,
      lightDark: true,
      cascadeLayers: true,
    };
  }

  const browser = browserOverride ?? detectBrowser();

  // 1. Native <dialog> and showModal()
  const dialog =
    typeof window.HTMLDialogElement !== "undefined" &&
    typeof HTMLDialogElement.prototype.showModal === "function" &&
    meetsMinVersion(browser, "dialog");

  // 2. Native Popover API
  const popover =
    typeof HTMLElement !== "undefined" &&
    "popover" in HTMLElement.prototype &&
    typeof (HTMLElement.prototype as { showPopover?: () => void }).showPopover === "function" &&
    meetsMinVersion(browser, "popover");

  // 3. CSS :has() selector
  let cssHas: boolean;
  try {
    cssHas =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      (CSS.supports("selector(:has(*))") || CSS.supports("selector(:has(a))")) &&
      meetsMinVersion(browser, "cssHas");
  } catch {
    cssHas = false;
  }

  // 4. Native <details> disclosure element
  const detailsEl = document.createElement("details");
  const details =
    "open" in detailsEl &&
    typeof detailsEl.open === "boolean" &&
    meetsMinVersion(browser, "details");

  // 5. CSS light-dark() color function
  let lightDark: boolean;
  try {
    lightDark =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("color", "light-dark(#000, #fff)") &&
      meetsMinVersion(browser, "lightDark");
  } catch {
    lightDark = false;
  }

  // 6. CSS Cascade Layers (@layer)
  const cascadeLayers =
    (typeof (window as unknown as { CSSLayerBlockRule?: unknown }).CSSLayerBlockRule !== "undefined" ||
      typeof (window as unknown as { CSSLayerStatementRule?: unknown }).CSSLayerStatementRule !== "undefined") &&
    meetsMinVersion(browser, "cascadeLayers");

  return {
    dialog,
    popover,
    cssHas,
    details,
    lightDark,
    cascadeLayers,
  };
}

/**
 * Returns a list of feature keys that are unsupported in the current browser.
 */
export function getMissingFeatures(support?: BrowserSupport): (keyof BrowserSupport)[] {
  const s = support || checkBrowserSupport();
  const missing: (keyof BrowserSupport)[] = [];

  if (!s.dialog) missing.push("dialog");
  if (!s.popover) missing.push("popover");
  if (!s.cssHas) missing.push("cssHas");
  if (!s.details) missing.push("details");
  if (!s.lightDark) missing.push("lightDark");
  if (!s.cascadeLayers) missing.push("cascadeLayers");

  return missing;
}

/**
 * Shims HTMLDialogElement methods and backdrop for older browsers using
 * WeakSet tracking and delegated form[method="dialog"] handling.
 */
function polyfillDialog(): void {
  if (typeof document === "undefined") return;

  const removeBackdrop = () => {
    document.querySelector(".mg-dialog-backdrop")?.remove();
  };

  const patchDialog = (dialog: HTMLElement) => {
    if (patchedDialogs?.has(dialog)) return;
    patchedDialogs?.add(dialog);

    const anyDialog = dialog as unknown as {
      showModal?: () => void;
      close?: () => void;
      open?: boolean;
    };

    const prevZIndex = dialog.style.zIndex;
    const cleanupDialogState = () => {
      removeBackdrop();
      if (dialog.style.zIndex === "9999") {
        dialog.style.zIndex = prevZIndex;
      }
    };

    if (typeof anyDialog.showModal !== "function") {
      anyDialog.showModal = function () {
        dialog.setAttribute("open", "");
        let backdrop = document.querySelector(".mg-dialog-backdrop");
        if (!backdrop) {
          backdrop = document.createElement("div");
          backdrop.className = "mg-dialog-backdrop";
          backdrop.setAttribute(
            "style",
            "position: fixed; top: 0; right: 0; bottom: 0; left: 0; background: rgba(0, 0, 0, 0.4); overscroll-behavior: contain; touch-action: none; z-index: 9998;"
          );
          backdrop.addEventListener("click", () => {
            if (typeof anyDialog.close === "function") {
              anyDialog.close();
            }
          });
          document.body.appendChild(backdrop);
        }
        dialog.style.zIndex = "9999";
      };
    }

    if (typeof anyDialog.close !== "function") {
      anyDialog.close = function () {
        dialog.removeAttribute("open");
        cleanupDialogState();
      };
    }

    dialog.addEventListener("close", cleanupDialogState);
  };

  document.querySelectorAll<HTMLElement>("dialog").forEach(patchDialog);

  // Lazy-patch dynamically mounted <dialog> elements before modal triggers open them
  const onModalTriggerCapture = (e: MouseEvent) => {
    const trigger = closestEl(e.target, "[data-toggle~=modal]");
    if (!trigger) return;
    const targetId = trigger.getAttribute("data-target");
    if (!targetId) return;
    const dialog = document.getElementById(targetId);
    if (dialog && dialog.tagName === "DIALOG") {
      patchDialog(dialog);
    }
  };

  // Single delegated submit handler for <form method="dialog">
  const onDialogFormSubmit = (e: Event) => {
    const form = e.target;
    if (!(form instanceof Element) || form.tagName !== "FORM" || form.getAttribute("method") !== "dialog") {
      return;
    }
    const dialog = closestEl(form, "dialog");
    if (!dialog) return;

    e.preventDefault();
    const anyDialog = dialog as unknown as { close?: () => void };
    if (typeof anyDialog.close === "function") {
      anyDialog.close();
    } else {
      dialog.removeAttribute("open");
      removeBackdrop();
    }
  };

  document.addEventListener("click", onModalTriggerCapture, true);
  document.addEventListener("submit", onDialogFormSubmit);

  compatCleanups.push(() => {
    document.removeEventListener("click", onModalTriggerCapture, true);
    document.removeEventListener("submit", onDialogFormSubmit);
    removeBackdrop();
  });
}

const POPOVER_COMPAT_STYLE_ID = "mg-compat-popover-style";

/**
 * Fallback for HTML5 Popover API attributes ([popover], [popovertarget]).
 * Uses a single lightweight stylesheet instead of mutating inline element styles,
 * and tracks open popovers in a Set for O(1) outside-click / Escape handling.
 */
function polyfillPopover(): void {
  if (typeof document === "undefined") return;

  let styleEl = document.getElementById(POPOVER_COMPAT_STYLE_ID) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = POPOVER_COMPAT_STYLE_ID;
    styleEl.textContent =
      "[popover]:not([data-open]){display:none}" +
      "[popover][data-open]{display:block;position:fixed;top:50%;left:50%;right:auto;bottom:auto;margin:0;transform:translate(-50%,-50%);z-index:999}";
    document.head.appendChild(styleEl);
  }

  const openPopovers = new Set<HTMLElement>();
  document.querySelectorAll<HTMLElement>("[popover][data-open]").forEach((el) => {
    openPopovers.add(el);
  });

  const hide = (el: HTMLElement) => {
    el.removeAttribute("data-open");
    openPopovers.delete(el);
  };

  const show = (el: HTMLElement) => {
    // Match native auto-popover behavior: close other open auto popovers first
    if (el.getAttribute("popover") !== "manual" && openPopovers.size > 0) {
      for (const openEl of Array.from(openPopovers)) {
        if (openEl !== el && openEl.getAttribute("popover") !== "manual") {
          hide(openEl);
        }
      }
    }
    el.setAttribute("data-open", "true");
    openPopovers.add(el);
  };

  const onClick = (e: MouseEvent) => {
    const trigger = closestEl(e.target, "[popovertarget]");
    if (trigger) {
      e.preventDefault();
      const targetId = trigger.getAttribute("popovertarget");
      if (!targetId) return;
      const popoverEl = document.getElementById(targetId);
      if (!popoverEl) return;

      const isOpen = openPopovers.has(popoverEl) || popoverEl.hasAttribute("data-open");
      const action = trigger.getAttribute("popovertargetaction") || "toggle";

      if (action === "toggle") {
        if (isOpen) hide(popoverEl);
        else show(popoverEl);
      } else if (action === "show") {
        show(popoverEl);
      } else if (action === "hide") {
        hide(popoverEl);
      }
      return;
    }

    // O(1) early exit when no popovers are open
    if (openPopovers.size === 0) return;

    const targetNode = e.target as Node | null;
    for (const p of Array.from(openPopovers)) {
      if (p.getAttribute("popover") !== "manual" && (!targetNode || !p.contains(targetNode))) {
        hide(p);
      }
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || openPopovers.size === 0) return;
    for (const p of Array.from(openPopovers)) {
      if (p.getAttribute("popover") !== "manual") {
        hide(p);
      }
    }
  };

  document.addEventListener("click", onClick);
  document.addEventListener("keydown", onKeyDown);

  compatCleanups.push(() => {
    document.removeEventListener("click", onClick);
    document.removeEventListener("keydown", onKeyDown);
    for (const p of Array.from(openPopovers)) {
      p.removeAttribute("data-open");
    }
    openPopovers.clear();
    document.getElementById(POPOVER_COMPAT_STYLE_ID)?.remove();
  });
}

/**
 * Fallback for zero-JS CSS :has() selectors in tabs, navigation, and choice cards.
 * Uses a single delegated change listener, direct queries, and class toggles (no inline styles).
 */
function polyfillCssHas(): void {
  if (typeof document === "undefined") return;

  // 1. Tabs fallback: sync radio checked states to direct tab items and content panels
  const syncTabs = (container: HTMLElement) => {
    const belongsToContainer = (el: Element) => closestEl(el, ".mg-tabs") === container;
    const radios = Array.from(
      container.querySelectorAll<HTMLInputElement>(".mg-tabs--radio")
    ).filter(belongsToContainer);
    if (radios.length === 0) return;

    const tabItems = Array.from(
      container.querySelectorAll<HTMLElement>(".mg-tabs > ul > li")
    ).filter(belongsToContainer);
    const tabContents = Array.from(
      container.querySelectorAll<HTMLElement>(".mg-tabs--content")
    ).filter(belongsToContainer);

    const activeIndex = radios.findIndex((r) => r.checked);
    if (activeIndex === -1) return;

    tabItems.forEach((item, i) => {
      item.classList.toggle("active", i === activeIndex);
    });
    tabContents.forEach((content, i) => {
      content.classList.toggle("active", i === activeIndex);
    });
  };

  document.querySelectorAll<HTMLElement>(".mg-tabs").forEach(syncTabs);

  // 2. Navigation fallback: single targeted query for active links instead of scanning all <li>s
  document
    .querySelectorAll<HTMLAnchorElement>('.mg-nav li > a[aria-current="page"], .mg-nav li > a.active')
    .forEach((link) => {
      link.parentElement?.classList.add("active");
    });

  // 3. Choice Cards fallback: single targeted query for checked inputs at init
  document
    .querySelectorAll<HTMLInputElement>(
      '.mg-card input[type="radio"]:checked, .mg-card input[type="checkbox"]:checked'
    )
    .forEach((input) => {
      closestEl(input, ".mg-card")?.classList.add("active");
    });

  // Single delegated change handler for both .mg-tabs--radio and .mg-card inputs
  const onChange = (e: Event) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    if (target.classList.contains("mg-tabs--radio")) {
      const tabsContainer = closestEl(target, ".mg-tabs");
      if (tabsContainer) syncTabs(tabsContainer);
      return;
    }

    if (target instanceof HTMLInputElement && (target.type === "radio" || target.type === "checkbox")) {
      const card = closestEl(target, ".mg-card");
      if (!card) return;

      if (target.type === "radio" && target.name) {
        document
          .querySelectorAll<HTMLInputElement>(
            `input[type="radio"][name="${escapeAttrValue(target.name)}"]`
          )
          .forEach((radio) => {
            closestEl(radio, ".mg-card")?.classList.toggle("active", radio.checked);
          });
      } else {
        card.classList.toggle("active", target.checked);
      }
    }
  };

  document.addEventListener("change", onChange);
  compatCleanups.push(() => {
    document.removeEventListener("change", onChange);
  });
}

/**
 * Fallback for HTML5 <details> and <summary> disclosure in legacy browsers.
 */
function polyfillDetails(): void {
  if (typeof document === "undefined") return;

  const onClick = (e: MouseEvent) => {
    const summary = closestEl(e.target, "summary");
    if (!summary) return;
    const details = closestEl<HTMLDetailsElement>(summary, "details");
    if (!details) return;

    e.preventDefault();
    const isOpen = details.hasAttribute("open");
    if (isOpen) {
      details.removeAttribute("open");
    } else {
      const groupName = details.getAttribute("name");
      if (groupName) {
        document
          .querySelectorAll(`details[name="${escapeAttrValue(groupName)}"][open]`)
          .forEach((d) => {
            d.removeAttribute("open");
          });
      }
      details.setAttribute("open", "");
    }
  };

  document.addEventListener("click", onClick);
  compatCleanups.push(() => {
    document.removeEventListener("click", onClick);
  });
}

/**
 * Non-intrusive exclusivity fallback for <details name="..."> accordions on browsers
 * that support native <details> but not the HTML5 `name` grouping attribute
 * (e.g. Safari < 17.2, Firefox < 130, Chrome < 120).
 */
function polyfillExclusiveDetails(): void {
  if (typeof document === "undefined") return;

  const onToggle = (e: Event) => {
    const details = e.target;
    if (!(details instanceof HTMLElement) || details.tagName !== "DETAILS" || !details.hasAttribute("open")) {
      return;
    }
    const groupName = details.getAttribute("name");
    if (!groupName) return;

    document
      .querySelectorAll<HTMLDetailsElement>(`details[name="${escapeAttrValue(groupName)}"][open]`)
      .forEach((d) => {
        if (d !== details) {
          d.removeAttribute("open");
        }
      });
  };

  // `toggle` does not bubble, so capture phase delegates cleanly across the document
  document.addEventListener("toggle", onToggle, true);
  compatCleanups.push(() => {
    document.removeEventListener("toggle", onToggle, true);
  });
}

/**
 * Dynamically loads an external JavaScript file into the document head.
 */
export function loadScript(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof document === "undefined") {
      resolve();
      return;
    }

    const existing = document.querySelector(`script[src="${url}"]`);
    if (existing) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = url;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load script: ${url}`));
    document.head.appendChild(script);
  });
}

/**
 * Evaluates browser capabilities and automatically registers the required fallback plugins.
 * If the browser natively supports modern CSS and HTML5 features, zero unnecessary plugins are executed.
 */
export function registerCompat(options: CompatOptions = {}): CompatResult {
  // Cleanly tear down previous compat listeners before re-initializing
  unregisterCompat();

  const browser = detectBrowser();
  const support = checkBrowserSupport(browser);
  const missing = getMissingFeatures(support);
  const loadedPlugins: string[] = [];

  const enablePolyfills = options.polyfills !== false;
  const force = options.forcePlugins?.map((p) => p.toLowerCase()) || [];

  if (options.onCheck) {
    options.onCheck(support, missing);
  }

  // 1. Dialog support (modals & drawers)
  if (!support.dialog || force.includes("modal") || force.includes("modals")) {
    if (enablePolyfills) polyfillDialog();
    registerModals();
    loadedPlugins.push("modal");
  }

  // 2. Popover support (dropdowns & tooltips)
  if (!support.popover || force.includes("dropdown") || force.includes("dropdowns")) {
    if (enablePolyfills) polyfillPopover();
    registerDropdowns();
    loadedPlugins.push("dropdown");
  }

  // 3. CSS :has() support (tabs and navs)
  if (!support.cssHas || force.includes("tabs") || force.includes("tab")) {
    if (enablePolyfills) polyfillCssHas();
    registerTabs();
    loadedPlugins.push("tabs");
  }

  if (!support.cssHas || force.includes("nav") || force.includes("navs")) {
    registerNavs();
    loadedPlugins.push("nav");
  }

  // 4. HTML <details> support (collapses & accordions)
  if (!support.details || force.includes("collapse") || force.includes("collapses")) {
    if (enablePolyfills) polyfillDetails();
    registerCollapses();
    loadedPlugins.push("collapse");
  } else if (enablePolyfills && !supportsExclusiveDetails(browser)) {
    polyfillExclusiveDetails();
  }

  // 5. CSS light-dark() support (theme & dark mode via CSS [data-theme] rules)
  if (!support.lightDark || force.includes("theme") || force.includes("darkmode")) {
    registerDarkMode();
    loadedPlugins.push("darkmode");
  }

  isCompatInitialized = true;

  if (!options.silent && typeof console !== "undefined") {
    const summary: string[] = [];
    if (browser.name !== "unknown" && browser.version !== null) {
      summary.push(`browser: ${browser.name} ${browser.version}`);
    }
    if (missing.length > 0) {
      summary.push(`missing features: ${missing.join(", ")}`);
    } else {
      summary.push("all modern features supported natively");
    }
    if (loadedPlugins.length > 0) {
      summary.push(`loaded plugins: ${loadedPlugins.join(", ")}`);
    }
    console.info(`mgplus - compat mode enabled (${summary.join("; ")})`);
  }

  return {
    browser,
    support,
    missingFeatures: missing,
    loadedPlugins,
  };
}

/**
 * Async version of registerCompat that also supports downloading external plugin scripts if configured.
 */
export async function loadRequiredPlugins(options: CompatOptions = {}): Promise<CompatResult> {
  const result = registerCompat(options);

  if (options.baseUrl && result.loadedPlugins.length > 0) {
    for (const plugin of result.loadedPlugins) {
      try {
        await loadScript(`${options.baseUrl.replace(/\/$/, "")}/mg-${plugin}.js`);
      } catch {
        // In-memory fallback is already activated
      }
    }
  }

  return result;
}

/**
 * Alias for registerCompat with automatic browser detection.
 */
export const autoCompat = registerCompat;
