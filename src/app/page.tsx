'use client';

import { useState, useEffect } from 'react';
import Timer from '@/components/Timer';
import DateSelector from '@/components/DateSelector';

interface TimerData {
  id: string;
  label: string;
  date: string;
  startTime?: number;
  totalTime: number;
  isRunning: boolean;
}

interface TimerStorage {
  [date: string]: TimerData[];
}

export default function Home() {
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  const [allTimers, setAllTimers] = useState<TimerStorage>({});
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Load timers from localStorage on mount
  useEffect(() => {
    const savedTimers = localStorage.getItem('timerData');
    if (savedTimers) {
      try {
        const parsed = JSON.parse(savedTimers);
        setAllTimers(parsed);
      } catch (error) {
        console.error('Failed to parse saved timers:', error);
      }
    }
  }, []);

  // Save timers to localStorage whenever allTimers changes
  useEffect(() => {
    localStorage.setItem('timerData', JSON.stringify(allTimers));
  }, [allTimers]);

  const currentTimers = allTimers[selectedDate] || [];

  const addTimer = () => {
    const newTimer: TimerData = {
      id: Math.random().toString(36).substr(2, 9),
      label: `Timer ${currentTimers.length + 1}`,
      date: selectedDate,
      totalTime: 0,
      isRunning: false
    };

    setAllTimers(prev => ({
      ...prev,
      [selectedDate]: [...currentTimers, newTimer]
    }));
  };

  const deleteTimer = (id: string) => {
    setAllTimers(prev => ({
      ...prev,
      [selectedDate]: currentTimers.filter(timer => timer.id !== id)
    }));
  };

  const updateTimerLabel = (id: string, label: string) => {
    setAllTimers(prev => ({
      ...prev,
      [selectedDate]: currentTimers.map(timer =>
        timer.id === id ? { ...timer, label } : timer
      )
    }));
  };

  const updateTimer = (id: string, updates: Partial<TimerData>) => {
    setAllTimers(prev => ({
      ...prev,
      [selectedDate]: currentTimers.map(timer =>
        timer.id === id ? { ...timer, ...updates } : timer
      )
    }));
  };

  const datesWithTimers = Object.keys(allTimers).filter(date =>
    allTimers[date] && allTimers[date].length > 0
  );

  const selectedDateDisplay = () => {
    // Parse date string properly to avoid timezone issues
    const [year, month, day] = selectedDate.split('-').map(Number);
    const date = new Date(year, month - 1, day); // month is 0-indexed
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (selectedDate === today.toISOString().split('T')[0]) {
      return `Today (${date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })})`;
    } else if (selectedDate === yesterday.toISOString().split('T')[0]) {
      return `Yesterday (${date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })})`;
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      {/* Slide-out DateSelector */}
      <DateSelector
        selectedDate={selectedDate}
        onDateSelect={setSelectedDate}
        datesWithTimers={datesWithTimers}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />

      {/* Main Content */}
      <div className="flex-1 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <button
                onClick={() => setIsDrawerOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors"
                aria-label="Open timer history"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                  Next Timers
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400">
                  {selectedDateDisplay()}
                </p>
              </div>
            </div>
            <div className="flex justify-center">
              <button
                onClick={addTimer}
                className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <span className="text-xl">+</span>
                Add Timer
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentTimers.map(timer => (
              <Timer
                key={timer.id}
                id={timer.id}
                label={timer.label}
                onDelete={deleteTimer}
                onLabelChange={updateTimerLabel}
                initialTime={timer.totalTime}
                onTimeUpdate={(totalTime) => updateTimer(timer.id, { totalTime })}
              />
            ))}
          </div>

          {currentTimers.length === 0 && (
            <div className="text-center text-gray-500 dark:text-gray-400 mt-12">
              <p className="text-lg">
                {selectedDate === new Date().toISOString().split('T')[0]
                  ? 'No timers yet. Click "Add Timer" to get started!'
                  : `No timers for ${selectedDateDisplay()}.`}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
