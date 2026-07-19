import React from 'react';
import { useToast } from '../../components/ui/Toast';
import { DEFAULT_BRANCHES } from '../../config';

export default function SettingsPage() {
  const { toast } = useToast();

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Settings</h1>
      </div>
      
      <div className="admin-grid">
        <div className="admin-card card">
          <h3>Branch Management</h3>
          <ul className="mt-4 mb-4">
            {DEFAULT_BRANCHES.map(branch => (
              <li key={branch} className="flex justify-between items-center mb-2 border-b pb-2">
                <span>{branch}</span>
                <button className="btn btn-sm btn-error" onClick={() => toast.error('Cannot deactivate default branch (Simulation)')}>Deactivate</button>
              </li>
            ))}
          </ul>
          <button className="btn btn-primary w-full" onClick={() => toast.success('Add Branch modal (Simulation)')}>Add New Branch</button>
        </div>

        <div className="admin-card card">
          <h3>System Information</h3>
          <div className="mt-4 space-y-2">
            <p><strong>App Version:</strong> 1.0.0</p>
            <p><strong>React Version:</strong> 18.2.0</p>
            <p><strong>Environment:</strong> Production</p>
            <p><strong>Database:</strong> Supabase PostgreSQL</p>
          </div>
        </div>
      </div>
    </div>
  );
}
