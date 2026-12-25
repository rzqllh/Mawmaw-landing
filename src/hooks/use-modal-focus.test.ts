import assert from "node:assert/strict";
import test from "node:test";
import { activateModalFocus } from "./use-modal-focus.ts";

test("nested dialogs contain focus, dismiss only the top layer, and restore scroll and focus", () => {
  const listeners = new Map<string, Set<(event: object) => void>>();
  let active: ElementMock | undefined;
  class ElementMock {
    tabIndex = 0;
    isConnected = true;
    children: ElementMock[] = [];
    querySelectorAll() { return this.children; }
    contains(node: ElementMock) { return node === this || this.children.includes(node); }
    matches() { return false; }
    closest() { return null; }
    getClientRects() { return [1]; }
    focus() { active = this; dispatch("focusin", { target: this }); }
  }
  const dispatch = (name: string, event: object) => {
    for (const listener of listeners.get(name) ?? []) listener(event);
  };
  const doc = {
    body: { style: { overflow: "auto" } },
    documentElement: { style: { overflow: "clip" } },
    get activeElement() { return active; },
    addEventListener(name: string, listener: (event: object) => void) {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name)?.add(listener);
    },
    removeEventListener(name: string, listener: (event: object) => void) {
      listeners.get(name)?.delete(listener);
    },
  };
  const globals = { document: doc, Node: ElementMock, HTMLElement: ElementMock };
  const originals = Object.keys(globals).map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)] as const);
  for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { configurable: true, value });
  let cleanOuter: (() => void) | undefined;
  let cleanInner: (() => void) | undefined;
  try {
    const outside = new ElementMock();
    const outer = new ElementMock();
    const trigger = new ElementMock();
    outer.children = [trigger, new ElementMock()];
    const inner = new ElementMock();
    const cancel = new ElementMock();
    const confirm = new ElementMock();
    inner.children = [cancel, confirm];
    outside.focus();
    let outerClosed = 0, innerClosed = 0;
    cleanOuter = activateModalFocus(outer as unknown as HTMLElement, () => outerClosed++);
    assert.equal(active, trigger);
    cleanInner = activateModalFocus(inner as unknown as HTMLElement, () => innerClosed++, cancel as unknown as HTMLElement);
    assert.equal(active, cancel);
    const key = (name: string, shiftKey = false) => {
      let prevented = false;
      dispatch("keydown", { key: name, shiftKey, preventDefault: () => { prevented = true; }, stopPropagation() {} });
      assert.equal(prevented, true);
    };
    key("Tab", true);
    assert.equal(active, confirm);
    key("Tab");
    assert.equal(active, cancel);
    outside.focus();
    assert.equal(active, cancel);
    key("Escape");
    assert.equal(innerClosed, 1);
    assert.equal(outerClosed, 0);
    cleanInner(); cleanInner = undefined;
    assert.equal(active, trigger);
    assert.equal(doc.body.style.overflow, "hidden");
    cleanOuter(); cleanOuter = undefined;
    assert.equal(active, outside);
    assert.equal(doc.body.style.overflow, "auto");
    assert.equal(doc.documentElement.style.overflow, "clip");
    assert.equal(listeners.get("keydown")?.size, 0);
  } finally {
    cleanInner?.(); cleanOuter?.();
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    }
  }
});
