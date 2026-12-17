import { getDatabaseStatus } from '../services/database.service.js';

export function getHealth(_req, res) {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'masonvault-api',
    database: getDatabaseStatus(),
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
}
