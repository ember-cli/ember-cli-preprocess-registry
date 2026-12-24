import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { setupRegistry } from '../../../preprocessors.js';

describe('setupRegistry', function() {
  let setupPreprocessorRegistryCalled, fakeAddon;

  beforeEach(function() {
    setupPreprocessorRegistryCalled = [];

    fakeAddon = {
      registry: {
        add() { },
      },
      addons: [],
      initializeAddons() { },

      setupPreprocessorRegistry(type, registry) {
        setupPreprocessorRegistryCalled.push([type, registry]);
      },
    };
  });

  it('calls setupPreprocessorRegistry on the provided argument if present', function() {
    setupRegistry(fakeAddon);

    assert.equal(setupPreprocessorRegistryCalled.length, 1);
    assert.equal(setupPreprocessorRegistryCalled[0][0], 'self');
    assert.equal(setupPreprocessorRegistryCalled[0][1], fakeAddon.registry);
  });

  it('does not error if addon does not have `addons` property', function() {
    delete fakeAddon.addons;

    setupRegistry(fakeAddon);

    assert.equal(setupPreprocessorRegistryCalled.length, 1);
  });

  describe('with nested addons', function() {
    let nestedSetupPreprocessorRegistryCalls;

    function setupPreprocessorRegistryShared(type, registry) {
      nestedSetupPreprocessorRegistryCalls.push([type, registry]);
    }

    beforeEach(function() {
      nestedSetupPreprocessorRegistryCalls = [];
    });

    it('invokes setupPreprocessorRegistry with `parent` on each addon', function() {
      fakeAddon.addons = [
        { setupPreprocessorRegistry: setupPreprocessorRegistryShared },
        { setupPreprocessorRegistry: setupPreprocessorRegistryShared },
        { setupPreprocessorRegistry: setupPreprocessorRegistryShared },
      ];

      setupRegistry(fakeAddon);

      assert.equal(setupPreprocessorRegistryCalled.length, 1);
      assert.equal(nestedSetupPreprocessorRegistryCalls.length, 3);

      nestedSetupPreprocessorRegistryCalls.forEach(function(item) {
        assert.equal(item[0], 'parent');
        assert.equal(item[1], fakeAddon.registry);
      });
    });

    it('does not error if nested addons do not have setupPreprocessorRegistry', function() {
      fakeAddon.addons = [
        { setupPreprocessorRegistry: setupPreprocessorRegistryShared },
        { },
        { },
      ];

      setupRegistry(fakeAddon);

      assert.equal(nestedSetupPreprocessorRegistryCalls.length, 1);

      nestedSetupPreprocessorRegistryCalls.forEach(function(item) {
        assert.equal(item[0], 'parent');
        assert.equal(item[1], fakeAddon.registry);
      });
    });
  });
});
