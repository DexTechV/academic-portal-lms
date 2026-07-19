import React, { useState, useEffect } from 'react';
import { supabase } from '../../config';
import { useToast } from '../../components/ui/Toast';

export default function SessionsManagement() {
  const { toast } = useToast();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const { data, error } = await supabase.from('sessions').select('*');
      if (error) throw error;
      setSessions(data || []);
    } catch (err) {
      toast.error('Error fetching sessions: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSession = () => {
    toast.success('Open Add Session Modal (Simulation)');
  };

  if (loading) return <div className="skeleton h-64 m-4"></div>;

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Sessions Management</h1>
        <button className="btn btn-primary" onClick={handleAddSession}>Add Session</button>
      </div>
      
      <div className="admin-grid">
        {sessions.length === 0 ? <p>No sessions found.</p> : sessions.map(session => (
          <div key={session.id} className="admin-card card">
            <h3>{session.title}</h3>
            <p>{session.description}</p>
            <p className="text-sm text-gray-500">Topic: {session.topic} | Level: {session.level}</p>
            <div className="mt-4 flex gap-2">
              <span className={`badge ${session.is_published ? 'badge-success' : 'badge-warning'}`}>
                {session.is_published ? 'Published' : 'Draft'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
