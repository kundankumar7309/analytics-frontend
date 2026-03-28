import React, { useState, useEffect } from 'react';
import FileUpload from '../FileUpload/FileUpload';
import { useNavigate } from 'react-router-dom';
import { DocumentTextIcon, CloudArrowUpIcon, ChartBarIcon } from '@heroicons/react/24/outline';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalFiles: 0,
    totalRows: 0,
    recentFiles: [],
  });
  const navigate = useNavigate();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = () => {
    const files = JSON.parse(localStorage.getItem('uploadedFiles') || '[]');
    const totalRows = files.reduce((sum, f) => sum + (f.analytics?.totalRows || 0), 0);
    
    setStats({
      totalFiles: files.length,
      totalRows: totalRows,
      recentFiles: files.slice(0, 5),
    });
  };

  const handleUploadSuccess = () => {
    loadStats();
  };

  const statCards = [
    {
      title: 'Total Files',
      value: stats.totalFiles,
      icon: DocumentTextIcon,
      color: 'bg-blue-500',
    },
    {
      title: 'Total Records',
      value: stats.totalRows.toLocaleString(),
      icon: CloudArrowUpIcon,
      color: 'bg-green-500',
    },
    {
      title: 'Analytics Ready',
      value: stats.totalFiles,
      icon: ChartBarIcon,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((card, index) => (
          <div key={index} className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{card.value}</p>
              </div>
              <div className={`${card.color} p-3 rounded-lg`}>
                <card.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <FileUpload onUploadSuccess={handleUploadSuccess} />
      
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Uploads</h2>
        {stats.recentFiles.length > 0 ? (
          <div className="space-y-3">
            {stats.recentFiles.map((file) => (
              <div 
                key={file.id} 
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100"
                onClick={() => navigate(`/analytics/${file.id}`)}
              >
                <div>
                  <p className="font-medium text-gray-900">{file.name}</p>
                  <p className="text-sm text-gray-500">
                    {(file.size / 1024).toFixed(2)} KB • {file.analytics?.totalRows || 0} rows
                  </p>
                </div>
                <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                  Analyzed
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">
            No files uploaded yet. Upload an Excel or CSV file to get started!
          </p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;