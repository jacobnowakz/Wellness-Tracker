// ========================================
// Wellness Tracker - Charts Module
// ========================================

const charts = {
    // Chart instances
    sleepChart: null,
    stressChart: null,
    screenTimeChart: null,
    stepsChart: null,
    caloriesChart: null,
    exerciseChart: null,
    hydrationChart: null,
    weightChart: null,
    productivityChart: null,
    trendsChart: null,

    // Chart defaults
    defaults: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                display: true,
                position: 'top',
                labels: {
                    font: {
                        family: '-apple-system, BlinkMacSystemFont, sans-serif',
                        size: 12
                    },
                    padding: 15
                }
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                titleFont: { family: '-apple-system, BlinkMacSystemFont, sans-serif', size: 14 },
                bodyFont: { family: '-apple-system, BlinkMacSystemFont, sans-serif', size: 12 },
                padding: 12,
                cornerRadius: 8
            }
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: {
                    font: { family: '-apple-system, BlinkMacSystemFont, sans-serif', size: 11 }
                }
            },
            y: {
                beginAtZero: true,
                grid: { color: 'rgba(0, 0, 0, 0.05)' },
                ticks: {
                    font: { family: '-apple-system, BlinkMacSystemFont, sans-serif', size: 11 }
                }
            }
        }
    }
};

charts.initHealthCharts = function() {
    this.destroyAllHealthCharts();

    Promise.all([
        this.fetchChartData('sleep', 14),
        this.fetchChartData('stress', 14),
        this.fetchChartData('screen_time', 14),
        this.fetchChartData('steps', 14),
        this.fetchChartData('calories', 14),
        this.fetchChartData('exercise', 14),
        this.fetchChartData('hydration', 14),
        this.fetchChartData('weight', 14)
    ]).then(([sleepData, stressData, screenTimeData, stepsData, caloriesData, exerciseData, hydrationData, weightData]) => {
        this.renderSleepChart(sleepData);
        this.renderStressChart(stressData);
        this.renderScreenTimeChart(screenTimeData);
        this.renderStepsChart(stepsData);
        this.renderCaloriesChart(caloriesData);
        this.renderExerciseChart(exerciseData);
        this.renderHydrationChart(hydrationData);
        this.renderWeightChart(weightData);
    }).catch(err => {
        console.error('Error loading chart data:', err);
    });
};

charts.fetchChartData = function(metric, days) {
    return fetch(`/api/health/history/${metric}?days=${days}`)
        .then(res => res.json())
        .catch(() => []);
};

charts.renderSleepChart = function(data) {
    const ctx = document.getElementById('sleep-chart');
    if (!ctx) return;

    if (this.sleepChart) this.sleepChart.destroy();

    const labels = data.map(d => d.label || '');
    const hours = data.map(d => d.sleep_hours || null);
    const scores = data.map(d => d.sleep_consistency_score || null);

    this.sleepChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Hours Slept',
                    data: hours,
                    borderColor: '#5856D6',
                    backgroundColor: 'rgba(88, 86, 214, 0.1)',
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Consistency Score',
                    data: scores,
                    borderColor: '#34C759',
                    backgroundColor: 'rgba(52, 199, 89, 0.1)',
                    fill: true,
                    tension: 0.4
                }
            ]
        },
        options: { ...this.defaults }
    });
};

charts.renderStressChart = function(data) {
    const ctx = document.getElementById('stress-chart');
    if (!ctx) return;

    if (this.stressChart) this.stressChart.destroy();

    const labels = data.map(d => d.label || '');
    const levels = data.map(d => d.value || null);

    this.stressChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Stress Level',
                data: levels,
                borderColor: '#FF9500',
                backgroundColor: 'rgba(255, 149, 0, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            ...this.defaults,
            scales: {
                ...this.defaults.scales,
                y: {
                    ...this.defaults.scales.y,
                    min: 0,
                    max: 10,
                    ticks: { ...this.defaults.scales.y.ticks, stepSize: 1 }
                }
            }
        }
    });
};

charts.renderScreenTimeChart = function(data) {
    const ctx = document.getElementById('screen-time-chart');
    if (!ctx) return;

    if (this.screenTimeChart) this.screenTimeChart.destroy();

    const labels = data.map(d => d.label || '');
    const minutes = data.map(d => d.value || null);

    this.screenTimeChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Screen Time (min)',
                data: minutes,
                backgroundColor: 'rgba(0, 122, 255, 0.7)',
                borderRadius: 6
            }]
        },
        options: { ...this.defaults }
    });
};

charts.renderStepsChart = function(data) {
    const ctx = document.getElementById('steps-chart');
    if (!ctx) return;

    if (this.stepsChart) this.stepsChart.destroy();

    const labels = data.map(d => d.label || '');
    const steps = data.map(d => d.value || null);

    this.stepsChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Steps',
                data: steps,
                backgroundColor: 'rgba(52, 199, 89, 0.7)',
                borderRadius: 6
            }]
        },
        options: { ...this.defaults }
    });
};

charts.renderCaloriesChart = function(data) {
    const ctx = document.getElementById('calories-chart');
    if (!ctx) return;

    if (this.caloriesChart) this.caloriesChart.destroy();

    const labels = data.map(d => d.label || '');
    const calories = data.map(d => d.value || null);

    this.caloriesChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Calories',
                data: calories,
                backgroundColor: 'rgba(255, 149, 0, 0.7)',
                borderRadius: 6
            }]
        },
        options: { ...this.defaults }
    });
};

charts.renderExerciseChart = function(data) {
    const ctx = document.getElementById('exercise-chart');
    if (!ctx) return;

    if (this.exerciseChart) this.exerciseChart.destroy();

    const labels = data.map(d => d.label || '');
    const minutes = data.map(d => d.value || null);

    this.exerciseChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Exercise (min)',
                data: minutes,
                backgroundColor: 'rgba(88, 86, 214, 0.7)',
                borderRadius: 6
            }]
        },
        options: { ...this.defaults }
    });
};

charts.renderHydrationChart = function(data) {
    const ctx = document.getElementById('hydration-chart');
    if (!ctx) return;

    if (this.hydrationChart) this.hydrationChart.destroy();

    const labels = data.map(d => d.label || '');
    const levels = data.map(d => d.value || null);

    this.hydrationChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Hydration Level',
                data: levels,
                borderColor: '#007AFF',
                backgroundColor: 'rgba(0, 122, 255, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            ...this.defaults,
            scales: {
                ...this.defaults.scales,
                y: {
                    ...this.defaults.scales.y,
                    min: 0,
                    max: 10,
                    ticks: { ...this.defaults.scales.y.ticks, stepSize: 1 }
                }
            }
        }
    });
};

charts.renderWeightChart = function(data) {
    const ctx = document.getElementById('weight-chart');
    if (!ctx) return;

    if (this.weightChart) this.weightChart.destroy();

    const labels = data.map(d => d.label || '');
    const weights = data.map(d => d.value || null);

    this.weightChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Weight (lbs)',
                data: weights,
                borderColor: '#FF2D55',
                backgroundColor: 'rgba(255, 45, 85, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: { ...this.defaults }
    });
};

charts.initProductivityChart = function() {
    const ctx = document.getElementById('productivity-chart');
    if (!ctx) return;

    if (this.productivityChart) this.productivityChart.destroy();

    // Use placeholder data since /api/productivity/weekly doesn't exist
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const mins = [45, 60, 30, 90, 75, 20, 10];

    this.productivityChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: days,
            datasets: [{
                label: 'Productive Minutes',
                data: mins,
                backgroundColor: 'rgba(0, 122, 255, 0.7)',
                borderRadius: 6
            }]
        },
        options: { ...this.defaults }
    });
};

charts.initInsightsTab = function() {
    this.loadWeeklyInsights();
    this.loadTrendsChart();
};

charts.loadWeeklyInsights = function() {
    const container = document.getElementById('weekly-insights-list');
    if (!container) return;

    Promise.all([
        fetch('/api/health/history/steps?days=7').then(r => r.json()).catch(() => []),
        fetch('/api/health/history/sleep_hours?days=7').then(r => r.json()).catch(() => []),
        fetch('/api/health/history/stress?days=7').then(r => r.json()).catch(() => [])
    ]).then(([stepsData, sleepData, stressData]) => {
        const insights = [];

        // Sleep insights
        if (sleepData.length > 0) {
            const avgHours = sleepData.reduce((sum, d) => sum + (d.sleep_hours || 0), 0) / sleepData.length;
            if (avgHours > 0) {
                if (avgHours >= 7 && avgHours <= 9) {
                    insights.push({ icon: '😴', text: `You averaged ${avgHours.toFixed(1)} hours of sleep per night - great!` });
                } else {
                    insights.push({ icon: '⚠️', text: `Your average sleep is ${avgHours.toFixed(1)}h/night. Aim for 7-9 hours.` });
                }
            }
        }

        // Stress insights
        if (stressData.length > 0) {
            const avgStress = stressData.reduce((sum, d) => sum + (d.stress_level || 0), 0) / stressData.length;
            if (avgStress > 0) {
                if (avgStress <= 4) {
                    insights.push({ icon: '🧘', text: `Your average stress level is ${avgStress.toFixed(1)}/10 - excellent!` });
                } else if (avgStress <= 7) {
                    insights.push({ icon: '💡', text: `Your average stress is ${avgStress.toFixed(1)}/10. Try deep breathing exercises.` });
                } else {
                    insights.push({ icon: '🚨', text: `Your stress level is high at ${avgStress.toFixed(1)}/10. Consider talking to someone.` });
                }
            }
        }

        // Steps insights
        if (stepsData.length > 0) {
            const avgSteps = stepsData.reduce((sum, d) => sum + (d.steps || 0), 0) / stepsData.length;
            if (avgSteps > 0) {
                if (avgSteps >= 7500) {
                    insights.push({ icon: '👟', text: `You averaged ${Math.round(avgSteps)} steps/day - keep it up!` });
                } else {
                    insights.push({ icon: '🚶', text: `Your average is ${Math.round(avgSteps)} steps/day. Try to reach 10,000.` });
                }
            }
        }

        if (insights.length > 0) {
            container.innerHTML = insights.map(i => `
                <div class="insight-item">
                    <span class="insight-icon">${i.icon}</span>
                    <span>${i.text}</span>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<p class="no-data">Log more data to see your weekly insights.</p>';
        }
    }).catch(err => {
        console.error('Error loading insights:', err);
        if (container) {
            container.innerHTML = '<p class="no-data">Log more data to see your weekly insights.</p>';
        }
    });
};

charts.loadTrendsChart = function() {
    const ctx = document.getElementById('trends-chart');
    if (!ctx) return;

    if (this.trendsChart) this.trendsChart.destroy();

    Promise.all([
        fetch('/api/health/history/steps?days=30').then(r => r.json()).catch(() => []),
        fetch('/api/health/history/sleep_hours?days=30').then(r => r.json()).catch(() => [])
    ]).then(([stepsData, sleepData]) => {
        const labels = stepsData.map(d => d.label || '');

        this.trendsChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Steps',
                        data: stepsData.map(d => d.steps || null),
                        borderColor: '#34C759',
                        tension: 0.4
                    },
                    {
                        label: 'Sleep Hours',
                        data: sleepData.map(d => d.sleep_hours || null),
                        borderColor: '#5856D6',
                        tension: 0.4
                    }
                ]
            },
            options: { ...this.defaults }
        });
    }).catch(err => {
        console.error('Error loading trends:', err);
    });
};

charts.destroyAllHealthCharts = function() {
    const chartKeys = [
        'sleepChart', 'stressChart', 'screenTimeChart', 'stepsChart',
        'caloriesChart', 'exerciseChart', 'hydrationChart', 'weightChart',
        'productivityChart', 'trendsChart'
    ];

    chartKeys.forEach(key => {
        if (this[key]) {
            this[key].destroy();
            this[key] = null;
        }
    });
};

// Export for use in other modules
window.charts = charts;