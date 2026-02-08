const pool = require('../config/database');

/**
 * Get webhook settings
 */
async function getSettings() {
  const result = await pool.query('SELECT * FROM settings LIMIT 1');
  return result.rows[0] || { id: null, webhook_url: null };
}

/**
 * Update webhook URL
 */
async function updateSettings(webhookUrl) {
  const result = await pool.query(
    `UPDATE settings SET webhook_url = $1, updated_at = CURRENT_TIMESTAMP 
     WHERE id = (SELECT id FROM settings LIMIT 1)
     RETURNING *`,
    [webhookUrl]
  );
  
  return result.rows[0];
}

module.exports = {
  getSettings,
  updateSettings,
};
