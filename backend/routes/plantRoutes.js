const express = require('express');
const router = express.Router();
const plantController = require('../controllers/plantController');
const openFarmService = require('../services/openFarmService');

// Get all plants (optionally filtered by status)
router.get('/', async (req, res, next) => {
  try {
    const { status } = req.query;
    const plants = await plantController.getAllPlants(status);
    res.json(plants);
  } catch (error) {
    next(error);
  }
});

// Get a single plant by ID
router.get('/:id', async (req, res, next) => {
  try {
    const plant = await plantController.getPlantById(req.params.id);
    if (!plant) {
      return res.status(404).json({ error: 'Plant not found' });
    }
    res.json(plant);
  } catch (error) {
    next(error);
  }
});

// Search OpenFarm for crops
router.get('/search/openfarm', async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ error: 'Query parameter "q" is required' });
    }
    
    const crops = await openFarmService.searchCrops(q);
    res.json(crops);
  } catch (error) {
    next(error);
  }
});

// Get crop details from OpenFarm
router.get('/openfarm/:slug', async (req, res, next) => {
  try {
    const cropData = await openFarmService.getCropDetails(req.params.slug);
    if (!cropData) {
      return res.status(404).json({ error: 'Crop not found' });
    }
    
    const plantData = openFarmService.extractPlantData(cropData);
    res.json(plantData);
  } catch (error) {
    next(error);
  }
});

// Create a new plant
router.post('/', async (req, res, next) => {
  try {
    const plant = await plantController.createPlant(req.body);
    res.status(201).json(plant);
  } catch (error) {
    next(error);
  }
});

// Update a plant
router.put('/:id', async (req, res, next) => {
  try {
    const plant = await plantController.updatePlant(req.params.id, req.body);
    if (!plant) {
      return res.status(404).json({ error: 'Plant not found' });
    }
    res.json(plant);
  } catch (error) {
    next(error);
  }
});

// Delete a plant
router.delete('/:id', async (req, res, next) => {
  try {
    const plant = await plantController.deletePlant(req.params.id);
    if (!plant) {
      return res.status(404).json({ error: 'Plant not found' });
    }
    res.json({ message: 'Plant deleted successfully', plant });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
