const os = require('os');
const path = require('path');

process.env.DB_LOGGING = 'false';
process.env.DB_STORAGE = path.join(os.tmpdir(), `gym-test-${process.pid}-${Date.now()}.sqlite`);
