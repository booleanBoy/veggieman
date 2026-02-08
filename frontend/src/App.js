import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, NavLink } from 'react-router-dom';
import PlantsPage from './pages/PlantsPage';
import AddPlantPage from './pages/AddPlantPage';
import SettingsPage from './pages/SettingsPage';
import TaskHistoryPage from './pages/TaskHistoryPage';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="nav">
          <ul>
            <li>
              <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''}>
                Plants
              </NavLink>
            </li>
            <li>
              <NavLink to="/add-plant" className={({ isActive }) => isActive ? 'active' : ''}>
                Add Plant
              </NavLink>
            </li>
            <li>
              <NavLink to="/task-history" className={({ isActive }) => isActive ? 'active' : ''}>
                Task History
              </NavLink>
            </li>
            <li>
              <NavLink to="/settings" className={({ isActive }) => isActive ? 'active' : ''}>
                Settings
              </NavLink>
            </li>
          </ul>
        </nav>
        
        <div className="container">
          <Routes>
            <Route path="/" element={<PlantsPage />} />
            <Route path="/add-plant" element={<AddPlantPage />} />
            <Route path="/task-history" element={<TaskHistoryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
