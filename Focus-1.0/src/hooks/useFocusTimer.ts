import { useState, useEffect, useRef, useCallback } from 'react';
import { TimerMode, TimerStatus, Task } from '../types/task';
import { soundManager } from '../utils/sound';

export function useFocusTimer(activeTask?: Task | null, onTaskComplete?: (taskId: string) => void) {
  const [mode, setMode] = useState<TimerMode>(25);
  const [totalSeconds, setTotalSeconds] = useState<number>(25 * 60);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(25 * 60);
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [completedSessions, setCompletedSessions] = useState<number>(0);

  // References for timestamp-based accuracy
  const endTimeRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<number | null>(null);

  // Set mode (15, 25, 45 min)
  const selectMode = useCallback((minutes: TimerMode) => {
    setMode(minutes);
    const secs = minutes * 60;
    setTotalSeconds(secs);
    setRemainingSeconds(secs);
    setStatus('idle');
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  // Start
  const start = useCallback(() => {
    soundManager.playClick();
    const duration = remainingSeconds;
    endTimeRef.current = Date.now() + duration * 1000;
    setStatus('running');
  }, [remainingSeconds]);

  // Pause
  const pause = useCallback(() => {
    soundManager.playClick();
    if (endTimeRef.current) {
      const remainingMs = Math.max(0, endTimeRef.current - Date.now());
      setRemainingSeconds(Math.ceil(remainingMs / 1000));
    }
    setStatus('paused');
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  // Reset
  const reset = useCallback(() => {
    soundManager.playClick();
    setStatus('idle');
    const secs = mode * 60;
    setTotalSeconds(secs);
    setRemainingSeconds(secs);
    endTimeRef.current = null;
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, [mode]);

  // Interval loop
  useEffect(() => {
    if (status === 'running') {
      timerIntervalRef.current = window.setInterval(() => {
        if (!endTimeRef.current) return;
        const now = Date.now();
        const diffMs = endTimeRef.current - now;

        if (diffMs <= 0) {
          setRemainingSeconds(0);
          setStatus('completed');
          setCompletedSessions(prev => prev + 1);
          soundManager.playTimerDoneChime();

          if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
          }
        } else {
          setRemainingSeconds(Math.ceil(diffMs / 1000));
        }
      }, 250);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    };
  }, [status]);

  // Handle marking task complete from focus timer
  const completeCurrentTask = useCallback(() => {
    if (activeTask && onTaskComplete) {
      onTaskComplete(activeTask.id);
    }
  }, [activeTask, onTaskComplete]);

  // Progress 0..100
  const progressPercent = totalSeconds > 0 ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100 : 0;

  return {
    mode,
    selectMode,
    totalSeconds,
    remainingSeconds,
    status,
    progressPercent,
    completedSessions,
    start,
    pause,
    reset,
    completeCurrentTask,
  };
}
