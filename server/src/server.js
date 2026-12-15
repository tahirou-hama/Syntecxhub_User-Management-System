import app from './app.js';
import { env } from './config/env.js';
import connectDB from './config/db.js';

const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(env.PORT, () => {
      console.log(
        `Server running on port ${env.PORT}`
      );
      console.log(`Environment: ${env.NODE_ENV}`);
    });

    const shutdown = async (signal) => {
      console.log(`${signal} received. Shutting down...`);

      server.close(async () => {
        try {
          const mongoose = await import('mongoose');

          await mongoose.default.connection.close();

          console.log('Server and database connections closed.');
          process.exit(0);
        } catch (error) {
          console.error('Shutdown error:', error.message);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    console.error(`Server startup failed: ${error.message}`);
    process.exit(1);
  }
};

startServer();