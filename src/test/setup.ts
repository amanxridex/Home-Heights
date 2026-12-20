import "@testing-library/jest-dom/vitest";
import { MotionGlobalConfig } from "framer-motion";

// Skip Framer Motion animation delays in jsdom unit tests so AnimatePresence unmounts deterministically
MotionGlobalConfig.skipAnimations = true;

// In-memory localStorage polyfill for Node v26 + jsdom when native localStorage is undefined
if (typeof window.localStorage === "undefined" || typeof window.localStorage?.clear !== "function") {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(window, "localStorage", {
    writable: true,
    configurable: true,
    value: mockStorage,
  });
  Object.defineProperty(globalThis, "localStorage", {
    writable: true,
    configurable: true,
    value: mockStorage,
  });
}

// Provide deterministic matchMedia mock in jsdom
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});

// Minimal IntersectionObserver mock for jsdom
class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

Object.defineProperty(window, "IntersectionObserver", {
  writable: true,
  value: MockIntersectionObserver,
});

// Minimal ResizeObserver mock for jsdom
class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.defineProperty(window, "ResizeObserver", {
  writable: true,
  value: MockResizeObserver,
});

// Prevent scrollTo / scrollIntoView errors in jsdom
Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => {},
});
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

// Minimal Web Animations API shim for jsdom
if (!Element.prototype.animate) {
  Element.prototype.animate = () =>
    ({
      cancel: () => {},
      pause: () => {},
      play: () => {},
      finish: () => {},
      onfinish: null,
      currentTime: 0,
    }) as unknown as Animation;
}
