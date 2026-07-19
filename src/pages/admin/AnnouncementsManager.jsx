import React, { useState, useEffect } from 'react';
import { supabase } from '../../config';
import { useToast } from '../../components/ui/Toast';

export default function AnnouncementsManager() {
  const { toast } = useToast();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const { data, error } = await supabase.from('announcements').select('*');
      if (error && error.code !== '42P01') throw error;
      setAnnouncements(data || []);
    } catch (err) {
      toast.error('Error fetching announcements: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="skeleton h-64 m-4"></div>;

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Announcements Manager</h1>
        <button className="btn btn-primary" onClick={() => toast.success('Add Announcement (Simulation)')}>New Announcement</button>
      </div>
      
      <div className="admin-grid">
        {announcements.length === 0 ? <p>No announcements found.</p> : announcements.map(ann => (
          <div key={ann.id} className="admin-card card">
            <h3>{ann.title}</h3>
            <p>{ann.content}</p>
            <div className="mt-2 text-sm text-gray-500">
              {ann.level && <span>Level: {ann.level} | </span>}
              {ann.branch && <span>Branch: {ann.branch} | </span>}
              <span>Priority: {ann.priority}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
