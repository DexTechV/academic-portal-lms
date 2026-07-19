import React, { useState, useEffect } from 'react';
import { supabase } from '../../config';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../components/ui/Toast';
import './AdminPages.css';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data: students, error: stdErr } = await supabase.from('profiles').select('id', { count: 'exact' }).eq('role', 'student');
      if (stdErr) throw stdErr;

      const { data: exams, error: exmErr } = await supabase.from('exams').select('id', { count: 'exact' });
      if (exmErr) throw exmErr;

      setStats({
        totalStudents: students?.length || 0,
        totalExams: exams?.length || 0,
        avgPerformance: 85,
        aStarCount: 42,
        passRate: 95,
        branches: 3
      });
    } catch (err) {
      toast.error('Failed to load stats: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="skeleton h-64 m-4"></div>;

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
      </div>
      <div className="admin-stats-grid">
        <div className="admin-card card">
          <h3>Total Students</h3>
          <p className="text-2xl font-bold">{stats.totalStudents}</p>
        </div>
        <div className="admin-card card">
          <h3>Active Branches</h3>
          <p className="text-2xl font-bold">{stats.branches}</p>
        </div>
        <div className="admin-card card">
          <h3>Total Exams</h3>
          <p className="text-2xl font-bold">{stats.totalExams}</p>
        </div>
        <div className="admin-card card">
          <h3>Avg Performance</h3>
          <p className="text-2xl font-bold">{stats.avgPerformance}%</p>
        </div>
        <div className="admin-card card">
          <h3>A* Count</h3>
          <p className="text-2xl font-bold">{stats.aStarCount}</p>
        </div>
        <div className="admin-card card">
          <h3>Pass Rate</h3>
          <p className="text-2xl font-bold">{stats.passRate}%</p>
        </div>
      </div>
    </div>
  );
}
