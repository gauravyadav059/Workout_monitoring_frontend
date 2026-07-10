document.addEventListener('DOMContentLoaded', () => {
    // 1. Navigation Logic (Redirect to pages instead of SPA switching)
    const navItems = document.querySelectorAll('.nav-item');
    const path = window.location.pathname.split('/').pop();
    let activeTarget = 'home';
    if (path === 'plan.html') activeTarget = 'plan';
    else if (path === 'diet.html') activeTarget = 'diet';
    else if (path === 'log.html') activeTarget = 'log';
    else if (path === 'report.html') activeTarget = 'report';
    else if (path === 'profile.html') activeTarget = 'profile';

    navItems.forEach(item => {
        if (item.getAttribute('data-target') === activeTarget) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
        item.addEventListener('click', () => {
            const target = item.getAttribute('data-target');
            if (target) {
                window.location.href = target === 'home' ? 'index.html' : `${target}.html`;
            }
        });
    });

    // 2. Theme Toggle Logic (Persistent)
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    
    if (localStorage.getItem('theme') === 'light') {
        document.body.classList.add('light-mode');
        if (themeIcon) themeIcon.className = 'ph-fill ph-moon text-purple';
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('light-mode');
            themeToggleBtn.style.transform = 'rotate(360deg)';
            
            setTimeout(() => {
                themeToggleBtn.style.transform = 'rotate(0deg)';
            }, 300);

            if (document.body.classList.contains('light-mode')) {
                if (themeIcon) themeIcon.className = 'ph-fill ph-moon text-purple';
                localStorage.setItem('theme', 'light');
            } else {
                if (themeIcon) themeIcon.className = 'ph-fill ph-sun text-gold';
                localStorage.setItem('theme', 'dark');
            }
        });
    }

    // 3. Hydration Tracker Initialization & Global Function
    const MAX_WATER = 3.0;
    const initialWater = parseFloat(localStorage.getItem('waterDrank')) || 0.0;
    updateWaterUI(initialWater);

    window.addWater = function(amount) {
        let water = parseFloat(localStorage.getItem('waterDrank')) || 0.0;
        water += amount;
        if (water > MAX_WATER) water = MAX_WATER;
        localStorage.setItem('waterDrank', water.toFixed(2));
        updateWaterUI(water);
    };

    function updateWaterUI(value) {
        const textEl = document.getElementById('water-drank');
        if (textEl) textEl.innerText = value.toFixed(1);
        
        const percentage = (value / MAX_WATER) * 100;
        const progressEl = document.getElementById('water-progress');
        if (progressEl) progressEl.style.width = percentage + '%';
    }

    // 4. BMI Profile Display (on Dashboard)
    const bmiValEl = document.querySelector('.bmi-value');
    const bmiBadgeEl = document.querySelector('.bmi-info .badge');
    if (bmiValEl && bmiBadgeEl) {
        const savedHeightStr = localStorage.getItem('profile_height') || '180 cm';
        const savedWeightStr = localStorage.getItem('profile_weight') || '75 kg';
        const height = parseFloat(savedHeightStr) || 180;
        const weight = parseFloat(savedWeightStr) || 75;
        if (height > 0 && weight > 0) {
            const heightM = height / 100;
            const bmi = (weight / (heightM * heightM)).toFixed(1);
            bmiValEl.innerText = bmi;
            bmiBadgeEl.className = 'badge'; // reset
            if (bmi < 18.5) {
                bmiBadgeEl.innerText = 'Underweight';
                bmiBadgeEl.classList.add('orange');
            } else if (bmi >= 18.5 && bmi <= 24.9) {
                bmiBadgeEl.innerText = 'Normal';
                bmiBadgeEl.classList.add('success');
            } else if (bmi >= 25 && bmi <= 29.9) {
                bmiBadgeEl.innerText = 'Overweight';
                bmiBadgeEl.classList.add('orange');
            } else {
                bmiBadgeEl.innerText = 'Obese';
                bmiBadgeEl.classList.add('danger');
            }
        }
    }

    // 5. Workout Performance Chart
    const ctx = document.getElementById('performanceChart');
    if (ctx) {
        Chart.defaults.color = '#a0aab2';
        Chart.defaults.font.family = "'Outfit', sans-serif";
        Chart.defaults.font.size = 13;
        
        const gradientActual = ctx.getContext('2d').createLinearGradient(0, 0, 0, 300);
        gradientActual.addColorStop(0, 'rgba(0, 180, 216, 0.4)');
        gradientActual.addColorStop(1, 'rgba(0, 180, 216, 0.0)');

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['12/05', '13/05', '14/05', '15/05', '16/05'],
                datasets: [
                    {
                        label: 'Actual Workout (mins)',
                        data: [45, 60, 105, 50, 130],
                        borderColor: '#00b4d8',
                        backgroundColor: gradientActual,
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true,
                        pointBackgroundColor: '#00b4d8',
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2,
                        pointRadius: 6,
                        pointHoverRadius: 8
                    },
                    {
                        label: 'Planned Workout (mins)',
                        data: [60, 60, 90, 60, 120],
                        borderColor: '#06d6a0',
                        backgroundColor: 'transparent',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        tension: 0.4,
                        pointBackgroundColor: '#06d6a0',
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2,
                        pointRadius: 5,
                        pointHoverRadius: 7
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        align: 'end',
                        labels: { usePointStyle: true, padding: 20, boxWidth: 8 }
                    }
                }
            }
        });
    }

    // 6. Reusable Card Edit/Save Helper
    function setupCardListeners(editBtns, saveBtns) {
        editBtns.forEach((btn, index) => {
            btn.addEventListener('click', () => {
                const card = btn.closest('.plan-day-card');
                if (!card) return;
                card.classList.add('editing-card');
                btn.classList.add('hidden');
                if (saveBtns[index]) saveBtns[index].classList.remove('hidden');
                
                card.querySelectorAll('.badge-sm').forEach(b => b.classList.add('hidden'));
                card.querySelectorAll('.edit-input').forEach(i => i.classList.remove('hidden'));
            });
        });

        saveBtns.forEach((btn, index) => {
            btn.addEventListener('click', () => {
                const card = btn.closest('.plan-day-card');
                if (!card) return;
                card.classList.remove('editing-card');
                btn.classList.add('hidden');
                if (editBtns[index]) editBtns[index].classList.remove('hidden');

                const inputs = card.querySelectorAll('.edit-input');
                const badges = card.querySelectorAll('.badge-sm');
                
                if (inputs.length >= 3 && badges.length >= 3) {
                    badges[0].textContent = inputs[0].value;
                    badges[1].textContent = inputs[1].value;
                    badges[2].textContent = inputs[2].value;
                }

                // Save log to localStorage if on log page
                const dateTextEl = card.querySelector('.date-text');
                if (dateTextEl && inputs.length >= 3) {
                    const dateText = dateTextEl.textContent;
                    localStorage.setItem(`log_${dateText}`, JSON.stringify({
                        cardio: inputs[0].value,
                        strength: inputs[1].value,
                        yoga: inputs[2].value
                    }));
                }

                badges.forEach(b => {
                    b.classList.remove('hidden');
                    if (b.textContent === '0 min' || b.textContent === '0') {
                        b.style.opacity = '0.3';
                        b.style.filter = 'grayscale(100%)';
                        const item = b.closest('.workout-item');
                        if (item) item.style.opacity = '0.4';
                    } else {
                        b.style.opacity = '1';
                        b.style.filter = 'grayscale(0%)';
                        const item = b.closest('.workout-item');
                        if (item) item.style.opacity = '1';
                    }
                });
                inputs.forEach(i => i.classList.add('hidden'));
            });
        });
    }

    // 7. Workout Log Page Persistence Logic
    const logList = document.getElementById('log-list');
    if (logList) {
        // Load saved logs
        const logCards = logList.querySelectorAll('.plan-day-card');
        logCards.forEach(card => {
            const dateTextEl = card.querySelector('.date-text');
            if (!dateTextEl) return;
            const dateText = dateTextEl.textContent;
            const saved = localStorage.getItem(`log_${dateText}`);
            if (saved) {
                const data = JSON.parse(saved);
                const badges = card.querySelectorAll('.badge-sm');
                const selects = card.querySelectorAll('.edit-input');
                if (badges.length >= 3 && selects.length >= 3) {
                    badges[0].textContent = data.cardio;
                    selects[0].value = data.cardio;
                    badges[1].textContent = data.strength;
                    selects[1].value = data.strength;
                    badges[2].textContent = data.yoga;
                    selects[2].value = data.yoga;
                }
            }
            
            // Run initial styling check on badges
            const badges = card.querySelectorAll('.badge-sm');
            badges.forEach(b => {
                if (b.textContent === '0 min' || b.textContent === '0') {
                    b.style.opacity = '0.3';
                    b.style.filter = 'grayscale(100%)';
                    const item = b.closest('.workout-item');
                    if (item) item.style.opacity = '0.4';
                } else {
                    b.style.opacity = '1';
                    b.style.filter = 'grayscale(0%)';
                    const item = b.closest('.workout-item');
                    if (item) item.style.opacity = '1';
                }
            });
        });

        const editBtns = logList.querySelectorAll('.edit-btn');
        const saveBtns = logList.querySelectorAll('.save-btn');
        setupCardListeners(editBtns, saveBtns);
    }

    // 8. Reusable Pill Selection Helper
    function setupPillSelection(pillsSelector, inputId) {
        const pills = document.querySelectorAll(pillsSelector);
        const input = document.getElementById(inputId);
        
        if (pills.length > 0) {
            pills.forEach(pill => {
                pill.addEventListener('click', () => {
                    pills.forEach(p => p.classList.remove('active'));
                    pill.classList.add('active');
                    if (input) {
                        input.value = pill.getAttribute('data-value') || pill.textContent.trim();
                    }
                });
            });
        }
    }

    setupPillSelection('.diet-pill', 'dietary-preference-input');
    setupPillSelection('.meal-pill', 'meal-type-input');
    setupPillSelection('.pref-pill', 'basic-diet-input');

    // 9. Workout Plan Page Logic (Generate new AI Plan)
    const btnOpenPlanModal = document.getElementById('btn-open-plan-modal');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const aiPlanModal = document.getElementById('ai-plan-modal');
    const btnGeneratePlan = document.getElementById('btn-generate-plan');
    const planDaysInput = document.getElementById('plan-days-input');
    const planResultsContainer = document.getElementById('plan-results-container');
    const planList = document.getElementById('plan-list');

    if (btnOpenPlanModal && aiPlanModal) {
        btnOpenPlanModal.addEventListener('click', () => {
            aiPlanModal.classList.add('active');
        });

        const closeModal = () => {
            aiPlanModal.classList.remove('active');
        };

        btnCloseModal.addEventListener('click', closeModal);
        aiPlanModal.addEventListener('click', (e) => {
            if (e.target === aiPlanModal) closeModal();
        });

        btnGeneratePlan.addEventListener('click', () => {
            const days = parseInt(planDaysInput.value) || 5;
            let rowsHtml = '';
            let currentDate = new Date('2026-05-12');
            for (let i = 1; i <= days; i++) {
                const dateString = currentDate.toISOString().split('T')[0];
                rowsHtml += `
                    <div class="plan-day-card glass-panel">
                        <div class="day-info">
                            <span class="day-badge">Day ${i}</span>
                            <span class="date-text">${dateString}</span>
                        </div>
                        <div class="workouts-container">
                            <div class="workout-item orange-accent">
                                <i class="ph-fill ph-person-simple-run"></i>
                                <div class="workout-details">
                                    <span class="workout-name">Cardio</span>
                                    <span class="badge-sm orange cardio-val">30 min</span>
                                    <select class="edit-input hidden glass-select-sm">
                                        <option>0 min</option><option selected>30 min</option><option>45 min</option><option>60 min</option><option>90 min</option>
                                    </select>
                                </div>
                            </div>
                            <div class="workout-item blue-accent">
                                <i class="ph-fill ph-barbell"></i>
                                <div class="workout-details">
                                    <span class="workout-name">Strength</span>
                                    <span class="badge-sm blue strength-val">30 min</span>
                                    <select class="edit-input hidden glass-select-sm">
                                        <option>0 min</option><option selected>30 min</option><option>45 min</option><option>60 min</option><option>90 min</option>
                                    </select>
                                </div>
                            </div>
                            <div class="workout-item green-accent">
                                <i class="ph-fill ph-flower-lotus"></i>
                                <div class="workout-details">
                                    <span class="workout-name">Yoga</span>
                                    <span class="badge-sm green yoga-val">30 min</span>
                                    <select class="edit-input hidden glass-select-sm">
                                        <option>0 min</option><option selected>30 min</option><option>45 min</option><option>60 min</option><option>90 min</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div class="card-actions">
                            <button class="btn-icon edit-btn" title="Edit Plan"><i class="ph ph-pencil-simple"></i></button>
                            <button class="btn-icon text-success save-btn hidden" title="Save Plan"><i class="ph ph-check-circle"></i></button>
                        </div>
                    </div>
                `;
                currentDate.setDate(currentDate.getDate() + 1);
            }

            planList.innerHTML = rowsHtml;
            localStorage.setItem('generated_plan_html', rowsHtml);
            closeModal();

            const editBtns = planList.querySelectorAll('.edit-btn');
            const saveBtns = planList.querySelectorAll('.save-btn');
            setupCardListeners(editBtns, saveBtns);
            
            if (planResultsContainer) {
                planResultsContainer.style.display = 'block';
                planResultsContainer.style.opacity = '1';
            }
        });

        // Load saved generated plan on page load
        const savedPlanHtml = localStorage.getItem('generated_plan_html');
        if (savedPlanHtml && planList) {
            planList.innerHTML = savedPlanHtml;
            const editBtns = planList.querySelectorAll('.edit-btn');
            const saveBtns = planList.querySelectorAll('.save-btn');
            setupCardListeners(editBtns, saveBtns);
            if (planResultsContainer) {
                planResultsContainer.style.display = 'block';
                planResultsContainer.style.opacity = '1';
            }
        }
    }

    // 10. Health Report Page Logic (Save/Load Health Info & Generate Diagnostic Table)
    const btnSaveHealth = document.getElementById('btn-save-health-info');
    const btnGenerate = document.getElementById('btn-generate');
    const btnEditHealth = document.getElementById('btn-edit-health');
    const formView = document.getElementById('report-form-view');
    const resultsView = document.getElementById('report-results-view');

    // Populate inputs from localStorage on load
    if (document.getElementById('report-temp')) {
        document.getElementById('report-temp').value = localStorage.getItem('health_temp') || '';
        document.getElementById('report-heart').value = localStorage.getItem('health_heart') || '';
        document.getElementById('report-bp').value = localStorage.getItem('health_bp') || '';
        document.getElementById('report-blood-group').value = localStorage.getItem('health_blood_group') || '';
        document.getElementById('report-sugar').value = localStorage.getItem('health_sugar') || '';
        document.getElementById('report-sleep').value = localStorage.getItem('health_sleep') || '';
        document.getElementById('report-water').value = localStorage.getItem('health_water') || '';

        // If report generated, show results view
        if (localStorage.getItem('health_report_generated') === 'true') {
            generateDiagnosticResults();
            if (formView) formView.style.display = 'none';
            if (resultsView) {
                resultsView.style.display = 'block';
                resultsView.style.opacity = '1';
            }
            if (btnGenerate) btnGenerate.classList.add('primary');
            if (btnEditHealth) btnEditHealth.classList.remove('primary');
        }
    }

    if (btnSaveHealth) {
        btnSaveHealth.addEventListener('click', () => {
            localStorage.setItem('health_temp', document.getElementById('report-temp').value);
            localStorage.setItem('health_heart', document.getElementById('report-heart').value);
            localStorage.setItem('health_bp', document.getElementById('report-bp').value);
            localStorage.setItem('health_blood_group', document.getElementById('report-blood-group').value);
            localStorage.setItem('health_sugar', document.getElementById('report-sugar').value);
            localStorage.setItem('health_sleep', document.getElementById('report-sleep').value);
            localStorage.setItem('health_water', document.getElementById('report-water').value);
            
            alert('Health records saved successfully!');
        });
    }

    function generateDiagnosticResults() {
        const temp = localStorage.getItem('health_temp') || '36.8';
        const heart = localStorage.getItem('health_heart') || '72';
        const bp = localStorage.getItem('health_bp') || '120/80';
        const sugar = localStorage.getItem('health_sugar') || '90';
        const sleep = localStorage.getItem('health_sleep') || '7';

        // Update elements in table
        if (document.getElementById('res-temp')) {
            document.getElementById('res-temp').innerText = temp + (temp.includes('°') ? '' : ' °C');
            document.getElementById('res-heart').innerText = heart + (heart.toLowerCase().includes('bpm') ? '' : ' bpm');
            document.getElementById('res-bp').innerText = bp + (bp.toLowerCase().includes('mmhg') ? '' : ' mmHg');
            document.getElementById('res-sugar').innerText = sugar + (sugar.toLowerCase().includes('mg') ? '' : ' mg/dL');
            document.getElementById('res-sleep').innerText = sleep + (sleep.toLowerCase().includes('hour') ? '' : ' hours');

            // Calculate simple statuses
            const tempVal = parseFloat(temp);
            const heartVal = parseFloat(heart);
            const sugarVal = parseFloat(sugar);
            const sleepVal = parseFloat(sleep);

            updateStatusCell('status-temp', isNaN(tempVal) || (tempVal >= 36.5 && tempVal <= 37.5) ? 'normal' : 'critical');
            updateStatusCell('status-heart', isNaN(heartVal) || (heartVal >= 60 && heartVal <= 100) ? 'normal' : 'warning');
            updateStatusCell('status-bp', bp.includes('120') || bp.includes('11') || bp.includes('10') ? 'normal' : 'warning');
            updateStatusCell('status-sugar', isNaN(sugarVal) || (sugarVal >= 70 && sugarVal <= 140) ? 'normal' : 'warning');
            updateStatusCell('status-sleep', isNaN(sleepVal) || sleepVal >= 7 ? 'normal' : 'warning');
        }
    }

    function updateStatusCell(cellId, status) {
        const cell = document.getElementById(cellId);
        if (!cell) return;
        if (status === 'normal') {
            cell.innerHTML = '<span class="status-indicator status-normal"><i class="ph-fill ph-check-circle"></i> Normal</span>';
        } else if (status === 'warning') {
            cell.innerHTML = '<span class="status-indicator status-warning"><i class="ph-fill ph-warning"></i> Elevated</span>';
        } else {
            cell.innerHTML = '<span class="status-indicator status-critical"><i class="ph-fill ph-warning-circle"></i> Critical</span>';
        }
    }

    // Toggle logic for Generate Report
    if (btnGenerate) {
        btnGenerate.addEventListener('click', () => {
            localStorage.setItem('health_report_generated', 'true');
            generateDiagnosticResults();
            if (formView) formView.style.display = 'none';
            if (resultsView) {
                resultsView.style.opacity = '0';
                resultsView.style.display = 'block';
                setTimeout(() => {
                    resultsView.style.transition = 'opacity 0.4s ease';
                    resultsView.style.opacity = '1';
                }, 10);
            }
            btnGenerate.classList.add('primary');
            if (btnEditHealth) btnEditHealth.classList.remove('primary');
        });
    }

    if (btnEditHealth) {
        btnEditHealth.addEventListener('click', () => {
            localStorage.setItem('health_report_generated', 'false');
            if (resultsView) resultsView.style.display = 'none';
            if (formView) {
                formView.style.opacity = '0';
                formView.style.display = 'block';
                setTimeout(() => {
                    formView.style.transition = 'opacity 0.4s ease';
                    formView.style.opacity = '1';
                }, 10);
            }
            btnEditHealth.classList.add('primary');
            if (btnGenerate) btnGenerate.classList.remove('primary');
        });
    }

    // 11. Profile Page Save/Load logic
    const btnUpdateProfile = document.getElementById('btn-update-profile');
    if (btnUpdateProfile) {
        // Load Profile Fields
        document.getElementById('profile-name').value = localStorage.getItem('profile_name') || 'John Doe';
        document.getElementById('profile-age').value = localStorage.getItem('profile_age') || '28';
        document.getElementById('profile-gender').value = localStorage.getItem('profile_gender') || 'Male';
        document.getElementById('profile-height').value = localStorage.getItem('profile_height') || '180 cm';
        document.getElementById('profile-weight').value = localStorage.getItem('profile_weight') || '75 kg';
        document.getElementById('profile-address').value = localStorage.getItem('profile_address') || '123 Fitness Street, NY';
        
        const savedDiet = localStorage.getItem('profile_diet') || 'Flexitarianism';
        document.getElementById('basic-diet-input').value = savedDiet;
        
        // Mark active pill
        const pills = document.querySelectorAll('.pref-pill');
        pills.forEach(p => {
            if (p.getAttribute('data-value') === savedDiet) {
                p.classList.add('active');
            } else {
                p.classList.remove('active');
            }
        });

        btnUpdateProfile.addEventListener('click', () => {
            localStorage.setItem('profile_name', document.getElementById('profile-name').value);
            localStorage.setItem('profile_age', document.getElementById('profile-age').value);
            localStorage.setItem('profile_gender', document.getElementById('profile-gender').value);
            localStorage.setItem('profile_height', document.getElementById('profile-height').value);
            localStorage.setItem('profile_weight', document.getElementById('profile-weight').value);
            localStorage.setItem('profile_address', document.getElementById('profile-address').value);
            localStorage.setItem('profile_diet', document.getElementById('basic-diet-input').value);

            btnUpdateProfile.innerText = 'Saved!';
            btnUpdateProfile.classList.remove('success');
            btnUpdateProfile.classList.add('primary');
            setTimeout(() => {
                btnUpdateProfile.innerText = 'Update Details';
                btnUpdateProfile.classList.add('success');
                btnUpdateProfile.classList.remove('primary');
            }, 1500);
        });
    }

    // Load Health Info Summary (in Profile page readonly fields)
    if (document.getElementById('summary-temp')) {
        document.getElementById('summary-temp').value = localStorage.getItem('health_temp') || '36.8 °C';
        document.getElementById('summary-heart').value = localStorage.getItem('health_heart') || '72 bpm';
        document.getElementById('summary-bp').value = localStorage.getItem('health_bp') || '120/80 mmHg';
        document.getElementById('summary-blood-group').value = localStorage.getItem('health_blood_group') || 'O+';
        document.getElementById('summary-sugar').value = localStorage.getItem('health_sugar') || '95 mg/dL';
        document.getElementById('summary-sleep').value = localStorage.getItem('health_sleep') || '7.5 hours';
        document.getElementById('summary-water').value = localStorage.getItem('health_water') || '2.5 Liters';
    }
});
