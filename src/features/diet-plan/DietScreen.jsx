import { useState } from 'react';
import { useDietPlan } from './hooks/useDietPlan';
import {
  CalendarBlank,
  ForkKnife,
  CalendarCheck,
  Coffee,
  ClipboardText,
  Leaf,
  BowlFood,
  X,
  Drop,
  PencilLine,
  PlusCircle,
  ChartBar,
  CheckCircle,
  Cookie,
  CookingPot,
  ArrowClockwise
} from '@phosphor-icons/react';

const DietScreen = () => {
  const {
    waterDrank,
    loggedFoods,
    activeDietPlan,
    totalCaloriesLogged,
    totalCarbsLogged,
    totalProteinLogged,
    totalFatLogged,
    addWater,
    logFoodItem,
    removeFoodItem,
    generateDietPlan
  } = useDietPlan();

  const [isUpdatingPlan, setIsUpdatingPlan] = useState(false);

  const handleUpdatePlan = async () => {
    setIsUpdatingPlan(true);
    const dietPref = localStorage.getItem('profile_diet') || 'Flexitarianism';
    const dietFocus = localStorage.getItem('profile_focus') || 'Weight Loss';
    try {
      await generateDietPlan(dietFocus, dietPref, 2200);
    } catch (e) {
      console.warn("Failed to manually regenerate plan:", e);
    } finally {
      setIsUpdatingPlan(false);
    }
  };

  const formatVal = (val) => {
    if (val === undefined || val === null) return '0';
    const num = Number(val);
    if (isNaN(num)) return '0';
    return num % 1 === 0 ? num.toString() : parseFloat(num.toFixed(2)).toString();
  };

  // Form states
  const [mealType, setMealType] = useState('Breakfast');
  const [foodName, setFoodName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('cup');



  const handleAddFoodSubmit = (e) => {
    e.preventDefault();
    if (!foodName) return;

    logFoodItem({
      name: foodName,
      quantity: quantity ? parseFloat(quantity) : 1,
      unit: unit,
      mealType: mealType
    });

    // Reset form
    setFoodName('');
    setQuantity('');
  };

  // Calorie calculations
  const dailyGoal = activeDietPlan?.dailyCalories || 2200;
  const caloriesLeft = dailyGoal - totalCaloriesLogged;
  const caloriePercentage = Math.min((totalCaloriesLogged / dailyGoal) * 100, 100);

  // Conic gradient style for calorie donut
  const donutBg = `conic-gradient(var(--accent-blue) 0% ${caloriePercentage}%, rgba(255, 255, 255, 0.05) ${caloriePercentage}% 100%)`;

  const planMacros = activeDietPlan?.macrosGoal || { carbs: 275, protein: 110, fat: 73 };

  return (
    <section id="diet" className="view active">
      <div className="section-header glass-panel glow-green" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Diet Plan</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Personalized nutrition plan based on your goals and activity
          </p>
        </div>
        <div className="date-picker glass-panel" style={{ padding: '0.5rem 1rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <CalendarBlank className="text-green" />
          <span style={{ fontWeight: 500 }}>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        </div>
      </div>


      <div className="diet-grid" style={{ marginTop: '1.5rem' }}>
        {/* Column 1: Summary & Meal Plan */}
        <div className="diet-col">
          {/* Diet Summary */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ForkKnife className="text-blue" /> Your Diet Summary
            </h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <p className="text-muted" style={{ fontSize: '0.9rem' }}>Today's Calorie Goal</p>
                <h2 className="text-blue" style={{ fontSize: '2.5rem', marginTop: '0.2rem' }}>
                  {formatVal(dailyGoal)} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>kcal</span>
                </h2>
              </div>
              <div className="calorie-donut" style={{ background: donutBg }}>
                <div className="donut-inner">
                  <h4 style={{ fontSize: '1.2rem', margin: 0 }}>
                    {caloriesLeft > 0 ? formatVal(caloriesLeft) : '0'}
                  </h4>
                  <p className="text-muted" style={{ fontSize: '0.75rem' }}>kcal left</p>
                </div>
              </div>
            </div>

            <div className="macros-list">
              <div className="macro-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.4rem' }}>
                  <span className="text-muted">Carbs</span>
                  <span><strong className="text-green">{formatVal(totalCarbsLogged)}g</strong> / {formatVal(planMacros.carbs)}g</span>
                </div>
                <div className="progress-bar-sm">
                  <div className="progress-fill bg-green" style={{ width: `${Math.min((totalCarbsLogged / planMacros.carbs) * 100, 100)}%` }}></div>
                </div>
              </div>
              <div className="macro-item" style={{ marginTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.4rem' }}>
                  <span className="text-muted">Protein</span>
                  <span><strong className="text-blue">{formatVal(totalProteinLogged)}g</strong> / {formatVal(planMacros.protein)}g</span>
                </div>
                <div className="progress-bar-sm">
                  <div className="progress-fill bg-blue" style={{ width: `${Math.min((totalProteinLogged / planMacros.protein) * 100, 100)}%` }}></div>
                </div>
              </div>
              <div className="macro-item" style={{ marginTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.4rem' }}>
                  <span className="text-muted">Fat</span>
                  <span><strong className="text-orange">{formatVal(totalFatLogged)}g</strong> / {formatVal(planMacros.fat)}g</span>
                </div>
                <div className="progress-bar-sm">
                  <div className="progress-fill bg-orange" style={{ width: `${Math.min((totalFatLogged / planMacros.fat) * 100, 100)}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Today's Meal Plan */}
          <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CalendarCheck className="text-purple" /> Today's Meal Plan
            </h3>
            <div className="meal-list">
              {activeDietPlan?.meals?.map((meal, index) => {
                let mealIcon = <Coffee />;
                let iconClass = 'bg-orange-dim text-orange';
                let caloriesClass = 'text-orange';

                const mealTypeLower = (meal.type || '').toLowerCase();
                if (mealTypeLower === 'lunch') {
                  mealIcon = <BowlFood />;
                  iconClass = 'bg-green-dim text-green';
                  caloriesClass = 'text-green';
                } else if (mealTypeLower === 'snack') {
                  mealIcon = <Cookie />;
                  iconClass = 'bg-blue-dim text-blue';
                  caloriesClass = 'text-blue';
                } else if (mealTypeLower === 'dinner') {
                  mealIcon = <CookingPot />;
                  iconClass = 'bg-pink-dim text-pink';
                  caloriesClass = 'text-pink';
                }

                return (
                  <div key={index} className="meal-list-item">
                    <div className="meal-list-left">
                      <div className={`meal-icon ${iconClass}`}>{mealIcon}</div>
                      <div>
                        <h5 className="text-main" style={{ margin: 0, fontSize: '0.95rem' }}>
                          {meal.type} <span className={caloriesClass} style={{ fontSize: '0.75rem', marginLeft: '0.5rem' }}>{meal.time}</span>
                        </h5>
                        <p className="text-muted" style={{ margin: '0.2rem 0 0 0', fontSize: '0.8rem' }}>
                          {meal.name}
                        </p>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p className={`${caloriesClass} font-bold`} style={{ margin: 0, fontSize: '0.9rem' }}>{meal.calories} kcal</p>
                      <button
                        className="btn-outline-sm"
                        style={{ marginTop: '0.4rem' }}
                        onClick={() => logFoodItem({ name: meal.name, quantity: 1, unit: 'serving', calories: meal.calories, mealType: meal.type })}
                      >
                        Log Meal
                      </button>
                    </div>
                  </div>
                );
              })}
              {(!activeDietPlan?.meals || activeDietPlan.meals.length === 0) && (
                <p className="text-muted" style={{ textAlign: 'center', fontSize: '0.9rem', margin: '1rem 0' }}>
                  No meal recommendations generated yet.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Column 2: Recommended & Logged & Hydration */}
        <div className="diet-col">
          {/* Recommended Plan */}
          <div className="glass-panel glow-green" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                <ClipboardText className="text-green" /> Recommended Plan
              </h3>
              <span className="badge-sm green">Active Plan</span>
            </div>
            <div style={{ background: 'rgba(6, 214, 160, 0.1)', borderLeft: '3px solid var(--accent-green)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
              <h4 className="text-main" style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                <Leaf className="text-green" /> {activeDietPlan?.name || "Balanced Weight Loss"}
              </h4>
              <p className="text-muted" style={{ fontSize: '0.85rem', lineHeight: 1.4, marginTop: '0.4rem' }}>
                {activeDietPlan?.description || "High-protein, moderate-carb plan to help you lose weight and maintain muscle."}
              </p>
            </div>
            <div className="plan-details-list">
              <div className="plan-detail-row">
                <span className="text-muted">Date</span>
                <span className="text-main">{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
              <div className="plan-detail-row">
                <span className="text-muted">Today's Calories</span>
                <span className="text-main">{formatVal(dailyGoal)} kcal</span>
              </div>
              <div className="plan-detail-row" style={{ borderBottom: 'none', paddingBottom: 0 }}>
                <span className="text-muted">Focus</span>
                <span className="text-main">{activeDietPlan?.focus || "Weight Loss"}</span>
              </div>
            </div>
            <button
              className="btn success w-100"
              style={{ marginTop: '1.5rem', justifyContent: 'center', gap: '0.5rem', display: 'flex', alignItems: 'center' }}
              onClick={handleUpdatePlan}
              disabled={isUpdatingPlan}
            >
              <ArrowClockwise size={18} className={isUpdatingPlan ? "animate-spin" : ""} />
              {isUpdatingPlan ? "Updating Plan..." : "Update Today's Plan"}
            </button>
          </div>

          {/* Today's Logged Food */}
          <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                <BowlFood className="text-pink" /> Today's Logged Food
              </h3>
              <span className="text-blue font-bold" style={{ fontSize: '0.9rem' }}>
                {formatVal(totalCaloriesLogged)} / {formatVal(dailyGoal)} kcal
              </span>
            </div>
            <div className="logged-list">
              {loggedFoods.map((item) => {
                let mealIcon = <Coffee />;
                let iconClass = 'bg-orange-dim text-orange';

                const itemTypeLower = (item.mealType || '').toLowerCase();
                if (itemTypeLower === 'lunch') {
                  mealIcon = <BowlFood />;
                  iconClass = 'bg-green-dim text-green';
                } else if (itemTypeLower === 'snack') {
                  mealIcon = <Cookie />;
                  iconClass = 'bg-blue-dim text-blue';
                } else if (itemTypeLower === 'dinner') {
                  mealIcon = <CookingPot />;
                  iconClass = 'bg-pink-dim text-pink';
                }

                return (
                  <div key={item.id} className="logged-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <div className="meal-list-left">
                      <div className={`meal-icon-sm ${iconClass}`}>{mealIcon}</div>
                      <div>
                        <h5 className="text-main" style={{ margin: 0, fontSize: '0.9rem' }}>{item.name}</h5>
                        <p className="text-muted" style={{ margin: 0, fontSize: '0.75rem' }}>
                          {formatVal(item.quantity)} {item.unit} {item.protein !== undefined && `• P: ${formatVal(item.protein)}g C: ${formatVal(item.carbs)}g F: ${formatVal(item.fat)}g`}
                        </p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ textAlign: 'right' }}>
                        <p className="text-main font-bold" style={{ margin: 0, fontSize: '0.85rem' }}>{formatVal(item.calories)} kcal</p>
                        <p className="text-muted" style={{ margin: 0, fontSize: '0.75rem' }}>{item.time}</p>
                      </div>
                      <button
                        className="btn-icon"
                        style={{ padding: '0.2rem', fontSize: '1rem' }}
                        onClick={() => removeFoodItem(item.id)}
                      >
                        <X />
                      </button>
                    </div>
                  </div>
                );
              })}
              {loggedFoods.length === 0 && (
                <p className="text-muted" style={{ textAlign: 'center', fontSize: '0.9rem', margin: '1rem 0' }}>
                  No food logged for today.
                </p>
              )}
            </div>
          </div>

          {/* Hydration Tracker */}
          <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Drop weight="fill" className="text-blue" /> Hydration Tracker
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                <h2 className="text-blue" style={{ margin: 0, fontSize: '2rem' }}>
                  {waterDrank.toFixed(1)}
                </h2>
                <span className="text-muted">/ 3.0 L</span>
              </div>
              <div className="progress-bar-sm" style={{ width: '50%', height: '8px', margin: 0, background: 'rgba(255,255,255,0.05)' }}>
                <div
                  className="progress-fill bg-blue"
                  style={{
                    width: `${(waterDrank / 3.0) * 100}%`,
                    boxShadow: '0 0 10px rgba(0, 180, 216, 0.5)'
                  }}
                ></div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                className="btn"
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  background: 'rgba(0, 180, 216, 0.1)',
                  border: '1px solid var(--accent-blue)',
                  color: 'var(--accent-blue)',
                  transition: 'all 0.3s'
                }}
                onClick={() => addWater(0.25)}
              >
                + 0.25 L
              </button>
              <button
                className="btn"
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  background: 'rgba(0, 180, 216, 0.1)',
                  border: '1px solid var(--accent-blue)',
                  color: 'var(--accent-blue)',
                  transition: 'all 0.3s'
                }}
                onClick={() => addWater(0.5)}
              >
                + 0.5 L
              </button>
            </div>
          </div>
        </div>

        {/* Column 3: Log Form & Insights */}
        <div className="diet-col">
          {/* Log Form */}
          <div className="glass-panel glow-pink" style={{ padding: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PencilLine className="text-pink" /> Log Your Food
            </h3>
            <form onSubmit={handleAddFoodSubmit} style={{ marginTop: '1.5rem' }}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.8rem' }}>Meal Type</label>
                <div className="meal-type-grid">
                  <div
                    className={`meal-pill ${mealType === 'Breakfast' ? 'active' : ''}`}
                    onClick={() => setMealType('Breakfast')}
                  >
                    <Coffee /> Breakfast
                  </div>
                  <div
                    className={`meal-pill ${mealType === 'Lunch' ? 'active' : ''}`}
                    onClick={() => setMealType('Lunch')}
                  >
                    <BowlFood /> Lunch
                  </div>
                  <div
                    className={`meal-pill ${mealType === 'Dinner' ? 'active' : ''}`}
                    onClick={() => setMealType('Dinner')}
                  >
                    <CookingPot /> Dinner
                  </div>
                  <div
                    className={`meal-pill ${mealType === 'Snack' ? 'active' : ''}`}
                    onClick={() => setMealType('Snack')}
                  >
                    <Cookie /> Snack
                  </div>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.8rem' }}>Food / Dish</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="E.g., Oats with Banana"
                  required
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.8rem' }}>Quantity</label>
                  <input
                    type="number"
                    step="any"
                    className="form-control"
                    placeholder="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.8rem' }}>Unit</label>
                  <select
                    className="form-control"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                  >
                    <option>cup</option>
                    <option>plate</option>
                    <option>ml</option>
                    <option>g</option>
                    <option>bowl</option>
                    <option>glass</option>
                    <option>spoon</option>
                    <option>bite</option>
                    <option>piece</option>
                    <option>slice</option>
                  </select>
                </div>
              </div>



              <button type="submit" className="btn success w-100" style={{ justifyContent: 'center' }}>
                <PlusCircle /> Add to Log
              </button>
            </form>
          </div>

          {/* Insights */}
          <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ChartBar className="text-orange" /> Nutrition Insights
            </h3>

            <div style={{ background: 'rgba(6, 214, 160, 0.1)', border: '1px solid var(--accent-green)', padding: '0.8rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
              <CheckCircle weight="fill" className="text-green" style={{ fontSize: '1.2rem', marginTop: '0.1rem', flexShrink: 0 }} />
              <span className="text-green" style={{ fontSize: '0.85rem', lineHeight: 1.4 }}>
                {totalProteinLogged >= planMacros.protein
                  ? "Incredible! You have met your daily protein target!"
                  : "Great choices! You are making good progress on your nutrition goals today."}
              </span>
            </div>

            <div className="macro-mini">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.3rem' }}>
                <span className="text-muted">Calories</span>
                <span><strong className="text-main">{formatVal(totalCaloriesLogged)}</strong> / {formatVal(dailyGoal)} kcal</span>
              </div>
              <div className="progress-bar-sm">
                <div className="progress-fill bg-green" style={{ width: `${caloriePercentage}%` }}></div>
              </div>
            </div>

            <div className="macro-mini" style={{ marginTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.3rem' }}>
                <span className="text-muted">Protein</span>
                <span><strong className="text-main">{formatVal(totalProteinLogged)}g</strong> / {formatVal(planMacros.protein)}g</span>
              </div>
              <div className="progress-bar-sm">
                <div className="progress-fill bg-blue" style={{ width: `${Math.min((totalProteinLogged / planMacros.protein) * 100, 100)}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>


    </section>
  );
};

export default DietScreen;
