import { registerCollapses, unregisterCollapses } from "./mgCollapse";
import { registerDropdowns, unregisterDropdowns } from "./mgDropdown";
import { registerModals, unregisterModals, openModal, closeModal } from "./mgModal";
import { registerNavs, unregisterNavs } from "./mgNav";
import { registerTabs, unregisterTabs } from "./mgTabs";
import { registerDarkMode, applyTheme, getCurrentTheme, getPreferredTheme } from "./mgDarkMode";
import {
  registerCompat,
  unregisterCompat,
  detectBrowser,
  checkBrowserSupport,
  getMissingFeatures,
  loadRequiredPlugins,
  autoCompat,
  isCompatActive,
  type BrowserEngine,
  type BrowserInfo,
  type BrowserSupport,
  type CompatOptions,
  type CompatResult,
} from "./mgCompat";

export {
  registerCollapses,
  unregisterCollapses,
  registerDropdowns,
  unregisterDropdowns,
  registerModals,
  unregisterModals,
  openModal,
  closeModal,
  registerNavs,
  unregisterNavs,
  registerTabs,
  unregisterTabs,
  registerDarkMode,
  applyTheme,
  getCurrentTheme,
  getPreferredTheme,
  registerCompat,
  unregisterCompat,
  detectBrowser,
  checkBrowserSupport,
  getMissingFeatures,
  loadRequiredPlugins,
  autoCompat,
  isCompatActive,
  type BrowserEngine,
  type BrowserInfo,
  type BrowserSupport,
  type CompatOptions,
  type CompatResult,
};

export function registerDarkModePlugin() {
  registerDarkMode();
}

export function registerCompatPlugin(options?: CompatOptions) {
  return registerCompat(options);
}

export type PluginName =
  | "all"
  | "dropdowns"
  | "dropdown"
  | "modals"
  | "modal"
  | "navs"
  | "nav"
  | "tabs"
  | "tab"
  | "collapses"
  | "collapse"
  | "darkmode"
  | "theme"
  | "compat"
  | "autocompat";

export function registerPlugins(plugins?: string[] | string) {
  if (!plugins) return;

  const list = Array.isArray(plugins)
    ? plugins
    : plugins.split(",").map((p) => p.trim());

  for (const pluginName of list) {
    const normalized = pluginName.toLowerCase().trim();
    switch (normalized) {
      case "all":
        registerDropdowns();
        registerModals();
        registerNavs();
        registerTabs();
        registerCollapses();
        registerDarkMode();
        return;
      case "dropdowns":
      case "dropdown":
        registerDropdowns();
        break;
      case "modals":
      case "modal":
        registerModals();
        break;
      case "navs":
      case "nav":
        registerNavs();
        break;
      case "tabs":
      case "tab":
        registerTabs();
        break;
      case "collapses":
      case "collapse":
        registerCollapses();
        break;
      case "darkmode":
      case "theme":
        registerDarkMode();
        break;
      case "compat":
      case "autocompat":
        registerCompat();
        break;
      default:
        console.warn(`mgplus - unknown plugin: ${pluginName}`);
        break;
    }
  }
}

export function unregisterPlugins(plugins?: string[] | string) {
  if (!plugins) return;

  const list = Array.isArray(plugins)
    ? plugins
    : plugins.split(",").map((p) => p.trim());

  for (const pluginName of list) {
    const normalized = pluginName.toLowerCase().trim();
    switch (normalized) {
      case "all":
        unregisterCompat();
        unregisterDropdowns();
        unregisterModals();
        unregisterNavs();
        unregisterTabs();
        unregisterCollapses();
        return;
      case "dropdowns":
      case "dropdown":
        unregisterDropdowns();
        break;
      case "modals":
      case "modal":
        unregisterModals();
        break;
      case "navs":
      case "nav":
        unregisterNavs();
        break;
      case "tabs":
      case "tab":
        unregisterTabs();
        break;
      case "collapses":
      case "collapse":
        unregisterCollapses();
        break;
      case "compat":
      case "autocompat":
        unregisterCompat();
        break;
      default:
        break;
    }
  }
}

// Extracts the params from the currently running script
function getScriptUrl(): string | null {
  if (typeof document === "undefined") return null;

  const current = document.currentScript as HTMLScriptElement | null;
  if (current?.src) return current.src;

  const scripts = document.getElementsByTagName("script");
  for (let i = scripts.length - 1; i >= 0; i--) {
    const src = scripts[i]?.src;
    if (src && (src.includes("mgplus-vanilla") || src.includes("mgplus"))) {
      return src;
    }
  }
  return null;
}

// Gets Query Params from a URL string
function getQueryParam(name: string, url: string | null): string {
  if (!url) return "";
  try {
    const parsed = new URL(url, "https://dummy.base");
    return parsed.searchParams.get(name) || "";
  } catch {
    const escaped = name.replace(/[[\]]/g, "\\[$&]");
    const regex = new RegExp("[?&]" + escaped + "=([^&#]*)");
    const results = regex.exec(url);
    return results && results[1] ? decodeURIComponent(results[1]) : "";
  }
}

export function autoRegister() {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const run = () => {
    const currentScript = document.currentScript as HTMLScriptElement | null;
    const hasDataAutoCompat =
      Boolean(currentScript?.hasAttribute("data-autocompat")) ||
      document.querySelector("script[data-autocompat]") !== null;

    const scriptUrl = getScriptUrl();
    const isCompatUrl = Boolean(
      scriptUrl &&
        (getQueryParam("autocompat", scriptUrl) === "true" ||
          getQueryParam("compat", scriptUrl) === "true" ||
          scriptUrl.includes("?autocompat") ||
          scriptUrl.includes("&autocompat") ||
          scriptUrl.includes("?compat") ||
          scriptUrl.includes("&compat"))
    );

    if (hasDataAutoCompat || isCompatUrl) {
      registerCompat();
    }

    if (!scriptUrl) return;

    // Check both ?register= and ?plugins= parameters
    const plugins = getQueryParam("register", scriptUrl) || getQueryParam("plugins", scriptUrl);
    if (plugins) {
      registerPlugins(plugins);
    }
  };

  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", run, { once: true });
  } else {
    run();
  }
}
 