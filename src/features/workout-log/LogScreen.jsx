import { useState, useCallback, useEffect } from 'react';
import { useWorkoutLog } from './hooks/useWorkoutLog';
import { 
  CalendarBlank, 
  Sun, 
  PersonSimpleRun, 
  Barbell, 
  FlowerLotus, 
  PencilSimple, 
  CheckCircle 
} from '@phosphor-icons/react';

const DURATION_OPTIONS = ['0 min', '30 min', '45 min', '60 min', '90 min'];

const LogScreen = () => {
  const { logs, todayPlan, addLog, updateLogItem } = useWorkoutLog();

  // Log form inputs
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [logDay, setLogDay] = useState('1');
  const [todayCardio, setTodayCardio] = useState('');
  const [todayStrength, setTodayStrength] = useState('');
  const [todayYoga, setTodayYoga] = useState('');
  const [prefilled, setPrefilled] = useState(false);

  // Pre-fill inputs from today's workout plan suggestion
  useEffect(() => {
    if (todayPlan && !prefilled) {
      setTodayCardio(String(todayPlan.cardio || 0));
      setTodayStrength(String(todayPlan.strength || 0));
      setTodayYoga(String(todayPlan.yoga || 0));
      if (todayPlan.dayNumber) {
        setLogDay(String(todayPlan.dayNumber));
      }
      setPrefilled(true);
    }
  }, [todayPlan, prefilled]);



  // Editing state for cards
  const [editingLogId, setEditingLogId] = useState(null);
  const [editCardio, setEditCardio] = useState('30 min');
  const [editStrength, setEditStrength] = useState('30 min');
  const [editYoga, setEditYoga] = useState('30 min');

  const handleAddLog = useCallback(() => {
    addLog(
      logDate,
      parseInt(logDay) || 1,
      parseInt(todayCardio) || 0,
      parseInt(todayStrength) || 0,
      parseInt(todayYoga) || 0
    );
    // Reset fields
    setTodayCardio('');
    setTodayStrength('');
    setTodayYoga('');
    setLogDate(new Date().toISOString().split('T')[0]);
    setLogDay(String((parseInt(logDay) || 0) + 1));
    setPrefilled(false);
    alert('Workout log has been saved!');
  }, [addLog, logDate, logDay, todayCardio, todayStrength, todayYoga]);

  const handleEditClick = useCallback((log) => {
    setEditingLogId(log.id);
    setEditCardio(log.cardio);
    setEditStrength(log.strength);
    setEditYoga(log.yoga);
  }, []);

  const handleSaveClick = useCallback((id) => {
    updateLogItem(id, {
      cardio: editCardio,
      strength: editStrength,
      yoga: editYoga
    });
    setEditingLogId(null);
  }, [editCardio, editStrength, editYoga, updateLogItem]);

  const getOpacityStyle = (value) => {
    const isZero = value === '0 min' || value === '0';
    return {
      opacity: isZero ? 0.4 : 1,
      filter: isZero ? 'grayscale(100%)' : 'grayscale(0%)'
    };
  };

  const getBadgeOpacityStyle = (value) => {
    const isZero = value === '0 min' || value === '0';
    return {
      opacity: isZero ? 0.3 : 1,
      filter: isZero ? 'grayscale(100%)' : 'grayscale(0%)'
    };
  };

  return (
    <section id="log" className="view active">
      <div className="section-header glass-panel glow-purple" style={{ textAlign: 'center', padding: '2rem 1rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: 0 }}>Add Log</h1>
      </div>

      <div style={{ marginTop: '2rem' }}>
        {/* Today Workout Table */}
        <div style={{ display: 'inline-block', background: 'var(--accent-purple)', color: 'white', padding: '0.5rem 1.2rem', borderRadius: '8px', fontWeight: 600, fontSize: '0.95rem', marginBottom: '1rem', boxShadow: '0 0 15px rgba(131, 56, 236, 0.4)' }}>
          Log workout
        </div>

        {todayPlan && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            background: 'rgba(0, 180, 216, 0.1)',
            border: '1px solid rgba(0, 180, 216, 0.25)',
            padding: '0.6rem 1.2rem',
            borderRadius: '10px',
            marginBottom: '1rem',
            fontSize: '0.9rem',
            color: 'var(--accent-blue)',
            fontWeight: 500
          }}>
            <PersonSimpleRun weight="fill" size={16} />
            Today&apos;s plan suggests: Cardio {todayPlan.cardio} min &middot; Strength {todayPlan.strength} min &middot; Yoga {todayPlan.yoga} min
          </div>
        )}

        <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
          <div className="table-container">
            <table className="custom-table" style={{ textAlign: 'center' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'center', fontWeight: 600 }}>
                    <CalendarBlank weight="fill" className="text-purple" style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Date
                  </th>
                  <th style={{ textAlign: 'center', fontWeight: 600 }}>
                    <Sun weight="fill" className="text-purple" style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Day
                  </th>
                  <th style={{ textAlign: 'center', fontWeight: 600 }}>
                    <PersonSimpleRun weight="fill" className="text-orange" style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Cardio
                  </th>
                  <th style={{ textAlign: 'center', fontWeight: 600 }}>
                    <Barbell weight="fill" className="text-blue" style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Strength
                  </th>
                  <th style={{ textAlign: 'center', fontWeight: 600 }}>
                    <FlowerLotus weight="fill" className="text-green" style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Yoga
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <input 
                      type="date" 
                      className="form-control" 
                      style={{ width: '150px', padding: '0.4rem', textAlign: 'center', margin: '0 auto' }} 
                      value={logDate}
                      onChange={(e) => setLogDate(e.target.value)}
                    />
                  </td>
                  <td>
                    <input 
                      type="number" 
                      className="form-control" 
                      style={{ width: '80px', padding: '0.4rem', textAlign: 'center', margin: '0 auto' }} 
                      placeholder="Day" 
                      min="1"
                      value={logDay}
                      onChange={(e) => setLogDay(e.target.value)}
                    />
                  </td>
                  <td>
                    <input 
                      type="number" 
                      className="form-control" 
                      style={{ width: '80px', padding: '0.4rem', textAlign: 'center', margin: '0 auto' }} 
                      placeholder="min" 
                      min="0"
                      value={todayCardio}
                      onChange={(e) => setTodayCardio(e.target.value)}
                    />
                  </td>
                  <td>
                    <input 
                      type="number" 
                      className="form-control" 
                      style={{ width: '80px', padding: '0.4rem', textAlign: 'center', margin: '0 auto' }} 
                      placeholder="min" 
                      min="0"
                      value={todayStrength}
                      onChange={(e) => setTodayStrength(e.target.value)}
                    />
                  </td>
                  <td>
                    <input 
                      type="number" 
                      className="form-control" 
                      style={{ width: '80px', padding: '0.4rem', textAlign: 'center', margin: '0 auto' }} 
                      placeholder="min" 
                      min="0"
                      value={todayYoga}
                      onChange={(e) => setTodayYoga(e.target.value)}
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <button 
              className="btn success" 
              style={{ padding: '0.6rem 3rem', fontSize: '1.1rem', justifyContent: 'center', boxShadow: '0 0 15px rgba(6, 214, 160, 0.3)' }}
              onClick={handleAddLog}
            >
              Add
            </button>
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid rgba(0, 180, 216, 0.3)', margin: '3rem 0' }} />

        {/* Previous Workout */}
        <div style={{ display: 'inline-block', background: 'var(--accent-purple)', color: 'white', padding: '0.5rem 1.2rem', borderRadius: '8px', fontWeight: 600, fontSize: '0.95rem', marginBottom: '1rem', boxShadow: '0 0 15px rgba(131, 56, 236, 0.4)' }}>
          Previous workout
        </div>

        <div className="plan-list">
          {logs.map((log) => {
            const isEditing = editingLogId === log.id;
            return (
              <div 
                key={log.id} 
                className={`plan-day-card glass-panel ${isEditing ? 'editing-card' : ''}`}
              >
                <div className="day-info">
                  <span className="day-badge">Day {log.dayNumber}</span>
                  <span className="date-text" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                    {log.date}
                  </span>
                </div>

                <div className="workouts-container">
                  {/* Cardio item */}
                  <div 
                    className="workout-item orange-accent"
                    style={getOpacityStyle(log.cardio)}
                  >
                    <PersonSimpleRun weight="fill" />
                    <div className="workout-details">
                      <span className="workout-name">Cardio</span>
                      {!isEditing ? (
                        <span className="badge-sm orange" style={getBadgeOpacityStyle(log.cardio)}>{log.cardio}</span>
                      ) : (
                        <select 
                          className="glass-select-sm"
                          value={editCardio}
                          onChange={(e) => setEditCardio(e.target.value)}
                        >
                          {DURATION_OPTIONS.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>

                  {/* Strength item */}
                  <div 
                    className="workout-item blue-accent"
                    style={getOpacityStyle(log.strength)}
                  >
                    <Barbell weight="fill" />
                    <div className="workout-details">
                      <span className="workout-name">Strength</span>
                      {!isEditing ? (
                        <span className="badge-sm blue" style={getBadgeOpacityStyle(log.strength)}>{log.strength}</span>
                      ) : (
                        <select 
                          className="glass-select-sm"
                          value={editStrength}
                          onChange={(e) => setEditStrength(e.target.value)}
                        >
                          {DURATION_OPTIONS.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>

                  {/* Yoga item */}
                  <div 
                    className="workout-item green-accent"
                    style={getOpacityStyle(log.yoga)}
                  >
                    <FlowerLotus weight="fill" />
                    <div className="workout-details">
                      <span className="workout-name">Yoga</span>
                      {!isEditing ? (
                        <span className="badge-sm green" style={getBadgeOpacityStyle(log.yoga)}>{log.yoga}</span>
                      ) : (
                        <select 
                          className="glass-select-sm"
                          value={editYoga}
                          onChange={(e) => setEditYoga(e.target.value)}
                        >
                          {DURATION_OPTIONS.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                </div>

                <div className="card-actions">
                  {!isEditing ? (
                    <button 
                      className="btn-icon edit-btn" 
                      title="Edit Log"
                      onClick={() => handleEditClick(log)}
                    >
                      <PencilSimple />
                    </button>
                  ) : (
                    <button 
                      className="btn-icon text-success save-btn" 
                      title="Save Log"
                      onClick={() => handleSaveClick(log.id)}
                    >
                      <CheckCircle />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default LogScreen;
