import { useState, useEffect, useMemo, useCallback } from 'react';
import { apiClient } from '../../../services/api';

const INITIAL_LOGGED_FOODS = [
  { id: 1, name: 'Oats with Banana', quantity: 1, unit: 'cup', calories: 230, carbs: 45, protein: 6, fat: 3, time: '7:15 AM' },
  { id: 2, name: 'Almonds', quantity: 10, unit: 'pcs', calories: 70, carbs: 2, protein: 2, fat: 6, time: '7:16 AM' }
];

const getDynamicDefaultPlan = () => {
  const dietPref = localStorage.getItem('profile_diet') || 'Flexitarianism';
  const focus = localStorage.getItem('profile_focus') || 'Weight Loss';
  return {
    name: `${dietPref} Diet Plan`,
    description: `Personalized nutrition plan based on your ${dietPref.toLowerCase()} preference.`,
    duration: "16 May - 15 Jun 2026",
    dailyCalories: 2200,
    focus: focus,
    macrosGoal: { carbs: 275, protein: 110, fat: 73 },
    meals: [
      { name: 'Oats with Banana, Almonds', time: '7:00 AM', calories: 450, type: 'Breakfast' },
      { name: 'Greek Yogurt, Apple', time: '10:30 AM', calories: 200, type: 'Snack' },
      { name: 'Grilled Chicken, Brown Rice', time: '1:30 PM', calories: 600, type: 'Lunch' }
    ]
  };
};

const normalizeMeals = (mealsArray, dietPref, goal) => {
  if (!Array.isArray(mealsArray) || mealsArray.length === 0) {
    return null;
  }
  
  const meals = mealsArray.map(m => {
    let time = '08:00 AM';
    const type = m.meal_type || m.mealType || 'Breakfast';
    if (type.toLowerCase().includes('lunch')) time = '01:00 PM';
    else if (type.toLowerCase().includes('snack')) time = '04:00 PM';
    else if (type.toLowerCase().includes('dinner')) time = '08:00 PM';
    
    return {
      name: m.dish || 'Healthy Meal',
      type: type,
      calories: Math.round(m.calories) || 300,
      time: time
    };
  });

  const dailyCalories = meals.reduce((sum, meal) => sum + meal.calories, 0);

  return {
    name: `${dietPref} Diet Plan`,
    description: `Personalized nutrition plan based on your ${dietPref.toLowerCase()} preference.`,
    duration: "Active Plan",
    dailyCalories: dailyCalories || 2200,
    focus: goal || "Weight Loss",
    macrosGoal: {
      carbs: Math.round((dailyCalories * 0.5) / 4),
      protein: Math.round((dailyCalories * 0.2) / 4),
      fat: Math.round((dailyCalories * 0.3) / 9)
    },
    meals: meals
  };
};

export const useDietPlan = () => {
  const [waterDrank, setWaterDrank] = useState(0.0);
  const [loggedFoods, setLoggedFoods] = useState([]);
  const [activeDietPlan, setActiveDietPlan] = useState(getDynamicDefaultPlan);

  const loadDietSummary = useCallback(async (currentPlan) => {
    try {
      const summary = await apiClient.get('/dite/getDietSummary');
      if (summary && (summary.calories || summary.carbs || summary.protein || summary.fat)) {
        setActiveDietPlan(prevPlan => {
          const planToUse = currentPlan || prevPlan;
          const updatedPlan = {
            ...planToUse,
            dailyCalories: Math.round(summary.calories) || planToUse.dailyCalories || 2200,
            macrosGoal: {
              carbs: Math.round(summary.carbs) || planToUse.macrosGoal?.carbs || 275,
              protein: Math.round(summary.protein) || planToUse.macrosGoal?.protein || 110,
              fat: Math.round(summary.fat) || planToUse.macrosGoal?.fat || 73
            }
          };
          localStorage.setItem('active_diet_plan', JSON.stringify(updatedPlan));
          return updatedPlan;
        });
      }
    } catch (e) {
      console.warn("Failed to fetch diet goals from backend /getDietSummary, using plan default.", e);
    }
  }, []);

  const fetchLoggedFoods = useCallback(async () => {
    try {
      const foods = await apiClient.get('/dite');
      if (Array.isArray(foods)) {
        const mapped = foods.map((food, index) => ({
          id: food.id || `food-${index}-${food.dish}`,
          name: food.dish || '',
          quantity: food.quantity || 1,
          unit: food.unit || 'g',
          calories: food.calories || 0,
          carbs: food.carbs || 0,
          protein: food.protein || 0,
          fat: food.fat || 0,
          mealType: food.mealType || food.meal_type || 'Breakfast',
          time: food.time || ''
        }));
        setLoggedFoods(mapped);
        localStorage.setItem('logged_foods', JSON.stringify(mapped));
        return mapped;
      } else {
        throw new Error("Invalid response format");
      }
    } catch (e) {
      console.warn("Failed to fetch food logs from backend:", e);
      const savedFoods = localStorage.getItem('logged_foods');
      if (savedFoods) {
        try {
          const parsed = JSON.parse(savedFoods);
          setLoggedFoods(parsed);
          return parsed;
        } catch (err) {
          console.error("Failed to parse saved foods", err);
          setLoggedFoods(INITIAL_LOGGED_FOODS);
          return INITIAL_LOGGED_FOODS;
        }
      } else {
        setLoggedFoods(INITIAL_LOGGED_FOODS);
        return INITIAL_LOGGED_FOODS;
      }
    }
  }, []);

  const generateDietPlan = useCallback(async (goal, dietPref, customCalories) => {
    const localToday = new Date();
    const year = localToday.getFullYear();
    const month = String(localToday.getMonth() + 1).padStart(2, '0');
    const day = String(localToday.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;

    try {
      // 1. Trigger the weekly diet plan generation on the Java backend
      await apiClient.get(`/dite/plan?dietPreference=${encodeURIComponent(dietPref)}`);
      
      // 2. Fetch the newly generated diet plan from the database via /dite/getplan
      const response = await apiClient.get('/dite/getplan');
      
      if (Array.isArray(response) && response.length > 0) {
        const normalized = normalizeMeals(response, dietPref, goal);
        if (normalized) {
          setActiveDietPlan(normalized);
          localStorage.setItem('active_diet_plan', JSON.stringify(normalized));
          localStorage.setItem('last_diet_generation_date', todayStr);
          localStorage.setItem('last_diet_generation_pref', dietPref);
          await loadDietSummary(normalized);
          return;
        }
      }
    } catch (e) {
      console.warn("Failed to generate diet plan via backend, falling back to local generation.", e);
    }

    // Local fallback if backend generation or fetching fails
    const isVeg = ['Veganism', 'Lacto-ovo-vegetarianism', 'Lacto-vegetarianism', 'Ovo-vegetarianism'].includes(dietPref);
    
    // Choose calorie base
    const calories = customCalories ? parseInt(customCalories, 10) : (goal === 'Muscle Gain' ? 2800 : goal === 'Weight Loss' ? 1800 : 2200);
    
    // Distribute macros based on goal
    let carbsRatio = 0.50, proteinRatio = 0.20, fatRatio = 0.30;
    if (goal === 'Muscle Gain') {
      carbsRatio = 0.45;
      proteinRatio = 0.25;
      fatRatio = 0.30;
    } else if (goal === 'Weight Loss') {
      carbsRatio = 0.40;
      proteinRatio = 0.30;
      fatRatio = 0.30;
    }

    const carbs = Math.round((calories * carbsRatio) / 4);
    const protein = Math.round((calories * proteinRatio) / 4);
    const fat = Math.round((calories * fatRatio) / 9);

    // Pick meals template
    let meals;
    if (goal === 'Weight Loss') {
      if (isVeg) {
        meals = [
          { name: 'Oatmeal with Chia Seeds & Almond Milk', time: '7:00 AM', calories: 400, type: 'Breakfast' },
          { name: 'Apple with Peanut Butter', time: '10:30 AM', calories: 200, type: 'Snack' },
          { name: 'Lentil & Chickpea Salad with Greens', time: '1:30 PM', calories: 550, type: 'Lunch' },
          { name: 'Soy Protein Shake with Mixed Berries', time: '4:30 PM', calories: 200, type: 'Snack' },
          { name: 'Grilled Tofu with Quinoa & Broccoli', time: '7:30 PM', calories: 650, type: 'Dinner' }
        ];
      } else {
        meals = [
          { name: 'Egg White Scramble with Spinach & Avocado', time: '7:00 AM', calories: 400, type: 'Breakfast' },
          { name: 'Greek Yogurt with Blueberries', time: '10:30 AM', calories: 200, type: 'Snack' },
          { name: 'Grilled Chicken Breast, Quinoa & Greens', time: '1:30 PM', calories: 550, type: 'Lunch' },
          { name: 'Whey Protein Shake with Berries', time: '4:30 PM', calories: 200, type: 'Snack' },
          { name: 'Baked Salmon with Steamed Asparagus & Sweet Potato', time: '7:30 PM', calories: 650, type: 'Dinner' }
        ];
      }
    } else if (goal === 'Muscle Gain') {
      if (isVeg) {
        meals = [
          { name: 'Scrambled Tofu with Spinach & Avocado Toast', time: '7:00 AM', calories: 600, type: 'Breakfast' },
          { name: 'Vegan Protein Shake, Banana & Peanut Butter', time: '10:30 AM', calories: 450, type: 'Snack' },
          { name: 'Tempeh Stir-Fry with Brown Rice & Broccoli', time: '1:30 PM', calories: 700, type: 'Lunch' },
          { name: 'Roasted Chickpeas & Pumpkin Seeds', time: '4:30 PM', calories: 300, type: 'Snack' },
          { name: 'Lentil Pasta with Marinara & Nutritional Yeast', time: '7:30 PM', calories: 650, type: 'Dinner' }
        ];
      } else {
        meals = [
          { name: '4 Scrambled Eggs & 3 Whole Wheat Toast with Avocado', time: '7:00 AM', calories: 650, type: 'Breakfast' },
          { name: 'Whey Protein Shake with Banana & Peanut Butter', time: '10:30 AM', calories: 450, type: 'Snack' },
          { name: 'Lean Beef Stir-Fry with Brown Rice & Veggies', time: '1:30 PM', calories: 750, type: 'Lunch' },
          { name: 'Cottage Cheese with Pineapple & Almonds', time: '4:30 PM', calories: 300, type: 'Snack' },
          { name: 'Grilled Turkey Breast with Sweet Potato & Asparagus', time: '7:30 PM', calories: 650, type: 'Dinner' }
        ];
      }
    } else { // Maintain
      if (isVeg) {
        meals = [
          { name: 'Oatmeal with Almonds & Banana', time: '7:00 AM', calories: 450, type: 'Breakfast' },
          { name: 'Chia Pudding with Berries', time: '10:30 AM', calories: 200, type: 'Snack' },
          { name: 'Quinoa Bowl with Tofu, Black Beans & Corn', time: '1:30 PM', calories: 550, type: 'Lunch' },
          { name: 'Hummus with Carrots & Cucumber', time: '4:30 PM', calories: 150, type: 'Snack' },
          { name: 'Lentil Shepherd\'s Pie with Sweet Potato Mash', time: '7:30 PM', calories: 750, type: 'Dinner' }
        ];
      } else {
        meals = [
          { name: 'Oats with Banana & Mixed Almonds', time: '7:00 AM', calories: 450, type: 'Breakfast' },
          { name: 'Greek Yogurt with Apple & Honey', time: '10:30 AM', calories: 200, type: 'Snack' },
          { name: 'Grilled Chicken, Brown Rice & Avocado Slice', time: '1:30 PM', calories: 600, type: 'Lunch' },
          { name: 'Mixed Berries and Walnuts', time: '4:30 PM', calories: 150, type: 'Snack' },
          { name: 'Baked White Fish, Quinoa & Roasted Veggies', time: '7:30 PM', calories: 800, type: 'Dinner' }
        ];
      }
    }

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + 30);
    const dateOpts = { day: 'numeric', month: 'short' };
    const dateStr = `${startDate.toLocaleDateString('en-US', dateOpts)} - ${endDate.toLocaleDateString('en-US', { ...dateOpts, year: 'numeric' })}`;

    const newPlan = {
      name: `${dietPref} ${goal}`,
      description: `${goal === 'Weight Loss' ? 'Calorie-deficit' : goal === 'Muscle Gain' ? 'High-protein surplus' : 'Balanced maintenance'} plan customized for ${dietPref.toLowerCase()} diets.`,
      duration: dateStr,
      dailyCalories: calories,
      focus: goal,
      macrosGoal: { carbs, protein, fat },
      meals: meals
    };

    try {
      const response = await apiClient.post('/dite/plan', newPlan);
      setActiveDietPlan(response);
      localStorage.setItem('active_diet_plan', JSON.stringify(response));
      localStorage.setItem('last_diet_generation_date', todayStr);
      localStorage.setItem('last_diet_generation_pref', dietPref);
      await loadDietSummary(response);
    } catch {
      setActiveDietPlan(newPlan);
      localStorage.setItem('active_diet_plan', JSON.stringify(newPlan));
      localStorage.setItem('last_diet_generation_date', todayStr);
      localStorage.setItem('last_diet_generation_pref', dietPref);
      await loadDietSummary(newPlan);
    }
  }, [loadDietSummary]);

  const loadData = useCallback(async () => {
    const localToday = new Date();
    const year = localToday.getFullYear();
    const month = String(localToday.getMonth() + 1).padStart(2, '0');
    const day = String(localToday.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;

    const lastGenDate = localStorage.getItem('last_diet_generation_date');
    const lastGenPref = localStorage.getItem('last_diet_generation_pref');
    const dietPref = localStorage.getItem('profile_diet') || 'Flexitarianism';

    // 1. Detect daily reset or preference change
    const isNewDay = lastGenDate !== todayStr;
    const isPrefChanged = lastGenPref !== dietPref;

    if (isNewDay) {
      console.log(`[useDietPlan] Daily reset detected. Resetting local logs.`);
      localStorage.setItem('waterDrank', '0.0');
      localStorage.setItem('logged_foods', '[]');
      setWaterDrank(0.0);
      setLoggedFoods([]);
    }

    const promises = [];

    // 2. Hydration
    const fetchHydration = async () => {
      try {
        const hydrationData = await apiClient.get('/dite/hydration');
        setWaterDrank(hydrationData.waterDrank);
        localStorage.setItem('waterDrank', hydrationData.waterDrank.toFixed(2));
      } catch {
        if (!isNewDay) {
          const savedWater = parseFloat(localStorage.getItem('waterDrank')) || 0.0;
          setWaterDrank(savedWater);
        }
      }
    };
    promises.push(fetchHydration());

    // 3. Food logs (deduplicated call)
    promises.push(fetchLoggedFoods());

    // 4. Active Diet Plan / Daily Auto Generation or Pref Change Reset
    const fetchPlanAndSummary = async () => {
      const loadExistingPlan = async () => {
        let finalPlan = getDynamicDefaultPlan();
        try {
          const response = await apiClient.get('/dite/getplan');
          if (Array.isArray(response) && response.length > 0) {
            const userFocus = localStorage.getItem('profile_focus') || 'Weight Loss';
            const plan = normalizeMeals(response, dietPref, userFocus);
            if (plan) {
              finalPlan = plan;
              setActiveDietPlan(plan);
              localStorage.setItem('active_diet_plan', JSON.stringify(plan));
            }
          } else {
            throw new Error("No plan from server");
          }
        } catch {
          const savedPlan = localStorage.getItem('active_diet_plan');
          if (savedPlan) {
            try {
              finalPlan = JSON.parse(savedPlan);
              setActiveDietPlan(finalPlan);
            } catch (err) {
              console.error("Failed to parse saved plan", err);
              finalPlan = getDynamicDefaultPlan();
              setActiveDietPlan(finalPlan);
            }
          } else {
            finalPlan = getDynamicDefaultPlan();
            setActiveDietPlan(finalPlan);
          }
        }
        await loadDietSummary(finalPlan);
      };

      if (isNewDay || isPrefChanged) {
        try {
          console.log(`[useDietPlan] Generating/Updating daily plan for pref: ${dietPref}`);
          const userFocus = localStorage.getItem('profile_focus') || 'Weight Loss';
          await generateDietPlan(userFocus, dietPref, 2200);
          localStorage.setItem('last_diet_generation_date', todayStr);
          localStorage.setItem('last_diet_generation_pref', dietPref);
        } catch (err) {
          console.error("Failed to auto-generate diet plan", err);
          await loadExistingPlan();
        }
      } else {
        await loadExistingPlan();
      }
    };
    promises.push(fetchPlanAndSummary());

    await Promise.all(promises);
  }, [fetchLoggedFoods, generateDietPlan, loadDietSummary]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addWater = useCallback(async (amount) => {
    const nextVal = Math.min(waterDrank + amount, 3.0);
    const rounded = parseFloat(nextVal.toFixed(2));
    
    try {
      const response = await apiClient.post('/dite/hydration', { waterDrank: rounded });
      setWaterDrank(response.waterDrank);
      localStorage.setItem('waterDrank', response.waterDrank.toFixed(2));
    } catch {
      setWaterDrank(rounded);
      localStorage.setItem('waterDrank', rounded.toFixed(2));
    }
  }, [waterDrank]);

  const logFoodItem = useCallback(async (foodItem) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const calories = parseInt(foodItem.calories) || 150;
    
    // Estimate macros if missing
    const carbs = foodItem.carbs !== undefined && foodItem.carbs !== '' ? parseInt(foodItem.carbs) : Math.round((calories * 0.5) / 4);
    const protein = foodItem.protein !== undefined && foodItem.protein !== '' ? parseInt(foodItem.protein) : Math.round((calories * 0.2) / 4);
    const fat = foodItem.fat !== undefined && foodItem.fat !== '' ? parseInt(foodItem.fat) : Math.round((calories * 0.3) / 9);

    const newItem = {
      id: Date.now(),
      name: foodItem.name,
      quantity: foodItem.quantity || 1,
      unit: foodItem.unit || 'g',
      calories: calories,
      carbs: carbs,
      protein: protein,
      fat: fat,
      time: timeNow
    };

    const logData = {
      dish: foodItem.name,
      mealType: foodItem.mealType || 'Breakfast',
      quantity: foodItem.quantity || 1,
      unit: foodItem.unit || 'g'
    };

    try {
      await apiClient.post('/dite/foodlog', logData);
      try {
        await fetchLoggedFoods();
      } catch (fetchError) {
        console.warn("Failed to fetch food logs after post, adding locally.", fetchError);
        setLoggedFoods(prev => {
          const updated = [...prev, newItem];
          localStorage.setItem('logged_foods', JSON.stringify(updated));
          return updated;
        });
      }
    } catch (e) {
      console.warn("Failed to post food log to backend, saving locally.", e);
      setLoggedFoods(prev => {
        const updated = [...prev, newItem];
        localStorage.setItem('logged_foods', JSON.stringify(updated));
        return updated;
      });
    }
  }, [fetchLoggedFoods]);

  const removeFoodItem = useCallback(async (id) => {
    try {
      const response = await apiClient.delete(`/dite/foodlogs/${id}`);
      if (Array.isArray(response)) {
        setLoggedFoods(response);
        localStorage.setItem('logged_foods', JSON.stringify(response));
      } else {
        setLoggedFoods(prev => {
          const updated = prev.filter(item => item.id !== id);
          localStorage.setItem('logged_foods', JSON.stringify(updated));
          return updated;
        });
      }
    } catch {
      setLoggedFoods(prev => {
        const updated = prev.filter(item => item.id !== id);
        localStorage.setItem('logged_foods', JSON.stringify(updated));
        return updated;
      });
    }
  }, []);

  const totalCaloriesLogged = useMemo(() => loggedFoods.reduce((acc, curr) => acc + curr.calories, 0), [loggedFoods]);
  const totalCarbsLogged = useMemo(() => loggedFoods.reduce((acc, curr) => acc + (curr.carbs || 0), 0), [loggedFoods]);
  const totalProteinLogged = useMemo(() => loggedFoods.reduce((acc, curr) => acc + (curr.protein || 0), 0), [loggedFoods]);
  const totalFatLogged = useMemo(() => loggedFoods.reduce((acc, curr) => acc + (curr.fat || 0), 0), [loggedFoods]);

  return {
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
  };
};
