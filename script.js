// Routine Tracker App - JavaScript Functionality
class RoutineTracker {
    constructor() {
        this.currentUser = null;
        this.users = this.loadUsers();
        this.routines = this.loadRoutines();
        this.completions = this.loadCompletions();
        this.encouragements = this.loadEncouragements();
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadInitialScreen();
    }

    setupEventListeners() {
        // Login screen events
        document.querySelectorAll('.user-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const userId = e.currentTarget.dataset.user;
                this.loginUser(userId);
            });
        });

        document.getElementById('setupBtn').addEventListener('click', () => {
            this.showSetupScreen();
        });

        // Setup screen events
        document.getElementById('saveNamesBtn').addEventListener('click', () => {
            this.saveUserNames();
        });

        document.getElementById('backToLoginBtn').addEventListener('click', () => {
            this.showLoginScreen();
        });

        // App navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.currentTarget.dataset.tab;
                this.switchTab(tab);
            });
        });

        document.getElementById('switchUserBtn').addEventListener('click', () => {
            this.showLoginScreen();
        });

        // Add routine modal
        document.getElementById('addRoutineBtn').addEventListener('click', () => {
            this.showAddRoutineModal();
        });

        document.getElementById('closeModalBtn').addEventListener('click', () => {
            this.hideAddRoutineModal();
        });

        document.getElementById('cancelRoutineBtn').addEventListener('click', () => {
            this.hideAddRoutineModal();
        });

        document.getElementById('saveRoutineBtn').addEventListener('click', () => {
            this.saveRoutine();
        });

        // Encouragement buttons
        document.querySelectorAll('.encourage-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const message = e.currentTarget.dataset.message;
                this.sendEncouragement(message);
            });
        });

        // Click outside modal to close
        document.getElementById('addRoutineModal').addEventListener('click', (e) => {
            if (e.target.id === 'addRoutineModal') {
                this.hideAddRoutineModal();
            }
        });
    }

    // Data Management
    loadUsers() {
        const defaultUsers = {
            partner1: { name: 'Partner 1', id: 'partner1' },
            partner2: { name: 'Partner 2', id: 'partner2' }
        };
        return JSON.parse(localStorage.getItem('routineTracker_users')) || defaultUsers;
    }

    saveUsers() {
        localStorage.setItem('routineTracker_users', JSON.stringify(this.users));
    }

    loadRoutines() {
        return JSON.parse(localStorage.getItem('routineTracker_routines')) || {};
    }

    saveRoutines() {
        localStorage.setItem('routineTracker_routines', JSON.stringify(this.routines));
    }

    loadCompletions() {
        return JSON.parse(localStorage.getItem('routineTracker_completions')) || {};
    }

    saveCompletions() {
        localStorage.setItem('routineTracker_completions', JSON.stringify(this.completions));
    }

    loadEncouragements() {
        return JSON.parse(localStorage.getItem('routineTracker_encouragements')) || {};
    }

    saveEncouragements() {
        localStorage.setItem('routineTracker_encouragements', JSON.stringify(this.encouragements));
    }

    // Screen Management
    loadInitialScreen() {
        if (Object.values(this.users).some(user => user.name !== 'Partner 1' && user.name !== 'Partner 2')) {
            this.showLoginScreen();
        } else {
            this.showSetupScreen();
        }
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }

    showLoginScreen() {
        this.currentUser = null;
        this.updateUserButtons();
        this.showScreen('loginScreen');
    }

    showSetupScreen() {
        // Pre-fill current names
        document.getElementById('partner1Name').value = this.users.partner1.name === 'Partner 1' ? '' : this.users.partner1.name;
        document.getElementById('partner2Name').value = this.users.partner2.name === 'Partner 2' ? '' : this.users.partner2.name;
        this.showScreen('setupScreen');
    }

    showAppScreen() {
        this.showScreen('appScreen');
        this.updateUserInfo();
        this.switchTab('dashboard');
    }

    updateUserButtons() {
        const buttons = document.querySelectorAll('.user-btn');
        buttons[0].querySelector('span').textContent = this.users.partner1.name;
        buttons[1].querySelector('span').textContent = this.users.partner2.name;
    }

    // User Management
    loginUser(userId) {
        this.currentUser = userId;
        this.showAppScreen();
    }

    saveUserNames() {
        const partner1Name = document.getElementById('partner1Name').value.trim();
        const partner2Name = document.getElementById('partner2Name').value.trim();

        if (!partner1Name || !partner2Name) {
            this.showNotification('Please enter both names', 'error');
            return;
        }

        this.users.partner1.name = partner1Name;
        this.users.partner2.name = partner2Name;
        this.saveUsers();
        
        this.showNotification('Names saved successfully!', 'success');
        this.showLoginScreen();
    }

    updateUserInfo() {
        if (this.currentUser) {
            const userName = this.users[this.currentUser].name;
            document.getElementById('currentUserName').textContent = `Welcome, ${userName}!`;
        }
    }

    // Tab Management
    switchTab(tabName) {
        // Update nav buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');

        // Load tab-specific content
        switch (tabName) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'my-routines':
                this.loadMyRoutines();
                break;
            case 'partner-view':
                this.loadPartnerView();
                break;
            case 'stats':
                this.loadStats();
                break;
        }
    }

    // Dashboard
    loadDashboard() {
        const today = this.getToday();
        const userRoutines = this.getUserRoutines(this.currentUser);
        const todayCompletions = this.getTodayCompletions(this.currentUser);
        
        // Calculate today's progress
        const totalTasks = userRoutines.length;
        const completedTasks = todayCompletions.length;
        const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        // Update progress circle
        this.updateProgressCircle('todayProgress', percentage);
        document.getElementById('todayPercentage').textContent = `${percentage}%`;
        document.getElementById('todayTasks').textContent = `${completedTasks} of ${totalTasks} tasks completed`;

        // Update quick stats
        this.updateQuickStats();

        // Update recent activities
        this.updateRecentActivities();
    }

    updateProgressCircle(elementId, percentage) {
        const circle = document.getElementById(elementId);
        const degrees = (percentage / 100) * 360;
        circle.style.background = `conic-gradient(#667eea ${degrees}deg, #e1e5e9 ${degrees}deg)`;
    }

    updateQuickStats() {
        const streak = this.getCurrentStreak(this.currentUser);
        const totalCompleted = this.getTotalCompleted(this.currentUser);
        const weekProgress = this.getWeekProgress(this.currentUser);

        document.getElementById('currentStreak').textContent = streak;
        document.getElementById('totalCompleted').textContent = totalCompleted;
        document.getElementById('weekProgress').textContent = `${weekProgress}%`;
    }

    updateRecentActivities() {
        const recentList = document.getElementById('recentList');
        const activities = this.getRecentActivities(this.currentUser);

        if (activities.length === 0) {
            recentList.innerHTML = '<p class="no-data">No recent activities</p>';
            return;
        }

        recentList.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon">
                    <i class="fas fa-check"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-title">${activity.routine}</div>
                    <div class="activity-time">${activity.time}</div>
                </div>
            </div>
        `).join('');
    }

    // Routines Management
    loadMyRoutines() {
        const routinesGrid = document.getElementById('routinesGrid');
        const userRoutines = this.getUserRoutines(this.currentUser);

        if (userRoutines.length === 0) {
            routinesGrid.innerHTML = `
                <div class="no-routines">
                    <i class="fas fa-clipboard-list"></i>
                    <p>No routines yet. Add your first routine to get started!</p>
                </div>
            `;
            return;
        }

        routinesGrid.innerHTML = userRoutines.map(routine => this.createRoutineCard(routine)).join('');
        this.attachRoutineEventListeners();
    }

    createRoutineCard(routine) {
        const today = this.getToday();
        const isCompleted = this.isRoutineCompletedToday(routine.id, this.currentUser);
        const streak = this.getRoutineStreak(routine.id, this.currentUser);
        
        return `
            <div class="routine-card" data-routine-id="${routine.id}">
                <div class="routine-header">
                    <div class="routine-info">
                        <h3>${routine.name}</h3>
                        <span class="routine-category">${this.getCategoryLabel(routine.category)}</span>
                    </div>
                    <div class="routine-actions">
                        <button class="action-btn complete-btn ${isCompleted ? 'completed' : ''}" 
                                data-action="toggle" data-routine-id="${routine.id}">
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="action-btn edit-btn" data-action="edit" data-routine-id="${routine.id}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete-btn" data-action="delete" data-routine-id="${routine.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                
                ${routine.description ? `<div class="routine-description">${routine.description}</div>` : ''}
                
                <div class="routine-time">
                    <i class="fas fa-clock"></i>
                    <span>${this.getTimeLabel(routine.time)}</span>
                </div>
                
                <div class="routine-streak">
                    <i class="fas fa-fire streak-icon"></i>
                    <span>${streak} day streak</span>
                </div>
            </div>
        `;
    }

    attachRoutineEventListeners() {
        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = e.currentTarget.dataset.action;
                const routineId = e.currentTarget.dataset.routineId;
                this.handleRoutineAction(action, routineId);
            });
        });
    }

    handleRoutineAction(action, routineId) {
        switch (action) {
            case 'toggle':
                this.toggleRoutineCompletion(routineId);
                break;
            case 'edit':
                this.editRoutine(routineId);
                break;
            case 'delete':
                this.deleteRoutine(routineId);
                break;
        }
    }

    toggleRoutineCompletion(routineId) {
        const today = this.getToday();
        const completionKey = `${this.currentUser}_${routineId}_${today}`;
        
        if (this.completions[completionKey]) {
            delete this.completions[completionKey];
            this.showNotification('Task marked as incomplete', 'info');
        } else {
            this.completions[completionKey] = {
                userId: this.currentUser,
                routineId: routineId,
                date: today,
                timestamp: new Date().toISOString()
            };
            this.showNotification('Great job! Task completed! 🎉', 'success');
        }
        
        this.saveCompletions();
        this.loadMyRoutines();
        
        // Refresh dashboard if it's the current tab
        const activeTab = document.querySelector('.nav-btn.active').dataset.tab;
        if (activeTab === 'dashboard') {
            this.loadDashboard();
        }
    }

    editRoutine(routineId) {
        const routine = this.getUserRoutines(this.currentUser).find(r => r.id === routineId);
        if (!routine) return;

        // Pre-fill the modal with routine data
        document.getElementById('routineName').value = routine.name;
        document.getElementById('routineDescription').value = routine.description || '';
        document.getElementById('routineCategory').value = routine.category;
        document.getElementById('routineTime').value = routine.time;

        // Change the save button to update mode
        const saveBtn = document.getElementById('saveRoutineBtn');
        saveBtn.textContent = 'Update Routine';
        saveBtn.dataset.editId = routineId;

        this.showAddRoutineModal();
    }

    deleteRoutine(routineId) {
        if (!confirm('Are you sure you want to delete this routine?')) return;

        if (!this.routines[this.currentUser]) this.routines[this.currentUser] = [];
        this.routines[this.currentUser] = this.routines[this.currentUser].filter(r => r.id !== routineId);
        
        // Also remove all completions for this routine
        Object.keys(this.completions).forEach(key => {
            if (key.includes(`_${routineId}_`)) {
                delete this.completions[key];
            }
        });

        this.saveRoutines();
        this.saveCompletions();
        this.showNotification('Routine deleted', 'info');
        this.loadMyRoutines();
    }

    // Add/Edit Routine Modal
    showAddRoutineModal() {
        document.getElementById('addRoutineModal').classList.add('active');
    }

    hideAddRoutineModal() {
        document.getElementById('addRoutineModal').classList.remove('active');
        
        // Reset form
        document.getElementById('routineName').value = '';
        document.getElementById('routineDescription').value = '';
        document.getElementById('routineCategory').value = 'health';
        document.getElementById('routineTime').value = 'morning';
        
        // Reset save button
        const saveBtn = document.getElementById('saveRoutineBtn');
        saveBtn.textContent = 'Save Routine';
        delete saveBtn.dataset.editId;
    }

    saveRoutine() {
        const name = document.getElementById('routineName').value.trim();
        const description = document.getElementById('routineDescription').value.trim();
        const category = document.getElementById('routineCategory').value;
        const time = document.getElementById('routineTime').value;

        if (!name) {
            this.showNotification('Please enter a routine name', 'error');
            return;
        }

        const saveBtn = document.getElementById('saveRoutineBtn');
        const isEdit = saveBtn.dataset.editId;

        if (!this.routines[this.currentUser]) {
            this.routines[this.currentUser] = [];
        }

        if (isEdit) {
            // Update existing routine
            const routineIndex = this.routines[this.currentUser].findIndex(r => r.id === isEdit);
            if (routineIndex !== -1) {
                this.routines[this.currentUser][routineIndex] = {
                    ...this.routines[this.currentUser][routineIndex],
                    name,
                    description,
                    category,
                    time
                };
            }
            this.showNotification('Routine updated successfully!', 'success');
        } else {
            // Create new routine
            const routine = {
                id: this.generateId(),
                name,
                description,
                category,
                time,
                userId: this.currentUser,
                createdAt: new Date().toISOString()
            };
            
            this.routines[this.currentUser].push(routine);
            this.showNotification('Routine added successfully!', 'success');
        }

        this.saveRoutines();
        this.hideAddRoutineModal();
        this.loadMyRoutines();
    }

    // Partner View
    loadPartnerView() {
        const partnerId = this.currentUser === 'partner1' ? 'partner2' : 'partner1';
        const partnerName = this.users[partnerId].name;
        
        document.getElementById('partnerViewTitle').textContent = `${partnerName}'s Progress`;
        
        // Load partner's progress
        const today = this.getToday();
        const partnerRoutines = this.getUserRoutines(partnerId);
        const partnerCompletions = this.getTodayCompletions(partnerId);
        
        const totalTasks = partnerRoutines.length;
        const completedTasks = partnerCompletions.length;
        const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        // Update partner progress
        this.updateProgressCircle('partnerProgress', percentage);
        document.getElementById('partnerPercentage').textContent = `${percentage}%`;
        document.getElementById('partnerTasks').textContent = `${completedTasks} of ${totalTasks} tasks completed today`;

        // Update partner stats
        const partnerStreak = this.getCurrentStreak(partnerId);
        const partnerWeekProgress = this.getWeekProgress(partnerId);
        
        document.getElementById('partnerStreak').textContent = partnerStreak;
        document.getElementById('partnerWeekProgress').textContent = `${partnerWeekProgress}%`;

        // Load partner's routines
        this.loadPartnerRoutines(partnerId);
    }

    loadPartnerRoutines(partnerId) {
        const routinesList = document.getElementById('partnerRoutinesList');
        const partnerRoutines = this.getUserRoutines(partnerId);

        if (partnerRoutines.length === 0) {
            routinesList.innerHTML = '<p class="no-data">No routines to display</p>';
            return;
        }

        routinesList.innerHTML = partnerRoutines.map(routine => {
            const isCompleted = this.isRoutineCompletedToday(routine.id, partnerId);
            return `
                <div class="partner-routine-item">
                    <div class="partner-routine-status ${isCompleted ? 'completed' : 'pending'}">
                        ${isCompleted ? '<i class="fas fa-check"></i>' : '<i class="fas fa-clock"></i>'}
                    </div>
                    <div class="partner-routine-name">${routine.name}</div>
                </div>
            `;
        }).join('');
    }

    sendEncouragement(message) {
        const partnerId = this.currentUser === 'partner1' ? 'partner2' : 'partner1';
        const senderName = this.users[this.currentUser].name;
        
        const encouragement = {
            id: this.generateId(),
            from: this.currentUser,
            to: partnerId,
            message: message,
            senderName: senderName,
            timestamp: new Date().toISOString()
        };

        if (!this.encouragements[partnerId]) {
            this.encouragements[partnerId] = [];
        }
        
        this.encouragements[partnerId].push(encouragement);
        this.saveEncouragements();
        
        this.showNotification(`Encouragement sent to ${this.users[partnerId].name}! 💕`, 'success');
    }

    // Statistics
    loadStats() {
        const partnerId = this.currentUser === 'partner1' ? 'partner2' : 'partner1';
        
        // Update comparison labels
        document.getElementById('yourNameLabel').textContent = this.users[this.currentUser].name;
        document.getElementById('partnerNameLabel').textContent = this.users[partnerId].name;

        // Calculate progress for both users
        const yourProgress = this.getWeekProgress(this.currentUser);
        const partnerProgress = this.getWeekProgress(partnerId);

        // Update progress bars
        document.getElementById('yourProgressBar').style.width = `${yourProgress}%`;
        document.getElementById('partnerProgressBar').style.width = `${partnerProgress}%`;
        document.getElementById('yourProgressPercent').textContent = `${yourProgress}%`;
        document.getElementById('partnerProgressPercent').textContent = `${partnerProgress}%`;

        // Load weekly chart
        this.loadWeeklyChart();

        // Update achievements
        this.updateAchievements();
    }

    loadWeeklyChart() {
        const weekChart = document.getElementById('weekChart');
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const weekData = this.getWeekData(this.currentUser);

        weekChart.innerHTML = days.map((day, index) => {
            const progress = weekData[index] || 0;
            return `
                <div class="day-bar">
                    <div class="day-label">${day}</div>
                    <div class="day-progress">
                        <div class="day-fill" style="height: ${progress}%"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    updateAchievements() {
        const streak = this.getCurrentStreak(this.currentUser);
        const totalCompleted = this.getTotalCompleted(this.currentUser);
        const weekProgress = this.getWeekProgress(this.currentUser);

        // Update achievement badges
        const streak3 = document.getElementById('streak3');
        const streak7 = document.getElementById('streak7');
        const perfect = document.getElementById('perfect');
        const consistent = document.getElementById('consistent');

        // 3 day streak
        if (streak >= 3) {
            streak3.classList.add('earned');
        } else {
            streak3.classList.remove('earned');
        }

        // 7 day streak
        if (streak >= 7) {
            streak7.classList.add('earned');
        } else {
            streak7.classList.remove('earned');
        }

        // Perfect day (100% completion today)
        const todayProgress = this.getTodayProgress(this.currentUser);
        if (todayProgress === 100) {
            perfect.classList.add('earned');
        } else {
            perfect.classList.remove('earned');
        }

        // Consistent (>= 80% this week)
        if (weekProgress >= 80) {
            consistent.classList.add('earned');
        } else {
            consistent.classList.remove('earned');
        }
    }

    // Helper Functions
    getUserRoutines(userId) {
        return this.routines[userId] || [];
    }

    getTodayCompletions(userId) {
        const today = this.getToday();
        return Object.values(this.completions).filter(completion => 
            completion.userId === userId && completion.date === today
        );
    }

    isRoutineCompletedToday(routineId, userId) {
        const today = this.getToday();
        const completionKey = `${userId}_${routineId}_${today}`;
        return !!this.completions[completionKey];
    }

    getCurrentStreak(userId) {
        const userRoutines = this.getUserRoutines(userId);
        if (userRoutines.length === 0) return 0;

        let streak = 0;
        let currentDate = new Date();
        
        while (true) {
            const dateStr = this.formatDate(currentDate);
            const dayCompletions = Object.values(this.completions).filter(completion => 
                completion.userId === userId && completion.date === dateStr
            );
            
            const dayProgress = userRoutines.length > 0 ? (dayCompletions.length / userRoutines.length) * 100 : 0;
            
            if (dayProgress >= 100) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else {
                break;
            }
        }
        
        return streak;
    }

    getTotalCompleted(userId) {
        return Object.values(this.completions).filter(completion => 
            completion.userId === userId
        ).length;
    }

    getWeekProgress(userId) {
        const weekData = this.getWeekData(userId);
        const avgProgress = weekData.reduce((sum, day) => sum + day, 0) / 7;
        return Math.round(avgProgress);
    }

    getTodayProgress(userId) {
        const userRoutines = this.getUserRoutines(userId);
        const todayCompletions = this.getTodayCompletions(userId);
        return userRoutines.length > 0 ? Math.round((todayCompletions.length / userRoutines.length) * 100) : 0;
    }

    getWeekData(userId) {
        const weekData = [];
        const today = new Date();
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = this.formatDate(date);
            
            const userRoutines = this.getUserRoutines(userId);
            const dayCompletions = Object.values(this.completions).filter(completion => 
                completion.userId === userId && completion.date === dateStr
            );
            
            const progress = userRoutines.length > 0 ? (dayCompletions.length / userRoutines.length) * 100 : 0;
            weekData.push(Math.round(progress));
        }
        
        return weekData;
    }

    getRoutineStreak(routineId, userId) {
        let streak = 0;
        let currentDate = new Date();
        
        while (true) {
            const dateStr = this.formatDate(currentDate);
            const completionKey = `${userId}_${routineId}_${dateStr}`;
            
            if (this.completions[completionKey]) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else {
                break;
            }
        }
        
        return streak;
    }

    getRecentActivities(userId) {
        const recent = Object.values(this.completions)
            .filter(completion => completion.userId === userId)
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 5);

        return recent.map(completion => {
            const routine = this.getUserRoutines(userId).find(r => r.id === completion.routineId);
            return {
                routine: routine ? routine.name : 'Unknown Routine',
                time: this.formatTime(completion.timestamp)
            };
        });
    }

    getToday() {
        return this.formatDate(new Date());
    }

    formatDate(date) {
        return date.toISOString().split('T')[0];
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} minutes ago`;
        if (diffHours < 24) return `${diffHours} hours ago`;
        if (diffDays === 1) return 'Yesterday';
        return `${diffDays} days ago`;
    }

    getCategoryLabel(category) {
        const labels = {
            health: 'Health & Fitness',
            productivity: 'Productivity',
            personal: 'Personal Care',
            learning: 'Learning',
            relationship: 'Relationship',
            other: 'Other'
        };
        return labels[category] || 'Other';
    }

    getTimeLabel(time) {
        const labels = {
            morning: 'Morning',
            afternoon: 'Afternoon',
            evening: 'Evening',
            anytime: 'Anytime'
        };
        return labels[time] || 'Anytime';
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Notifications
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            info: 'fas fa-info-circle'
        };

        notification.innerHTML = `
            <div class="notification-icon">
                <i class="${icons[type]}"></i>
            </div>
            <div class="notification-content">
                <div class="notification-message">${message}</div>
            </div>
        `;

        document.getElementById('notifications').appendChild(notification);

        // Show notification
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        // Hide notification after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new RoutineTracker();
});

// Add some sample data for demo purposes
function addSampleData() {
    const routineTracker = new RoutineTracker();
    
    // Sample routines for both users
    const sampleRoutines = {
        partner1: [
            {
                id: 'routine1',
                name: 'Morning Exercise',
                description: '30 minutes of cardio or strength training',
                category: 'health',
                time: 'morning',
                userId: 'partner1',
                createdAt: new Date().toISOString()
            },
            {
                id: 'routine2',
                name: 'Read for 20 minutes',
                description: 'Read a book or educational material',
                category: 'learning',
                time: 'evening',
                userId: 'partner1',
                createdAt: new Date().toISOString()
            }
        ],
        partner2: [
            {
                id: 'routine3',
                name: 'Meditation',
                description: '10 minutes of mindfulness meditation',
                category: 'personal',
                time: 'morning',
                userId: 'partner2',
                createdAt: new Date().toISOString()
            },
            {
                id: 'routine4',
                name: 'Journal Writing',
                description: 'Write about daily experiences and goals',
                category: 'personal',
                time: 'evening',
                userId: 'partner2',
                createdAt: new Date().toISOString()
            }
        ]
    };

    localStorage.setItem('routineTracker_routines', JSON.stringify(sampleRoutines));
}

// Uncomment the line below to add sample data for testing
// addSampleData();
