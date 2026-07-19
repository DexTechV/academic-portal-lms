import React, { useState, useEffect } from 'react';
import { supabase } from '../../config';
import { useToast } from '../../components/ui/Toast';

export default function AssignmentsManagement() {
  const { toast } = useToast();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const { data, error } = await supabase.from('assignments').select('*');
      if (error) throw error;
      setAssignments(data || []);
    } catch (err) {
      toast.error('Error fetching assignments: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="skeleton h-64 m-4"></div>;

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Assignments Management</h1>
        <button className="btn btn-primary" onClick={() => toast.success('Add Assignment (Simulation)')}>Add Assignment</button>
      </div>
      
      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Due Date</th>
              <th>Max Points</th>
              <th>Level</th>
              <th>Branch</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map(a => (
              <tr key={a.id}>
                <td>{a.title}</td>
                <td>{new Date(a.due_date).toLocaleDateString()}</td>
                <td>{a.max_points}</td>
                <td>{a.level}</td>
                <td>{a.branch}</td>
                <td>
                  <button className="btn btn-sm">Edit</button>
                </td>
              </tr>
            ))}
            {assignments.length === 0 && <tr><td colSpan="6" className="text-center">No assignments found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
