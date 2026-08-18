#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const event = process.argv[2] || 'SessionStart';
try {
  const context = fs.readFileSync(path.join(__dirname, 'context.md'), 'utf8').trim();
  if (process.env.PLUGIN_DATA || event !== 'SessionStart') {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: { hookEventName: event, additionalContext: context },
    }));
  } else {
    process.stdout.write(context);
  }
} catch (error) {
  process.stderr.write(`cavepony hook skipped: ${error.message}\n`);
}
