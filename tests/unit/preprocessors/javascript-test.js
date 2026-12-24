import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { preprocessJs } from '../../../preprocessors.js';

let registry, plugins;

describe('preprocessJs', function() {
  function generatePlugin(name, toTree) {
    return {
      name,
      toTree,
    };
  }

  beforeEach(function() {
    registry = {
      load() {
        return plugins;
      },
    };
  });

  it('calls can call multiple plugins', function() {
    let pluginsCalled = [];
    let toTree = function() {
      pluginsCalled.push(this.name);
    };

    plugins = [
      generatePlugin('foo', toTree),
      generatePlugin('bar', toTree),
    ];

    preprocessJs('app', '/', 'foo.js', {
      registry,
    });

    assert.deepEqual(pluginsCalled, ['foo', 'bar']);
  });

  it('passes the previously returned value into the next plugin', function() {
    let treeValues = [];
    let toTree = function(tree) {
      treeValues.push(tree);

      return this.name;
    };

    plugins = [
      generatePlugin('foo', toTree),
      generatePlugin('bar', toTree),
    ];

    let output = preprocessJs('app', '/', 'foo.js', {
      registry,
    });

    assert.deepEqual(treeValues, ['app', 'foo']);
    assert.equal(output, 'bar');
  });
});
