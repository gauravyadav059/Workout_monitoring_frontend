import { useState, useEffect, useMemo, useCallback } from 'react';
import { apiClient } from '../../../services/api';

export const useHealthReport = () => {
  const [vitals, setVitals] = useState({
    temp: '',
    heart: '',
    bp: '',
    bloodGroup: '',
    sugar: '',
    sleep: '',
    water: ''
  });

  const [reportGenerated, setReportGenerated] = useState(false);

  const loadHealthData = useCallback(async () => {
    const promises = [];

    const fetchVitals = async () => {
      try {
        const data = await apiClient.get('/health/vitals');
        setVitals(data);
        localStorage.setItem('health_temp', data.temp);
        localStorage.setItem('health_heart', data.heart);
        localStorage.setItem('health_bp', data.bp);
        localStorage.setItem('health_blood_group', data.bloodGroup);
        localStorage.setItem('health_sugar', data.sugar);
        localStorage.setItem('health_sleep', data.sleep);
        localStorage.setItem('health_water', data.water);
      } catch {
        const savedTemp = localStorage.getItem('health_temp') || '';
        const savedHeart = localStorage.getItem('health_heart') || '';
        const savedBp = localStorage.getItem('health_bp') || '';
        const savedBloodGroup = localStorage.getItem('health_blood_group') || '';
        const savedSugar = localStorage.getItem('health_sugar') || '';
        const savedSleep = localStorage.getItem('health_sleep') || '';
        const savedWater = localStorage.getItem('health_water') || '';

        setVitals({
          temp: savedTemp,
          heart: savedHeart,
          bp: savedBp,
          bloodGroup: savedBloodGroup,
          sugar: savedSugar,
          sleep: savedSleep,
          water: savedWater
        });
      }
    };
    promises.push(fetchVitals());

    const fetchReportStatus = async () => {
      try {
        const status = await apiClient.get('/health/report-status');
        setReportGenerated(status.reportGenerated);
        localStorage.setItem('health_report_generated', status.reportGenerated ? 'true' : 'false');
      } catch {
        const savedGenerated = localStorage.getItem('health_report_generated') === 'true';
        setReportGenerated(savedGenerated);
      }
    };
    promises.push(fetchReportStatus());

    await Promise.all(promises);
  }, []);

  useEffect(() => {
    loadHealthData();
  }, [loadHealthData]);

  const saveVitals = useCallback(async (updatedVitals) => {
    try {
      const response = await apiClient.post('/health/vitals', updatedVitals);
      setVitals(response);
      localStorage.setItem('health_temp', response.temp);
      localStorage.setItem('health_heart', response.heart);
      localStorage.setItem('health_bp', response.bp);
      localStorage.setItem('health_blood_group', response.bloodGroup);
      localStorage.setItem('health_sugar', response.sugar);
      localStorage.setItem('health_sleep', response.sleep);
      localStorage.setItem('health_water', response.water);
    } catch {
      setVitals(updatedVitals);
      localStorage.setItem('health_temp', updatedVitals.temp);
      localStorage.setItem('health_heart', updatedVitals.heart);
      localStorage.setItem('health_bp', updatedVitals.bp);
      localStorage.setItem('health_blood_group', updatedVitals.bloodGroup);
      localStorage.setItem('health_sugar', updatedVitals.sugar);
      localStorage.setItem('health_sleep', updatedVitals.sleep);
      localStorage.setItem('health_water', updatedVitals.water);
    }
  }, []);

  const generateReport = useCallback(async (shouldGenerate) => {
    try {
      const response = await apiClient.post('/health/report-status', { reportGenerated: shouldGenerate });
      setReportGenerated(response.reportGenerated);
      localStorage.setItem('health_report_generated', response.reportGenerated ? 'true' : 'false');
    } catch {
      setReportGenerated(shouldGenerate);
      localStorage.setItem('health_report_generated', shouldGenerate ? 'true' : 'false');
    }
  }, []);

  // Perform diagnostics based on current vitals values
  const diagnosticResults = useMemo(() => {
    const tempVal = parseFloat(vitals.temp) || 36.8;
    const heartVal = parseFloat(vitals.heart) || 72;
    const bpVal = vitals.bp || '120/80';
    const sugarVal = parseFloat(vitals.sugar) || 90;
    const sleepVal = parseFloat(vitals.sleep) || 7;

    const tempStatus = (tempVal >= 36.5 && tempVal <= 37.5) ? 'normal' : 'critical';
    const heartStatus = (heartVal >= 60 && heartVal <= 100) ? 'normal' : 'warning';
    
    const bpStatus = (bpVal.includes('120') || bpVal.includes('11') || bpVal.includes('10')) ? 'normal' : 'warning';
    
    const sugarStatus = (sugarVal >= 70 && sugarVal <= 140) ? 'normal' : 'warning';
    const sleepStatus = sleepVal >= 7 ? 'normal' : 'warning';

    return [
      {
        parameter: 'Body Temperature',
        observed: vitals.temp ? `${vitals.temp}${vitals.temp.includes('°') ? '' : ' °C'}` : '36.8 °C',
        range: '36.5°C - 37.5°C',
        status: tempStatus
      },
      {
        parameter: 'Heart Rate',
        observed: vitals.heart ? `${vitals.heart}${vitals.heart.toLowerCase().includes('bpm') ? '' : ' bpm'}` : '72 bpm',
        range: '60 - 100 bpm',
        status: heartStatus
      },
      {
        parameter: 'Blood Pressure',
        observed: vitals.bp ? `${vitals.bp}${vitals.bp.toLowerCase().includes('mmhg') ? '' : ' mmHg'}` : '120/80 mmHg',
        range: '<120/80 mmHg',
        status: bpStatus
      },
      {
        parameter: 'Blood Sugar',
        observed: vitals.sugar ? `${vitals.sugar}${vitals.sugar.toLowerCase().includes('mg') ? '' : ' mg/dL'}` : '90 mg/dL',
        range: '70 - 140 mg/dL',
        status: sugarStatus
      },
      {
        parameter: 'Sleep Duration',
        observed: vitals.sleep ? `${vitals.sleep}${vitals.sleep.toLowerCase().includes('hour') ? '' : ' hours'}` : '7 hours',
        range: '7 - 9 hours',
        status: sleepStatus
      }
    ];
  }, [vitals]);

  return {
    vitals,
    reportGenerated,
    saveVitals,
    generateReport,
    diagnosticResults
  };
};
