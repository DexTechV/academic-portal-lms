import React, { useState } from 'react';
import { supabase } from '../../config';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../components/ui/Toast';
import * as XLSX from 'xlsx';

export default function MarksManagement() {
  const { toast } = useToast();
  const [mode, setMode] = useState('manual');
  
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet);
        console.log('Parsed Excel:', json);
        toast.success(`Successfully parsed ${json.length} records. (Simulation)`);
      } catch (err) {
        toast.error('Failed to parse Excel file');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    toast.success('Mark submitted manually! (Simulation)');
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Marks Management</h1>
        <div className="action-buttons">
          <button className={`btn ${mode === 'manual' ? 'btn-primary' : ''}`} onClick={() => setMode('manual')}>Manual Entry</button>
          <button className={`btn ${mode === 'bulk' ? 'btn-primary' : ''}`} onClick={() => setMode('bulk')}>Bulk Upload</button>
        </div>
      </div>
      
      {mode === 'manual' ? (
        <div className="admin-card card max-w-md">
          <form onSubmit={handleManualSubmit}>
            <div className="form-group">
              <label>Student</label>
              <select className="select-field"><option>Select Student...</option></select>
            </div>
            <div className="form-group">
              <label>Exam Name</label>
              <input type="text" className="input-field" required />
            </div>
            <div className="form-group">
              <label>Score</label>
              <input type="number" className="input-field" required />
            </div>
            <div className="form-group">
              <label>Max Score</label>
              <input type="number" className="input-field" required />
            </div>
            <button type="submit" className="btn btn-primary w-full">Save Mark</button>
          </form>
        </div>
      ) : (
        <div className="admin-card card max-w-md">
          <h3>Upload Excel File</h3>
          <p className="mb-4">File should have columns: student_code, exam_name, score, max_score</p>
          <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} className="input-field" />
        </div>
      )}
    </div>
  );
}
