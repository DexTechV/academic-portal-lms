import React, { useState, useEffect } from 'react';
import { supabase } from '../../config';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../components/ui/Toast';

export default function StudentManagement() {
  const { toast } = useToast();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('role', 'student');
      if (error) throw error;
      setStudents(data || []);
    } catch (err) {
      toast.error('Error fetching students: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(s => 
    s.full_name?.toLowerCase().includes(search.toLowerCase()) || 
    s.student_code?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="skeleton h-64 m-4"></div>;

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Student Management</h1>
      </div>
      <div className="filters-bar">
        <input 
          type="text" 
          placeholder="Search by Name or Code..." 
          className="input-field" 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
        />
      </div>
      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Code</th>
              <th>Email</th>
              <th>Level</th>
              <th>Branch</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map(student => (
              <tr key={student.id} onClick={() => alert('View Profile: ' + student.full_name)} className="cursor-pointer hover:bg-gray-50">
                <td>{student.full_name}</td>
                <td>{student.student_code}</td>
                <td>{student.email}</td>
                <td>{student.level}</td>
                <td>{student.branch}</td>
                <td><span className="badge badge-success">{student.status || 'Active'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
