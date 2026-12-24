import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import PluginRegistry from '../../index.js';

let registry, app;

describe('Plugin Loader', function() {
  let fakeSass1, fakeSass2;

  beforeEach(function() {
    app = { name: 'some-application-name' };

    fakeSass1 = { name: 'fake-sass-1', ext: ['scss', 'sass'] };
    fakeSass2 = { name: 'fake-sass-2', ext: ['scss', 'sass'] };

    registry = new PluginRegistry(app);
    registry.add('css', fakeSass1);
    registry.add('css', fakeSass2);
    registry.add('other-type', { name: 'other-thing-1', ext: 'oth' });
  });

  it('returns array of one plugin when only one', function() {
    let plugins = registry.load('other-type');

    assert.equal(plugins.length, 1);
    assert.equal(plugins[0].name, 'other-thing-1');
  });

  it('returns the correct list of plugins when there are more than one', function() {
    let plugins = registry.load('css');

    assert.equal(plugins.length, 2);
    assert.equal(plugins[0].name, 'fake-sass-1');
    assert.equal(plugins[1].name, 'fake-sass-2');
  });

  it('returns plugin of the correct type', function() {
    let coffeePlugin = { name: 'broccoli-coffee', ext: ['coffee', 'cs'] };
    registry.add('js', coffeePlugin);
    let plugins = registry.load('js');

    assert.equal(plugins.length, 1);
    assert.equal(plugins[0], coffeePlugin);
  });

  it('returns null when no plugin available for type', function() {
    let plugins = registry.load('blah');
    assert.equal(plugins.length, 0);
  });

  it('can specify multiple extensions', function() {
    let plugins = registry.load('css');
    let plugin = plugins[0];

    assert.equal(plugin.ext[0], 'scss');
    assert.equal(plugin.ext[1], 'sass');
  });

  it('adds a plugin', function() {
    let randomPlugin = { name: 'Awesome!' };

    registry.add('js', randomPlugin);
    let registered = registry.load('js');

    assert.equal(registered[0], randomPlugin);
  });

  describe('extensionsForType', function() {
    it('includes all extensions for the given type', function() {

      let extensions = registry.extensionsForType('css');

      assert.deepEqual(extensions, ['css', 'scss', 'sass']);
    });

    it('can handle mixed array and non-array extensions', function() {
      registry.add('css', { name: 'broccoli-foo', ext: 'foo' });
      let extensions = registry.extensionsForType('css');

      assert.deepEqual(extensions, ['css', 'scss', 'sass', 'foo']);
    });

    it('will removed non defined extensions from list', function() {
      registry.add('css', { name: 'broccoli-foo' });
      let extensions = registry.extensionsForType('css');

      assert.deepEqual(extensions, ['css', 'scss', 'sass']);
    });
  });

  describe('adds a plugin directly if it is provided', function() {
    it('returns an empty array if called on an unknown type', function() {
      assert.deepEqual(registry.registeredForType('foo'), []);
    });

    it('returns the current array if type is found', function() {
      let fooArray = ['something', 'else'];

      registry.registry['foo'] = fooArray;

      assert.deepEqual(registry.registeredForType('foo'), fooArray);
    });
  });

  it('allows removal of a specified plugin', function() {
    registry.remove('css', fakeSass1);

    let plugins = registry.load('css');
    assert.equal(plugins.length, 1);
    assert.equal(plugins[0], fakeSass2);
  });

  it('allows removal of a specified plugin by name', function() {
    registry.remove('css', 'fake-sass-2');

    let plugins = registry.load('css');
    assert.equal(plugins.length, 1);
    assert.equal(plugins[0], fakeSass1);
  });

  it('allows removal of plugin added as instantiated objects', function() {
    let randomPlugin, plugins;

    randomPlugin = { name: 'Awesome!' };
    registry.add('foo', randomPlugin);

    plugins = registry.load('foo');
    assert.equal(plugins[0], randomPlugin); // precondition

    registry.remove('foo', randomPlugin);

    plugins = registry.load('foo');
    assert.equal(plugins.length, 0);
  });

  it('an unfound item does not affect the registered list', function() {
    let plugins;

    let blah = { name: 'blah-zorz', ext: 'zorz' };
    let blammo = { name: 'blammo', ext: 'blam' };

    registry.add('foo', blah);
    registry.add('foo', blammo);

    plugins = registry.load('foo');

    assert.deepEqual(plugins, [blah, blammo]); // precondition

    registry.remove('foo', { name: 'whatever' });
    plugins = registry.load('foo');

    assert.deepEqual(plugins, [blah, blammo]);

    registry.remove('foo', 'blah-zorz');
    plugins = registry.load('foo');

    assert.deepEqual(plugins, [blammo]);
  });
});
