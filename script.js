// ========================================
// GROW DAILY - MAIN APPLICATION
// ========================================

class GrowDaily {
    constructor() {
        this.habits = this.loadHabits();
        this.currentFilter = 'all';
        this.editingId = null;
        this.streakData = this.loadStreakData();
        this.quotes = [
            { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
            { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
            { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
            { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
            { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
            { text: "Everything you've ever wanted is on the other side of fear.", author: "George Addair" },
            { text: "Believe in yourself. You are braver than you think, more talented than you know, and capable of more than you imagine.", author: "Roy T. Bennett" },
            { text: "I learned that courage was not the absence of fear, but the triumph over it.", author: "Nelson Mandela" },
            { text: "The only impossible journey is the one you never begin.", author: "Tony Robbins" },
            { text: "Your limitation—it's only your imagination.", author: "Unknown" },
            { text: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
            { text: "Great things never come from comfort zones.", author: "Unknown" },
            { text: "Dream it. Wish it. Do it.", author: "Unknown" },
            { text: "Success doesn't just find you. You have to go out and get it.", author: "Unknown" },
            { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown" },
            { text: "Dream bigger. Do bigger.", author: "Unknown" },
            { text: "Don't stop when you're tired. Stop when you're done.", author: "Unknown" },
            { text: "Wake up with determination. Go to bed with satisfaction.", author: "Unknown" },
            { text: "Do something today that your future self will thank you for.", author: "Sean Patrick Flanery" },
            { text: "Little things make big days.", author: "Unknown" }
        ];
        
        this.init();
    }

    // ========================================
    // INITIALIZATION
    // ========================================

    init() {
        this.setupEventListeners();
        this.renderHabits();
        this.updateProgress();
        this.displayGreeting();
        this.displayQuote();
        this.updateStreak();
        this.checkDarkMode();
    }

    setupEventListeners() {
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

        // Quote actions
        document.getElementById('newQuoteBtn').addEventListener('click', () => this.displayQuote());
        document.getElementById('copyQuoteBtn').addEventListener('click', () => this.copyQuote());

        // Add habit
        document.getElementById('addHabitBtn').addEventListener('click', () => this.openModal());

        // Modal actions
        document.getElementById('modalClose').addEventListener('click', () => this.closeModal());
        document.getElementById('cancelBtn').addEventListener('click', () => this.closeModal());
        document.getElementById('habitForm').addEventListener('submit', (e) => this.saveHabit(e));

        // Close modal on outside click
        document.getElementById('habitModal').addEventListener('click', (e) => {
            if (e.target.id === 'habitModal') this.closeModal();
        });

        // Category filter
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.filterHabits(e.target.dataset.category));
        });

        // Keyboard shortcut for adding habit (Ctrl/Cmd + N)
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                this.openModal();
            }
        });
    }

    // ========================================
    // THEME MANAGEMENT
    // ========================================

    toggleTheme() {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('darkMode', isDark);
        
        const icon = document.querySelector('.theme-icon');
        icon.textContent = isDark ? '☀️' : '🌙';
    }

    checkDarkMode() {
        const isDark = localStorage.getItem('darkMode') === 'true';
        if (isDark) {
            document.body.classList.add('dark-mode');
            document.querySelector('.theme-icon').textContent = '☀️';
        }
    }

    // ========================================
    // GREETING
    // ========================================

    displayGreeting() {
        const hour = new Date().getHours();
        let greeting = '';
        
        if (hour < 12) greeting = 'Good morning! Let\'s grow today 🌟';
        else if (hour < 17) greeting = 'Good afternoon! Keep pushing forward 💪';
        else greeting = 'Good evening! Finish strong today 🌙';
        
        document.getElementById('greeting').textContent = greeting;
    }

    // ========================================
    // QUOTE MANAGEMENT
    // ========================================

    displayQuote() {
        const randomQuote = this.quotes[Math.floor(Math.random() * this.quotes.length)];
        document.getElementById('quoteText').textContent = `"${randomQuote.text}"`;
        document.getElementById('quoteAuthor').textContent = `— ${randomQuote.author}`;
    }

    copyQuote() {
        const quoteText = document.getElementById('quoteText').textContent;
        const quoteAuthor = document.getElementById('quoteAuthor').textContent;
        const fullQuote = `${quoteText}\n${quoteAuthor}`;
        
        navigator.clipboard.writeText(fullQuote).then(() => {
            this.showToast('Quote copied to clipboard! 📋', 2000);
        });
    }

    // ========================================
    // HABIT MANAGEMENT
    // ========================================

    loadHabits() {
        const habits = localStorage.getItem('growDailyHabits');
        return habits ? JSON.parse(habits) : [];
    }

    saveHabitsToStorage() {
        localStorage.setItem('growDailyHabits', JSON.stringify(this.habits));
    }

    openModal(habitId = null) {
        const modal = document.getElementById('habitModal');
        const form = document.getElementById('habitForm');
        const title = document.getElementById('modalTitle');
        const saveBtn = document.getElementById('saveBtnText');
        
        form.reset();
        this.editingId = habitId;
        
        if (habitId) {
            const habit = this.habits.find(h => h.id === habitId);
            if (habit) {
                document.getElementById('habitName').value = habit.name;
                document.getElementById('habitCategory').value = habit.category;
                title.textContent = 'Edit Habit';
                saveBtn.textContent = 'Update Habit';
            }
        } else {
            title.textContent = 'Add New Habit';
            saveBtn.textContent = 'Add Habit';
        }
        
        modal.classList.add('show');
        document.getElementById('habitName').focus();
    }

    closeModal() {
        document.getElementById('habitModal').classList.remove('show');
        this.editingId = null;
    }

    saveHabit(e) {
        e.preventDefault();
        
        const name = document.getElementById('habitName').value.trim();
        const category = document.getElementById('habitCategory').value;
        
        if (!name || !category) return;
        
        if (this.editingId) {
            // Update existing habit
            const index = this.habits.findIndex(h => h.id === this.editingId);
            if (index !== -1) {
                this.habits[index].name = name;
                this.habits[index].category = category;
            }
        } else {
            // Add new habit
            const newHabit = {
                id: Date.now(),
                name,
                category,
                completed: false,
                createdAt: new Date().toISOString()
            };
            this.habits.push(newHabit);
        }
        
        this.saveHabitsToStorage();
        this.renderHabits();
        this.updateProgress();
        this.closeModal();
    }

    deleteHabit(id) {
        if (confirm('Are you sure you want to delete this habit?')) {
            this.habits = this.habits.filter(h => h.id !== id);
            this.saveHabitsToStorage();
            this.renderHabits();
            this.updateProgress();
        }
    }

    toggleHabit(id) {
        const habit = this.habits.find(h => h.id === id);
        if (habit) {
            habit.completed = !habit.completed;
            this.saveHabitsToStorage();
            this.renderHabits();
            this.updateProgress();
            
            // Check if all habits are completed
            if (this.habits.length > 0 && this.habits.every(h => h.completed)) {
                this.celebrate();
            }
        }
    }

    // ========================================
    // RENDERING
    // ========================================

    renderHabits() {
        const habitsList = document.getElementById('habitsList');
        const emptyState = document.getElementById('emptyState');
        
        let filteredHabits = this.habits;
        if (this.currentFilter !== 'all') {
            filteredHabits = this.habits.filter(h => h.category === this.currentFilter);
        }
        
        if (filteredHabits.length === 0) {
            habitsList.innerHTML = '';
            emptyState.classList.add('show');
            return;
        }
        
        emptyState.classList.remove('show');
        
        habitsList.innerHTML = filteredHabits.map(habit => `
            <div class="habit-item ${habit.completed ? 'completed' : ''}" data-id="${habit.id}">
                <div class="habit-info">
                    <input 
                        type="checkbox" 
                        class="habit-checkbox" 
                        ${habit.completed ? 'checked' : ''}
                        onchange="app.toggleHabit(${habit.id})"
                    >
                    <div class="habit-details">
                        <h3>${this.escapeHtml(habit.name)}</h3>
                        <span class="habit-category">${this.getCategoryIcon(habit.category)} ${habit.category}</span>
                    </div>
                </div>
                <div class="habit-actions">
                    <button class="habit-btn edit" onclick="app.openModal(${habit.id})" title="Edit habit">
                        <span>✏️</span> Edit
                    </button>
                    <button class="habit-btn delete" onclick="app.deleteHabit(${habit.id})" title="Delete habit">
                        <span>🗑️</span> Delete
                    </button>
                </div>
            </div>
        `).join('');
    }

    filterHabits(category) {
        this.currentFilter = category;
        
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });
        
        this.renderHabits();
    }

    // ========================================
    // PROGRESS TRACKING
    // ========================================

    updateProgress() {
        const total = this.habits.length;
        const completed = this.habits.filter(h => h.completed).length;
        const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
        
        document.getElementById('progressPercentage').textContent = `${percentage}%`;
        document.getElementById('progressBar').style.width = `${percentage}%`;
        document.getElementById('completedCount').textContent = completed;
        document.getElementById('totalCount').textContent = total;
    }

    // ========================================
    // STREAK TRACKING
    // ========================================

    loadStreakData() {
        const data = localStorage.getItem('growDailyStreak');
        return data ? JSON.parse(data) : { count: 0, lastDate: null };
    }

    saveStreakData() {
        localStorage.setItem('growDailyStreak', JSON.stringify(this.streakData));
    }

    updateStreak() {
        const today = new Date().toDateString();
        const lastDate = this.streakData.lastDate;
        
        // Check if all habits are completed
        const allCompleted = this.habits.length > 0 && this.habits.every(h => h.completed);
        
        if (allCompleted && lastDate !== today) {
            // Check if yesterday was completed
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastDate === yesterday.toDateString()) {
                this.streakData.count++;
            } else if (lastDate === null || lastDate === today) {
                this.streakData.count = 1;
            } else {
                this.streakData.count = 1; // Reset streak
            }
            
            this.streakData.lastDate = today;
            this.saveStreakData();
        }
        
        document.getElementById('streakCount').textContent = this.streakData.count;
    }

    // ========================================
    // CELEBRATION
    // ========================================

    celebrate() {
        // Confetti animation
        const duration = 3000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 3000 };

        function randomInRange(min, max) {
            return Math.random() * (max - min) + min;
        }

        const interval = setInterval(() => {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);

            confetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
            });
            confetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
            });
        }, 250);

        // Show celebration toast
        this.showToast('🎉 Amazing! All tasks completed! You\'re crushing it!', 4000);
        
        // Update streak
        this.updateStreak();
    }

    showToast(message, duration = 3000) {
        const toast = document.getElementById('celebrationToast');
        const toastMessage = toast.querySelector('.toast-message');
        
        toastMessage.textContent = message;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, duration);
    }

    // ========================================
    // UTILITIES
    // ========================================

    getCategoryIcon(category) {
        const icons = {
            'Study': '📚',
            'Gym': '💪',
            'Walk': '🚶',
            'Meditation': '🧘'
        };
        return icons[category] || '✨';
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
}

// ========================================
// INITIALIZE APP
// ========================================

let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new GrowDaily();
});

// Service Worker Registration (Optional - for PWA)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => console.log('SW registered'))
            .catch(err => console.log('SW registration failed'));
    });
}