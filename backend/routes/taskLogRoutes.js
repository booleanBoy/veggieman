const express = require('express');
const router = express.Router();
const taskLogController = require('../controllers/taskLogController');

// Get all task logs
router.get('/', async (req, res, next) => {
  try {
    const taskLogs = await taskLogController.getAllTaskLogs();
    res.json(taskLogs);
  } catch (error) {
    next(error);
  }
});

// Get task logs for a specific plant
router.get('/plant/:plantId', async (req, res, next) => {
  try {
    const taskLogs = await taskLogController.getTaskLogsByPlantId(req.params.plantId);
    res.json(taskLogs);
  } catch (error) {
    next(error);
  }
});

// Create a task log
router.post('/', async (req, res, next) => {
  try {
    const taskLog = await taskLogController.createTaskLog(req.body);
    res.status(201).json(taskLog);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
