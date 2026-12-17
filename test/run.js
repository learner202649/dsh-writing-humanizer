/**
 * In-process test runner.
 *
 * Node's `node --test` entrypoint spawns a child process for each file. Some
 * sandboxed environments deny that spawn even though the tests themselves
 * only use `node:test`. Importing the files in one process avoids that
 * dependency and behaves the same under Node 20+.
 */
import './audit.test.js';
import './plugin.test.js';
import './package.test.js';
