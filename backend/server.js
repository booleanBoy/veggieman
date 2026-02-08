require('dotenv').config();
const express = require('express');
const cors = require('cors');
const plantRoutes = require('./routes/plantRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const taskLogRoutes = require('./routes/taskLogRoutes');
const { startNotificationCron } = require('./cron/notificationCron');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/plants', plantRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/task-logs', taskLogRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
  console.log(`Timezone: ${process.env.TZ || 'UTC'}`);
  
  // Start cron job
  startNotificationCron();
});

module.exports = app;
