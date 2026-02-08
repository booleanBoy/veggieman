import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchCrops, getCropDetails, createPlant } from '../api/api';

function AddPlantPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    species_name: '',
    planting_date: new Date().toISOString().split('T')[0],
    status: 'planned',
    watering_interval_days: 3,
    days_to_maturity: null,
    watering_amount: '1-2 inches per week',
    sowing_depth: '',
    harvest_notes: '',
  });

  const handleSearch = async (query) => {
    setSearchQuery(query);
    
    if (query.length < 2) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    try {
      setLoading(true);
      const response = await searchCrops(query);
      setSearchResults(response.data);
      setShowResults(true);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCrop = async (crop) => {
    try {
      setLoading(true);
      const slug = crop.attributes?.slug;
      
      if (slug) {
        const response = await getCropDetails(slug);
        const plantData = response.data;
        
        setFormData({
          ...formData,
          species_name: plantData.species_name || crop.attributes?.name || '',
          watering_interval_days: plantData.watering_interval_days || 3,
          days_to_maturity: plantData.days_to_maturity || null,
          watering_amount: plantData.watering_amount || '1-2 inches per week',
          sowing_depth: plantData.sowing_depth || '',
          harvest_notes: plantData.harvest_notes || '',
        });
      } else {
        setFormData({
          ...formData,
          species_name: crop.attributes?.name || '',
        });
      }
      
      setSearchQuery(crop.attributes?.name || '');
      setShowResults(false);
    } catch (err) {
      console.error('Failed to fetch crop details:', err);
      // Still set the species name even if details fail
      setFormData({
        ...formData,
        species_name: crop.attributes?.name || '',
      });
      setSearchQuery(crop.attributes?.name || '');
      setShowResults(false);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.species_name) {
      alert('Please enter or select a plant species');
      return;
    }

    try {
      setLoading(true);
      await createPlant(formData);
      alert('Plant added successfully!');
      navigate('/');
    } catch (err) {
      alert('Failed to add plant: ' + (err.response?.data?.error || err.message));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Add New Plant</h1>
      
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Search Plant Species (OpenFarm)</label>
            <div className="search-box">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                onFocus={() => searchResults.length > 0 && setShowResults(true)}
                placeholder="Search for a plant..."
              />
              {showResults && searchResults.length > 0 && (
                <div className="autocomplete-results">
                  {searchResults.map((crop) => (
                    <div
                      key={crop.id}
                      className="autocomplete-item"
                      onClick={() => handleSelectCrop(crop)}
                    >
                      {crop.attributes?.name}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>Species Name *</label>
            <input
              type="text"
              name="species_name"
              value={formData.species_name}
              onChange={handleChange}
              required
              placeholder="e.g., Tomato, Carrot, Lettuce"
            />
          </div>

          <div className="form-group">
            <label>Planting Date *</label>
            <input
              type="date"
              name="planting_date"
              value={formData.planting_date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Status</label>
            <select name="status" value={formData.status} onChange={handleChange}>
              <option value="planned">Planned</option>
              <option value="planted">Planted</option>
              <option value="growing">Growing</option>
            </select>
          </div>

          <div className="form-group">
            <label>Watering Interval (days)</label>
            <input
              type="number"
              name="watering_interval_days"
              value={formData.watering_interval_days || ''}
              onChange={handleChange}
              min="1"
              placeholder="e.g., 3"
            />
          </div>

          <div className="form-group">
            <label>Days to Maturity</label>
            <input
              type="number"
              name="days_to_maturity"
              value={formData.days_to_maturity || ''}
              onChange={handleChange}
              min="1"
              placeholder="e.g., 60"
            />
          </div>

          <div className="form-group">
            <label>Watering Amount</label>
            <input
              type="text"
              name="watering_amount"
              value={formData.watering_amount}
              onChange={handleChange}
              placeholder="e.g., 1-2 inches per week"
            />
          </div>

          <div className="form-group">
            <label>Sowing Depth</label>
            <input
              type="text"
              name="sowing_depth"
              value={formData.sowing_depth}
              onChange={handleChange}
              placeholder="e.g., 1/4 inch deep"
            />
          </div>

          <div className="form-group">
            <label>Harvest Notes</label>
            <textarea
              name="harvest_notes"
              value={formData.harvest_notes}
              onChange={handleChange}
              placeholder="Any notes about harvesting this plant..."
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Adding...' : 'Add Plant'}
            </button>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={() => navigate('/')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddPlantPage;
