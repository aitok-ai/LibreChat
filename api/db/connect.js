require('dotenv').config();
const mongoose = require('mongoose');
const {
  createMongoConnector,
  buildMongoConnectionOptions,
  instrumentMongooseQueryMetrics,
} = require('@librechat/api');
const { logger, dropSupersededTenantIndexes } = require('@librechat/data-schemas');

instrumentMongooseQueryMetrics(mongoose);

const connectDb = createMongoConnector({
  mongoose,
  uri: process.env.MONGO_URI,
  cacheHost: global,
});

// Drop indexes superseded by the non-unique tenant schema before Mongoose builds
// new ones; the upstream connector builds indexes eagerly, so reconnect to run
// the migration after the first successful connection.
let migrated = false;
const connectWithIndexMigration = async () => {
  const conn = await connectDb();
  if (!migrated) {
    migrated = true;
    const { dropped } = await dropSupersededTenantIndexes(conn);
    if (dropped.length > 0) {
      logger.info(
        `[TenantMigration] Dropped ${dropped.length} superseded indexes before building indexes`,
      );
    }
    await Promise.allSettled(Object.values(mongoose.models).map((model) => model.init()));
  }
  return conn;
};

module.exports = {
  connectDb: connectWithIndexMigration,
  buildMongoConnectionOptions,
};
