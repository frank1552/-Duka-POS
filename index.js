const config = require('./config');
const { FileStore } = require('./store');
const { createApp } = require('./app');

createApp({ store: new FileStore(config.dataFile), config })
  .listen(config.port, () => console.log(`Duka POS running on http://localhost:${config.port}`));
