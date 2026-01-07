import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/index.js';
import { logger } from './utils/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authRouter } from './routes/auth.routes.js';
import { passengerRouter } from './routes/passenger.routes.js';
import { driverRouter } from './routes/driver.routes.js';
import { rideRouter } from './routes/ride.routes.js';
import { pricingRouter } from './routes/pricing.routes.js';
import { setupSocketHandlers } from './socket/index.js';

const app = express();
const httpServer = createServer(app);

// Socket.IO setup with CORS
const io = new Server(httpServer, {
  cors: {
    origin: config.corsOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

// Middleware
app.use(helmet());
app.use(cors({ origin: config.corsOrigins, credentials: true }));
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    name: 'Khattaf API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
const apiRouter = express.Router();
apiRouter.use('/auth', authRouter);
apiRouter.use('/passenger', passengerRouter);
apiRouter.use('/driver', driverRouter);
apiRouter.use('/rides', rideRouter);
apiRouter.use('/pricing', pricingRouter);

app.use('/api/v1', apiRouter);

// Socket.IO handlers
setupSocketHandlers(io);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Resource not found',
      messageAr: 'المورد غير موجود',
    },
  });
});

// Start server
httpServer.listen(config.port, () => {
  logger.info(`🚀 Khattaf API running on port ${config.port}`);
  logger.info(`📍 Environment: ${config.nodeEnv}`);
  logger.info(`🌍 خطاف - Moroccan Ride-Hailing Platform`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  httpServer.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

export { app, io };
