const STORAGE_KEY = 'beverage-tracker-logs';

export const getLogs = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading logs:', error);
    return [];
  }
};

export const saveLogs = (logs) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
    return true;
  } catch (error) {
    console.error('Error saving logs:', error);
    return false;
  }
};

export const addLog = (log) => {
  const logs = getLogs();
  const newLog = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    ...log,
  };
  logs.unshift(newLog);
  saveLogs(logs);
  return newLog;
};

export const deleteLog = (id) => {
  const logs = getLogs();
  const filtered = logs.filter((log) => log.id !== id);
  saveLogs(filtered);
  return filtered;
};

export const clearAllLogs = () => {
  saveLogs([]);
};
