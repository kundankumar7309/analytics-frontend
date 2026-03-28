import React from 'react';
import FileUpload from '../components/FileUpload/FileUpload';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

  const handleUploadSuccess = () => {
    navigate('/history');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Data Analytics Dashboard
        </h1>
        <p className="text-gray-600">
          Upload your Excel or CSV files and get instant insights, visualizations, and analytics
        </p>
      </div>
      
      <FileUpload onUploadSuccess={handleUploadSuccess} />
      
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="text-center p-6">
          <div className="text-4xl mb-3">📊</div>
          <h3 className="font-semibold text-gray-900 mb-2">Instant Analytics</h3>
          <p className="text-sm text-gray-600">Get statistical summaries and insights automatically</p>
        </div>
        <div className="text-center p-6">
          <div className="text-4xl mb-3">📈</div>
          <h3 className="font-semibold text-gray-900 mb-2">Visualizations</h3>
          <p className="text-sm text-gray-600">Beautiful charts and graphs for your data</p>
        </div>
        <div className="text-center p-6">
          <div className="text-4xl mb-3">📧</div>
          <h3 className="font-semibold text-gray-900 mb-2">Email Reports</h3>
          <p className="text-sm text-gray-600">Share insights via email with one click</p>
        </div>
      </div>
    </div>
  );
};

export default Home;