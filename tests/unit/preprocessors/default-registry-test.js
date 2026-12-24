import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { defaultRegistry } from '../../../preprocessors.js';
import Registry from '../../../index.js';

describe('defaultRegistry', function() {
  let fakeApp;
  beforeEach(function() {
    fakeApp = {
      dependencies() { },
    };
  });

  it('creates a new Registry instance', function() {
    let registry = defaultRegistry(fakeApp);

    assert.ok(registry instanceof Registry);
  });
});
