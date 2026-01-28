import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { getLogs, deleteLog } from '../utils/storage';

const beverageLabels = {
  'coke-zero': { label: 'Coke Zero', emoji: '🥤' },
  'diet-coke': { label: 'Diet Coke', emoji: '🥤' },
};

const containerLabels = {
  can: { label: 'Can', emoji: '🥫' },
  bottle: { label: 'Bottle', emoji: '🍾' },
  fountain: { label: 'Fountain', emoji: '🥤' },
};

export default function History({ onUpdate }) {
  const [logs, setLogs] = useState(getLogs());
  const [confirmDelete, setConfirmDelete] = useState(null);

  const handleDelete = (id) => {
    if (confirmDelete === id) {
      const updated = deleteLog(id);
      setLogs(updated);
      setConfirmDelete(null);
      if (onUpdate) onUpdate();
    } else {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(null), 3000);
    }
  };

  const groupedLogs = logs.reduce((acc, log) => {
    const date = format(parseISO(log.timestamp), 'yyyy-MM-dd');
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(log);
    return acc;
  }, {});

  const sortedDates = Object.keys(groupedLogs).sort((a, b) =>
    new Date(b) - new Date(a)
  );

  if (logs.length === 0) {
    return (
      <div className="history empty-state">
        <h2>History</h2>
        <div className="empty-message">
          <span className="empty-icon">📝</span>
          <p>No drinks logged yet!</p>
          <p className="empty-hint">Your drink history will appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="history">
      <h2>History</h2>
      <p className="history-count">{logs.length} drinks logged</p>

      {sortedDates.map((date) => (
        <div key={date} className="history-day">
          <h3 className="day-header">
            {format(parseISO(date), 'EEEE, MMMM d')}
            <span className="day-count">{groupedLogs[date].length} drinks</span>
          </h3>

          <div className="history-list">
            {groupedLogs[date].map((log) => {
              const bev = beverageLabels[log.beverage] || { label: log.beverage, emoji: '🥤' };
              const cont = containerLabels[log.container] || { label: log.container, emoji: '📦' };

              return (
                <div key={log.id} className="history-item">
                  <div className="item-info">
                    <span className="item-time">
                      {format(parseISO(log.timestamp), 'h:mm a')}
                    </span>
                    <span className="item-details">
                      {bev.emoji} {bev.label} • {cont.emoji} {cont.label}
                    </span>
                  </div>
                  <button
                    className={`delete-btn ${confirmDelete === log.id ? 'confirm' : ''}`}
                    onClick={() => handleDelete(log.id)}
                  >
                    {confirmDelete === log.id ? 'Confirm?' : '×'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
