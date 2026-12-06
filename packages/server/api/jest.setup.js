const path = require('path');
const resolvedPath = path.join(__dirname, '.env.tests');
require('dotenv').config({ path: resolvedPath, override: true });
console.log("Configuring jest " + resolvedPath)
