const axios = require('axios');

const OPENFARM_API_BASE = 'https://openfarm.cc/api/v1';
const AMSTERDAM_ZONE = '8b';

/**
 * Search for crops by species name
 * @param {string} query - The plant species name to search for
 * @returns {Promise<Array>} Array of matching crops
 */
async function searchCrops(query) {
  try {
    const response = await axios.get(`${OPENFARM_API_BASE}/crops`, {
      params: { filter: query },
    });
    
    return response.data.data || [];
  } catch (error) {
    console.error('Error searching OpenFarm API:', error.message);
    throw new Error('Failed to search for crops');
  }
}

/**
 * Get detailed crop information by slug
 * @param {string} slug - The crop slug from OpenFarm
 * @returns {Promise<Object>} Crop details
 */
async function getCropDetails(slug) {
  try {
    const response = await axios.get(`${OPENFARM_API_BASE}/crops/${slug}`);
    return response.data.data || null;
  } catch (error) {
    console.error('Error fetching crop details from OpenFarm API:', error.message);
    throw new Error('Failed to fetch crop details');
  }
}

/**
 * Extract relevant plant data for Amsterdam/Zone 8b
 * @param {Object} cropData - Raw crop data from OpenFarm
 * @returns {Object} Filtered and formatted plant data
 */
function extractPlantData(cropData) {
  const attributes = cropData.attributes || {};
  
  return {
    species_name: attributes.name || 'Unknown',
    watering_interval_days: parseWateringInterval(attributes.sun_requirements),
    days_to_maturity: attributes.days_to_maturity || null,
    watering_amount: parseWateringAmount(attributes.row_spacing, attributes.sun_requirements),
    sowing_depth: attributes.sowing_method || null,
    harvest_notes: attributes.description || null,
  };
}

/**
 * Parse watering interval from sun requirements and crop type
 * Default watering schedules based on general gardening guidelines
 */
function parseWateringInterval(sunRequirements) {
  // Default to every 2-3 days for most vegetables
  // Can be refined based on sun requirements
  if (sunRequirements && sunRequirements.toLowerCase().includes('full')) {
    return 2; // Full sun = more frequent watering
  }
  return 3; // Partial sun/shade = less frequent
}

/**
 * Parse watering amount guidance
 */
function parseWateringAmount(rowSpacing, sunRequirements) {
  // Provide general guidance (1-2 inches per week is standard)
  return '1-2 inches per week, adjust based on weather';
}

module.exports = {
  searchCrops,
  getCropDetails,
  extractPlantData,
};
