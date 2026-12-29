import assert from "node:assert/strict";
import test from "node:test";
import { activateModalFocus } from "./use-modal-focus.ts";

test("nested dialogs contain focus, dismiss only the top layer, and restore scroll and focus", () => {
  const listeners = new Map<string, Set<(event: object) => void>>();
  const focusState: { active?: ElementMock } = {};
  class ElementMock {
    tabIndex = 0;
    isConnected = true;
    children: ElementMock[] = [];
    querySelectorAll() { return this.children; }
    contains(node: ElementMock) { return node === this || this.children.includes(node); }
    matches() { return false; }
    closest() { return null; }
    getClientRects() { return [1]; }
    focus() { focusState.active = this; dispatch("focusin", { target: this }); }
  }
  const dispatch = (name: string, event: object) => {
    for (const listener of listeners.get(name) ?? []) listener(event);
  };
  const doc = {
    body: { style: { overflow: "auto" } },
    documentElement: { style: { overflow: "clip" } },
    get activeElement() { return focusState.active; },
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
    assert.equal(focusState.active, trigger);
    cleanInner = activateModalFocus(inner as unknown as HTMLElement, () => innerClosed++, cancel as unknown as HTMLElement);
    assert.equal(focusState.active, cancel);
    const key = (name: string, shiftKey = false) => {
      let prevented = false;
      dispatch("keydown", { key: name, shiftKey, preventDefault: () => { prevented = true; }, stopPropagation() {} });
      assert.equal(prevented, true);
    };
    key("Tab", true);
    assert.equal(focusState.active, confirm);
    key("Tab");
    assert.equal(focusState.active, cancel);
    outside.focus();
    assert.equal(focusState.active, cancel);
    key("Escape");
    assert.equal(innerClosed, 1);
    assert.equal(outerClosed, 0);
    cleanInner(); cleanInner = undefined;
    assert.equal(focusState.active, trigger);
    assert.equal(doc.body.style.overflow, "hidden");
    cleanOuter(); cleanOuter = undefined;
    assert.equal(focusState.active, outside);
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
