import { useState, useEffect } from 'react';
import { useHealthReport } from './hooks/useHealthReport';
import { 
  PencilSimple, 
  FileText, 
  Heartbeat, 
  Thermometer, 
  Drop, 
  FirstAid, 
  TestTube, 
  Moon, 
  FloppyDisk, 
  ClipboardText,
  CheckCircle,
  Warning,
  WarningCircle
} from '@phosphor-icons/react';

const ReportScreen = () => {
  const { 
    vitals, 
    reportGenerated, 
    saveVitals, 
    generateReport, 
    diagnosticResults 
  } = useHealthReport();

  // Form states matching vitals object
  const [temp, setTemp] = useState('');
  const [heart, setHeart] = useState('');
  const [bp, setBp] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [sugar, setSugar] = useState('');
  const [sleep, setSleep] = useState('');
  const [water, setWater] = useState('');

  // Update form inputs when vitals load
  useEffect(() => {
    setTemp(vitals.temp);
    setHeart(vitals.heart);
    setBp(vitals.bp);
    setBloodGroup(vitals.bloodGroup);
    setSugar(vitals.sugar);
    setSleep(vitals.sleep);
    setWater(vitals.water);
  }, [vitals]);

  const handleSave = () => {
    saveVitals({
      temp,
      heart,
      bp,
      bloodGroup,
      sugar,
      sleep,
      water
    });
    alert('Health records saved successfully!');
  };

  const handleGenerateClick = () => {
    // Automatically save first
    saveVitals({
      temp,
      heart,
      bp,
      bloodGroup,
      sugar,
      sleep,
      water
    });
    generateReport(true);
  };

  const handleEditClick = () => {
    generateReport(false);
  };

  const renderStatus = (status) => {
    if (status === 'normal') {
      return (
        <span className="status-indicator status-normal">
          <CheckCircle weight="fill" style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Normal
        </span>
      );
    } else if (status === 'warning') {
      return (
        <span className="status-indicator status-warning">
          <Warning weight="fill" style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Elevated
        </span>
      );
    } else {
      return (
        <span className="status-indicator status-critical">
          <WarningCircle weight="fill" style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Critical
        </span>
      );
    }
  };

  const diagnosticData = diagnosticResults;

  return (
    <section id="report" className="view active">
      <div className="section-header glass-panel glow-purple flex-between">
        <div>
          <h1>Health Report</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Track and analyze your vital health metrics.</p>
        </div>
        <div className="action-buttons" style={{ display: 'flex', gap: '1rem' }}>
          <button 
            className="btn" 
            style={{ 
              background: !reportGenerated ? 'var(--accent-purple)' : 'rgba(255,255,255,0.1)', 
              color: 'white' 
            }} 
            onClick={handleEditClick}
          >
            <PencilSimple /> Edit Health Info
          </button>
          <button 
            className={`btn ${reportGenerated ? 'primary' : ''}`}
            onClick={handleGenerateClick}
          >
            <FileText /> Generate Report
          </button>
        </div>
      </div>

      {/* Form View */}
      {!reportGenerated ? (
        <div className="glass-panel" style={{ padding: '3rem 2rem', marginBottom: '2rem' }} id="report-form-view">
          <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h3 style={{ marginBottom: '2rem', textAlign: 'center', fontSize: '1.5rem', color: 'var(--accent-purple)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <Heartbeat /> Enter Health Information
            </h3>
            <form className="health-form" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
              <div className="form-group">
                <label>Body Temperature</label>
                <div className="input-with-icon">
                  <Thermometer />
                  <input 
                    type="text" 
                    className="form-control has-icon" 
                    placeholder="e.g. 36.5 °C"
                    value={temp}
                    onChange={(e) => setTemp(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Heart Rate</label>
                <div className="input-with-icon">
                  <Heartbeat />
                  <input 
                    type="text" 
                    className="form-control has-icon" 
                    placeholder="e.g. 72 bpm"
                    value={heart}
                    onChange={(e) => setHeart(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Blood Pressure</label>
                <div className="input-with-icon">
                  <Drop />
                  <input 
                    type="text" 
                    className="form-control has-icon" 
                    placeholder="e.g. 120/80 mmHg"
                    value={bp}
                    onChange={(e) => setBp(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Blood Group</label>
                <div className="input-with-icon">
                  <FirstAid />
                  <input 
                    type="text" 
                    className="form-control has-icon" 
                    placeholder="e.g. O+"
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Sugar Level</label>
                <div className="input-with-icon">
                  <TestTube />
                  <input 
                    type="text" 
                    className="form-control has-icon" 
                    placeholder="e.g. 90 mg/dL"
                    value={sugar}
                    onChange={(e) => setSugar(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Sleep Hours</label>
                <div className="input-with-icon">
                  <Moon />
                  <input 
                    type="text" 
                    className="form-control has-icon" 
                    placeholder="e.g. 7 hours"
                    value={sleep}
                    onChange={(e) => setSleep(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Water Intake Per Day</label>
                <div className="input-with-icon">
                  <Drop />
                  <input 
                    type="text" 
                    className="form-control has-icon" 
                    placeholder="e.g. 2.5 Liters"
                    value={water}
                    onChange={(e) => setWater(e.target.value)}
                  />
                </div>
              </div>
              <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
                <button 
                  type="submit" 
                  className="btn success" 
                  style={{ width: '250px', justifyContent: 'center', fontSize: '1.1rem' }}
                >
                  <FloppyDisk /> Save Info
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        /* Results View */
        <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }} id="report-results-view">
          <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ClipboardText /> Diagnostic Results
          </h3>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Parameter</th>
                  <th>Observed Value</th>
                  <th>Normal Range</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {diagnosticData.map((row, idx) => (
                  <tr key={idx}>
                    <td className="text-blue font-medium">{row.parameter}</td>
                    <td className="text-pink font-bold">{row.observed}</td>
                    <td>{row.range}</td>
                    <td>{renderStatus(row.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};

export default ReportScreen;
