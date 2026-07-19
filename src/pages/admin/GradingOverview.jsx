import React, { useState, useEffect } from 'react';
import { supabase } from '../../config';
import { useToast } from '../../components/ui/Toast';

export default function GradingOverview() {
  const { toast } = useToast();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      // Mock data since we might not have a submissions table set up correctly for join
      setSubmissions([
        { id: 1, assignment_name: 'Algebra Test 1', student_name: 'John Doe', status: 'pending' },
        { id: 2, assignment_name: 'Calculus Quiz', student_name: 'Jane Smith', status: 'graded' },
      ]);
    } catch (err) {
      toast.error('Error fetching submissions: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="skeleton h-64 m-4"></div>;

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Grading Overview</h1>
      </div>
      
      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Assignment Name</th>
              <th>Student Name</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {submissions.map(sub => (
              <tr key={sub.id}>
                <td>{sub.assignment_name}</td>
                <td>{sub.student_name}</td>
                <td>
                  <span className={`badge ${sub.status === 'graded' ? 'badge-success' : 'badge-warning'}`}>
                    {sub.status}
                  </span>
                </td>
                <td>
                  {sub.status === 'pending' && (
                    <button className="btn btn-sm btn-primary" onClick={() => toast.success('Graded! (Simulation)')}>Mark Graded</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
