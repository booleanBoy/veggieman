import React, { useState, useEffect } from 'react';
import { getTaskLogs } from '../api/api';

function TaskHistoryPage() {
  const [taskLogs, setTaskLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    fetchTaskLogs();
  }, []);

  const fetchTaskLogs = async () => {
    try {
      setLoading(true);
      const response = await getTaskLogs();
      setTaskLogs(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load task history');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = filterType === 'all' 
    ? taskLogs 
    : taskLogs.filter(log => log.task_type === filterType);

  const getTaskIcon = (taskType) => {
    switch (taskType) {
      case 'watering':
        return '💧';
      case 'planting':
        return '🌱';
      case 'harvesting':
        return '🌾';
      default:
        return '📝';
    }
  };

  if (loading) {
    return <div className="loading">Loading task history...</div>;
  }

  return (
    <div>
      <h1>Task History</h1>
      
      {error && <div className="error">{error}</div>}
      
      <div className="filter-bar">
        <button 
          className={`btn ${filterType === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilterType('all')}
        >
          All Tasks
        </button>
        <button 
          className={`btn ${filterType === 'watering' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilterType('watering')}
        >
          💧 Watering
        </button>
        <button 
          className={`btn ${filterType === 'planting' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilterType('planting')}
        >
          🌱 Planting
        </button>
        <button 
          className={`btn ${filterType === 'harvesting' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilterType('harvesting')}
        >
          🌾 Harvesting
        </button>
      </div>

      <div className="card">
        {filteredLogs.length === 0 ? (
          <p>No task history found. Start logging your garden activities!</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Plant</th>
                <th>Task Type</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.id}>
                  <td>{new Date(log.completed_at).toLocaleString()}</td>
                  <td>{log.species_name}</td>
                  <td>
                    {getTaskIcon(log.task_type)} {log.task_type}
                  </td>
                  <td>{log.notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2>About Task History</h2>
        <p>
          This page shows all completed tasks for your plants. You can use this data for:
        </p>
        <ul style={{ marginLeft: '20px', lineHeight: '1.8' }}>
          <li>Tracking your garden activities throughout the season</li>
          <li>Planning for next year based on what worked well</li>
          <li>Identifying patterns in plant care and maintenance</li>
          <li>Analyzing yearly performance and harvest times</li>
        </ul>
      </div>
    </div>
  );
}

export default TaskHistoryPage;
