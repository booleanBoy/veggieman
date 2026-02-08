const pool = require('../config/database');

/**
 * Create a task log entry
 */
async function createTaskLog(taskData) {
  const { plant_id, task_type, notes } = taskData;
  
  const result = await pool.query(
    `INSERT INTO task_logs (plant_id, task_type, notes)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [plant_id, task_type, notes || null]
  );
  
  // Update plant's last_watered_date or harvest_date based on task type
  if (task_type === 'watering') {
    await pool.query(
      'UPDATE plants SET last_watered_date = CURRENT_DATE WHERE id = $1',
      [plant_id]
    );
  } else if (task_type === 'harvesting') {
    await pool.query(
      'UPDATE plants SET harvest_date = CURRENT_DATE, status = $1 WHERE id = $2',
      ['harvested', plant_id]
    );
  }
  
  return result.rows[0];
}

/**
 * Get all task logs for a specific plant
 */
async function getTaskLogsByPlantId(plantId) {
  const result = await pool.query(
    'SELECT * FROM task_logs WHERE plant_id = $1 ORDER BY completed_at DESC',
    [plantId]
  );
  
  return result.rows;
}

/**
 * Get all task logs
 */
async function getAllTaskLogs() {
  const result = await pool.query(`
    SELECT tl.*, p.species_name 
    FROM task_logs tl
    JOIN plants p ON tl.plant_id = p.id
    ORDER BY tl.completed_at DESC
  `);
  
  return result.rows;
}

module.exports = {
  createTaskLog,
  getTaskLogsByPlantId,
  getAllTaskLogs,
};
