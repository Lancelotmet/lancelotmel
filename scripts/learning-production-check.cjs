// Explicit deployment verification. Creates and removes its own temporary QA users.
process.env.LEARNING_QA_BASE='https://lancelotmet.com';
require('./learning-browser-check.cjs');
