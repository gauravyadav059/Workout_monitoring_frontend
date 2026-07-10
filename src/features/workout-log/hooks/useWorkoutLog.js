import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../../../services/api';

const INITIAL_LOGS = [
  { id: 'log_4', dayNumber: 4, date: '2026-05-15', cardio: '30 min', strength: '30 min', yoga: '30 min' },
  { id: 'log_3', dayNumber: 3, date: '2026-05-14', cardio: '30 min', strength: '30 min', yoga: '30 min' },
  { id: 'log_2', dayNumber: 2, date: '2026-05-13', cardio: '30 min', strength: '30 min', yoga: '30 min' }
];

const parseDuration = (val) => {
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const matched = val.match(/^(\d+)/);
    if (matched) {
      return parseInt(matched[1], 10);
    }
  }
  return 0;
};

const normalizeLog = (item) => {
  let dayNum = item.workoutday || item.dayNumber || item.day || 1;
  if (typeof dayNum === 'string') {
    dayNum = parseInt(dayNum, 10) || 1;
  }
  const rawDate = item.workoutdate || item.date || item.workoutDate || '';

  // Format cardio
  let cardioStr = '0 min';
  if (item.cardio !== undefined && item.cardio !== null) {
    cardioStr = typeof item.cardio === 'number' ? `${item.cardio} min` : item.cardio.toString();
  }

  // Format strength
  let strengthStr = '0 min';
  if (item.strength !== undefined && item.strength !== null) {
    strengthStr = typeof item.strength === 'number' ? `${item.strength} min` : item.strength.toString();
  }

  // Format yoga
  let yogaStr = '0 min';
  if (item.yoga !== undefined && item.yoga !== null) {
    yogaStr = typeof item.yoga === 'number' ? `${item.yoga} min` : item.yoga.toString();
  }

  return {
    id: item.id || item.workoutLog_id || `log_${Date.now()}_${dayNum}`,
    dayNumber: dayNum,
    date: rawDate,
    cardio: cardioStr,
    strength: strengthStr,
    yoga: yogaStr
  };
};

export const useWorkoutLog = () => {
  const [logs, setLogs] = useState([]);
  const [todayPlan, setTodayPlan] = useState(null);
  const [loadingTodayPlan, setLoadingTodayPlan] = useState(true);

  const loadLogs = useCallback(async () => {
    try {
      const data = await apiClient.get('/workoutlogs');
      if (Array.isArray(data)) {
        const normalized = data.map(normalizeLog);
        setLogs(normalized);
        localStorage.setItem('workout_logs', JSON.stringify(normalized));
      } else {
        setLogs([]);
      }
    } catch {
      const saved = localStorage.getItem('workout_logs');
      if (saved) {
        try {
          setLogs(JSON.parse(saved));
        } catch (err) {
          console.error("Failed to parse saved workout logs", err);
        }
      } else {
        setLogs(INITIAL_LOGS);
      }
    }
  }, []);

  // Fetch today's suggested plan from the workout plan
  const loadTodayPlan = useCallback(async () => {
    setLoadingTodayPlan(true);
    const todayStr = new Date().toISOString().split('T')[0];
    try {
      const plans = await apiClient.get('/workout/plans');
      if (Array.isArray(plans)) {
        const match = plans.find(p => {
          const planDate = p.workoutdate || p.date || p.workoutDate || '';
          return planDate === todayStr;
        });
        if (match) {
          setTodayPlan({
            dayNumber: match.workoutday || match.dayNumber || match.day || 1,
            cardio: parseDuration(match.cardio),
            strength: parseDuration(match.strength),
            yoga: parseDuration(match.yoga),
          });
        }
      }
    } catch {
      // Plan fetch failed — leave todayPlan as null (no prefill)
    } finally {
      setLoadingTodayPlan(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
    loadTodayPlan();
  }, [loadLogs, loadTodayPlan]);

  const addLog = useCallback(async (date, dayNumber, cardioMins, strengthMins, yogaMins) => {
    // Check if log for this date already exists, if so update it, otherwise prepend
    const existingIndex = logs.findIndex(l => l.date === date);
    
    const newLog = {
      id: `log_${Date.now()}`,
      dayNumber,
      date,
      cardio: `${cardioMins || 0} min`,
      strength: `${strengthMins || 0} min`,
      yoga: `${yogaMins || 0} min`
    };

    const backendLog = {
      id: `log_${Date.now()}`,
      day: dayNumber,
      date,
      cardio: parseDuration(cardioMins),
      strength: parseDuration(strengthMins),
      yoga: parseDuration(yogaMins)
    };

    try {
      if (existingIndex > -1) {
        const response = await apiClient.put(`/workoutlogs/update/${date}`, {
          day: dayNumber,
          cardio: parseDuration(cardioMins),
          strength: parseDuration(strengthMins),
          yoga: parseDuration(yogaMins)
        });
        const updatedLogs = [...logs];
        updatedLogs[existingIndex] = normalizeLog(response);
        setLogs(updatedLogs);
        localStorage.setItem('workout_logs', JSON.stringify(updatedLogs));
      } else {
        const response = await apiClient.post('/workoutlogs', backendLog);
        const updatedLogs = [normalizeLog(response), ...logs];
        setLogs(updatedLogs);
        localStorage.setItem('workout_logs', JSON.stringify(updatedLogs));
      }
    } catch {
      // Fallback
      if (existingIndex > -1) {
        const updatedLogs = [...logs];
        updatedLogs[existingIndex] = {
          ...updatedLogs[existingIndex],
          dayNumber,
          date,
          cardio: `${cardioMins || 0} min`,
          strength: `${strengthMins || 0} min`,
          yoga: `${yogaMins || 0} min`
        };
        setLogs(updatedLogs);
        localStorage.setItem('workout_logs', JSON.stringify(updatedLogs));
      } else {
        const updatedLogs = [newLog, ...logs];
        setLogs(updatedLogs);
        localStorage.setItem('workout_logs', JSON.stringify(updatedLogs));
      }
    }
  }, [logs]);

  const updateLogItem = useCallback(async (id, updatedValues) => {
    const logItem = logs.find(l => l.id === id);
    if (!logItem) return;

    const updated = logs.map(l => {
      if (l.id === id) {
        return { ...l, ...updatedValues };
      }
      return l;
    });

    const backendUpdatedValues = {};
    if (updatedValues.cardio !== undefined) backendUpdatedValues.cardio = parseDuration(updatedValues.cardio);
    if (updatedValues.strength !== undefined) backendUpdatedValues.strength = parseDuration(updatedValues.strength);
    if (updatedValues.yoga !== undefined) backendUpdatedValues.yoga = parseDuration(updatedValues.yoga);

    try {
      const response = await apiClient.put(`/workoutlogs/update/${logItem.date}`, backendUpdatedValues);
      const updatedLogs = logs.map(l => l.id === id ? normalizeLog(response) : l);
      setLogs(updatedLogs);
      localStorage.setItem('workout_logs', JSON.stringify(updatedLogs));
    } catch {
      setLogs(updated);
      localStorage.setItem('workout_logs', JSON.stringify(updated));
    }
  }, [logs]);

  return {
    logs,
    todayPlan,
    loadingTodayPlan,
    addLog,
    updateLogItem
  };
};

