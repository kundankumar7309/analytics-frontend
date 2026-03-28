import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { EyeIcon, TrashIcon, ArrowDownTrayIcon, ChartBarIcon } from '@heroicons/react/24/outline';

const FileHistory = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadFiles();
  }, []);

  const loadFiles = () => {
    const storedFiles = JSON.parse(localStorage.getItem('uploadedFiles') || '[]');
    setFiles(storedFiles);
    setLoading(false);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this file?')) {
      const updatedFiles = files.filter(f => f.id !== id);
      localStorage.setItem('uploadedFiles', JSON.stringify(updatedFiles));
      setFiles(updatedFiles);
      toast.success('File deleted successfully');
    }
  };

  const handleAnalyze = (id) => {
    navigate(`/analytics/${id}`);
  };

  const handleDownload = (file) => {
    // Create downloadable JSON of analytics
    const analyticsData = {
      fileName: file.name,
      uploadDate: file.uploadDate,
      analytics: file.analytics
    };
    
    const blob = new Blob([JSON.stringify(analyticsData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${file.name}_analytics.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Analytics downloaded!');
  };

  const getFileIcon = (fileType) => {
    if (fileType === 'xlsx' || fileType === 'xls') return '📊';
    if (fileType === 'csv') return '📄';
    return '📁';
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">My Files & Analytics</h1>
      
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="spinner"></div>
          </div>
        ) : files.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">File</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Size</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rows</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Upload Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {files.map((file) => (
                    <tr key={file.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <span className="text-2xl mr-2">{getFileIcon(file.type)}</span>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{file.name}</div>
                            <div className="text-xs text-gray-500">{file.type?.toUpperCase()}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatFileSize(file.size)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {file.analytics?.totalRows || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(file.uploadDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium space-x-2">
                        <button
                          onClick={() => handleAnalyze(file.id)}
                          className="text-primary-600 hover:text-primary-900"
                          title="View Analytics"
                        >
                          <ChartBarIcon className="h-5 w-5 inline" />
                        </button>
                        <button
                          onClick={() => handleDownload(file)}
                          className="text-green-600 hover:text-green-900"
                          title="Download Analytics"
                        >
                          <ArrowDownTrayIcon className="h-5 w-5 inline" />
                        </button>
                        <button
                          onClick={() => handleDelete(file.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete"
                        >
                          <TrashIcon className="h-5 w-5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">No files uploaded yet</p>
            <p className="text-sm text-gray-400 mt-2">Upload an Excel or CSV file to see analytics</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileHistory;