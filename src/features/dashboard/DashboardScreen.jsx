import { useState, useEffect } from 'react';
import { CalendarBlank, Person, Trophy, TrendUp, ClipboardText, ArrowRight, PersonSimpleRun, Barbell, FlowerLotus, CaretRight } from '@phosphor-icons/react';
import PerformanceChart from './components/PerformanceChart';
import { apiClient } from '../../services/api';

const DashboardScreen = ({ onViewChange }) => {
  const [bmi, setBmi] = useState('Bakend issue');
  const [bmiClass, setBmiClass] = useState('success');
  const [bmiText, setBmiText] = useState('Normal');

  // Modal and Stats State
  const [showModal, setShowModal] = useState(false);
  const [heightVal, setHeightVal] = useState('0');
  const [weightVal, setWeightVal] = useState('0');

  const [todayWorkout, setTodayWorkout] = useState(null);
  const [daysRange, setDaysRange] = useState(7);
  const [analysisData, setAnalysisData] = useState({
    ageGroup: '--',
    rank: 0,
    userAvgMins: 0,
    groupAvgMins: 0,
    difference: 0
  });

  useEffect(() => {
    const fetchBmiAndProfile = async () => {
      const promises = [];

      // 1. Fetch Profile
      const loadProfile = async () => {
        try {
          const profile = await apiClient.get('/updateProfile/profile');
          if (profile) {
            const h = profile.height ? parseFloat(profile.height) : 180;
            const w = profile.weight ? parseFloat(profile.weight) : 75;
            setHeightVal(h.toString());
            setWeightVal(w.toString());
          }
        } catch (error) {
          console.warn("Could not fetch profile stats from backend:", error);
        }
      };
      promises.push(loadProfile());

      // 2. Fetch Analysis
      const loadAnalysis = async () => {
        try {
          const analysis = await apiClient.get('/workoutlogs/analysis');
          if (analysis) {
            setAnalysisData({
              ageGroup: analysis.ageGroup || '--',
              rank: analysis.rank || 0,
              userAvgMins: analysis.userAvgMins || 0,
              groupAvgMins: analysis.groupAvgMins || 0,
              difference: analysis.difference || 0
            });
          }
        } catch (error) {
          console.warn("Could not fetch workout analysis:", error);
        }
      };
      promises.push(loadAnalysis());

      // 3. Fetch BMI
      const loadBmi = async () => {
        try {
          const bmiData = await apiClient.get('/bmi');
          if (bmiData && bmiData.value !== undefined && bmiData.value !== null) {
            const val = bmiData.value;
            setBmi(val.toFixed(1));
            if (bmiData.category) {
              setBmiText(bmiData.category);
              const cat = bmiData.category.toLowerCase();
              if (cat.includes('underweight')) {
                setBmiClass('orange');
              } else if (cat.includes('normal')) {
                setBmiClass('success');
              } else if (cat.includes('overweight')) {
                setBmiClass('orange');
              } else if (cat.includes('obese')) {
                setBmiClass('danger');
              }
            }
          }
        } catch (error) {
          console.warn("Could not fetch BMI from backend:", error);
        }
      };
      promises.push(loadBmi());

      // 4. Fetch Workout Plans
      const loadPlans = async () => {
        try {
          const plans = await apiClient.get('/workout/plans');
          if (Array.isArray(plans)) {
            const localToday = new Date();
            const year = localToday.getFullYear();
            const month = String(localToday.getMonth() + 1).padStart(2, '0');
            const day = String(localToday.getDate()).padStart(2, '0');
            const todayStr = `${year}-${month}-${day}`;

            const found = plans.find(p => {
              const planDate = p.workoutDate || p.workoutdate || p.date;
              return planDate === todayStr;
            });

            if (found) {
              setTodayWorkout(found);
            } else if (plans.length > 0) {
              setTodayWorkout(plans[0]);
            }
          }
        } catch (error) {
          console.warn("Could not fetch workout plans for dashboard:", error);
        }
      };
      promises.push(loadPlans());

      await Promise.all(promises);
    };

    fetchBmiAndProfile();
  }, []);

  const openUpdateStatsModal = () => {
    setShowModal(true);
  };

  const handleSaveStats = async (e) => {
    e.preventDefault();
    const h = parseFloat(heightVal);
    const w = parseFloat(weightVal);
    if (h > 0 && w > 0) {
      setShowModal(false);

      try {
        // Update user profile height/weight on backend
        await apiClient.patch('/updateProfile', {
          height: h,
          weight: w
        });

        // Trigger BMI calculation
        await apiClient.post('/bmi');

        // Fetch latest BMI
        const bmiData = await apiClient.get('/bmi');
        if (bmiData && bmiData.value !== undefined && bmiData.value !== null) {
          const val = bmiData.value;
          setBmi(val.toFixed(1));
          if (bmiData.category) {
            setBmiText(bmiData.category);
            const cat = bmiData.category.toLowerCase();
            if (cat.includes('underweight')) {
              setBmiClass('orange');
            } else if (cat.includes('normal')) {
              setBmiClass('success');
            } else if (cat.includes('overweight')) {
              setBmiClass('orange');
            } else if (cat.includes('obese')) {
              setBmiClass('danger');
            }
          }
        }
      } catch (error) {
        console.warn("Failed to sync updated stats with backend:", error);
      }
    }
  };

  return (
    <section id="home" className="view active">
      <div className="section-header glass-panel glow-purple flex-between">
        <div>
          <h1>Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Welcome back! Here's your fitness overview.
          </p>
        </div>
        <div className="date-badge glass-panel" style={{ padding: '0.5rem 1rem', borderRadius: '8px' }}>
          <CalendarBlank size={16} className="text-purple" style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
          Today, {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </div>
      </div>

      <div className="dashboard-grid">
        {/* BMI Card */}
        <div className="card glass-panel">
          <div className="card-header">
            <div className="icon-box purple"><Person weight="bold" /></div>
            <h3>BMI Profile</h3>
          </div>
          <div className="card-body row-flex" style={{ flex: 1 }}>
            <div className="bmi-info">
              <p className="label">Your BMI</p>
              <h2 className="bmi-value">{bmi}</h2>
              <span className={`badge ${bmiClass}`}>{bmiText}</span>
              <p className="sub-text" style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                Healthy range: 18.5 - 24.9
              </p>
              <button
                className="btn primary mt-3"
                onClick={openUpdateStatsModal}
              >
                Update Stats <ArrowRight />
              </button>
            </div>
            <div className="bmi-graphic">
              <ClipboardText weight="duotone" />
            </div>
          </div>
        </div>

        {/* Analysis Card */}
        <div className="card glass-panel">
          <div className="card-header flex-between">
            <div className="flex-align" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div className="icon-box gold"><Trophy weight="bold" /></div>
              <h3>Workout Analysis</h3>
            </div>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.1)' }}>Group: {analysisData.ageGroup}</span>
          </div>
          <div className="card-body">
            <div className="rank-display">
              <Trophy weight="fill" className="text-gold" />
              <h2>Rank <span className="text-gold">#{analysisData.rank}</span></h2>
              <p className="muted" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Group Workout Ranking
              </p>
            </div>
            <div className="stats-row">
              <div className="stat-item">
                <div className="stat-value text-purple">
                  <TrendUp weight="bold" style={{ marginRight: '0.2rem' }} /> {analysisData.userAvgMins}
                </div>
                <p className="muted" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Your Avg Weekly Mins
                </p>
                <p className={`text-${analysisData.difference >= 0 ? 'success' : 'danger'} text-sm`} style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                  {analysisData.difference >= 0 
                    ? `+${analysisData.difference} above age group avg` 
                    : `${analysisData.difference} below age group avg`
                  }
                </p>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <div className="stat-value text-pink">{analysisData.groupAvgMins}</div>
                <p className="muted" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Age Group Avg Mins
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Chart Card */}
        <div className="card glass-panel wide-card">
          <div className="card-header flex-between">
            <div className="flex-align" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div className="icon-box blue"><TrendUp weight="bold" /></div>
              <h3>Workout Performance</h3>
            </div>
            <select
              className="glass-select"
              style={{ width: 'auto' }}
              value={daysRange}
              onChange={(e) => setDaysRange(Number(e.target.value))}
            >
              <option value={7}>Last 7 Days</option>
              <option value={30}>Last 30 Days</option>
              <option value={365}>This Year</option>
            </select>
          </div>
          <div className="card-body">
            <PerformanceChart days={daysRange} />
          </div>
        </div>

        {/* Today Plan */}
        <div className="card glass-panel wide-card" style={{ marginBottom: '2rem' }}>
          <div className="card-header flex-between">
            <div className="flex-align" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div className="icon-box green"><CalendarBlank weight="bold" /></div>
              <h3>Today Plan {todayWorkout ? `(Day ${todayWorkout.workoutday || todayWorkout.dayNumber || todayWorkout.day})` : ''}</h3>
            </div>
            <span
              onClick={() => onViewChange('plan')}
              className="link-primary text-blue"
              style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer' }}
            >
              view full plan <CaretRight />
            </span>
          </div>
          {todayWorkout ? (
            <div className="plan-cards" style={{ marginTop: '1rem' }}>
              <div className="plan-card orange" onClick={() => onViewChange('plan')}>
                <div className="icon-circle">
                  <PersonSimpleRun />
                </div>
                <h4>Cardio</h4>
                <span className="time-badge">
                  {typeof todayWorkout.cardio === 'number' ? `${todayWorkout.cardio} min` : todayWorkout.cardio}
                </span>
              </div>
              <div className="plan-card blue" onClick={() => onViewChange('plan')}>
                <div className="icon-circle">
                  <Barbell />
                </div>
                <h4>Strength</h4>
                <span className="time-badge">
                  {typeof todayWorkout.strength === 'number' ? `${todayWorkout.strength} min` : todayWorkout.strength}
                </span>
              </div>
              <div className="plan-card green" onClick={() => onViewChange('plan')}>
                <div className="icon-circle">
                  <FlowerLotus />
                </div>
                <h4>Yoga</h4>
                <span className="time-badge">
                  {typeof todayWorkout.yoga === 'number' ? `${todayWorkout.yoga} min` : todayWorkout.yoga}
                </span>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No workout plan scheduled for today. Click "view full plan" to generate one!
            </div>
          )}
        </div>
      </div>

      {/* Update Stats Modal */}
      <div className={`modal-overlay ${showModal ? 'active' : ''}`} onClick={() => setShowModal(false)}>
        <div className="modal-content glass-panel" style={{ padding: '2rem', position: 'relative' }} onClick={(e) => e.stopPropagation()}>
          <div className="flex-between" style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PersonSimpleRun className="text-purple" size={24} /> Update Your Stats
            </h3>
            <button className="close-btn" style={{ fontSize: '1.8rem', lineHeight: 1 }} onClick={() => setShowModal(false)}>&times;</button>
          </div>
          <form onSubmit={handleSaveStats}>
            <div className="form-group">
              <label>Height (cm)</label>
              <input
                type="number"
                step="any"
                className="form-control"
                placeholder="E.g. 180"
                required
                value={heightVal}
                onChange={(e) => setHeightVal(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginTop: '1.2rem' }}>
              <label>Weight (kg)</label>
              <input
                type="number"
                step="any"
                className="form-control"
                placeholder="E.g. 75"
                required
                value={weightVal}
                onChange={(e) => setWeightVal(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button type="button" className="btn secondary w-100" style={{ justifyContent: 'center' }} onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn primary w-100" style={{ justifyContent: 'center' }}>
                Save Stats
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default DashboardScreen;
