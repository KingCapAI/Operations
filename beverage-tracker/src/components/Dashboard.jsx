import { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { format, subDays, startOfDay, isAfter, parseISO } from 'date-fns';
import { getLogs } from '../utils/storage';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function Dashboard() {
  const logs = getLogs();

  const stats = useMemo(() => {
    const today = startOfDay(new Date());
    const weekAgo = subDays(today, 7);
    const monthAgo = subDays(today, 30);

    const todayLogs = logs.filter((log) =>
      isAfter(parseISO(log.timestamp), today)
    );

    const weekLogs = logs.filter((log) =>
      isAfter(parseISO(log.timestamp), weekAgo)
    );

    const monthLogs = logs.filter((log) =>
      isAfter(parseISO(log.timestamp), monthAgo)
    );

    // Beverage breakdown
    const beverageCounts = logs.reduce((acc, log) => {
      acc[log.beverage] = (acc[log.beverage] || 0) + 1;
      return acc;
    }, {});

    // Container breakdown
    const containerCounts = logs.reduce((acc, log) => {
      acc[log.container] = (acc[log.container] || 0) + 1;
      return acc;
    }, {});

    // Daily trend for past 7 days
    const dailyTrend = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dayStart = startOfDay(date);
      const dayEnd = startOfDay(subDays(date, -1));

      const dayLogs = logs.filter((log) => {
        const logDate = parseISO(log.timestamp);
        return isAfter(logDate, dayStart) && !isAfter(logDate, dayEnd);
      });

      dailyTrend.push({
        date: format(date, 'EEE'),
        fullDate: format(date, 'MMM d'),
        count: dayLogs.length,
        cokeZero: dayLogs.filter((l) => l.beverage === 'coke-zero').length,
        dietCoke: dayLogs.filter((l) => l.beverage === 'diet-coke').length,
      });
    }

    return {
      total: logs.length,
      today: todayLogs.length,
      thisWeek: weekLogs.length,
      thisMonth: monthLogs.length,
      avgPerDay: weekLogs.length > 0 ? (weekLogs.length / 7).toFixed(1) : 0,
      beverageCounts,
      containerCounts,
      dailyTrend,
    };
  }, [logs]);

  const beverageChartData = {
    labels: ['Coke Zero', 'Diet Coke'],
    datasets: [
      {
        data: [
          stats.beverageCounts['coke-zero'] || 0,
          stats.beverageCounts['diet-coke'] || 0,
        ],
        backgroundColor: ['#000000', '#C4C4C4'],
        borderColor: ['#000000', '#888888'],
        borderWidth: 2,
      },
    ],
  };

  const containerChartData = {
    labels: ['Can', 'Bottle', 'Fountain'],
    datasets: [
      {
        data: [
          stats.containerCounts['can'] || 0,
          stats.containerCounts['bottle'] || 0,
          stats.containerCounts['fountain'] || 0,
        ],
        backgroundColor: ['#e74c3c', '#3498db', '#2ecc71'],
        borderWidth: 2,
      },
    ],
  };

  const trendChartData = {
    labels: stats.dailyTrend.map((d) => d.date),
    datasets: [
      {
        label: 'Coke Zero',
        data: stats.dailyTrend.map((d) => d.cokeZero),
        borderColor: '#000000',
        backgroundColor: 'rgba(0, 0, 0, 0.1)',
        tension: 0.3,
        fill: true,
      },
      {
        label: 'Diet Coke',
        data: stats.dailyTrend.map((d) => d.dietCoke),
        borderColor: '#888888',
        backgroundColor: 'rgba(136, 136, 136, 0.1)',
        tension: 0.3,
        fill: true,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  const lineChartOptions = {
    ...chartOptions,
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    },
  };

  if (logs.length === 0) {
    return (
      <div className="dashboard empty-state">
        <h2>Dashboard</h2>
        <div className="empty-message">
          <span className="empty-icon">📊</span>
          <p>No drinks logged yet!</p>
          <p className="empty-hint">Start tracking to see your stats here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h2>Dashboard</h2>

      <div className="stats-grid">
        <div className="stat-card highlight">
          <span className="stat-value">{stats.today}</span>
          <span className="stat-label">Today</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.thisWeek}</span>
          <span className="stat-label">This Week</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.avgPerDay}</span>
          <span className="stat-label">Daily Avg</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">All Time</span>
        </div>
      </div>

      <div className="chart-section">
        <h3>7-Day Trend</h3>
        <div className="chart-container line-chart">
          <Line data={trendChartData} options={lineChartOptions} />
        </div>
      </div>

      <div className="charts-row">
        <div className="chart-section half">
          <h3>By Beverage</h3>
          <div className="chart-container doughnut-chart">
            <Doughnut data={beverageChartData} options={chartOptions} />
          </div>
        </div>

        <div className="chart-section half">
          <h3>By Container</h3>
          <div className="chart-container doughnut-chart">
            <Doughnut data={containerChartData} options={chartOptions} />
          </div>
        </div>
      </div>
    </div>
  );
}
