const cron = require('node-cron');
const axios = require('axios');
const plantController = require('../controllers/plantController');
const settingsController = require('../controllers/settingsController');

/**
 * Check plants and send webhook notifications for due tasks
 */
async function checkAndNotify() {
  console.log(`[${new Date().toISOString()}] Running daily notification check...`);
  
  try {
    // Get webhook URL from settings
    const settings = await settingsController.getSettings();
    
    if (!settings || !settings.webhook_url) {
      console.log('No webhook URL configured. Skipping notifications.');
      return;
    }
    
    // Get plants with due tasks
    const plantsWithDueTasks = await plantController.getPlantsWithDueTasks();
    
    if (plantsWithDueTasks.length === 0) {
      console.log('No plants with due tasks today.');
      return;
    }
    
    console.log(`Found ${plantsWithDueTasks.length} plant(s) with due tasks.`);
    
    // Send webhook for each plant with due tasks
    for (const plant of plantsWithDueTasks) {
      await sendWebhookNotification(settings.webhook_url, plant);
    }
    
    console.log('Notification check completed successfully.');
  } catch (error) {
    console.error('Error during notification check:', error.message);
  }
}

/**
 * Send webhook notification to Home Assistant
 */
async function sendWebhookNotification(webhookUrl, plant) {
  try {
    const notifications = [];
    
    // Check if watering is due
    if (plant.watering_interval_days && plant.last_watered_date) {
      const lastWatered = new Date(plant.last_watered_date);
      const nextWatering = new Date(lastWatered);
      nextWatering.setDate(nextWatering.getDate() + plant.watering_interval_days);
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      nextWatering.setHours(0, 0, 0, 0);
      
      if (nextWatering.getTime() === today.getTime()) {
        notifications.push({
          plant_name: plant.species_name,
          plant_id: plant.id,
          task_type: 'watering',
          watering_amount: plant.watering_amount || 'Standard watering',
          details: `Water ${plant.species_name}. Amount: ${plant.watering_amount || 'Standard'}`,
        });
      }
    }
    
    // Check if harvest is due
    if (plant.days_to_maturity && plant.planting_date) {
      const plantingDate = new Date(plant.planting_date);
      const harvestDate = new Date(plantingDate);
      harvestDate.setDate(harvestDate.getDate() + plant.days_to_maturity);
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      harvestDate.setHours(0, 0, 0, 0);
      
      if (harvestDate.getTime() === today.getTime()) {
        notifications.push({
          plant_name: plant.species_name,
          plant_id: plant.id,
          task_type: 'harvesting',
          details: `${plant.species_name} is ready to harvest! ${plant.harvest_notes || ''}`,
          harvest_notes: plant.harvest_notes || '',
        });
      }
    }
    
    // Send each notification
    for (const notification of notifications) {
      await axios.post(webhookUrl, notification);
      console.log(`Sent ${notification.task_type} notification for ${notification.plant_name}`);
    }
  } catch (error) {
    console.error(`Error sending webhook for plant ${plant.species_name}:`, error.message);
  }
}

/**
 * Start the notification cron job
 * Runs daily at 7:00 AM Europe/Amsterdam timezone
 */
function startNotificationCron() {
  // Schedule: '0 7 * * *' = every day at 7:00 AM
  cron.schedule('0 7 * * *', checkAndNotify, {
    timezone: 'Europe/Amsterdam',
  });
  
  console.log('Notification cron job started (7:00 AM Europe/Amsterdam)');
}

module.exports = {
  startNotificationCron,
  checkAndNotify, // Export for manual testing
};
