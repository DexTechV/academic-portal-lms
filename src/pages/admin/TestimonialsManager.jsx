import React, { useState, useEffect } from 'react';
import { supabase } from '../../config';
import { useToast } from '../../components/ui/Toast';

export default function TestimonialsManager() {
  const { toast } = useToast();
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      const { data, error } = await supabase.from('testimonials').select('*');
      if (error && error.code !== '42P01') throw error;
      setTestimonials(data || []);
    } catch (err) {
      toast.error('Error fetching testimonials: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="skeleton h-64 m-4"></div>;

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Testimonials Manager</h1>
        <button className="btn btn-primary" onClick={() => toast.success('Add Testimonial (Simulation)')}>Add Testimonial</button>
      </div>
      
      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Grade Achieved</th>
              <th>Branch</th>
              <th>Quote</th>
              <th>Visible</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {testimonials.map(t => (
              <tr key={t.id}>
                <td>{t.student_name}</td>
                <td>{t.grade_achieved}</td>
                <td>{t.branch}</td>
                <td className="max-w-xs truncate">{t.quote}</td>
                <td><span className={`badge ${t.is_visible ? 'badge-success' : 'badge-warning'}`}>{t.is_visible ? 'Yes' : 'No'}</span></td>
                <td>
                  <button className="btn btn-sm">Toggle Visibility</button>
                </td>
              </tr>
            ))}
            {testimonials.length === 0 && <tr><td colSpan="6" className="text-center">No testimonials found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
