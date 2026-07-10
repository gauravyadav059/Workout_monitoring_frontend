import { useState, useEffect, useCallback, memo } from 'react';
import { useWorkoutPlan } from './hooks/useWorkoutPlan';
import { 
  MagicWand, 
  Robot, 
  X, 
  CheckCircle, 
  PencilSimple, 
  PersonSimpleRun, 
  Barbell, 
  FlowerLotus,
  Warning,
  CircleNotch
} from '@phosphor-icons/react';
import { apiClient } from '../../services/api';

const DURATION_OPTIONS = ['0 min', '30 min', '45 min', '60 min', '90 min'];

const WORKOUT_CONFIG = [
  { key: 'cardio',   label: 'Cardio',   accent: 'orange', Icon: PersonSimpleRun },
  { key: 'strength', label: 'Strength', accent: 'blue',   Icon: Barbell },
  { key: 'yoga',     label: 'Yoga',     accent: 'green',  Icon: FlowerLotus },
];



// --- Extracted sub-components ---

const WorkoutItem = memo(({ config, value, isEditing, onEditChange }) => {
  const { key, label, accent, Icon } = config;
  return (
    <div className={`workout-item ${accent}-accent`}>
      <Icon weight="fill" />
      <div className="workout-details">
        <span className="workout-name">{label}</span>
        {isEditing ? (
          <select 
            className="glass-select-sm"
            value={value}
            onChange={(e) => onEditChange(key, e.target.value)}
          >
            {DURATION_OPTIONS.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        ) : (
          <span className={`badge-sm ${accent}`}>{value}</span>
        )}
      </div>
    </div>
  );
});

WorkoutItem.displayName = 'WorkoutItem';

const PlanDayCard = memo(({ plan, isEditing, editValues, onEditClick, onSaveClick, onEditChange }) => (
  <div className={`plan-day-card glass-panel ${isEditing ? 'editing-card' : ''}`}>
    <div className="day-info">
      <span className="day-badge">Day {plan.dayNumber}</span>
      <span className="date-text">{plan.date}</span>
    </div>
    
    <div className="workouts-container">
      {WORKOUT_CONFIG.map((config) => (
        <WorkoutItem
          key={config.key}
          config={config}
          value={isEditing ? editValues[config.key] : plan[config.key]}
          isEditing={isEditing}
          onEditChange={onEditChange}
        />
      ))}
    </div>

    <div className="card-actions">
      {isEditing ? (
        <button 
          className="btn-icon text-success save-btn" 
          title="Save Plan"
          onClick={() => onSaveClick(plan.id)}
        >
          <CheckCircle />
        </button>
      ) : (
        <button 
          className="btn-icon edit-btn" 
          title="Edit Plan"
          onClick={() => onEditClick(plan)}
        >
          <PencilSimple />
        </button>
      )}
    </div>
  </div>
));

PlanDayCard.displayName = 'PlanDayCard';

const GenerateModal = memo(({ 
  generating, loadingSuggestion, suggestionError, suggestedDays, 
  commitDays, setCommitDays, onGenerate, onClose, onViewChange 
}) => {
  const handleOverlayClick = useCallback((e) => {
    if (e.target === e.currentTarget) onClose();
  }, [onClose]);

  let content;

  if (generating) {
    content = (
      <div className="modal-loading-state">
        <CircleNotch size={36} className="animate-spin text-blue" />
        <p className="modal-loading-text">Generating your custom AI workout plan...</p>
      </div>
    );
  } else if (loadingSuggestion) {
    content = (
      <div className="modal-loading-state">
        <CircleNotch size={36} className="animate-spin text-blue" />
        <p className="modal-loading-text">Consulting AI Trainer...</p>
      </div>
    );
  } else if (suggestionError) {
    const showDashboardLink = onViewChange && 
      (suggestionError.toLowerCase().includes('bmi') || suggestionError.toLowerCase().includes('profile'));
    content = (
      <div className="modal-error-state">
        <div className="modal-error-box">
          <Warning size={32} className="text-danger modal-error-icon" />
          <p className="modal-error-text">{suggestionError}</p>
        </div>
        {showDashboardLink && (
          <button 
            className="btn primary w-100 modal-btn-centered" 
            onClick={() => { onClose(); onViewChange('home'); }}
          >
            Go to Dashboard
          </button>
        )}
        <button className="btn secondary w-100 modal-btn-centered" onClick={onClose}>
          Cancel
        </button>
      </div>
    );
  } else {
    content = (
      <>
        <div className="modal-suggestion-box">
          <p className="modal-suggestion-text">
            Based on your profile, I suggest working out <strong className="text-blue">{suggestedDays || 5} days</strong> per week.
          </p>
        </div>
        <p className="modal-commit-label">How many days will you commit to?</p>
        <input 
          type="number" 
          className="form-control modal-days-input" 
          value={commitDays}
          min="1" 
          max="7"
          onChange={(e) => setCommitDays(parseInt(e.target.value) || 5)}
        />
        <button className="btn success w-100 modal-generate-btn" onClick={onGenerate}>
          <CheckCircle /> Generate Plan
        </button>
      </>
    );
  }

  return (
    <div className="modal-overlay active" onClick={handleOverlayClick}>
      <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header glow-blue">
          <h3 className="modal-title">
            <Robot size={22} className="text-blue" /> AI Fitness Consultation
          </h3>
          <button className="close-btn" onClick={onClose}>
            <X />
          </button>
        </div>
        <div className="modal-body">
          {content}
        </div>
      </div>
    </div>
  );
});

GenerateModal.displayName = 'GenerateModal';

// --- Main PlanScreen ---

const PlanScreen = ({ onViewChange }) => {
  const { plans, generateNewPlan, updateDayPlan } = useWorkoutPlan();
  const [modalOpen, setModalOpen] = useState(false);
  const [commitDays, setCommitDays] = useState(5);
  
  const [suggestedDays, setSuggestedDays] = useState(null);
  const [loadingSuggestion, setLoadingSuggestion] = useState(false);
  const [suggestionError, setSuggestionError] = useState(null);
  const [generating, setGenerating] = useState(false);

  const [editingDayId, setEditingDayId] = useState(null);
  const [editValues, setEditValues] = useState({ cardio: '30 min', strength: '30 min', yoga: '30 min' });

  useEffect(() => {
    if (!modalOpen) return;

    let cancelled = false;

    const fetchSuggestedDays = async () => {
      setLoadingSuggestion(true);
      setSuggestionError(null);
      try {
        const res = await apiClient.get('/workout/suggestdays');
        if (cancelled) return;
        const days = parseInt(res, 10);
        const validDays = (!isNaN(days) && days >= 1 && days <= 7) ? days : 5;
        setSuggestedDays(validDays);
        setCommitDays(validDays);
      } catch (err) {
        if (cancelled) return;

        setSuggestionError(err.message || "Could not fetch AI suggestion.");
      } finally {
        if (!cancelled) setLoadingSuggestion(false);
      }
    };

    fetchSuggestedDays();
    return () => { cancelled = true; };
  }, [modalOpen]);

  const handleOpenModal = useCallback(() => setModalOpen(true), []);
  const handleCloseModal = useCallback(() => setModalOpen(false), []);

  const handleGenerate = useCallback(async () => {
    setGenerating(true);
    setSuggestionError(null);
    try {
      await generateNewPlan(commitDays);
      handleCloseModal();
    } catch (err) {

      setSuggestionError(err.message || "Failed to generate plan.");
    } finally {
      setGenerating(false);
    }
  }, [commitDays, generateNewPlan, handleCloseModal]);

  const handleEditChange = useCallback((key, value) => {
    setEditValues(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleEditClick = useCallback((plan) => {
    setEditingDayId(plan.id);
    setEditValues({
      cardio: plan.cardio,
      strength: plan.strength,
      yoga: plan.yoga,
    });
  }, []);

  const handleSaveClick = useCallback((dayId) => {
    updateDayPlan(dayId, editValues);
    setEditingDayId(null);
  }, [editValues, updateDayPlan]);

  return (
    <section id="plan" className="view active">
      <div className="section-header glass-panel glow-blue section-header--centered">
        <h1 className="section-title">Workout Schedule</h1>
        <p className="section-subtitle">AI-Generated fitness plan</p>
      </div>

      <div className="plan-actions">
        <button className="btn primary" onClick={handleOpenModal}>
          <MagicWand /> Generate New Plan
        </button>
      </div>

      <div id="plan-results-container" className="plan-results-container">
        <div className="plan-list">
          {plans.map((plan) => (
            <PlanDayCard
              key={plan.id}
              plan={plan}
              isEditing={editingDayId === plan.id}
              editValues={editValues}
              onEditClick={handleEditClick}
              onSaveClick={handleSaveClick}
              onEditChange={handleEditChange}
            />
          ))}
        </div>
      </div>

      {modalOpen && (
        <GenerateModal
          generating={generating}
          loadingSuggestion={loadingSuggestion}
          suggestionError={suggestionError}
          suggestedDays={suggestedDays}
          commitDays={commitDays}
          setCommitDays={setCommitDays}
          onGenerate={handleGenerate}
          onClose={handleCloseModal}
          onViewChange={onViewChange}
        />
      )}
    </section>
  );
};

export default PlanScreen;
