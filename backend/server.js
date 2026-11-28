const config = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const app = require('./app');

async function startServer() {
  try {
    await connectDB();

    if (config.useInMemoryDb) {
      const { seedDatabase } = require('./utils/seed');
      await seedDatabase({ silent: true });
      console.log('In-memory database seeded with demo data.');
    }

    const server = app.listen(config.port, () => {
      console.log(`Placement Tracker API running on http://localhost:${config.port}`);
    });

    const shutdown = async () => {
      console.log('Shutting down server gracefully...');
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
