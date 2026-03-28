import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CloudArrowUpIcon } from '@heroicons/react/24/outline';
import * as XLSX from 'xlsx';

const FileUpload = ({ onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const navigate = useNavigate();

  // Process big file in chunks
  const processLargeFile = async (file, fileName) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      const CHUNK_SIZE = 5000; // Process 5000 rows at a time
      
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          
          // Convert to JSON with streaming
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
          
          // Process in chunks to avoid UI freeze
          const totalRows = jsonData.length;
          let processedRows = 0;
          let allAnalytics = null;
          
          const processChunk = (startIndex) => {
            const endIndex = Math.min(startIndex + CHUNK_SIZE, totalRows);
            const chunk = jsonData.slice(startIndex, endIndex);
            
            // Process this chunk
            const chunkAnalytics = processCallCenterData(chunk, fileName, true);
            
            // Merge with main analytics
            if (!allAnalytics) {
              allAnalytics = chunkAnalytics;
            } else {
              allAnalytics = mergeAnalytics(allAnalytics, chunkAnalytics);
            }
            
            processedRows = endIndex;
            const percentComplete = Math.round((processedRows / totalRows) * 100);
            setProgress(percentComplete);
            setStatusMessage(`Processing ${processedRows} of ${totalRows} rows...`);
            
            if (processedRows < totalRows) {
              // Process next chunk
              setTimeout(() => processChunk(processedRows), 10);
            } else {
              // Final processing - calculate percentages
              finalizeAnalytics(allAnalytics, totalRows);
              setStatusMessage('Finalizing analytics...');
              resolve(allAnalytics);
            }
          };
          
          // Start processing first chunk
          processChunk(0);
          
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsArrayBuffer(file);
    });
  };

  const mergeAnalytics = (main, chunk) => {
    // Merge all counters
    const merged = JSON.parse(JSON.stringify(main));
    
    // Merge freshLeads counts
    merged.freshLeads.totalAttempt += chunk.freshLeads.totalAttempt;
    merged.freshLeads.meaningfulConnect += chunk.freshLeads.meaningfulConnect;
    merged.freshLeads.qualified += chunk.freshLeads.qualified;
    merged.freshLeads.attemptedToContact += chunk.freshLeads.attemptedToContact;
    merged.freshLeads.inactive += chunk.freshLeads.inactive;
    merged.freshLeads.notQualified += chunk.freshLeads.notQualified;
    merged.freshLeads.callLater += chunk.freshLeads.callLater;
    merged.freshLeads.atcInactive += chunk.freshLeads.atcInactive;
    merged.freshLeads.atcInactiveAttempts += chunk.freshLeads.atcInactiveAttempts;
    
    // Merge connectQualifiedNotQualified
    const keys = ['total', 'attempt1', 'attempt2', 'attempt3', 'attempt4', 'attempt5', 'attemptMore'];
    keys.forEach(key => {
      if (merged.connectQualifiedNotQualified[key] && chunk.connectQualifiedNotQualified[key]) {
        merged.connectQualifiedNotQualified[key].connect += chunk.connectQualifiedNotQualified[key].connect;
        merged.connectQualifiedNotQualified[key].qualified += chunk.connectQualifiedNotQualified[key].qualified;
        merged.connectQualifiedNotQualified[key].notQualified += chunk.connectQualifiedNotQualified[key].notQualified;
      }
    });
    
    // Merge dayRange
    const ranges = ['sameDay', 'day1', 'day2', 'day3'];
    ranges.forEach(range => {
      if (merged.dayRange[range] && chunk.dayRange[range]) {
        merged.dayRange[range].connect += chunk.dayRange[range].connect;
        merged.dayRange[range].qualified += chunk.dayRange[range].qualified;
        merged.dayRange[range].notQualified += chunk.dayRange[range].notQualified;
      }
    });
    
    // Merge attemptsDistribution
    const attemptKeys = ['attempt1', 'attempt2', 'attempt3', 'attempt4', 'attempt5', 'attemptMore'];
    attemptKeys.forEach(key => {
      if (merged.attemptsDistribution[key] && chunk.attemptsDistribution[key]) {
        merged.attemptsDistribution[key].count += chunk.attemptsDistribution[key].count;
        merged.attemptsDistribution[key].connect += chunk.attemptsDistribution[key].connect;
        merged.attemptsDistribution[key].qualified += chunk.attemptsDistribution[key].qualified;
        merged.attemptsDistribution[key].notQualified += chunk.attemptsDistribution[key].notQualified;
      }
    });
    
    // Merge timeRange
    const timeRanges = ['range0_5', 'range5_10', 'range10_20', 'range20_plus'];
    timeRanges.forEach(range => {
      if (merged.timeRange[range] && chunk.timeRange[range]) {
        merged.timeRange[range].connect += chunk.timeRange[range].connect;
        merged.timeRange[range].qualified += chunk.timeRange[range].qualified;
        merged.timeRange[range].notQualified += chunk.timeRange[range].notQualified;
      }
      if (merged.timeRange.total && chunk.timeRange.total) {
        merged.timeRange.total.connect += chunk.timeRange.total.connect;
        merged.timeRange.total.qualified += chunk.timeRange.total.qualified;
        merged.timeRange.total.notQualified += chunk.timeRange.total.notQualified;
      }
    });
    
    // Merge firstAttempts
    const firstTimeRanges = ['range0_5', 'range5_10', 'range10_20', 'range20_plus'];
    firstTimeRanges.forEach(range => {
      if (merged.firstAttempts.onlineTimeRange[range] && chunk.firstAttempts.onlineTimeRange[range]) {
        merged.firstAttempts.onlineTimeRange[range].count += chunk.firstAttempts.onlineTimeRange[range].count;
      }
    });
    merged.firstAttempts.totalAttempts += chunk.firstAttempts.totalAttempts;
    
    return merged;
  };

  const finalizeAnalytics = (analytics, totalRows) => {
    const f = analytics.freshLeads;
    
    // Calculate percentages
    f.meaningfulConnectPercent = totalRows > 0 ? (f.meaningfulConnect / totalRows * 100).toFixed(2) : 0;
    f.leadQuaPercent = totalRows > 0 ? (f.qualified / totalRows * 100).toFixed(2) : 0;
    f.attIntensity = totalRows > 0 ? (f.totalAttempt / totalRows).toFixed(2) : 0;
    f.atcInactiveIntensity = f.atcInactive > 0 ? (f.atcInactiveAttempts / f.atcInactive).toFixed(2) : 0;
    
    analytics.modifiedLeads = { ...f, totalConnect: f.meaningfulConnect, connectPercent: f.meaningfulConnectPercent };
    analytics.totalRows = totalRows;
    
    // Calculate day range percentages
    const dayRanges = ['sameDay', 'day1', 'day2', 'day3'];
    dayRanges.forEach(range => {
      const total = analytics.dayRange[range].connect + analytics.dayRange[range].qualified + analytics.dayRange[range].notQualified;
      const totalConnect = analytics.dayRange[range].connect;
      const totalQualified = analytics.dayRange[range].qualified;
      const totalNotQualified = analytics.dayRange[range].notQualified;
      
      analytics.dayRange[range].connectPercent = total > 0 ? Math.round(totalConnect / total * 100) : 0;
      analytics.dayRange[range].qualifiedPercent = total > 0 ? Math.round(totalQualified / total * 100) : 0;
      analytics.dayRange[range].notQualifiedPercent = total > 0 ? Math.round(totalNotQualified / total * 100) : 0;
    });
    
    // Calculate attempts distribution percentages
    const attemptKeys = ['attempt1', 'attempt2', 'attempt3', 'attempt4', 'attempt5', 'attemptMore'];
    attemptKeys.forEach(key => {
      const total = analytics.attemptsDistribution[key].count;
      const connect = analytics.attemptsDistribution[key].connect;
      const qualified = analytics.attemptsDistribution[key].qualified;
      const notQualified = analytics.attemptsDistribution[key].notQualified;
      
      analytics.attemptsDistribution[key].connectPercent = total > 0 ? Math.round(connect / total * 100) : 0;
      analytics.attemptsDistribution[key].qualifiedPercent = total > 0 ? Math.round(qualified / total * 100) : 0;
      analytics.attemptsDistribution[key].notQualifiedPercent = total > 0 ? Math.round(notQualified / total * 100) : 0;
    });
    
    // Calculate time range percentages
    const totalFirstAttempts = analytics.firstAttempts.totalAttempts;
    const timeRanges = ['range0_5', 'range5_10', 'range10_20', 'range20_plus'];
    timeRanges.forEach(range => {
      const count = analytics.firstAttempts.onlineTimeRange[range].count;
      analytics.firstAttempts.onlineTimeRange[range].percent = totalFirstAttempts > 0 ? Math.round(count / totalFirstAttempts * 100) : 0;
    });
    
    // Calculate time range analysis percentages
    timeRanges.forEach(range => {
      const total = analytics.timeRange[range].connect + analytics.timeRange[range].qualified + analytics.timeRange[range].notQualified;
      analytics.timeRange[range].percent = totalFirstAttempts > 0 ? Math.round(total / totalFirstAttempts * 100) : 0;
    });
  };

  const processCallCenterData = (data, fileName, isChunk = false) => {
    console.log('Processing chunk:', data.length, 'rows');
    
    // Initialize analytics
    const analytics = {
      fileName: fileName,
      totalRows: 0,
      
      freshLeads: {
        totalLeads: 0,
        totalAttempt: 0,
        meaningfulConnect: 0,
        meaningfulConnectPercent: 0,
        qualified: 0,
        leadQuaPercent: 0,
        attemptedToContact: 0,
        inactive: 0,
        notQualified: 0,
        callLater: 0,
        visited: 0,
        attIntensity: 0,
        atcInactive: 0,
        atcInactiveAttempts: 0,
        atcInactiveIntensity: 0
      },
      
      modifiedLeads: {},
      
      connectQualifiedNotQualified: {
        total: { connect: 0, qualified: 0, notQualified: 0 },
        attempt1: { connect: 0, qualified: 0, notQualified: 0 },
        attempt2: { connect: 0, qualified: 0, notQualified: 0 },
        attempt3: { connect: 0, qualified: 0, notQualified: 0 },
        attempt4: { connect: 0, qualified: 0, notQualified: 0 },
        attempt5: { connect: 0, qualified: 0, notQualified: 0 },
        attemptMore: { connect: 0, qualified: 0, notQualified: 0 }
      },
      
      dayRange: {
        sameDay: { connect: 0, qualified: 0, notQualified: 0, connectPercent: 0, qualifiedPercent: 0, notQualifiedPercent: 0 },
        day1: { connect: 0, qualified: 0, notQualified: 0, connectPercent: 0, qualifiedPercent: 0, notQualifiedPercent: 0 },
        day2: { connect: 0, qualified: 0, notQualified: 0, connectPercent: 0, qualifiedPercent: 0, notQualifiedPercent: 0 },
        day3: { connect: 0, qualified: 0, notQualified: 0, connectPercent: 0, qualifiedPercent: 0, notQualifiedPercent: 0 }
      },
      
      attemptsDistribution: {
        attempt1: { count: 0, connect: 0, qualified: 0, notQualified: 0, connectPercent: 0, qualifiedPercent: 0, notQualifiedPercent: 0 },
        attempt2: { count: 0, connect: 0, qualified: 0, notQualified: 0, connectPercent: 0, qualifiedPercent: 0, notQualifiedPercent: 0 },
        attempt3: { count: 0, connect: 0, qualified: 0, notQualified: 0, connectPercent: 0, qualifiedPercent: 0, notQualifiedPercent: 0 },
        attempt4: { count: 0, connect: 0, qualified: 0, notQualified: 0, connectPercent: 0, qualifiedPercent: 0, notQualifiedPercent: 0 },
        attempt5: { count: 0, connect: 0, qualified: 0, notQualified: 0, connectPercent: 0, qualifiedPercent: 0, notQualifiedPercent: 0 },
        attemptMore: { count: 0, connect: 0, qualified: 0, notQualified: 0, connectPercent: 0, qualifiedPercent: 0, notQualifiedPercent: 0 }
      },
      
      timeRange: {
        range0_5: { connect: 0, qualified: 0, notQualified: 0, percent: 0 },
        range5_10: { connect: 0, qualified: 0, notQualified: 0, percent: 0 },
        range10_20: { connect: 0, qualified: 0, notQualified: 0, percent: 0 },
        range20_plus: { connect: 0, qualified: 0, notQualified: 0, percent: 0 },
        total: { connect: 0, qualified: 0, notQualified: 0 }
      },
      
      firstAttempts: {
        totalAttempts: 0,
        onlineTimeRange: {
          range0_5: { count: 0, percent: 0 },
          range5_10: { count: 0, percent: 0 },
          range10_20: { count: 0, percent: 0 },
          range20_plus: { count: 0, percent: 0 }
        }
      }
    };
    
    // Track attempts per lead for this chunk
    const leadAttempts = {};
    const leadFirstAttemptTime = {};
    const leadDisposition = {};
    
    data.forEach(row => {
      const leadId = row['Customer Number'] || row['Lead ID'] || row['Customer Number'] || row['Phone'] || `lead_${Math.random()}`;
      if (!leadId) return;
      
      const callStatus = row['Call Status'] || row['Status'] || '';
      const disposition = row['Disposition Code'] || row['Disposition'] || '';
      const callStartTime = row['Call Start Time'] || row['Call Time'] || '';
      
      if (!leadAttempts[leadId]) {
        leadAttempts[leadId] = [];
        leadFirstAttemptTime[leadId] = callStartTime;
      }
      
      leadAttempts[leadId].push({
        status: callStatus,
        disposition: disposition,
        time: callStartTime
      });
      
      // Store final disposition
      if (disposition === 'ATC' || disposition === 'Attempted to Contact' || disposition === 'Qualified') {
        leadDisposition[leadId] = 'ATC';
      } else if (disposition === 'CBK' || disposition === 'Call Later') {
        leadDisposition[leadId] = 'CBK';
      } else if (disposition === 'NOANS') {
        leadDisposition[leadId] = 'NOANS';
      } else if (callStatus === 'Answered') {
        if (!leadDisposition[leadId]) leadDisposition[leadId] = 'Connected';
      }
    });
    
    // Process each lead
    Object.keys(leadAttempts).forEach(leadId => {
      const attempts = leadAttempts[leadId];
      const attemptCount = attempts.length;
      const hasConnect = attempts.some(a => a.status === 'Answered');
      const lastDisposition = leadDisposition[leadId] || '';
      
      analytics.freshLeads.totalLeads++;
      analytics.freshLeads.totalAttempt += attemptCount;
      
      if (hasConnect) {
        analytics.freshLeads.meaningfulConnect++;
        
        if (lastDisposition === 'ATC') {
          analytics.freshLeads.qualified++;
        } else if (lastDisposition === 'CBK') {
          analytics.freshLeads.callLater++;
        } else {
          analytics.freshLeads.notQualified++;
        }
      } else {
        if (lastDisposition === 'NOANS') {
          analytics.freshLeads.inactive++;
        } else {
          analytics.freshLeads.notQualified++;
        }
      }
      
      if (lastDisposition === 'ATC') analytics.freshLeads.attemptedToContact++;
      if (lastDisposition === 'NOANS') analytics.freshLeads.atcInactive++;
      
      analytics.freshLeads.atcInactiveAttempts += attemptCount;
      
      // Attempts distribution
      let attemptKey = '';
      if (attemptCount === 1) attemptKey = 'attempt1';
      else if (attemptCount === 2) attemptKey = 'attempt2';
      else if (attemptCount === 3) attemptKey = 'attempt3';
      else if (attemptCount === 4) attemptKey = 'attempt4';
      else if (attemptCount === 5) attemptKey = 'attempt5';
      else attemptKey = 'attemptMore';
      
      analytics.attemptsDistribution[attemptKey].count++;
      if (hasConnect) analytics.attemptsDistribution[attemptKey].connect++;
      if (lastDisposition === 'ATC') analytics.attemptsDistribution[attemptKey].qualified++;
      if (!hasConnect || lastDisposition !== 'ATC') analytics.attemptsDistribution[attemptKey].notQualified++;
      
      // Day range (using attempt count as proxy)
      let dayRange = '';
      if (attemptCount === 1) dayRange = 'sameDay';
      else if (attemptCount === 2) dayRange = 'day1';
      else if (attemptCount === 3) dayRange = 'day2';
      else dayRange = 'day3';
      
      if (hasConnect) analytics.dayRange[dayRange].connect++;
      if (lastDisposition === 'ATC') analytics.dayRange[dayRange].qualified++;
      if (!hasConnect || lastDisposition !== 'ATC') analytics.dayRange[dayRange].notQualified++;
      
      // Connect/Qualified table
      if (hasConnect) analytics.connectQualifiedNotQualified[attemptKey].connect++;
      if (lastDisposition === 'ATC') analytics.connectQualifiedNotQualified[attemptKey].qualified++;
      if (!hasConnect || lastDisposition !== 'ATC') analytics.connectQualifiedNotQualified[attemptKey].notQualified++;
      
      analytics.connectQualifiedNotQualified.total.connect += hasConnect ? 1 : 0;
      analytics.connectQualifiedNotQualified.total.qualified += lastDisposition === 'ATC' ? 1 : 0;
      analytics.connectQualifiedNotQualified.total.notQualified += (!hasConnect || lastDisposition !== 'ATC') ? 1 : 0;
      
      // Time range analysis
      const firstTime = leadFirstAttemptTime[leadId];
      if (firstTime) {
        const timeStr = firstTime.toString();
        const [hour, minute] = timeStr.split(':').map(Number);
        const minutesSinceMidnight = hour * 60 + minute;
        
        let timeRange = '';
        if (minutesSinceMidnight <= 5) timeRange = 'range0_5';
        else if (minutesSinceMidnight <= 10) timeRange = 'range5_10';
        else if (minutesSinceMidnight <= 20) timeRange = 'range10_20';
        else timeRange = 'range20_plus';
        
        analytics.firstAttempts.totalAttempts++;
        analytics.firstAttempts.onlineTimeRange[timeRange].count++;
        
        if (hasConnect) analytics.timeRange[timeRange].connect++;
        if (lastDisposition === 'ATC') analytics.timeRange[timeRange].qualified++;
        if (!hasConnect || lastDisposition !== 'ATC') analytics.timeRange[timeRange].notQualified++;
        
        analytics.timeRange.total.connect += hasConnect ? 1 : 0;
        analytics.timeRange.total.qualified += lastDisposition === 'ATC' ? 1 : 0;
        analytics.timeRange.total.notQualified += (!hasConnect || lastDisposition !== 'ATC') ? 1 : 0;
      }
    });
    
    return analytics;
  };

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploading(true);
    setProcessing(true);
    setProgress(0);
    setStatusMessage('Reading file...');

    try {
      setStatusMessage(`Processing ${(file.size / 1024 / 1024).toFixed(2)} MB file...`);
      
      const analytics = await processLargeFile(file, file.name);
      
      setStatusMessage('Saving results...');
      
      const fileId = Date.now().toString();
      const fileData = {
        id: fileId,
        name: file.name,
        size: file.size,
        type: file.name.split('.').pop(),
        uploadDate: new Date().toISOString(),
        analytics: analytics,
      };
      
      const existingFiles = JSON.parse(localStorage.getItem('uploadedFiles') || '[]');
      existingFiles.unshift(fileData);
      localStorage.setItem('uploadedFiles', JSON.stringify(existingFiles));
      localStorage.setItem('currentAnalytics', JSON.stringify(analytics));
      localStorage.setItem('currentFileId', fileId);
      
      toast.success(`Analysis complete! ${analytics.totalRows} leads processed`);
      
      setTimeout(() => {
        navigate(`/analytics/${fileId}`);
      }, 500);
      
      if (onUploadSuccess) onUploadSuccess();
      
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Error processing file. Please check the format.');
    } finally {
      setUploading(false);
      setProcessing(false);
      setProgress(100);
    }
  }, [navigate, onUploadSuccess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx', '.xls'],
      'text/csv': ['.csv'],
    },
    maxFiles: 1,
  });

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload Call Center Data</h2>
      
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-primary-400'
        }`}
      >
        <input {...getInputProps()} />
        <CloudArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
        <p className="mt-2 text-sm text-gray-600">
          {isDragActive
            ? 'Drop the file here'
            : 'Drag & drop Dialer Excel/CSV file here, or click to select'}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Supports large files (up to 100MB) • .xlsx, .xls, .csv
        </p>
      </div>

      {(uploading || processing) && (
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-gray-600">{statusMessage}</span>
            <span className="text-sm text-gray-600">{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;