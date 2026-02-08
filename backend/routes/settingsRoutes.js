const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');

// Get settings
router.get('/', async (req, res, next) => {
  try {
    const settings = await settingsController.getSettings();
    res.json(settings);
  } catch (error) {
    next(error);
  }
});

// Update settings
router.put('/', async (req, res, next) => {
  try {
    const { webhook_url } = req.body;
    const settings = await settingsController.updateSettings(webhook_url);
    res.json(settings);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
