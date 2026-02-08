const pool = require('../config/database');

/**
 * Get all plants, optionally filtered by status
 */
async function getAllPlants(status) {
  let query = 'SELECT * FROM plants ORDER BY created_at DESC';
  let params = [];
  
  if (status) {
    query = 'SELECT * FROM plants WHERE status = $1 ORDER BY created_at DESC';
    params = [status];
  }
  
  const result = await pool.query(query, params);
  return result.rows;
}

/**
 * Get a single plant by ID
 */
async function getPlantById(id) {
  const result = await pool.query('SELECT * FROM plants WHERE id = $1', [id]);
  return result.rows[0];
}

/**
 * Create a new plant
 */
async function createPlant(plantData) {
  const {
    species_name,
    planting_date,
    status,
    watering_interval_days,
    days_to_maturity,
    watering_amount,
    sowing_depth,
    harvest_notes,
  } = plantData;
  
  const result = await pool.query(
    `INSERT INTO plants (
      species_name, planting_date, status, watering_interval_days,
      days_to_maturity, watering_amount, sowing_depth, harvest_notes
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *`,
    [
      species_name,
      planting_date,
      status || 'planned',
      watering_interval_days,
      days_to_maturity,
      watering_amount,
      sowing_depth,
      harvest_notes,
    ]
  );
  
  return result.rows[0];
}

/**
 * Update an existing plant
 */
async function updatePlant(id, plantData) {
  const fields = [];
  const values = [];
  let paramCount = 1;
  
  Object.keys(plantData).forEach((key) => {
    if (plantData[key] !== undefined) {
      fields.push(`${key} = $${paramCount}`);
      values.push(plantData[key]);
      paramCount++;
    }
  });
  
  if (fields.length === 0) {
    throw new Error('No fields to update');
  }
  
  values.push(id);
  const query = `UPDATE plants SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
  
  const result = await pool.query(query, values);
  return result.rows[0];
}

/**
 * Delete a plant
 */
async function deletePlant(id) {
  const result = await pool.query('DELETE FROM plants WHERE id = $1 RETURNING *', [id]);
  return result.rows[0];
}

/**
 * Get plants that need watering or harvesting today
 */
async function getPlantsWithDueTasks() {
  const query = `
    SELECT * FROM plants
    WHERE status IN ('planted', 'growing')
    AND (
      (watering_interval_days IS NOT NULL 
       AND last_watered_date IS NOT NULL
       AND last_watered_date + watering_interval_days * INTERVAL '1 day' = CURRENT_DATE)
      OR
      (days_to_maturity IS NOT NULL 
       AND planting_date + days_to_maturity * INTERVAL '1 day' = CURRENT_DATE)
    )
  `;
  
  const result = await pool.query(query);
  return result.rows;
}

module.exports = {
  getAllPlants,
  getPlantById,
  createPlant,
  updatePlant,
  deletePlant,
  getPlantsWithDueTasks,
};
