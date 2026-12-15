import test from "node:test";
import assert from "node:assert/strict";

import { DIMENSION_EVENT, requestDimensionToggle } from "../src/lib/dimensionSwitch.ts";

type Stub = { dispatchEvent: (event: Event) => boolean };

function withWindow<T>(stub: Stub | undefined, run: () => T): T {
  const scope = globalThis as { window?: Stub };
  const previous = scope.window;
  if (stub === undefined) delete scope.window;
  else scope.window = stub;

  try {
    return run();
  } finally {
    if (previous === undefined) delete scope.window;
    else scope.window = previous;
  }
}

test("the dimension event name is the one the scene listens for", () => {
  assert.equal(DIMENSION_EVENT, "aether:dimension");
});

test("pulling the lever dispatches exactly one dimension event", () => {
  const dispatched: string[] = [];
  const stub: Stub = {
    dispatchEvent: (event) => {
      dispatched.push(event.type);
      return true;
    },
  };

  withWindow(stub, () => requestDimensionToggle());

  assert.deepEqual(dispatched, [DIMENSION_EVENT]);
});

test("two pulls dispatch two events, so day and night stay in step", () => {
  const dispatched: string[] = [];
  const stub: Stub = {
    dispatchEvent: (event) => {
      dispatched.push(event.type);
      return true;
    },
  };

  withWindow(stub, () => {
    requestDimensionToggle();
    requestDimensionToggle();
  });

  assert.deepEqual(dispatched, [DIMENSION_EVENT, DIMENSION_EVENT]);
});

test("the lever is a no-op during server rendering, where there is no window", () => {
  const result = withWindow(undefined, () => {
    assert.doesNotThrow(() => requestDimensionToggle());
    return true;
  });

  assert.equal(result, true);
});
