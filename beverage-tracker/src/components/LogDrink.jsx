import { useState } from 'react';
import { addLog } from '../utils/storage';

const beverageTypes = [
  { id: 'coke-zero', label: 'Coke Zero', emoji: '🥤', color: '#000000' },
  { id: 'diet-coke', label: 'Diet Coke', emoji: '🥤', color: '#C4C4C4' },
];

const containerTypes = [
  { id: 'can', label: 'Can', emoji: '🥫' },
  { id: 'bottle', label: 'Bottle', emoji: '🍾' },
  { id: 'fountain', label: 'Fountain', emoji: '🥤' },
];

export default function LogDrink({ onLogAdded }) {
  const [selectedBeverage, setSelectedBeverage] = useState(null);
  const [selectedContainer, setSelectedContainer] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleLog = () => {
    if (!selectedBeverage || !selectedContainer) return;

    addLog({
      beverage: selectedBeverage,
      container: selectedContainer,
    });

    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      setSelectedBeverage(null);
      setSelectedContainer(null);
    }, 1500);

    if (onLogAdded) onLogAdded();
  };

  return (
    <div className="log-drink">
      <h2>Log a Drink</h2>

      {showSuccess && (
        <div className="success-message">
          ✓ Logged successfully!
        </div>
      )}

      <div className="selection-section">
        <h3>What are you drinking?</h3>
        <div className="options-grid">
          {beverageTypes.map((bev) => (
            <button
              key={bev.id}
              className={`option-btn beverage-btn ${selectedBeverage === bev.id ? 'selected' : ''}`}
              onClick={() => setSelectedBeverage(bev.id)}
              style={{
                '--accent-color': bev.color,
              }}
            >
              <span className="option-emoji">{bev.emoji}</span>
              <span className="option-label">{bev.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="selection-section">
        <h3>Container type?</h3>
        <div className="options-grid three-col">
          {containerTypes.map((cont) => (
            <button
              key={cont.id}
              className={`option-btn container-btn ${selectedContainer === cont.id ? 'selected' : ''}`}
              onClick={() => setSelectedContainer(cont.id)}
            >
              <span className="option-emoji">{cont.emoji}</span>
              <span className="option-label">{cont.label}</span>
            </button>
          ))}
        </div>
      </div>

      <button
        className="log-btn"
        onClick={handleLog}
        disabled={!selectedBeverage || !selectedContainer}
      >
        Log Drink
      </button>
    </div>
  );
}
