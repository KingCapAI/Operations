import { useState, useCallback } from 'react';
import LogDrink from './components/LogDrink';
import Dashboard from './components/Dashboard';
import History from './components/History';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('log');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleDataChange = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'log':
        return <LogDrink onLogAdded={handleDataChange} />;
      case 'dashboard':
        return <Dashboard key={refreshKey} />;
      case 'history':
        return <History onUpdate={handleDataChange} key={refreshKey} />;
      default:
        return <LogDrink onLogAdded={handleDataChange} />;
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🥤 Beverage Tracker</h1>
      </header>

      <main className="app-content">{renderContent()}</main>

      <nav className="tab-bar">
        <button
          className={`tab-btn ${activeTab === 'log' ? 'active' : ''}`}
          onClick={() => setActiveTab('log')}
        >
          <span className="tab-icon">➕</span>
          <span className="tab-label">Log</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <span className="tab-icon">📊</span>
          <span className="tab-label">Dashboard</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <span className="tab-icon">📝</span>
          <span className="tab-label">History</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
