// ========================================
// Wellness Tracker - Dashboard Module
// ========================================

let currentTracker = null;
let activeTimers = [];
let selectedStressValue = 0;
let selectedHydrationValue = 0;

// ============ MODAL FUNCTIONS ============

window.openTrackerModal = function(tracker) {
    currentTracker = tracker;
    const modal = document.getElementById('tracker-modal');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-body');

    const titles = {
        sleep: '😴 Sleep Tracker',
        stress: '🧘 Stress Level',
        screen_time: '📱 Screen Time',
        steps: '👟 Steps',
        calories: '🍎 Calories',
        exercise: '🏋️ Exercise',
        hydration: '💧 Hydration Level',
        weight: '⚖️ Weight'
    };

    title.textContent = titles[tracker] || tracker;
    body.innerHTML = '<div class="modal-loading"><div class="spinner"></div></div>';
    modal.classList.add('modal--active');

    loadTrackerForm(tracker, body);
};

window.closeTrackerModal = function() {
    const modal = document.getElementById('tracker-modal');
    modal.classList.remove('modal--active');
    currentTracker = null;
    selectedStressValue = 0;
    selectedHydrationValue = 0;
};

// ============ TRACKER FORM LOADER ============

async function loadTrackerForm(tracker, container) {
    try {
        let html = '';

        switch (tracker) {
            case 'sleep':
                html = `
                    <div class="form-group">
                        <label for="sleep-bedtime">Bedtime</label>
                        <input type="time" id="sleep-bedtime" value="">
                    </div>
                    <div class="form-group">
                        <label for="sleep-waketime">Wake Time</label>
                        <input type="time" id="sleep-waketime" value="">
                    </div>
                    <div class="form-group">
                        <label for="sleep-hours">Hours Slept (optional)</label>
                        <input type="number" id="sleep-hours" step="0.25" min="0" max="24" placeholder="e.g., 7.5">
                    </div>
                    <button class="btn btn-primary btn-block" onclick="saveSleepData()">💾 Save Sleep Data</button>
                `;
                break;

            case 'stress':
                html = `
                    <p style="color: var(--color-text-secondary); font-size: 14px; margin-bottom: 20px; text-align: center;">
                        How would you rate your stress today?
                    </p>
                    <div class="stress-selector" id="stress-selector">
                        ${[1,2,3,4,5,6,7,8,9,10].map(n => `
                            <button type="button" class="stress-btn" onclick="selectStress(${n})">${n}</button>
                        `).join('')}
                    </div>
                    <p style="display: flex; justify-content: space-between; font-size: 12px; color: var(--color-text-secondary); margin-top: 12px;">
                        <span>😌 Low</span><span>😰 High</span>
                    </p>
                    <button class="btn btn-primary btn-block" style="margin-top: 24px;" onclick="saveStressData()">💾 Save Stress Level</button>
                `;
                break;

            case 'screen_time':
                html = `
                    <div class="form-group">
                        <label for="screen-total">Total Screen Time (minutes)</label>
                        <input type="number" id="screen-total" min="0" placeholder="e.g., 360">
                    </div>
                    <div class="form-group">
                        <label>Per-App Breakdown (optional)</label>
                        <div id="app-time-entries">
                            <div class="app-entry" style="display: flex; gap: 8px; margin-bottom: 8px;">
                                <input type="text" placeholder="App name" class="app-name-input" style="flex: 2;">
                                <input type="number" placeholder="Min" class="app-min-input" style="flex: 1;" min="0">
                                <button type="button" class="btn btn-secondary btn-sm app-remove-btn" onclick="this.parentElement.remove()" style="padding: 8px 12px; flex: 0;">×</button>
                            </div>
                        </div>
                        <button type="button" class="btn btn-secondary btn-sm" onclick="addAppEntry()" style="margin-top: 8px;">+ Add App</button>
                    </div>
                    <button class="btn btn-primary btn-block" onclick="saveScreenTimeData()">💾 Save Screen Time</button>
                `;
                break;

            case 'steps':
                html = `
                    <div class="form-group">
                        <label for="steps-input">Today's Steps</label>
                        <input type="number" id="steps-input" min="0" placeholder="e.g., 8500">
                    </div>
                    <button class="btn btn-primary btn-block" onclick="saveStepsData()">💾 Save Steps</button>
                `;
                break;

            case 'calories':
                html = `
                    <div class="form-group">
                        <label for="calories-input">Calories Consumed</label>
                        <input type="number" id="calories-input" min="0" placeholder="e.g., 1800">
                    </div>
                    <button class="btn btn-primary btn-block" onclick="saveCaloriesData()">💾 Save Calories</button>
                `;
                break;

            case 'exercise':
                html = `
                    <div class="form-group">
                        <label for="exercise-weight">Weight Training (min)</label>
                        <input type="number" id="exercise-weight" min="0" placeholder="0">
                    </div>
                    <div class="form-group">
                        <label for="exercise-cardio">Cardio (min)</label>
                        <input type="number" id="exercise-cardio" min="0" placeholder="0">
                    </div>
                    <div class="form-group">
                        <label for="exercise-outdoor">Outdoor Activity (min)</label>
                        <input type="number" id="exercise-outdoor" min="0" placeholder="0">
                    </div>
                    <button class="btn btn-primary btn-block" onclick="saveExerciseData()">💾 Save Exercise Data</button>
                `;
                break;

            case 'hydration':
                html = `
                    <p style="color: var(--color-text-secondary); font-size: 14px; margin-bottom: 20px; text-align: center;">
                        How hydrated do you feel today?
                    </p>
                    <div class="stress-selector" id="hydration-selector">
                        ${[1,2,3,4,5,6,7,8,9,10].map(n => `
                            <button type="button" class="stress-btn hydration-btn" onclick="selectHydration(${n})">${n}</button>
                        `).join('')}
                    </div>
                    <p style="display: flex; justify-content: space-between; font-size: 12px; color: var(--color-text-secondary); margin-top: 12px;">
                        <span>💧 Dehydrated</span><span>💦 Well hydrated</span>
                    </p>
                    <button class="btn btn-primary btn-block" style="margin-top: 24px;" onclick="saveHydrationData()">💾 Save Hydration Level</button>
                `;
                break;

            case 'weight':
                html = `
                    <div class="form-group">
                        <label for="weight-input">Weight (lbs)</label>
                        <input type="number" id="weight-input" step="0.1" min="0" placeholder="e.g., 165.5">
                    </div>
                    <div class="form-group">
                        <label for="bodyfat-input">Body Fat % (optional)</label>
                        <input type="number" id="bodyfat-input" step="0.1" min="0" max="100" placeholder="e.g., 18.5">
                    </div>
                    <button class="btn btn-primary btn-block" onclick="saveWeightData()">💾 Save Weight</button>
                `;
                break;

            default:
                container.innerHTML = '<p>Tracker not found.</p>';
                return;
        }

        container.innerHTML = html;
        loadExistingTrackerData(tracker);

    } catch (error) {
        console.error('Error loading tracker form:', error);
        container.innerHTML = '<p style="color: var(--color-danger);">Failed to load tracker. Please try again.</p>';
    }
}

// ============ LOAD EXISTING DATA ============

async function loadExistingTrackerData(tracker) {
    try {
        const data = await apiFetch(`/api/health/${tracker}`);

        if (!data || Object.values(data).every(v => v === null || v === undefined)) return;

        switch (tracker) {
            case 'sleep':
                if (data.sleep_bedtime) document.getElementById('sleep-bedtime').value = data.sleep_bedtime;
                if (data.sleep_waketime) document.getElementById('sleep-waketime').value = data.sleep_waketime;
                if (data.sleep_hours) document.getElementById('sleep-hours').value = data.sleep_hours;
                break;

            case 'stress':
                if (data.stress_level) selectStress(data.stress_level);
                break;

            case 'screen_time':
                if (data.screen_time_total_min) document.getElementById('screen-total').value = data.screen_time_total_min;
                if (data.screen_time_per_app) {
                    for (const [app, mins] of Object.entries(data.screen_time_per_app)) {
                        addAppEntry(app, mins);
                    }
                }
                break;

            case 'steps':
                if (data.steps) document.getElementById('steps-input').value = data.steps;
                break;

            case 'calories':
                if (data.calories_consumed) document.getElementById('calories-input').value = data.calories_consumed;
                break;

            case 'exercise':
                if (data.exercise_weight_training_min) document.getElementById('exercise-weight').value = data.exercise_weight_training_min;
                if (data.exercise_cardio_min) document.getElementById('exercise-cardio').value = data.exercise_cardio_min;
                if (data.exercise_outdoor_min) document.getElementById('exercise-outdoor').value = data.exercise_outdoor_min;
                break;

            case 'hydration':
                if (data.hydration_level) selectHydration(data.hydration_level);
                break;

            case 'weight':
                if (data.weight_lbs) document.getElementById('weight-input').value = data.weight_lbs;
                if (data.body_fat_pct) document.getElementById('bodyfat-input').value = data.body_fat_pct;
                break;
        }
    } catch (error) {
        console.error('Error loading existing data:', error);
    }
}

// ============ SAVE FUNCTIONS ============

window.saveSleepData = async function() {
    const bedtime = document.getElementById('sleep-bedtime').value;
    const waketime = document.getElementById('sleep-waketime').value;
    const hours = parseFloat(document.getElementById('sleep-hours').value) || null;

    if (!bedtime && !waketime) {
        showToast('Please enter at least bedtime or wake time.', 'error');
        return;
    }

    try {
        await apiFetch('/api/health/sleep', {
            method: 'POST',
            body: JSON.stringify({ sleep_bedtime: bedtime, sleep_waketime: waketime, sleep_hours: hours })
        });
        showToast('Sleep data saved!', 'success');
        closeTrackerModal();
        refreshDashboard();
    } catch (error) {
        console.error('Error saving sleep:', error);
        showToast('Failed to save sleep data.', 'error');
    }
};

window.saveStressData = async function() {
    if (selectedStressValue === 0) {
        showToast('Please select a stress level first.', 'error');
        return;
    }

    try {
        await apiFetch('/api/health/stress', {
            method: 'POST',
            body: JSON.stringify({ stress_level: selectedStressValue })
        });
        showToast('Stress level saved!', 'success');
        closeTrackerModal();
        refreshDashboard();
    } catch (error) {
        console.error('Error saving stress:', error);
        showToast('Failed to save stress data.', 'error');
    }
};

window.saveScreenTimeData = async function() {
    const total = parseInt(document.getElementById('screen-total').value) || null;
    const perApp = {};

    document.querySelectorAll('.app-entry').forEach(entry => {
        const nameInput = entry.querySelector('.app-name-input');
        const minsInput = entry.querySelector('.app-min-input');
        const removeBtn = entry.querySelector('.app-remove-btn');
        const name = nameInput ? nameInput.value.trim() : '';
        const mins = minsInput ? parseInt(minsInput.value) || 0 : 0;
        if (name && mins > 0) {
            perApp[name] = mins;
        }
    });

    try {
        await apiFetch('/api/health/screen_time', {
            method: 'POST',
            body: JSON.stringify({ screen_time_total_min: total, screen_time_per_app: perApp })
        });
        showToast('Screen time saved!', 'success');
        closeTrackerModal();
        refreshDashboard();
    } catch (error) {
        console.error('Error saving screen time:', error);
        showToast('Failed to save screen time data.', 'error');
    }
};

window.saveStepsData = async function() {
    const steps = parseInt(document.getElementById('steps-input').value) || null;

    if (!steps && steps !== 0) {
        showToast('Please enter your step count.', 'error');
        return;
    }

    try {
        await apiFetch('/api/health/steps', {
            method: 'POST',
            body: JSON.stringify({ steps })
        });
        showToast('Steps saved!', 'success');
        closeTrackerModal();
        refreshDashboard();
    } catch (error) {
        console.error('Error saving steps:', error);
        showToast('Failed to save steps.', 'error');
    }
};

window.saveCaloriesData = async function() {
    const calories = parseInt(document.getElementById('calories-input').value) || null;

    if (!calories && calories !== 0) {
        showToast('Please enter your calorie count.', 'error');
        return;
    }

    try {
        await apiFetch('/api/health/calories', {
            method: 'POST',
            body: JSON.stringify({ calories_consumed: calories })
        });
        showToast('Calories saved!', 'success');
        closeTrackerModal();
        refreshDashboard();
    } catch (error) {
        console.error('Error saving calories:', error);
        showToast('Failed to save calories.', 'error');
    }
};

window.saveExerciseData = async function() {
    const wt = parseInt(document.getElementById('exercise-weight').value) || 0;
    const ca = parseInt(document.getElementById('exercise-cardio').value) || 0;
    const out = parseInt(document.getElementById('exercise-outdoor').value) || 0;

    if (wt === 0 && ca === 0 && out === 0) {
        showToast('Please enter at least one exercise type.', 'error');
        return;
    }

    try {
        await apiFetch('/api/health/exercise', {
            method: 'POST',
            body: JSON.stringify({
                exercise_weight_training_min: wt,
                exercise_cardio_min: ca,
                exercise_outdoor_min: out
            })
        });
        showToast('Exercise data saved!', 'success');
        closeTrackerModal();
        refreshDashboard();
    } catch (error) {
        console.error('Error saving exercise:', error);
        showToast('Failed to save exercise data.', 'error');
    }
};

window.saveHydrationData = async function() {
    if (selectedHydrationValue === 0) {
        showToast('Please select a hydration level first.', 'error');
        return;
    }

    try {
        await apiFetch('/api/health/hydration', {
            method: 'POST',
            body: JSON.stringify({ hydration_level: selectedHydrationValue })
        });
        showToast('💧 Hydration saved!', 'success');
        closeTrackerModal();
        refreshDashboard();
    } catch (error) {
        console.error('Error saving hydration:', error);
        showToast('Failed to save hydration data.', 'error');
    }
};

window.saveWeightData = async function() {
    const weight = parseFloat(document.getElementById('weight-input').value) || null;
    const bodyFat = parseFloat(document.getElementById('bodyfat-input').value) || null;

    if (!weight && !bodyFat) {
        showToast('Please enter your weight.', 'error');
        return;
    }

    try {
        await apiFetch('/api/health/weight', {
            method: 'POST',
            body: JSON.stringify({ weight_lbs: weight, body_fat_pct: bodyFat })
        });
        showToast('Weight saved!', 'success');
        closeTrackerModal();
        refreshDashboard();
    } catch (error) {
        console.error('Error saving weight:', error);
        showToast('Failed to save weight.', 'error');
    }
};

// ============ DELETE FUNCTIONS ============

window.deleteTodayLog = async function(metric) {
    if (!confirm('Delete today\'s entry for this tracker? This will remove all data for today.')) return;

    try {
        await apiFetch(`/api/health/${metric}`, {
            method: 'DELETE'
        });

        showToast('Entry deleted!', 'success');
        refreshDashboard();
    } catch (error) {
        console.error('Error deleting log:', error);
        showToast('Failed to delete entry.', 'error');
    }
};

// ============ HELPER FUNCTIONS ============

window.selectStress = function(value) {
    selectedStressValue = value;
    document.querySelectorAll('#stress-selector .stress-btn').forEach(btn => {
        const btnValue = parseInt(btn.textContent);
        if (btnValue === value) {
            btn.classList.add('stress-selected');
        } else {
            btn.classList.remove('stress-selected');
        }
    });
};

window.selectHydration = function(value) {
    selectedHydrationValue = value;
    document.querySelectorAll('#hydration-selector .hydration-btn').forEach(btn => {
        const btnValue = parseInt(btn.textContent);
        if (btnValue === value) {
            btn.classList.add('stress-selected');
        } else {
            btn.classList.remove('stress-selected');
        }
    });
};

window.addAppEntry = function(name = '', mins = '') {
    const container = document.getElementById('app-time-entries');
    if (!container) return;

    const entry = document.createElement('div');
    entry.className = 'app-entry';
    entry.style.cssText = 'display: flex; gap: 8px; margin-bottom: 8px;';
    entry.innerHTML = `
        <input type="text" placeholder="App name" class="app-name-input" value="${name}" style="flex: 2;">
        <input type="number" placeholder="Min" class="app-min-input" value="${mins}" style="flex: 1;" min="0">
        <button type="button" class="btn btn-secondary btn-sm app-remove-btn" onclick="this.parentElement.remove()" style="padding: 8px 12px; flex: 0;">×</button>
    `;
    container.appendChild(entry);
};

// ============ DASHBOARD REFRESHER ============

async function refreshDashboard() {
    try {
        const [sleep, stress, screenTime, stepsData, caloriesData, exerciseData, hydrationData, weightData] = await Promise.all([
            apiFetch('/api/health/sleep'),
            apiFetch('/api/health/stress'),
            apiFetch('/api/health/screen_time'),
            apiFetch('/api/health/steps'),
            apiFetch('/api/health/calories'),
            apiFetch('/api/health/exercise'),
            apiFetch('/api/health/hydration'),
            apiFetch('/api/health/weight')
        ]);

        // Update stat cards
        if (sleep) {
            const scoreEl = document.getElementById('stat-sleep-score');
            if (scoreEl) scoreEl.textContent = sleep.sleep_consistency_score != null ? sleep.sleep_consistency_score : '—';

            const summaryEl = document.getElementById('sleep-summary');
            if (summaryEl) {
                if (sleep.sleep_hours && sleep.sleep_bedtime && sleep.sleep_waketime) {
                    summaryEl.textContent = `${sleep.sleep_hours}h slept · ${sleep.sleep_bedtime} → ${sleep.sleep_waketime}`;
                } else if (sleep.sleep_bedtime || sleep.sleep_waketime) {
                    const b = sleep.sleep_bedtime || '??:??';
                    const w = sleep.sleep_waketime || '??:??';
                    summaryEl.textContent = `${b} → ${w}`;
                }
            }
        }

        if (stress && document.getElementById('stat-stress')) {
            document.getElementById('stat-stress').textContent = stress.stress_level != null ? stress.stress_level : '—';
        }

        if (screenTime && document.getElementById('stat-screen')) {
            const el = document.getElementById('stat-screen');
            el.textContent = screenTime.screen_time_total_min != null ? formatMinutes(screenTime.screen_time_total_min) : '—';
        }

        if (stepsData && document.getElementById('stat-steps')) {
            const el = document.getElementById('stat-steps');
            el.textContent = stepsData.steps != null ? formatNumber(stepsData.steps) : '—';
        }

        // Update Today's Log Summary - ALL trackers
        updateTodayLog(sleep, stress, screenTime, stepsData, caloriesData, exerciseData, hydrationData, weightData);

        // Re-render charts
        if (typeof window.charts !== 'undefined' && window.charts.initHealthCharts) {
            window.charts.initHealthCharts();
        }

    } catch (error) {
        console.error('Error refreshing dashboard:', error);
    }
}

function updateTodayLog(sleep, stress, screenTime, stepsData, caloriesData, exerciseData, hydrationData, weightData) {
    const logSleep = document.getElementById('log-sleep');
    const logStress = document.getElementById('log-stress');
    const logScreen = document.getElementById('log-screen');
    const logSteps = document.getElementById('log-steps');
    const logCalories = document.getElementById('log-calories');
    const logExercise = document.getElementById('log-exercise');
    const logHydration = document.getElementById('log-hydration');
    const logWeight = document.getElementById('log-weight');

    if (logSleep) {
        if (sleep && (sleep.sleep_bedtime || sleep.sleep_waketime || sleep.sleep_hours)) {
            let parts = [];
            if (sleep.sleep_bedtime) parts.push(`Bed: ${sleep.sleep_bedtime}`);
            if (sleep.sleep_waketime) parts.push(`Wake: ${sleep.sleep_waketime}`);
            if (sleep.sleep_hours) parts.push(`${sleep.sleep_hours}h`);
            logSleep.textContent = parts.join(' · ');
        } else {
            logSleep.textContent = 'Not logged';
        }
    }

    if (logStress) {
        if (stress && stress.stress_level != null) {
            const emojis = ['', '😌', '🙂', '🙂', '😐', '😐', '😟', '😟', '😣', '😣', '😫'];
            const emoji = emojis[stress.stress_level] || '😐';
            logStress.textContent = `${stress.stress_level}/10 ${emoji}`;
        } else {
            logStress.textContent = 'Not logged';
        }
    }

    if (logScreen) {
        if (screenTime && screenTime.screen_time_total_min != null) {
            logScreen.textContent = formatMinutes(screenTime.screen_time_total_min);
        } else {
            logScreen.textContent = 'Not logged';
        }
    }

    if (logSteps) {
        if (stepsData && stepsData.steps != null) {
            logSteps.textContent = formatNumber(stepsData.steps);
        } else {
            logSteps.textContent = 'Not logged';
        }
    }

    if (logCalories) {
        if (caloriesData && caloriesData.calories_consumed != null) {
            logCalories.textContent = `${caloriesData.calories_consumed} cal`;
        } else {
            logCalories.textContent = 'Not logged';
        }
    }

    if (logExercise) {
        if (exerciseData) {
            const total = (exerciseData.exercise_weight_training_min || 0) +
                          (exerciseData.exercise_cardio_min || 0) +
                          (exerciseData.exercise_outdoor_min || 0);
            if (total > 0) {
                logExercise.textContent = `${total} min total`;
            } else {
                logExercise.textContent = 'Not logged';
            }
        } else {
            logExercise.textContent = 'Not logged';
        }
    }

    if (logHydration) {
        if (hydrationData && hydrationData.hydration_level != null) {
            const droplets = '💧'.repeat(Math.min(hydrationData.hydration_level, 10));
            logHydration.textContent = `${hydrationData.hydration_level}/10 ${droplets}`;
        } else {
            logHydration.textContent = 'Not logged';
        }
    }

    if (logWeight) {
        if (weightData && weightData.weight_lbs != null) {
            logWeight.textContent = `${weightData.weight_lbs} lbs`;
        } else {
            logWeight.textContent = 'Not logged';
        }
    }
}

// ============ PRODUCTIVITY TIMER ============

window.startNewTimer = function() {
    const category = prompt('Enter category (e.g., Work, Studying, Chores):', 'Work');
    if (!category) return;

    activeTimers.push({
        id: Date.now(),
        category: category,
        startTime: new Date()
    });

    renderTimers();
};

window.stopTimer = function(timerId) {
    const timer = activeTimers.find(t => t.id === timerId);
    if (!timer) return;

    const minutes = Math.round((new Date() - timer.startTime) / 60000);

    apiFetch('/api/productivity/today', {
        method: 'POST',
        body: JSON.stringify({ action: 'stop', log_id: timerId, minutes_tracked: minutes })
    }).then(() => {
        activeTimers = activeTimers.filter(t => t.id !== timerId);
        renderTimers();
        showToast('Timer stopped!', 'success');
        if (typeof window.charts !== 'undefined' && window.charts.initProductivityChart) {
            window.charts.initProductivityChart();
        }
    }).catch(err => {
        console.error('Error stopping timer:', err);
        activeTimers = activeTimers.filter(t => t.id !== timerId);
        renderTimers();
    });
};

window.deleteTimer = function(timerId) {
    activeTimers = activeTimers.filter(t => t.id !== timerId);
    renderTimers();
};

function renderTimers() {
    const container = document.getElementById('timers-container');
    if (!container) return;

    if (activeTimers.length === 0) {
        container.innerHTML = '<p class="no-data">No active timers. Click "New Timer" to start tracking.</p>';
        return;
    }

    container.innerHTML = activeTimers.map(timer => {
        const elapsed = Math.round((new Date() - timer.startTime) / 60000);
        return `
            <div class="timer-card">
                <div class="timer-card-header">
                    <span class="timer-category">${timer.category}</span>
                    <span class="timer-elapsed">${formatMinutes(elapsed)} and counting</span>
                </div>
                <div class="timer-card-actions">
                    <button class="btn btn-primary btn-sm" onclick="stopTimer(${timer.id})">Stop</button>
                    <button class="btn btn-secondary btn-sm" onclick="deleteTimer(${timer.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// ============ THEME SWITCHING ============

window.setTheme = function(themeName) {
    localStorage.setItem('wellness-theme', themeName);
    applyTheme(themeName);

    // Update active state on theme cards
    document.querySelectorAll('.theme-card').forEach(card => {
        card.classList.remove('theme-card--active');
        if (card.dataset.theme === themeName) {
            card.classList.add('theme-card--active');
        }
    });
};

function applyTheme(themeName) {
    // Remove all theme classes from body
    document.body.className = document.body.className.replace(/theme-\S+/g, '');
    document.body.classList.add(`theme-${themeName}`);
}

// ============ INITIALIZATION ============

window.initHealthTab = function() {
    if (typeof window.charts !== 'undefined' && window.charts.initHealthCharts) {
        window.charts.initHealthCharts();
    }
    refreshDashboard();
};

window.initProductivityTab = function() {
    renderTimers();
    if (typeof window.charts !== 'undefined' && window.charts.initProductivityChart) {
        window.charts.initProductivityChart();
    }
};

window.initInsightsTab = function() {
    if (typeof window.charts !== 'undefined' && window.charts.initInsightsTab) {
        window.charts.initInsightsTab();
    }
};

window.initSettingsTab = function() {
    const savedTheme = localStorage.getItem('wellness-theme') || 'sage';
    applyTheme(savedTheme);
    
    // Update active state on theme cards
    document.querySelectorAll('.theme-card').forEach(card => {
        card.classList.remove('theme-card--active');
        if (card.dataset.theme === savedTheme) {
            card.classList.add('theme-card--active');
        }
    });
};

// Close modal on Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeTrackerModal();
    }
});

// ============ INITIALIZE ON PAGE LOAD ============
// This runs immediately at the end of dashboard.js execution.
// By this point, the DOM is already fully loaded and Chart.js CDN has loaded.
(function() {
    // Small delay to ensure all charts are rendered properly
    setTimeout(function() {
        if (typeof refreshDashboard === 'function') {
            refreshDashboard();
        }
        if (typeof window.charts !== 'undefined' && typeof window.charts.initHealthCharts === 'function') {
            window.charts.initHealthCharts();
        }
    }, 100);
})();
