import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../../../services/api';

const WORKOUT_FIELDS = ['cardio', 'strength', 'yoga'];

const parseDuration = (val) => {
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const matched = val.match(/^(\d+)/);
    return matched ? parseInt(matched[1], 10) : 0;
  }
  return 0;
};

const formatDuration = (val) => {
  if (val === undefined || val === null) return '30 min';
  return typeof val === 'number' ? `${val} min` : val.toString();
};

const normalizePlan = (item) => {
  const dayNum = item.workoutday || item.dayNumber || item.day || 1;

  const normalized = {
    id: item.id || `day_${dayNum}`,
    dayNumber: dayNum,
    date: item.workoutdate || item.date || item.workoutDate || '',
  };

  for (const field of WORKOUT_FIELDS) {
    normalized[field] = formatDuration(item[field]);
  }

  return normalized;
};

export const useWorkoutPlan = () => {
  const [plans, setPlans] = useState([]);

  const loadPlans = useCallback(async () => {
    try {
      // Attempt to load plans from external Java backend
      const data = await apiClient.get('/workout/plans');
      setPlans(Array.isArray(data) ? data.map(normalizePlan) : []);
    } catch {
      setPlans([]);
    }
  }, []);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const generateNewPlan = useCallback(async (daysCount) => {
    try {
      // Fetch new weekly plan from Java backend
      const response = await apiClient.get(`/workout/plan?days=${daysCount}`);
      if (!Array.isArray(response)) {
        throw new Error("Invalid response format from server");
      }
      setPlans(response.map(normalizePlan));
    } catch (err) {
      // Fallback local plan in memory
      const startDate = new Date('2026-05-12');
      const localPlans = Array.from({ length: daysCount }, (_, i) => {
        const date = new Date(startDate);
        date.setDate(date.getDate() + i);
        return {
          id: `day_${i + 1}`,
          dayNumber: i + 1,
          date: date.toISOString().split('T')[0],
          cardio: '30 min',
          strength: '30 min',
          yoga: '30 min',
        };
      });
      setPlans(localPlans);
      throw err; // Propagate error so UI shows correctly
    }
  }, []);

  const updateDayPlan = useCallback(async (dayId, updatedValues) => {
    const backendPayload = {};
    for (const field of WORKOUT_FIELDS) {
      if (updatedValues[field] !== undefined) {
        backendPayload[field] = parseDuration(updatedValues[field]);
      }
    }

    try {
      // Attempt to update plan on Java backend
      const response = await apiClient.put(`/workout-plans/${dayId}`, backendPayload);
      setPlans(prev => prev.map(p => p.id === dayId ? normalizePlan(response) : p));
    } catch {
      // Update locally in memory using functional state update
      setPlans(prev => prev.map(p => p.id === dayId ? { ...p, ...updatedValues } : p));
    }
  }, []);

  return { plans, generateNewPlan, updateDayPlan };
};
