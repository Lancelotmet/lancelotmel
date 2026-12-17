process.env.LEARNING_QA_REPORT='materials';
if(process.argv.includes('--production'))process.env.LEARNING_QA_BASE='https://lancelotmet.com';
require('./learning-browser-check.cjs');
