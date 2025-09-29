'use client';

import { useState, useEffect, useRef } from 'react';

interface TimerProps {
  id: string;
  label: string;
  onDelete: (id: string) => void;
  onLabelChange: (id: string, label: string) => void;
  initialTime?: number;
  onTimeUpdate?: (time: number) => void;
}

export default function Timer({
  id,
  label,
  onDelete,
  onLabelChange,
  initialTime = 0,
  onTimeUpdate
}: TimerProps) {
  const [time, setTime] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setTime(initialTime);
  }, [initialTime]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTime(prevTime => {
          const newTime = prevTime + 1;
          if (onTimeUpdate) {
            onTimeUpdate(newTime);
          }
          return newTime;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, onTimeUpdate]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleStartStop = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTime(0);
    if (onTimeUpdate) {
      onTimeUpdate(0);
    }
  };

  const handleLabelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex justify-between items-start mb-4">
        {isEditing ? (
          <form onSubmit={handleLabelSubmit} className="flex-1 mr-2">
            <input
              type="text"
              value={label}
              onChange={(e) => onLabelChange(id, e.target.value)}
              onBlur={() => setIsEditing(false)}
              className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              autoFocus
            />
          </form>
        ) : (
          <h3
            className="text-lg font-semibold text-gray-900 dark:text-white cursor-pointer flex-1 mr-2"
            onClick={() => setIsEditing(true)}
          >
            {label}
          </h3>
        )}
        <button
          onClick={() => onDelete(id)}
          className="text-red-500 hover:text-red-700 text-sm"
        >
          ✕
        </button>
      </div>

      <div className="text-center">
        <div className="text-4xl font-mono font-bold text-gray-900 dark:text-white mb-6">
          {formatTime(time)}
        </div>

        <div className="flex gap-3 justify-center">
          <button
            onClick={handleStartStop}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              isRunning
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {isRunning ? 'Stop' : 'Start'}
          </button>

          <button
            onClick={handleReset}
            className="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}