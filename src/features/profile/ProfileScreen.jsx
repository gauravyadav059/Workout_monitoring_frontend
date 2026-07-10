import { useState, useEffect, useCallback } from 'react';
import { IdentificationCard, Heartbeat, Sparkle } from '@phosphor-icons/react';
import { apiClient } from '../../services/api';

const sanitizeString = (val, fallback = '') => {
  if (val === undefined || val === null) return fallback;
  const s = String(val).trim();
  if (s === '' || s.toLowerCase() === 'null' || s.toLowerCase() === 'undefined') return fallback;
  return s;
};

const ProfileScreen = ({ onViewChange, onProfileComplete }) => {
  const needsSetup = localStorage.getItem('needs_profile_setup') === 'true';

  // Basic info states
  const [name, setName] = useState(sanitizeString(localStorage.getItem('profile_name')) || 'John Doe');
  const [age, setAge] = useState(needsSetup ? '' : (localStorage.getItem('profile_age') || '28'));
  const [gender, setGender] = useState(needsSetup ? '' : (localStorage.getItem('profile_gender') || 'Male'));
  const [height, setHeight] = useState(needsSetup ? '' : (localStorage.getItem('profile_height') || '180 cm'));
  const [weight, setWeight] = useState(needsSetup ? '' : (localStorage.getItem('profile_weight') || '75 kg'));
  const [address, setAddress] = useState(needsSetup ? '' : (localStorage.getItem('profile_address') || '123 Fitness Street, NY'));
  const [dietPreference, setDietPreference] = useState(needsSetup ? '' : (localStorage.getItem('profile_diet') || 'Flexitarianism'));
  const [focus, setFocus] = useState(needsSetup ? '' : (localStorage.getItem('profile_focus') || 'Weight Loss'));

  // Vitals summary states (read-only)
  const [vitals, setVitals] = useState({
    temp: '36.8 °C',
    heart: '72 bpm',
    bp: '120/80 mmHg',
    bloodGroup: 'O+',
    sugar: '95 mg/dL',
    sleep: '7.5 hours',
    water: '2.5 Liters'
  });

  const [savedLabel, setSavedLabel] = useState('Update Details');
  const [btnClass, setBtnClass] = useState('success');

  // Calculate completion percentage
  const getCompletionPercent = () => {
    let completedFields = 0;
    const totalFields = 8;

    if (name && name.trim().length > 0 && name !== 'User' && name !== 'John Doe') completedFields++;
    else if (name && name.trim().length > 0) completedFields++; // signup name

    if (age && age.toString().trim().length > 0) completedFields++;
    if (gender && gender.trim().length > 0 && gender !== 'Select Gender') completedFields++;
    if (height && height.toString().trim().length > 0) completedFields++;
    if (weight && weight.toString().trim().length > 0) completedFields++;
    if (address && address.trim().length > 0) completedFields++;
    if (dietPreference && dietPreference.trim().length > 0) completedFields++;
    if (focus && focus.trim().length > 0) completedFields++;

    return Math.round((completedFields / totalFields) * 100);
  };

  const completionPercent = getCompletionPercent();

  const loadProfile = useCallback(async () => {
    const isNeedsSetup = localStorage.getItem('needs_profile_setup') === 'true';
    const promises = [];

    // 1. Load profile basic info
    const fetchProfile = async () => {
      try {
        const data = await apiClient.get('/updateProfile/profile');
        const fetchedName = sanitizeString(data.full_name) || sanitizeString(localStorage.getItem('profile_name')) || 'User';
        const fetchedDiet = sanitizeString(data.dite_preference) || (isNeedsSetup ? '' : 'Flexitarianism');
        const fetchedFocus = sanitizeString(data.fitnessFocus) || (isNeedsSetup ? '' : 'Weight Loss');
        
        setName(fetchedName);
        setAge(data.age || (isNeedsSetup ? '' : '28'));
        setGender(sanitizeString(data.gender) || (isNeedsSetup ? '' : 'Male'));

        let hVal = '';
        if (data.height !== undefined && data.height !== null) {
          hVal = data.height.toString().includes('cm') ? data.height.toString() : `${data.height} cm`;
        } else {
          hVal = isNeedsSetup ? '' : '180 cm';
        }
        setHeight(hVal);

        let wVal = '';
        if (data.weight !== undefined && data.weight !== null) {
          wVal = data.weight.toString().includes('kg') ? data.weight.toString() : `${data.weight} kg`;
        } else {
          wVal = isNeedsSetup ? '' : '75 kg';
        }
        setWeight(wVal);

        setAddress(sanitizeString(data.address) || (isNeedsSetup ? '' : '123 Fitness Street, NY'));
        setDietPreference(fetchedDiet);
        setFocus(fetchedFocus);

        if (fetchedName) localStorage.setItem('profile_name', fetchedName);
        if (data.age) localStorage.setItem('profile_age', data.age.toString());
        if (data.gender) localStorage.setItem('profile_gender', data.gender);
        if (data.height) localStorage.setItem('profile_height', hVal);
        if (data.weight) localStorage.setItem('profile_weight', wVal);
        if (data.address) localStorage.setItem('profile_address', data.address);
        if (fetchedDiet) localStorage.setItem('profile_diet', fetchedDiet);
        if (fetchedFocus) localStorage.setItem('profile_focus', fetchedFocus);
      } catch {
        setName(sanitizeString(localStorage.getItem('profile_name')) || 'User');
        setAge(localStorage.getItem('profile_age') || (isNeedsSetup ? '' : '28'));
        setGender(localStorage.getItem('profile_gender') || (isNeedsSetup ? '' : 'Male'));
        setHeight(localStorage.getItem('profile_height') || (isNeedsSetup ? '' : '180 cm'));
        setWeight(localStorage.getItem('profile_weight') || (isNeedsSetup ? '' : '75 kg'));
        setAddress(localStorage.getItem('profile_address') || (isNeedsSetup ? '' : '123 Fitness Street, NY'));
        setDietPreference(localStorage.getItem('profile_diet') || (isNeedsSetup ? '' : 'Flexitarianism'));
        setFocus(localStorage.getItem('profile_focus') || (isNeedsSetup ? '' : 'Weight Loss'));
      }
    };
    promises.push(fetchProfile());

    // 2. Load Vitals summaries (uncommented and safe guarded)
    const fetchVitals = async () => {
      try {
        const data = await apiClient.get('/health/vitals');
        setVitals({
          temp: data.temp ? data.temp + (data.temp.includes('°') ? '' : ' °C') : '36.8 °C',
          heart: data.heart ? data.heart + (data.heart.toLowerCase().includes('bpm') ? '' : ' bpm') : '72 bpm',
          bp: data.bp ? data.bp + (data.bp.toLowerCase().includes('mmhg') ? '' : ' mmHg') : '120/80 mmHg',
          bloodGroup: data.bloodGroup || 'O+',
          sugar: data.sugar ? data.sugar + (data.sugar.toLowerCase().includes('mg') ? '' : ' mg/dL') : '95 mg/dL',
          sleep: data.sleep ? data.sleep + (data.sleep.toLowerCase().includes('hour') ? '' : ' hours') : '7.5 hours',
          water: data.water ? data.water + (data.water.toLowerCase().includes('liter') || data.water.toLowerCase().includes('l') ? '' : ' Liters') : '2.5 Liters'
        });
      } catch {
        const vt = localStorage.getItem('health_temp') || '36.8';
        const vh = localStorage.getItem('health_heart') || '72';
        const vb = localStorage.getItem('health_bp') || '120/80';
        const vg = localStorage.getItem('health_blood_group') || 'O+';
        const vs = localStorage.getItem('health_sugar') || '95';
        const vl = localStorage.getItem('health_sleep') || '7.5';
        const vw = localStorage.getItem('health_water') || '2.5';

        setVitals({
          temp: vt + (vt.includes('°') ? '' : ' °C'),
          heart: vh + (vh.toLowerCase().includes('bpm') ? '' : ' bpm'),
          bp: vb + (vb.toLowerCase().includes('mmhg') ? '' : ' mmHg'),
          bloodGroup: vg,
          sugar: vs + (vs.toLowerCase().includes('mg') ? '' : ' mg/dL'),
          sleep: vl + (vl.toLowerCase().includes('hour') ? '' : ' hours'),
          water: vw + (vw.toLowerCase().includes('liter') || vw.toLowerCase().includes('l') ? '' : ' Liters')
        });
      }
    };
    promises.push(fetchVitals());

    await Promise.all(promises);
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleUpdate = useCallback(async () => {
    console.log("[ProfileScreen] handleUpdate triggered. Current states:", {
      name, age, gender, height, weight, address, dietPreference, focus
    });

    if (!name || !name.trim()) {
      console.warn("[ProfileScreen] Validation failed: Name is empty.");
      alert("Please enter your name.");
      return;
    }
    if (!age || age <= 0) {
      console.warn("[ProfileScreen] Validation failed: Age is invalid.", age);
      alert("Please enter a valid age.");
      return;
    }
    if (!gender || gender === 'Select Gender') {
      console.warn("[ProfileScreen] Validation failed: Gender is not selected.");
      alert("Please select a gender.");
      return;
    }
    if (!height || !height.toString().trim()) {
      console.warn("[ProfileScreen] Validation failed: Height is empty.");
      alert("Please enter your height.");
      return;
    }
    if (!weight || !weight.toString().trim()) {
      console.warn("[ProfileScreen] Validation failed: Weight is empty.");
      alert("Please enter your weight.");
      return;
    }
    if (!address || !address.trim()) {
      console.warn("[ProfileScreen] Validation failed: Address is empty.");
      alert("Please enter your address.");
      return;
    }
    if (!dietPreference || !dietPreference.trim()) {
      console.warn("[ProfileScreen] Validation failed: Diet preference is empty.");
      alert("Please select a diet preference.");
      return;
    }
    if (!focus || !focus.trim()) {
      console.warn("[ProfileScreen] Validation failed: Fitness focus is empty.");
      alert("Please select a fitness focus.");
      return;
    }

    const updatedProfile = {
      full_name: name,
      age: parseInt(age, 10),
      gender: gender,
      height: parseFloat(height),
      weight: parseFloat(weight),
      address: address,
      dite_preference: dietPreference,
      fitnessFocus: focus
    };

    console.log("[ProfileScreen] Validation passed. Calling PATCH /updateProfile with payload:", updatedProfile);

    try {
      const response = await apiClient.patch('/updateProfile', updatedProfile);
      console.log("[ProfileScreen] PATCH /updateProfile succeeded:", response);
    } catch (e) {
      console.error("[ProfileScreen] PATCH /updateProfile failed:", e);
    }

    localStorage.setItem('profile_name', name);
    localStorage.setItem('profile_age', age.toString());
    localStorage.setItem('profile_gender', gender);

    const displayHeight = height.toString().includes('cm') ? height.toString() : `${height} cm`;
    const displayWeight = weight.toString().includes('kg') ? weight.toString() : `${weight} kg`;
    localStorage.setItem('profile_height', displayHeight);
    localStorage.setItem('profile_weight', displayWeight);
    localStorage.setItem('profile_address', address);
    localStorage.setItem('profile_diet', dietPreference);
    localStorage.setItem('profile_focus', focus);

    const wasNeedsSetup = localStorage.getItem('needs_profile_setup') === 'true';
    localStorage.setItem('needs_profile_setup', 'false');

    setSavedLabel('Saved!');
    setBtnClass('primary');

    if (wasNeedsSetup && onProfileComplete) {
      onProfileComplete();
    }

    setTimeout(() => {
      setSavedLabel('Update Details');
      setBtnClass('success');
      if (wasNeedsSetup) {
        onViewChange('home');
      }
    }, 1500);
  }, [name, age, gender, height, weight, address, dietPreference, focus, onProfileComplete, onViewChange]);

  const dietOptions = [
    'Flexitarianism',
    'Pescatarianism',
    'Lacto-ovo-vegetarianism',
    'Lacto-vegetarianism',
    'Ovo-vegetarianism',
    'Veganism'
  ];

  const focusOptions = [
    'Weight Loss',
    'Muscle Gain',
    'Maintain'
  ];

  return (
    <section id="profile" className="view active">
      <div className="section-header glass-panel glow-blue">
        <h1>User Profile</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
          Manage your personal and health information.
        </p>
      </div>

      {localStorage.getItem('needs_profile_setup') === 'true' && (
        <div className="profile-setup-banner glass-panel glow-purple">
          <div className="setup-banner-content">
            <div className="setup-banner-icon-container">
              <Sparkle size={28} className="text-purple animate-pulse" />
            </div>
            <div className="setup-banner-text">
              <h3>Complete Your Profile Setup</h3>
              <p>Enter your age, gender, height, weight, address, diet preference, and fitness focus to unlock all premium features and get personalized recommendations.</p>
            </div>
          </div>
          <div className="setup-progress-container">
            <div className="setup-progress-header">
              <span className="progress-label">Profile Completion</span>
              <span className="progress-percentage">{completionPercent}%</span>
            </div>
            <div className="setup-progress-bar-bg">
              <div className="setup-progress-bar-fill" style={{ width: `${completionPercent}%` }}></div>
            </div>
          </div>
        </div>
      )}

      <div className="form-grid">
        {/* Basic Info */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <IdentificationCard size={24} className="text-blue" /> Basic Info
          </h3>
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Age</label>
              <input
                type="number"
                className="form-control"
                placeholder="E.g. 28"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select
                className="glass-select"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="">Select Gender</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Height</label>
              <input
                type="text"
                className="form-control"
                placeholder="E.g. 180 cm"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Weight</label>
              <input
                type="text"
                className="form-control"
                placeholder="E.g. 75 kg"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Address</label>
              <input
                type="text"
                className="form-control"
                placeholder="E.g. 123 Fitness Street, NY"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Diet Preference</label>
              <div className="diet-preference-grid">
                {dietOptions.map((option) => (
                  <div
                    key={option}
                    className={`pref-pill ${dietPreference === option ? 'active' : ''}`}
                    onClick={() => setDietPreference(option)}
                  >
                    {option}
                  </div>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label>Fitness Focus</label>
              <div className="diet-preference-grid">
                {focusOptions.map((option) => (
                  <div
                    key={option}
                    className={`pref-pill ${focus === option ? 'active' : ''}`}
                    onClick={() => setFocus(option)}
                  >
                    {option}
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              className={`btn ${btnClass} mt-3 w-100`}
              style={{ justifyContent: 'center' }}
              onClick={handleUpdate}
            >
              {savedLabel}
            </button>
          </form>
        </div>

        {/* Health Info Summary */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Heartbeat size={24} className="text-pink" /> Health Info Summary
          </h3>
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="form-group">
              <label>Body Temperature</label>
              <input type="text" className="form-control readonly-field" value={vitals.temp} readOnly />
            </div>
            <div className="form-group">
              <label>Heart Rate</label>
              <input type="text" className="form-control readonly-field" value={vitals.heart} readOnly />
            </div>
            <div className="form-group">
              <label>Blood Pressure</label>
              <input type="text" className="form-control readonly-field" value={vitals.bp} readOnly />
            </div>
            <div className="form-group">
              <label>Blood Group</label>
              <input type="text" className="form-control readonly-field" value={vitals.bloodGroup} readOnly />
            </div>
            <div className="form-group">
              <label>Sugar Level</label>
              <input type="text" className="form-control readonly-field" value={vitals.sugar} readOnly />
            </div>
            <div className="form-group">
              <label>Sleep Hours</label>
              <input type="text" className="form-control readonly-field" value={vitals.sleep} readOnly />
            </div>
            <div className="form-group">
              <label>Water Intake</label>
              <input type="text" className="form-control readonly-field" value={vitals.water} readOnly />
            </div>
            <button
              type="button"
              className="btn primary mt-3 w-100"
              style={{ justifyContent: 'center' }}
              onClick={() => onViewChange('report')}
            >
              Edit Health Records
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default ProfileScreen;
