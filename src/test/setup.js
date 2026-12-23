import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// hide the react-router "future flag" messages so the test output stays clean
const originalWarn = console.warn;
console.warn = (...args) => {
  if (String(args[0]).includes("React Router Future Flag")) return;
  originalWarn(...args);
};

beforeEach(() => {
  localStorage.clear();
  // jsdom does not have these browser functions
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
