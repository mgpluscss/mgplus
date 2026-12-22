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

function parseVersionNumber(majorStr: string, minorStr?: string): number | null {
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

  // 1. iOS browsers (Safari, CriOS, FxiOS, EdgiOS, OPiOS) all run on Apple WebKit
  if (/iP(?:hone|ad|od)/.test(ua)) {
    const versionMatch = ua.match(/Version\/(\d+)(?:\.(\d+))?/) || ua.match(/OS (\d+)[_.](\d+)/);
    return {
      name: "safari",
      engine: "webkit",
      version: versionMatch ? parseVersionNumber(versionMatch[1], versionMatch[2]) : null,
    };
  }

  // 2. Firefox (Gecko)
  const firefoxMatch = ua.match(/Firefox\/(\d+)(?:\.(\d+))?/);
  if (firefoxMatch) {
    return {
      name: "firefox",
      engine: "gecko",
      version: parseVersionNumber(firefoxMatch[1], firefoxMatch[2]),
    };
  }

  // 3. Desktop Safari (WebKit) — must exclude Chromium-based UAs that include "Safari/"
  const isChromiumUa = /(?:Chrome|Chromium|CriOS|Edg|OPR|SamsungBrowser)\//.test(ua);
  if (!isChromiumUa && /Safari\//.test(ua)) {
    const safariMatch = ua.match(/Version\/(\d+)(?:\.(\d+))?/);
    return {
      name: "safari",
      engine: "webkit",
      version: safariMatch ? parseVersionNumber(safariMatch[1], safariMatch[2]) : null,
    };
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
          return { name, engine: "chromium", version };
        }
      }
    }
  }

  // 5. Chromium UA string fallback (Edge, Opera, Chrome, Chromium, Android WebView)
  const edgeMatch = ua.match(/EdgA?\/(\d+)(?:\.(\d+))?/);
  if (edgeMatch) {
    return {
      name: "edge",
      engine: "chromium",
      version: parseVersionNumber(edgeMatch[1], edgeMatch[2]),
    };
  }

  const operaMatch = ua.match(/OPR\/(\d+)(?:\.(\d+))?/);
  if (operaMatch) {
    const chromeMatch = ua.match(/Chrome\/(\d+)(?:\.(\d+))?/);
    return {
      name: "opera",
      engine: "chromium",
      version: chromeMatch
        ? parseVersionNumber(chromeMatch[1], chromeMatch[2])
        : parseVersionNumber(operaMatch[1], operaMatch[2]),
    };
  }

  const chromeMatch = ua.match(/(?:Chrome|Chromium)\/(\d+)(?:\.(\d+))?/);
  if (chromeMatch) {
    return {
      name: "chrome",
      engine: "chromium",
      version: parseVersionNumber(chromeMatch[1], chromeMatch[2]),
    };
  }

  return { name: "unknown", engine: "unknown", version: null };
}

let isCompatInitialized = false;
let isPopoverPolyfillBound = false;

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
 * Shims HTMLDialogElement methods and backdrop for older browsers.
 */
function polyfillDialog(): void {
  if (typeof document === "undefined") return;

  const patchDialog = (dialog: HTMLElement) => {
    const anyDialog = dialog as unknown as {
      showModal?: () => void;
      close?: () => void;
      open?: boolean;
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

    const removeBackdrop = () => {
      document.querySelector(".mg-dialog-backdrop")?.remove();
    };

    if (typeof anyDialog.close !== "function") {
      anyDialog.close = function () {
        dialog.removeAttribute("open");
        removeBackdrop();
      };
    }

    dialog.addEventListener("close", removeBackdrop);
    dialog.querySelectorAll<HTMLFormElement>('form[method="dialog"]').forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (typeof anyDialog.close === "function") {
          anyDialog.close();
        } else {
          dialog.removeAttribute("open");
          removeBackdrop();
        }
      });
    });
  };

  document.querySelectorAll<HTMLElement>("dialog").forEach(patchDialog);
}

/**
 * Fallback for HTML5 Popover API attributes ([popover], [popovertarget]).
 */
function polyfillPopover(): void {
  if (typeof document === "undefined") return;

  // Ensure un-opened popovers are hidden
  document.querySelectorAll<HTMLElement>("[popover]").forEach((el) => {
    if (!el.dataset.mgPopoverCompat) {
      el.dataset.mgPopoverCompat = "true";
      if (!el.hasAttribute("data-open")) {
        el.style.display = "none";
      }
    }
  });

  const show = (el: HTMLElement) => {
    // Match native auto-popover behavior: close other open auto popovers first
    if (el.getAttribute("popover") !== "manual") {
      document.querySelectorAll<HTMLElement>("[popover][data-open]").forEach((p) => {
        if (p !== el && p.getAttribute("popover") !== "manual") {
          hide(p);
        }
      });
    }
    el.setAttribute("data-open", "true");
    el.style.display = "block";
    el.style.position = "fixed";
    el.style.top = "50%";
    el.style.left = "50%";
    el.style.right = "auto";
    el.style.bottom = "auto";
    el.style.margin = "0";
    el.style.transform = "translate(-50%, -50%)";
    el.style.zIndex = "999";
  };

  const hide = (el: HTMLElement) => {
    el.removeAttribute("data-open");
    el.style.display = "none";
  };

  if (isPopoverPolyfillBound) return;
  isPopoverPolyfillBound = true;

  document.addEventListener("click", (e: MouseEvent) => {
    const trigger = (e.target as HTMLElement)?.closest<HTMLElement>("[popovertarget]");
    if (trigger) {
      e.preventDefault();
      const targetId = trigger.getAttribute("popovertarget");
      if (!targetId) return;
      const popoverEl = document.getElementById(targetId);
      if (!popoverEl) return;

      const isOpen = popoverEl.style.display !== "none" && popoverEl.hasAttribute("data-open");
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

    // Light dismiss: click outside open popovers
    document.querySelectorAll<HTMLElement>("[popover][data-open]").forEach((p) => {
      if (!p.contains(e.target as Node)) {
        hide(p);
      }
    });
  });

  document.addEventListener("keydown", (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      document.querySelectorAll<HTMLElement>("[popover][data-open]").forEach(hide);
    }
  });
}

/**
 * Fallback for zero-JS CSS :has() selectors in tabs and navigation.
 */
function polyfillCssHas(): void {
  if (typeof document === "undefined") return;

  // 1. Tabs fallback: sync radio checked states to tab items and content
  const syncTabs = (container: HTMLElement) => {
    const radios = container.querySelectorAll<HTMLInputElement>(".mg-tabs--radio");
    const tabItems = container.querySelectorAll<HTMLElement>(".mg-tabs > ul > li");
    const tabContents = container.querySelectorAll<HTMLElement>(".mg-tabs--content");

    radios.forEach((radio, index) => {
      if (radio.checked) {
        tabItems.forEach((item, i) => {
          item.classList.toggle("active", i === index);
        });
        tabContents.forEach((content, i) => {
          content.classList.toggle("active", i === index);
          content.style.display = i === index ? "block" : "none";
        });
      }
    });
  };

  document.querySelectorAll<HTMLElement>(".mg-tabs").forEach((tabsContainer) => {
    syncTabs(tabsContainer);
    tabsContainer.addEventListener("change", (e) => {
      const target = e.target as HTMLElement | null;
      if (target && target.classList.contains("mg-tabs--radio")) {
        syncTabs(tabsContainer);
      }
    });
  });

  // 2. Navigation fallback: highlight li when child link has aria-current or .active
  document.querySelectorAll<HTMLElement>(".mg-nav li").forEach((li) => {
    const hasCurrent = li.querySelector('a[aria-current="page"], a.active');
    if (hasCurrent) {
      li.classList.add("active");
    }
  });

  // 3. Choice Cards fallback: sync .active class on .mg-card containing checked radio/checkbox
  const syncChoiceCards = () => {
    document.querySelectorAll<HTMLElement>(".mg-card").forEach((card) => {
      const input = card.querySelector<HTMLInputElement>(
        'input[type="radio"], input[type="checkbox"]'
      );
      if (input) {
        card.classList.toggle("active", input.checked);
      }
    });
  };
  syncChoiceCards();
  document.addEventListener("change", (e) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest(".mg-card")) {
      syncChoiceCards();
    }
  });
}

/**
 * Fallback for HTML5 <details> and <summary> disclosure in legacy browsers.
 */
function polyfillDetails(): void {
  if (typeof document === "undefined") return;

  document.addEventListener("click", (e: MouseEvent) => {
    const summary = (e.target as HTMLElement)?.closest<HTMLElement>("summary");
    if (!summary) return;
    const details = summary.closest<HTMLDetailsElement>("details");
    if (!details) return;

    e.preventDefault();
    const isOpen = details.hasAttribute("open");
    if (isOpen) {
      details.removeAttribute("open");
    } else {
      const groupName = details.getAttribute("name");
      if (groupName) {
        document.querySelectorAll(`details[name="${groupName}"]`).forEach((d) => {
          d.removeAttribute("open");
        });
      }
      details.setAttribute("open", "");
    }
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
