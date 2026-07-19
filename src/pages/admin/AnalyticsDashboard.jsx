import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import './AdminPages.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

export default function AnalyticsDashboard() {
  const barData = {
    labels: ['A*', 'A', 'B', 'C', 'D', 'E'],
    datasets: [
      {
        label: 'Grade Distribution',
        data: [42, 50, 30, 15, 5, 2],
        backgroundColor: '#667eea',
      },
    ],
  };

  const pieData = {
    labels: ['Maadi', 'Zayed', 'New Cairo'],
    datasets: [
      {
        label: 'Students by Branch',
        data: [120, 80, 95],
        backgroundColor: ['#667eea', '#764ba2', '#28a745'],
      },
    ],
  };

  const lineData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Average Performance Over Time',
        data: [75, 78, 80, 82, 85, 88],
        borderColor: '#764ba2',
        backgroundColor: '#764ba2',
      },
    ],
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Analytics Dashboard</h1>
      </div>
      
      <div className="admin-grid">
        <div className="admin-card card">
          <h3>Grade Distribution</h3>
          <Bar data={barData} />
        </div>
        <div className="admin-card card">
          <h3>Branch Comparison</h3>
          <Pie data={pieData} />
        </div>
        <div className="admin-card card" style={{ gridColumn: '1 / -1' }}>
          <h3>Performance Over Time</h3>
          <Line data={lineData} />
        </div>
      </div>
    </div>
  );
}
