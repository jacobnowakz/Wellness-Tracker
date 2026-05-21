// ========================================
// Wellness Tracker - Main JavaScript
// ========================================

// ============ GLOBAL UTILITY FUNCTIONS ============

// API helper
window.apiFetch = async function(url, options = {}) {
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
        }
    };

    try {
        const response = await fetch(url, { ...defaultOptions, ...options });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API Error: ${response.status} - ${errorText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('apiFetch error:', error);
        throw error;
    }
};

// Format minutes to human-readable string
window.formatMinutes = function(minutes) {
    if (!minutes || minutes === 0) return '—';
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
};

// Format number with commas
window.formatNumber = function(num) {
    if (!num && num !== 0) return '—';
    return num.toLocaleString();
};

// Show toast notification
window.showToast = function(message, type = 'info') {
    const existingToasts = document.querySelectorAll('.toast-notification');
    // Limit to 3 simultaneous toasts
    if (existingToasts.length >= 3) {
        existingToasts[0].remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast-notification toast--${type}`;
    toast.textContent = message;

    const colors = {
        success: '#34C759',
        error: '#FF3B30',
        warning: '#FF9500',
        info: '#007AFF'
    };

    Object.assign(toast.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '12px 20px',
        borderRadius: '8px',
        backgroundColor: colors[type] || colors.info,
        color: 'white',
        fontSize: '14px',
        fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        zIndex: '10000',
        animation: 'slideInRight 0.3s ease',
        maxWidth: '300px',
        wordBreak: 'break-word'
    });

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

// Generate heatmap cells for a date range
window.generateHeatmap = function(containerId, dataMap, maxDays = 28) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';
    const today = new Date();

    for (let i = maxDays - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const value = dataMap[dateStr] || 0;

        const cell = document.createElement('div');
        cell.className = 'heatmap-cell';
        cell.title = dateStr;

        if (value > 0) {
            const intensity = Math.min(value / 10, 1);
            if (intensity >= 0.8) {
                cell.classList.add('heatmap-cell--green');
            } else if (intensity >= 0.5) {
                cell.classList.add('heatmap-cell--blue');
            } else if (intensity > 0) {
                cell.classList.add('heatmap-cell--yellow');
            }
        }

        container.appendChild(cell);
    }
};

// ============ TAB SWITCHING ============

function initTabSwitching() {
    const navItems = document.querySelectorAll('.nav-item');
    const tabContents = document.querySelectorAll('.tab-content');
    const pageTitle = document.getElementById('page-title');

    const tabTitles = {
        health: 'Health Dashboard',
        productivity: 'Productivity',
        insights: 'Insights & Trends',
        settings: 'Settings'
    };

    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const tab = this.dataset.tab;

            navItems.forEach(n => n.classList.remove('nav-item--active'));
            this.classList.add('nav-item--active');

            tabContents.forEach(t => t.classList.remove('tab-content--active'));
            const targetTab = document.getElementById(`tab-${tab}`);
            if (targetTab) {
                targetTab.classList.add('tab-content--active');
            }

            if (pageTitle && tabTitles[tab]) {
                pageTitle.textContent = tabTitles[tab];
            }

            // Trigger tab-specific initialization
            const initFn = window[`init${tab.charAt(0).toUpperCase() + tab.slice(1)}Tab`];
            if (typeof initFn === 'function') {
                initFn();
            }
        });
    });
}

// ============ GOALS FORM ============

function initGoalsForm() {
    const goalsForm = document.getElementById('goals-form');
    if (!goalsForm) return;

    goalsForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const formData = new FormData(goalsForm);
        const data = {};

        for (const [key, value] of formData.entries()) {
            data[key] = value ? parseInt(value) : undefined;
        }

        try {
            await apiFetch('/api/user/goals', {
                method: 'PUT',
                body: JSON.stringify(data)
            });
            showToast('Goals saved successfully!', 'success');
        } catch (error) {
            console.error('Error saving goals:', error);
            showToast('Failed to save goals. Please try again.', 'error');
        }
    });
}

// ============ THEME FUNCTIONS ============

function applyTheme(themeName) {
    document.body.className = document.body.className.replace(/theme-\S+/g, '');
    document.body.classList.add(`theme-${themeName}`);
}

function restoreTheme() {
    const savedTheme = localStorage.getItem('wellness-theme');
    if (savedTheme) {
        applyTheme(savedTheme);
    }
}

// ============ INITIALIZATION ============

document.addEventListener('DOMContentLoaded', function() {
    initTabSwitching();
    initGoalsForm();
    restoreTheme();

    // Add toast animation styles if not present
    if (!document.getElementById('toast-animations')) {
        const style = document.createElement('style');
        style.id = 'toast-animations';
        style.textContent = `
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOutRight {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
});
