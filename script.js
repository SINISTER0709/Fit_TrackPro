
// Data Storage
const todayIndex = new Date().getDay(); // 0 = Sun ... 6 = Sat

let activities = [
    { id: 1, name: 'Running',  duration: 30, calories: 200, time: '07:00', period: 'Morning',  icon: '🏃', steps: 3500, dayIndex: todayIndex },
    { id: 2, name: 'Cycling',  duration: 45, calories: 350, time: '06:00', period: 'Morning',  icon: '🚴',              dayIndex: todayIndex },
    { id: 3, name: 'Swimming', duration: 60, calories: 450, time: '19:00', period: 'Evening',  icon: '🏊',              dayIndex: todayIndex },
    { id: 4, name: 'Yoga',     duration: 45, calories: 180, time: '14:30', period: 'Afternoon',icon: '🧘',              dayIndex: todayIndex }
];


let meals = {
    breakfast: [
        { name: 'Oatmeal', calories: 150, caloriesPerServing: 150, servings: 1, image: '🥣' },
        { name: 'Banana', calories: 105, caloriesPerServing: 105, servings: 1, image: '🍌' }
    ],
    lunch: [
        { name: 'Grilled Chicken', calories: 300, caloriesPerServing: 300, servings: 1, image: '🍗' },
        { name: 'Brown Rice', calories: 250, caloriesPerServing: 250, servings: 1, image: '🍚' }
    ],
    dinner: [
        { name: 'Salmon', calories: 350, caloriesPerServing: 350, servings: 1, image: '🐟' },
        { name: 'Broccoli', calories: 55, caloriesPerServing: 55, servings: 1, image: '🥦' }
    ]
};

const availableMeals = [
    { name: 'Oatmeal', caloriesPerServing: 150, image: '🥣' },
    { name: 'Banana', caloriesPerServing: 105, image: '🍌' },
    { name: 'Eggs', caloriesPerServing: 140, image: '🥚' },
    { name: 'Avocado Toast', caloriesPerServing: 250, image: '🥑' },
    { name: 'Greek Yogurt', caloriesPerServing: 120, image: '🥛' },
    { name: 'Grilled Chicken', caloriesPerServing: 300, image: '🍗' },
    { name: 'Brown Rice', caloriesPerServing: 250, image: '🍚' },
    { name: 'Salmon', caloriesPerServing: 350, image: '🐟' },
    { name: 'Quinoa', caloriesPerServing: 220, image: '🌾' },
    { name: 'Broccoli', caloriesPerServing: 55, image: '🥦' },
    { name: 'Sweet Potato', caloriesPerServing: 180, image: '🍠' },
    { name: 'Salad', caloriesPerServing: 80, image: '🥗' },
    { name: 'Apple', caloriesPerServing: 95, image: '🍎' },
    { name: 'Almonds', caloriesPerServing: 160, image: '🥜' },
    { name: 'Turkey Breast', caloriesPerServing: 120, image: '🦃' }
];

const activityIcons = {
    'Running': '🏃',
    'Cycling': '🚴',
    'Swimming': '🏊',
    'Yoga': '🧘',
    'Walking': '🚶',
    'Gym Workout': '🏋️',
    'Dancing': '💃',
    'Basketball': '🏀',
    'Football': '⚽',
    'Tennis': '🎾',
    'Badminton': '🏸'
};

const dailyTips = [
    "Drink more water today! 💧",
    "A 5-minute walk can boost your mood! 🚶",
    "Try to hit your 10k steps target! 👣",
    "Stretch for 10 minutes to stay flexible! 🧘",
    "Take the stairs instead of the elevator! 🏃",
    "Stay consistent with your workouts! 💪",
    "Get 7-8 hours of quality sleep tonight! 😴",
    "Add more vegetables to your meals! 🥗",
    "Deep breathing reduces stress instantly! 🧘",
    "Celebrate small fitness victories! 🎉"
];

let currentFilter = 'All';
let currentMealType = '';
let editingActivityId = null;
let editingMealType = '';
let editingMealIndex = -1;
let editModes = { breakfast: false, lunch: false, dinner: false };
let stepsGoal = 10000;
let waterIntake = 0;
let recentActivitiesExpanded = false;

// Theme Toggle
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const themeBtn = document.querySelector('.theme-toggle');
    themeBtn.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
    localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
}

// Load saved theme
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
    document.querySelector('.theme-toggle').textContent = '☀️';
}

// Water Management
function addWater(amount) {
    waterIntake = Math.min(waterIntake + amount, 4);
    updateWaterDisplay();
    checkAchievements();
}

function resetWater() {
    waterIntake = 0;
    updateWaterDisplay();
}

function updateWaterDisplay() {
    const percentage = (waterIntake / 4) * 100;
    document.getElementById('water-bar').style.height = percentage + '%';
    document.getElementById('water-num').textContent = waterIntake.toFixed(1);
}

// Steps Goal
function setStepsGoal() {
    const input = document.getElementById('goal-input');
    const goal = parseInt(input.value);
    if (goal && goal >= 1000) {
        stepsGoal = goal;
        document.getElementById('steps-goal').textContent = stepsGoal;
        updateDashboardStats();
        input.value = '';
    }
}

// Update Dashboard Stats
function updateDashboardStats() {
    const totalSteps = activities.reduce((sum, a) => sum + (a.steps || 0), 0);
    const totalCalories = activities.reduce((sum, a) => sum + a.calories, 0);
    
    // Animate steps circle
    const stepsPercentage = Math.min((totalSteps / stepsGoal) * 100, 100);
    const circumference = 440;
    const offset = circumference - (stepsPercentage / 100) * circumference;
    
    const circle = document.getElementById('steps-circle');
    circle.style.strokeDashoffset = offset;
    
    // Animate number count
    animateNumber('steps-num', totalSteps);
    animateNumber('calories-num', totalCalories);
    
    checkAchievements();
}

// Animate Number Counter
function animateNumber(id, target) {
    const element = document.getElementById(id);
    const start = parseInt(element.textContent) || 0;
    const duration = 1000;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const current = Math.floor(start + (target - start) * progress);
        element.textContent = current;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// Check Achievements
function checkAchievements() {
    const totalSteps = activities.reduce((sum, a) => sum + (a.steps || 0), 0);
    const totalCalories = activities.reduce((sum, a) => sum + a.calories, 0);
    
    // First Activity
    if (activities.length > 0) {
        document.getElementById('achievement-first').classList.add('unlocked');
    }
    
    // 500+ Calories
    if (totalCalories >= 500) {
        document.getElementById('achievement-calories').classList.add('unlocked');
    }
    
    // Hydration Hero (3L)
    if (waterIntake >= 3) {
        document.getElementById('achievement-hydration').classList.add('unlocked');
    }
    
    // 10,000 Steps
    if (totalSteps >= 10000) {
        document.getElementById('achievement-steps').classList.add('unlocked');
    }
}

// Daily Tip Rotation
function rotateDailyTip() {
    const tipElement = document.getElementById('daily-tip');
    const randomTip = dailyTips[Math.floor(Math.random() * dailyTips.length)];
    tipElement.textContent = randomTip;
}

// Weather Update
function updateWeather() {
    const weatherConditions = [
        { icon: '☀️', temp: 28, desc: 'Sunny' },
        { icon: '⛅', temp: 24, desc: 'Partly Cloudy' },
        { icon: '☁️', temp: 20, desc: 'Cloudy' },
        { icon: '🌧️', temp: 18, desc: 'Rainy' },
        { icon: '⛈️', temp: 22, desc: 'Thunderstorm' }
    ];
    
    const weather = weatherConditions[Math.floor(Math.random() * weatherConditions.length)];
    document.getElementById('weather-icon').textContent = weather.icon;
    document.getElementById('weather-temp').textContent = weather.temp + '°C';
    document.getElementById('weather-desc').textContent = weather.desc;
}

// Recent Activities
function renderRecentActivities() {
    const container = document.getElementById('recent-activities-list');
    const limit = recentActivitiesExpanded ? activities.length : 5;
    const recentActivities = activities.slice(0, limit);
    
    container.innerHTML = '';
    
    if (recentActivities.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 40px;">No activities yet. Start logging your activities!</p>';
        return;
    }
    
    recentActivities.forEach(activity => {
        const item = document.createElement('div');
        item.className = 'recent-activity-item';
        
        const stepsDisplay = activity.steps ? ` • ${activity.steps} steps` : '';
        
        item.innerHTML = `
            <div class="activity-item-icon">${activity.icon}</div>
            <div class="activity-item-info">
                <div class="activity-item-name">${activity.name}</div>
                <div class="activity-item-details">${activity.duration} min • ${activity.calories} cal${stepsDisplay} • ${formatTime12Hour(activity.time)}</div>
            </div>
        `;
        container.appendChild(item);
    });
    
    const seeMoreBtn = document.getElementById('see-more-btn');
    if (activities.length <= 5) {
        seeMoreBtn.style.display = 'none';
    } else {
        seeMoreBtn.style.display = 'block';
        seeMoreBtn.textContent = recentActivitiesExpanded ? 'See Less' : 'See More';
    }
}

function toggleRecentActivities() {
    recentActivitiesExpanded = !recentActivitiesExpanded;
    const container = document.getElementById('recent-activities-list');
    container.classList.toggle('collapsed');
    renderRecentActivities();
}

// Determine time period based on hour
function getTimePeriod(timeString) {
    const hour = parseInt(timeString.split(':')[0]);
    
    if (hour >= 5 && hour < 12) {
        return 'Morning';
    } else if (hour >= 12 && hour < 17) {
        return 'Afternoon';
    } else {
        return 'Evening';
    }
}

// Format time to 12-hour format
function formatTime12Hour(time24) {
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
}

// Clock Update
function updateClock() {
    const now = new Date();
    const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    document.querySelectorAll('.clock').forEach(clock => clock.textContent = time);
}
setInterval(updateClock, 1000);
updateClock();

// Navigation
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function() {
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        
        this.classList.add('active');
        const page = this.getAttribute('data-page');
        document.getElementById(page).classList.add('active');
        
        // Trigger animations when switching to dashboard
        if (page === 'dashboard') {
            setTimeout(() => {
                updateDashboardStats();
                const waterBar = document.getElementById('water-bar');
                waterBar.style.animation = 'fillWater 1s ease-out';
            }, 100);
        }
        
        // Trigger animations when switching to insights
        if (page === 'insights') {
            setTimeout(() => {
                renderCharts();
            }, 100);
        }
    });
});

// Filter Buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentFilter = this.getAttribute('data-filter');
        renderActivities();
    });
});

// Render Activities
function renderActivities() {
    let filtered;
    if (currentFilter === 'All') {
        filtered = activities;
    } else {
        filtered = activities.filter(a => a.period === currentFilter);
    }
    
    const container = document.getElementById('activity-list');
    container.innerHTML = '';

    if (filtered.length === 0) {
        container.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: var(--text-secondary); padding: 40px;">No activities found for this period.</p>';
        return;
    }

    filtered.forEach((activity) => {
        const card = document.createElement('div');
        card.className = 'activity-card';
        
        const stepsDisplay = activity.steps ? `<p>Steps: ${activity.steps}</p>` : '';
        
        card.innerHTML = `
            <div class="activity-card-content">
                <h4>${activity.name}</h4>
                <p>${activity.duration} min • ${activity.calories} cal</p>
                ${stepsDisplay}
                <p>${formatTime12Hour(activity.time)}</p>
            </div>
            <div class="activity-card-right">
                <div class="activity-image">${activity.icon}</div>
                <div class="activity-actions">
                    <button class="edit-btn" onclick="openEditActivity(${activity.id})">Edit</button>
                    <button class="delete-btn-small" onclick="deleteActivity(${activity.id})">Delete</button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// Update activity icon in form and show/hide steps field
function updateActivityIcon() {
    const select = document.getElementById('activity-select');
    const icon = document.getElementById('selected-activity-icon');
    const stepsGroup = document.getElementById('steps-group');
    const selectedOption = select.options[select.selectedIndex];
    
    if (selectedOption.value) {
        icon.textContent = selectedOption.getAttribute('data-icon');
        
        // Show steps field for Walking or Running
        if (selectedOption.value === 'Walking' || selectedOption.value === 'Running') {
            stepsGroup.style.display = 'block';
        } else {
            stepsGroup.style.display = 'none';
            document.getElementById('activity-steps').value = '';
        }
    }
}

// Auto-close time picker
document.addEventListener('DOMContentLoaded', function() {
    const timeInputs = document.querySelectorAll('input[type="time"]');
    timeInputs.forEach(input => {
        input.addEventListener('change', function() {
            this.blur();
        });
    });
});

// Add Activity with validation
// Add Activity with validation
function addActivity(event) {
    event.preventDefault();
    
    const activityName = document.getElementById('activity-select').value;
    const duration = document.getElementById('activity-duration').value;
    const calories = document.getElementById('activity-calories').value;
    const time = document.getElementById('activity-time').value;
    const steps = document.getElementById('activity-steps').value;

    // Validation ...
    if (!activityName) {
        alert('Please select an activity');
        return;
    }
    if (!duration || duration <= 0) {
        alert('Please enter a valid duration (greater than 0)');
        return;
    }
    if (!calories || calories <= 0) {
        alert('Please enter valid calories (greater than 0)');
        return;
    }
    if (!time) {
        alert('Please select a time');
        return;
    }

    const period = getTimePeriod(time);
    const todayIndex = new Date().getDay();  // <— NEW

    const newActivity = {
        id: Date.now(),
        name: activityName,
        duration: parseInt(duration),
        calories: parseInt(calories),
        time: time,
        period: period,
        icon: activityIcons[activityName],
        dayIndex: todayIndex      // <— NEW
    };

    if (steps && (activityName === 'Walking' || activityName === 'Running')) {
        newActivity.steps = parseInt(steps);
    }

    activities.unshift(newActivity);

    // Clear form & re-render (same as before)
    document.getElementById('activity-form').reset();
    document.getElementById('selected-activity-icon').textContent = '🏃';
    document.getElementById('steps-group').style.display = 'none';

    renderActivities();
    renderRecentActivities();
    updateDashboardStats();
    
    document.getElementById('modal').classList.add('show');
    setTimeout(() => {
        document.getElementById('modal').classList.remove('show');
    }, 2000);
}

// Open Edit Activity Modal
function openEditActivity(id) {
    const activity = activities.find(a => a.id === id);
    if (!activity) return;
    
    editingActivityId = id;
    document.getElementById('edit-activity-id').value = id;
    document.getElementById('edit-activity-name').value = activity.name;
    document.getElementById('edit-activity-duration').value = activity.duration;
    document.getElementById('edit-activity-calories').value = activity.calories;
    document.getElementById('edit-activity-time').value = activity.time;
    document.getElementById('edit-activity-icon').textContent = activity.icon;
    
    // Show/hide steps field
    const editStepsGroup = document.getElementById('edit-steps-group');
    const editStepsInput = document.getElementById('edit-activity-steps');
    if (activity.name === 'Walking' || activity.name === 'Running') {
        editStepsGroup.style.display = 'block';
        editStepsInput.value = activity.steps || '';
    } else {
        editStepsGroup.style.display = 'none';
        editStepsInput.value = '';
    }
    
    document.getElementById('edit-activity-modal').classList.add('show');
}

// Save Edit Activity
function saveEditActivity(event) {
    event.preventDefault();
    
    const id = parseInt(document.getElementById('edit-activity-id').value);
    const duration = document.getElementById('edit-activity-duration').value;
    const calories = document.getElementById('edit-activity-calories').value;
    const time = document.getElementById('edit-activity-time').value;
    const steps = document.getElementById('edit-activity-steps').value;
    
    const activityIndex = activities.findIndex(a => a.id === id);
    if (activityIndex !== -1) {
        const period = getTimePeriod(time);
        activities[activityIndex].duration = parseInt(duration);
        activities[activityIndex].calories = parseInt(calories);
        activities[activityIndex].time = time;
        activities[activityIndex].period = period;
        
        if (steps && (activities[activityIndex].name === 'Walking' || activities[activityIndex].name === 'Running')) {
            activities[activityIndex].steps = parseInt(steps);
        } else {
            delete activities[activityIndex].steps;
        }
        
        renderActivities();
        renderRecentActivities();
        updateDashboardStats();
        closeEditModal();
    }
}

// Close Edit Modal with animation
function closeEditModal() {
    const modal = document.getElementById('edit-activity-modal');
    const modalContent = modal.querySelector('.modal-content-large');
    modalContent.classList.add('closing');
    setTimeout(() => {
        modal.classList.remove('show');
        modalContent.classList.remove('closing');
        editingActivityId = null;
    }, 200);
}

// Delete Activity
function deleteActivity(id) {
    if (confirm('Are you sure you want to delete this activity?')) {
        activities = activities.filter(a => a.id !== id);
        renderActivities();
        renderRecentActivities();
        updateDashboardStats();
    }
}

// Toggle Edit Mode for Meals
function toggleEditMode(mealType) {
    editModes[mealType] = !editModes[mealType];
    const button = event.target;
    
    if (editModes[mealType]) {
        button.classList.add('active');
        button.textContent = '✓ Done Editing';
    } else {
        button.classList.remove('active');
        button.textContent = '✏️ Edit Meals';
    }
    
    renderMeals();
}

// Render Meals
function renderMeals() {
    ['breakfast', 'lunch', 'dinner'].forEach(mealType => {
        const container = document.getElementById(`${mealType}-items`);
        container.innerHTML = '';
        
        meals[mealType].forEach((meal, index) => {
            const item = document.createElement('div');
            item.className = 'meal-item';
            if (editModes[mealType]) {
                item.classList.add('edit-mode');
            }
            
            const actionsHtml = editModes[mealType] ? `
                <div class="meal-item-actions">
                    <button class="meal-item-btn meal-edit-icon" onclick="openEditMeal('${mealType}', ${index})">✏️</button>
                    <button class="meal-item-btn meal-remove-icon" onclick="quickRemoveMeal('${mealType}', ${index})">✕</button>
                </div>
            ` : '';
            
            const clickHandler = editModes[mealType] ? '' : `onclick="openEditMeal('${mealType}', ${index})"`;
            
            item.innerHTML = `
                <div class="meal-image">${meal.image}</div>
                <div class="meal-info" ${clickHandler}>
                    <div class="meal-item-name">${meal.name}</div>
                    <div class="meal-item-cal">${meal.calories} kcal ${meal.servings > 1 ? `(${meal.servings} servings)` : ''}</div>
                </div>
                ${actionsHtml}
            `;
            container.appendChild(item);
        });
    });

    const total = Object.values(meals).flat().reduce((sum, meal) => sum + meal.calories, 0);
    document.getElementById('total-cal').textContent = total;
}

// Quick Remove Meal
function quickRemoveMeal(mealType, index) {
    if (confirm('Remove this meal?')) {
        meals[mealType].splice(index, 1);
        renderMeals();
    }
}

// Scroll Meal Selector
function scrollMealSelector(direction) {
    const container = document.getElementById('meal-selector-scroll');
    const scrollAmount = 260;
    if (direction === 'left') {
        container.scrollLeft -= scrollAmount;
    } else {
        container.scrollLeft += scrollAmount;
    }
}

// Open Meal Selector
function openMealSelector(mealType) {
    currentMealType = mealType;
    const container = document.getElementById('meal-selector-scroll');
    container.innerHTML = '';
    
    availableMeals.forEach((meal, index) => {
        const option = document.createElement('div');
        option.className = 'meal-option';
        option.innerHTML = `
            <div class="meal-option-image">${meal.image}</div>
            <div class="meal-option-name">${meal.name}</div>
            <div class="meal-option-cal">${meal.caloriesPerServing} kcal/serving</div>
            <div class="meal-option-servings">
                <button type="button" class="serving-btn" onclick="changeServings(${index}, -0.5, event)">-</button>
                <span class="serving-amount" id="serving-${index}">1</span>
                <button type="button" class="serving-btn" onclick="changeServings(${index}, 0.5, event)">+</button>
            </div>
            <button type="button" class="add-meal-btn" onclick="addMealToType(${index})">Add</button>
        `;
        container.appendChild(option);
    });
    
    document.getElementById('meal-selector-modal').classList.add('show');
}

// Change Servings
function changeServings(index, delta, event) {
    event.stopPropagation();
    const servingElement = document.getElementById(`serving-${index}`);
    let current = parseFloat(servingElement.textContent);
    current = Math.max(0.5, current + delta);
    servingElement.textContent = current;
}

// Add Meal to Type
function addMealToType(index) {
    const meal = availableMeals[index];
    const servingElement = document.getElementById(`serving-${index}`);
    const servings = parseFloat(servingElement.textContent);
    
    meals[currentMealType].push({
        name: meal.name,
        caloriesPerServing: meal.caloriesPerServing,
        calories: Math.round(meal.caloriesPerServing * servings),
        servings: servings,
        image: meal.image
    });
    
    renderMeals();
    closeMealSelector();
}

// Close Meal Selector
function closeMealSelector() {
    const modal = document.getElementById('meal-selector-modal');
    const modalContent = modal.querySelector('.modal-content-large');
    modalContent.classList.add('closing');
    setTimeout(() => {
        modal.classList.remove('show');
        modalContent.classList.remove('closing');
        currentMealType = '';
    }, 200);
}

// Open Edit Meal with animation
function openEditMeal(mealType, index) {
    const meal = meals[mealType][index];
    editingMealType = mealType;
    editingMealIndex = index;
    
    document.getElementById('edit-meal-type').value = mealType;
    document.getElementById('edit-meal-index').value = index;
    document.getElementById('edit-meal-image').textContent = meal.image;
    document.getElementById('edit-meal-name').textContent = meal.name;
    document.getElementById('edit-meal-cal-per-serving').textContent = `${meal.caloriesPerServing} kcal per serving`;
    document.getElementById('edit-meal-servings').value = meal.servings;
    
    document.getElementById('edit-meal-modal').classList.add('show');
}

// Save Edit Meal
function saveEditMeal(event) {
    event.preventDefault();
    
    const servings = parseFloat(document.getElementById('edit-meal-servings').value);
    
    if (servings <= 0) {
        alert('Servings must be greater than 0');
        return;
    }
    
    const meal = meals[editingMealType][editingMealIndex];
    meal.servings = servings;
    meal.calories = Math.round(meal.caloriesPerServing * servings);
    
    renderMeals();
    closeEditMealModal();
}

// Delete Meal from Edit
function deleteMealFromEdit() {
    if (confirm('Are you sure you want to delete this meal?')) {
        meals[editingMealType].splice(editingMealIndex, 1);
        renderMeals();
        closeEditMealModal();
    }
}

// Close Edit Meal Modal with animation
function closeEditMealModal() {
    const modal = document.getElementById('edit-meal-modal');
    const modalContent = modal.querySelector('.modal-content-large');
    modalContent.classList.add('closing');
    setTimeout(() => {
        modal.classList.remove('show');
        modalContent.classList.remove('closing');
        editingMealType = '';
        editingMealIndex = -1;
    }, 200);
}

// Render Charts
function renderCharts() {
    const todayIndex = new Date().getDay(); // 0 = Sun ... 6 = Sat
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Build weekly data (one entry per weekday)
    const weeklyData = daysOfWeek.map((day, index) => ({
        day: day,
        activity: 0,
        calories: 0,
        isPastOrToday: index <= todayIndex,
        isToday: index === todayIndex
    }));

    // Aggregate data from activity log
    activities.forEach(activity => {
        const idx = typeof activity.dayIndex === 'number' ? activity.dayIndex : todayIndex;
        if (idx > todayIndex) return; // future days stay empty

        weeklyData[idx].activity += activity.duration;
        weeklyData[idx].calories += activity.calories;
    });

    /* ========= Weekly Activity (minutes) – VERTICAL BARS ========= */

    const activityChart = document.getElementById('activity-chart');
    activityChart.innerHTML = '';

    const maxActivity = Math.max(...weeklyData.map(d => d.activity), 1);

    weeklyData.forEach(data => {
        const height = (data.activity / maxActivity) * 100;
        const col = document.createElement('div');
        col.className = 'chart-column';

        const barColor = data.isToday
            ? 'linear-gradient(180deg, #10b981 0%, #059669 100%)'
            : 'linear-gradient(180deg, #60a5fa 0%, #3b82f6 100%)';

        const opacity = data.isPastOrToday ? '1' : '0.15'; // upcoming days faint

        col.innerHTML = `
            <div class="chart-column-bar"
                 style="height: ${height}%; background: ${barColor}; opacity: ${opacity}; animation: barRiseUp 0.8s ease-out;"></div>
            <div class="chart-label">${data.day}${data.isToday ? ' ✓' : ''}</div>
            ${data.activity > 0 ? `<div class="chart-value">${data.activity}m</div>` : ''}
        `;
        activityChart.appendChild(col);
    });

    /* ========= Weekly Calories Burned – HORIZONTAL BARS ========= */

    const caloriesChart = document.getElementById('calories-chart');
    caloriesChart.innerHTML = '';

    const maxCalories = Math.max(...weeklyData.map(d => d.calories), 1);

    weeklyData.forEach(data => {
        const width = (data.calories / maxCalories) * 100;
        const row = document.createElement('div');
        row.className = 'chart-row';

        const barColor = data.isToday
            ? 'linear-gradient(90deg, #f97316 0%, #ea580c 100%)'
            : 'linear-gradient(90deg, #06b6d4 0%, #0891b2 100%)';

        const opacity = data.isPastOrToday ? '1' : '0.15';

        row.innerHTML = `
            <div class="chart-row-label">${data.day}${data.isToday ? ' ✓' : ''}</div>
            <div class="chart-row-bar-container">
                <div class="chart-row-bar"
                     style="width: ${width}%; background: ${barColor}; opacity: ${opacity}; animation: barSlideIn 0.8s ease-out;"></div>
                ${data.calories > 0 ? `<div class="chart-row-value">${data.calories} cal</div>` : ''}
            </div>
        `;
        caloriesChart.appendChild(row);
    });

    // Update quick stats from this weekly data
    updateQuickStats(weeklyData);
}



// Update Quick Stats
function updateQuickStats(weeklyData) {
    // 1) Active Days – we DO NOT touch the first stat-number here
    //    (you said exclude active days from being dynamic)

    // 2) Total Calories this week (from weeklyData)
    const totalCalories = weeklyData.reduce((sum, d) => sum + d.calories, 0);
    const totalCaloriesEl = document.querySelector('.stat-item:nth-child(2) .stat-number');
    if (totalCaloriesEl) {
        totalCaloriesEl.textContent = totalCalories.toLocaleString();
    }

    // 3) Average Water – simple example based on current waterIntake
    const avgWaterEl = document.querySelector('.stat-item:nth-child(3) .stat-number');
    if (avgWaterEl) {
        const avgWater = (waterIntake).toFixed(1);  // tweak formula if you like
        avgWaterEl.textContent = avgWater;
    }

    // 4) Hours Sleep – keep static for now (we don't modify it)
}



// Generate PDF Summary
function downloadSummary() {
    const todayIndex = new Date().getDay();
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Build weekly data again (simple version)
    const weeklyData = daysOfWeek.map((day, index) => ({
        day,
        activity: 0,
        calories: 0
    }));

    activities.forEach(activity => {
        const idx = typeof activity.dayIndex === 'number' ? activity.dayIndex : todayIndex;
        if (idx < 0 || idx > 6) return;
        weeklyData[idx].activity += activity.duration;
        weeklyData[idx].calories += activity.calories;
    });

    const totalMinutesWeek  = weeklyData.reduce((sum, d) => sum + d.activity, 0);
    const totalCaloriesWeek = weeklyData.reduce((sum, d) => sum + d.calories, 0);

    // Activity types summary
    const activityTypeTotals = {};
    activities.forEach(a => {
        const idx = typeof a.dayIndex === 'number' ? a.dayIndex : todayIndex;
        if (idx > todayIndex) return;
        activityTypeTotals[a.name] = (activityTypeTotals[a.name] || 0) + a.duration;
    });

    let text = 'FitTrack Pro - Weekly Summary\n\n';
    text += `Total activity time: ${totalMinutesWeek} minutes\n`;
    text += `Total calories burned: ${totalCaloriesWeek} kcal\n\n`;

    text += 'By day:\n';
    weeklyData.forEach(d => {
        text += `${d.day}: ${d.activity} min, ${d.calories} kcal\n`;
    });

    text += '\nBy activity type (minutes):\n';
    Object.entries(activityTypeTotals).forEach(([name, minutes]) => {
        text += `${name}: ${minutes} min\n`;
    });

    // Create and download a .txt file
    const blob = new Blob([text], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = 'fittrack_weekly_summary.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
// Generate PDF Summary
            

// Reset Dashboard
function resetDashboard() {
    if (confirm('Are you sure you want to reset the dashboard? This will clear all activities, meals, and reset water intake.')) {
        // Clear activities & meals
        activities = [];
        waterIntake = 0;

        meals = {
            breakfast: [],
            lunch: [],
            dinner: []
        };

        // Reset UI pieces
        renderActivities();
        renderMeals();
        renderRecentActivities();
        renderCharts();          // charts become empty & animate from 0
        updateDashboardStats();  // steps & calories -> 0
        updateWaterDisplay();    // water -> 0

        // Reset achievements
        document.getElementById('achievement-first').classList.remove('unlocked');
        document.getElementById('achievement-calories').classList.remove('unlocked');
        document.getElementById('achievement-hydration').classList.remove('unlocked');
        document.getElementById('achievement-steps').classList.remove('unlocked');

        // Set ALL quick stats values to 0 (including Active Days)
        document.querySelectorAll('.stats-card .stat-number').forEach(el => {
            el.textContent = '0';
        });

        alert('Dashboard has been reset! All data cleared.');
    }
}



// Initialize
renderActivities();
renderMeals();
renderCharts();
renderRecentActivities();
updateDashboardStats();
rotateDailyTip();
updateWeather();

// Rotate tip every 30 seconds
setInterval(rotateDailyTip, 30000);

// Update weather every 5 minutes
setInterval(updateWeather, 300000);
function renderCharts() {
    const today = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    // Initialize weekly data structure
    const weeklyData = daysOfWeek.map((day, index) => ({
        day: day,
        activity: 0,
        calories: 0,
        isPast: index < today,
        isToday: index === today
    }));

    // Aggregate activities by (simulated) day of week
    activities.forEach(activity => {
        const activityTime = activity.time;
        let dayIndex = today; // default to today

        // Use period + time to spread activities across the week (demo logic)
        const hour = parseInt(activityTime.split(':')[0], 10);
        if (activity.period === 'Morning' && hour < 8) {
            dayIndex = Math.max(0, today - 2);
        } else if (activity.period === 'Morning') {
            dayIndex = Math.max(0, today - 1);
        } else if (activity.period === 'Afternoon') {
            dayIndex = today;
        } else if (activity.period === 'Evening') {
            dayIndex = Math.min(6, today);
        }

        if (dayIndex <= today) {
            weeklyData[dayIndex].activity += activity.duration;
            weeklyData[dayIndex].calories += activity.calories;
        }
    });

    /* ===== Weekly Activity (vertical bars) ===== */

    const activityChart = document.getElementById('activity-chart');
    activityChart.innerHTML = '';

    const maxActivity = Math.max(...weeklyData.map(d => d.activity), 1);

    weeklyData.forEach(data => {
        const height = (data.activity / maxActivity) * 100;
        const col = document.createElement('div');
        col.className = 'chart-column';

        const barColor = data.isToday
            ? 'linear-gradient(180deg, #10b981 0%, #059669 100%)'
            : 'linear-gradient(180deg, #60a5fa 0%, #3b82f6 100%)';
        const opacity = (data.isPast || data.isToday) ? '1' : '0.2';

        col.innerHTML = `
            <div class="chart-column-bar"
                style="height: ${height}%; background: ${barColor}; opacity: ${opacity}; animation: barRiseUp 0.8s ease-out;"></div>
            <div class="chart-label">${data.day}${data.isToday ? ' ✓' : ''}</div>
            ${data.activity > 0 ? `<div class="chart-value">${data.activity}m</div>` : ''}
        `;
        activityChart.appendChild(col);
    });

    /* ===== Weekly Calories (horizontal bars) ===== */

    const caloriesChart = document.getElementById('calories-chart');
    caloriesChart.innerHTML = '';

    const maxCalories = Math.max(...weeklyData.map(d => d.calories), 1);

    weeklyData.forEach(data => {
        const width = (data.calories / maxCalories) * 100;
        const row = document.createElement('div');
        row.className = 'chart-row';

        const barColor = data.isToday
            ? 'linear-gradient(90deg, #10b981 0%, #059669 100%)'
            : 'linear-gradient(90deg, #06b6d4 0%, #0891b2 100%)';
        const opacity = (data.isPast || data.isToday) ? '1' : '0.2';

        row.innerHTML = `
            <div class="chart-row-label">${data.day}${data.isToday ? ' ✓' : ''}</div>
            <div class="chart-row-bar-container">
                <div class="chart-row-bar"
                    style="width: ${width}%; background: ${barColor}; opacity: ${opacity}; animation: barSlideIn 0.8s ease-out;"></div>
                ${data.calories > 0 ? `<div class="chart-row-value">${data.calories} cal</div>` : ''}
            </div>
        `;
        caloriesChart.appendChild(row);
    });

    // Update stats based on weekly data
    updateQuickStats(weeklyData);
}
