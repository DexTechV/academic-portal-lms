import React, { useState, useEffect } from 'react';
import { supabase } from '../../config';
import { useToast } from '../../components/ui/Toast';

export default function CalendarManagement() {
  const { toast } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase.from('calendar_events').select('*');
      if (error && error.code !== '42P01') throw error;
      setEvents(data || []);
    } catch (err) {
      toast.error('Error fetching events: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="skeleton h-64 m-4"></div>;

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Calendar Management</h1>
        <button className="btn btn-primary" onClick={() => toast.success('Add Event (Simulation)')}>Add Event</button>
      </div>
      
      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Exam Date</th>
              <th>Branch</th>
              <th>Level</th>
              <th>Topics</th>
              <th>Notes</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map(ev => (
              <tr key={ev.id}>
                <td>{new Date(ev.exam_date).toLocaleDateString()}</td>
                <td>{ev.branch}</td>
                <td>{ev.level}</td>
                <td>{ev.topics}</td>
                <td>{ev.notes}</td>
                <td>
                  <button className="btn btn-sm">Edit</button>
                </td>
              </tr>
            ))}
            {events.length === 0 && <tr><td colSpan="6" className="text-center">No calendar events found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
