'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const hookPath = path.join(root, 'hooks', 'cavepony.js');
const contextPath = path.join(root, 'hooks', 'context.md');
const context = fs.readFileSync(contextPath, 'utf8').trim();

function runHook(event, pluginData) {
  const env = { ...process.env, CLAUDE_PLUGIN_ROOT: root };
  delete env.PLUGIN_DATA;
  if (pluginData !== undefined) env.PLUGIN_DATA = pluginData;

  return spawnSync(process.execPath, [hookPath, event], {
    cwd: root,
    env,
    encoding: 'utf8',
  });
}

function assertHookJson(result, event) {
  assert.equal(result.status, 0);
  assert.equal(result.stderr, '');
  assert.deepEqual(JSON.parse(result.stdout), {
    hookSpecificOutput: {
      hookEventName: event,
      additionalContext: context,
    },
  });
}

test('Claude SessionStart emits plain text without PLUGIN_DATA', () => {
  const result = runHook('SessionStart');
  assert.equal(result.status, 0);
  assert.equal(result.stderr, '');
  assert.equal(result.stdout, context);
});

test('Claude SubagentStart emits hook-specific JSON', () => {
  assertHookJson(runHook('SubagentStart'), 'SubagentStart');
});

test('Codex SessionStart emits hook-specific JSON with PLUGIN_DATA', () => {
  assertHookJson(runHook('SessionStart', '/tmp/cavepony-plugin-data'), 'SessionStart');
});

test('UserPromptSubmit emits hook-specific JSON with and without PLUGIN_DATA', () => {
  assertHookJson(runHook('UserPromptSubmit'), 'UserPromptSubmit');
  assertHookJson(
    runHook('UserPromptSubmit', '/tmp/cavepony-plugin-data'),
    'UserPromptSubmit',
  );
});

test('manifests and hook configuration contain only the required integration points', () => {
  const claude = JSON.parse(fs.readFileSync(
    path.join(root, '.claude-plugin', 'plugin.json'),
    'utf8',
  ));
  const codex = JSON.parse(fs.readFileSync(
    path.join(root, '.codex-plugin', 'plugin.json'),
    'utf8',
  ));
  const hookConfigText = fs.readFileSync(
    path.join(root, 'hooks', 'hooks.json'),
    'utf8',
  );
  const hookConfig = JSON.parse(hookConfigText);

  assert.equal(Object.hasOwn(claude, 'hooks'), false);
  assert.equal(Object.hasOwn(codex, 'hooks'), false);
  assert.deepEqual(codex.interface.defaultPrompt, [context]);
  assert.equal(fs.existsSync(path.join(root, 'skills')), false);
  assert.deepEqual(Object.keys(hookConfig.hooks).sort(), [
    'SessionStart',
    'SubagentStart',
    'UserPromptSubmit',
  ]);
  assert.equal((hookConfigText.match(/cavepony\.js/g) || []).length, 6);
});

test('missing context is reported to stderr without failing the host process', () => {
  const backupPath = `${contextPath}.test-backup`;
  fs.renameSync(contextPath, backupPath);
  try {
    const result = runHook('SessionStart');
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /^cavepony hook skipped: .+\n$/);
  } finally {
    fs.renameSync(backupPath, contextPath);
  }
});
