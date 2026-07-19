import React, { useState, useEffect } from 'react';
import { useToast } from '../../components/ui/Toast';
import { DEFAULT_BRANCHES } from '../../config';

export default function SettingsPage() {
  const toast = useToast();
  const [settings, setSettings] = useState({
    syncWithGoogleSheets: false,
    autoVerifyMockEmails: true,
  });

  useEffect(() => {
    const cached = localStorage.getItem('dr_gouda_settings');
    if (cached) {
      try {
        setSettings(JSON.parse(cached));
      } catch (e) {
        console.error('Failed to parse settings');
      }
    }
  }, []);

  function handleToggle(key) {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    localStorage.setItem('dr_gouda_settings', JSON.stringify(updated));
    toast.success('Setting updated successfully!');
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>⚙️ System Settings</h1>
      </div>
      
      <div className="admin-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginTop: '24px' }}>
        {/* Sync Settings */}
        <div className="admin-card card">
          <h3>Integrations & Data</h3>
          <div className="mt-4" style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
            <label className="flex items-center justify-between" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
              <div>
                <strong>Sync with Google Sheets</strong>
                <div className="text-sm text-muted">Pull student marks from legacy Google Sheets CSV URLs instead of Supabase</div>
              </div>
              <input 
                type="checkbox" 
                checked={settings.syncWithGoogleSheets}
                onChange={() => handleToggle('syncWithGoogleSheets')}
                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              />
            </label>

            <label className="flex items-center justify-between" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
              <div>
                <strong>Local Auto-Verify Mock Emails</strong>
                <div className="text-sm text-muted">Bypass email checking in local database offline testing</div>
              </div>
              <input 
                type="checkbox" 
                checked={settings.autoVerifyMockEmails}
                onChange={() => handleToggle('autoVerifyMockEmails')}
                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              />
            </label>
          </div>
        </div>

        {/* Branches */}
        <div className="admin-card card">
          <h3>Branch Management</h3>
          <ul className="mt-4 mb-4" style={{ margin: '16px 0' }}>
            {DEFAULT_BRANCHES.map(branch => (
              <li key={branch} className="flex justify-between items-center mb-2" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', borderBottom: '1px solid var(--border-light)', paddingBottom: '8px' }}>
                <span>{branch}</span>
                <button className="btn btn-sm btn-danger" onClick={() => toast.error('Cannot deactivate default branch (Simulation)')}>Deactivate</button>
              </li>
            ))}
          </ul>
          <button className="btn btn-primary w-full" onClick={() => toast.success('Add Branch modal (Simulation)')}>Add New Branch</button>
        </div>

        {/* Sys info */}
        <div className="admin-card card">
          <h3>System Information</h3>
          <div className="mt-4" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
            <p><strong>App Version:</strong> 1.0.0</p>
            <p><strong>React Version:</strong> 18.2.0</p>
            <p><strong>Environment:</strong> Local Mock Fallback Mode</p>
            <p><strong>Database Status:</strong> Connected to Local Fallback / Supabase Auto-detect</p>
          </div>
        </div>
      </div>
    </div>
  );
}
