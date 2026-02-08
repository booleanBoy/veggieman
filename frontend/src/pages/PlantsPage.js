import React, { useState, useEffect } from 'react';
import { getPlants, updatePlant, deletePlant, createTaskLog } from '../api/api';

function PlantsPage() {
  const [plants, setPlants] = useState([]);
  const [filteredPlants, setFilteredPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchPlants();
  }, []);

  useEffect(() => {
    filterPlants();
  }, [plants, filter]);

  const fetchPlants = async () => {
    try {
      setLoading(true);
      const response = await getPlants();
      setPlants(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load plants');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterPlants = () => {
    if (filter === 'all') {
      setFilteredPlants(plants);
    } else {
      setFilteredPlants(plants.filter(plant => plant.status === filter));
    }
  };

  const handleStatusChange = async (plantId, newStatus) => {
    try {
      await updatePlant(plantId, { status: newStatus });
      await fetchPlants();
    } catch (err) {
      alert('Failed to update plant status');
      console.error(err);
    }
  };

  const handleWatering = async (plantId) => {
    try {
      await createTaskLog({
        plant_id: plantId,
        task_type: 'watering',
        notes: 'Watered from dashboard',
      });
      await fetchPlants();
      alert('Watering logged successfully!');
    } catch (err) {
      alert('Failed to log watering');
      console.error(err);
    }
  };

  const handleHarvest = async (plantId) => {
    try {
      await createTaskLog({
        plant_id: plantId,
        task_type: 'harvesting',
        notes: 'Harvested from dashboard',
      });
      await fetchPlants();
      alert('Harvest logged successfully!');
    } catch (err) {
      alert('Failed to log harvest');
      console.error(err);
    }
  };

  const handleDelete = async (plantId) => {
    if (!window.confirm('Are you sure you want to delete this plant?')) {
      return;
    }
    
    try {
      await deletePlant(plantId);
      await fetchPlants();
    } catch (err) {
      alert('Failed to delete plant');
      console.error(err);
    }
  };

  const calculateNextWatering = (plant) => {
    if (!plant.last_watered_date || !plant.watering_interval_days) {
      return 'Not set';
    }
    
    const lastWatered = new Date(plant.last_watered_date);
    const nextWatering = new Date(lastWatered);
    nextWatering.setDate(nextWatering.getDate() + plant.watering_interval_days);
    
    return nextWatering.toLocaleDateString();
  };

  const calculateHarvestDate = (plant) => {
    if (!plant.planting_date || !plant.days_to_maturity) {
      return 'Not set';
    }
    
    const plantingDate = new Date(plant.planting_date);
    const harvestDate = new Date(plantingDate);
    harvestDate.setDate(harvestDate.getDate() + plant.days_to_maturity);
    
    return harvestDate.toLocaleDateString();
  };

  if (loading) {
    return <div className="loading">Loading plants...</div>;
  }

  return (
    <div>
      <h1>My Plants</h1>
      
      {error && <div className="error">{error}</div>}
      
      <div className="filter-bar">
        <button 
          className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('all')}
        >
          All
        </button>
        <button 
          className={`btn ${filter === 'planned' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('planned')}
        >
          Planned
        </button>
        <button 
          className={`btn ${filter === 'planted' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('planted')}
        >
          Planted
        </button>
        <button 
          className={`btn ${filter === 'growing' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('growing')}
        >
          Growing
        </button>
        <button 
          className={`btn ${filter === 'harvested' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('harvested')}
        >
          Harvested
        </button>
        <button 
          className={`btn ${filter === 'archived' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('archived')}
        >
          Archived
        </button>
      </div>

      <div className="card">
        {filteredPlants.length === 0 ? (
          <p>No plants found. Add your first plant to get started!</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Species</th>
                <th>Status</th>
                <th>Planted Date</th>
                <th>Next Watering</th>
                <th>Expected Harvest</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlants.map((plant) => (
                <tr key={plant.id}>
                  <td>{plant.species_name}</td>
                  <td>
                    <span className={`status-badge status-${plant.status}`}>
                      {plant.status}
                    </span>
                  </td>
                  <td>{new Date(plant.planting_date).toLocaleDateString()}</td>
                  <td>{calculateNextWatering(plant)}</td>
                  <td>{calculateHarvestDate(plant)}</td>
                  <td>
                    {(plant.status === 'planted' || plant.status === 'growing') && (
                      <>
                        <button 
                          className="btn btn-primary btn-small"
                          onClick={() => handleWatering(plant.id)}
                        >
                          💧 I watered it
                        </button>
                        {plant.status === 'planted' && (
                          <button 
                            className="btn btn-secondary btn-small"
                            onClick={() => handleStatusChange(plant.id, 'growing')}
                          >
                            🌱 It's growing
                          </button>
                        )}
                        {plant.status === 'growing' && (
                          <button 
                            className="btn btn-warning btn-small"
                            onClick={() => handleHarvest(plant.id)}
                          >
                            🌾 I harvested it
                          </button>
                        )}
                      </>
                    )}
                    {plant.status === 'planned' && (
                      <button 
                        className="btn btn-secondary btn-small"
                        onClick={() => handleStatusChange(plant.id, 'planted')}
                      >
                        🌱 I planted it
                      </button>
                    )}
                    {plant.status === 'harvested' && (
                      <button 
                        className="btn btn-secondary btn-small"
                        onClick={() => handleStatusChange(plant.id, 'archived')}
                      >
                        📦 Archive
                      </button>
                    )}
                    <button 
                      className="btn btn-danger btn-small"
                      onClick={() => handleDelete(plant.id)}
                    >
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default PlantsPage;
