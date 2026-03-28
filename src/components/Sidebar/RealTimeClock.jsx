import React, { useState, useEffect } from 'react';
import { ClockIcon } from '@heroicons/react/24/outline';

const RealTimeClock = () => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatDate = (date) => {
    return date.toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="bg-primary-800 rounded-lg p-4">
      <div className="flex items-center space-x-2 mb-2">
        <ClockIcon className="h-5 w-5 text-primary-300" />
        <h3 className="text-white text-sm font-medium">Current Time</h3>
      </div>
      <div className="text-white">
        <p className="text-xs text-primary-300">{formatDate(currentTime)}</p>
        <p className="text-xl font-bold mt-1">{formatTime(currentTime)}</p>
      </div>
    </div>
  );
};

export default RealTimeClock;