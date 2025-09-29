'use client';

import { useState, useEffect } from 'react';

interface TimerProps {
  id: string;
  label: string;
  onDelete: (id: string) => void;
  onLabelChange: (id: string, label: string) => void;
  initialTime?: number;
  isRunning?: boolean;
  onTimerControl?: (id: string, action: 'start' | 'stop' | 'reset') => void;
  readOnly?: boolean;
}

export default function Timer({
  id,
  label,
  onDelete,
  onLabelChange,
  initialTime = 0,
  isRunning = false,
  onTimerControl,
  readOnly = false
}: TimerProps) {
  const [time, setTime] = useState(initialTime);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setTime(initialTime);
  }, [initialTime]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleStartStop = () => {
    if (onTimerControl && !readOnly) {
      onTimerControl(id, isRunning ? 'stop' : 'start');
    }
  };

  const handleReset = () => {
    if (onTimerControl && !readOnly) {
      onTimerControl(id, 'reset');
    }
  };

  const handleLabelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex justify-between items-start mb-4">
        {isEditing && !readOnly ? (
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
            className={`text-lg font-semibold text-gray-900 dark:text-white flex-1 mr-2 ${
              readOnly ? '' : 'cursor-pointer'
            }`}
            onClick={() => !readOnly && setIsEditing(true)}
          >
            {label}
            {readOnly && (
              <span className="ml-2 text-xs text-gray-500 dark:text-gray-400 font-normal">
                (Historical)
              </span>
            )}
          </h3>
        )}
        {!readOnly && (
          <button
            onClick={() => onDelete(id)}
            className="text-red-500 hover:text-red-700 text-sm"
          >
            ✕
          </button>
        )}
      </div>

      <div className="text-center">
        <div className="text-4xl font-mono font-bold text-gray-900 dark:text-white mb-6">
          {formatTime(time)}
        </div>

        {!readOnly ? (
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
        ) : (
          <div className="text-center text-gray-500 dark:text-gray-400 text-sm">
            Historical timer - read only
          </div>
        )}
      </div>
    </div>
  );
}