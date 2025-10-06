// ==================== 状态管理 ====================
let timerState = {
    isRunning: false,
    isPaused: false,
    currentMode: 'work',
    timeLeft: 25 * 60,
    totalTime: 25 * 60,
    timerId: null,
    currentTaskId: null
};

let settings = {
    workTime: 25,
    shortBreakTime: 5,
    longBreakTime: 15,
    autoStartBreak: false,
    soundEnabled: true
};

let tasks = [];
let stats = {
    completedToday: 0,
    pomodoroCount: 0
};

let userName = '';
let currentView = 'welcome'; // welcome, tasks, focus, calendar
let taskHistory = {}; // 按日期存储任务快照 { '2024-01-01': [{task}, {task}] }
let currentCalendarDate = new Date();

// 正能量鼓励语
const encouragementMessages = [
    "你真棒！又完成了一个番茄钟！继续保持这份专注！",
    "太厉害了！你的专注力让人钦佩！",
    "完美！你离目标又近了一步！",
    "干得漂亮！休息一下，继续前进！",
    "你是最棒的！坚持就是胜利！",
    "真不错！你的努力不会白费！",
    "非常棒！你的专注力令人赞叹！",
    "继续加油！成功就在前方！",
    "太好了！你做得非常出色！",
    "真棒！你的毅力令人敬佩！"
];

// ==================== DOM 元素 ====================
// 欢迎界面
const welcomeScreen = document.getElementById('welcomeScreen');
const userNameInput = document.getElementById('userName');
const startJourneyBtn = document.getElementById('startJourney');

// 任务管理界面
const taskScreen = document.getElementById('taskScreen');
const greetingText = document.getElementById('greetingText');
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const completedTodayDisplay = document.getElementById('completedToday');
const pomodoroCountDisplay = document.getElementById('pomodoroCount');
const settingsBtn = document.getElementById('settingsBtn');
const changeNameBtn = document.getElementById('changeNameBtn');
const calendarBtn = document.getElementById('calendarBtn');

// 专注计时界面
const focusScreen = document.getElementById('focusScreen');
const backToTasksBtn = document.getElementById('backToTasks');
const focusGreeting = document.getElementById('focusGreeting');
const timeDisplay = document.getElementById('timeDisplay');
const currentTaskDisplay = document.getElementById('currentTask');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const modeBtns = document.querySelectorAll('.mode-btn');
const progressCircle = document.querySelector('.progress-ring-circle');

// 悬浮窗口
const floatingTimer = document.getElementById('floatingTimer');
const floatingTask = document.getElementById('floatingTask');
const floatingTime = document.getElementById('floatingTime');
const floatingStart = document.getElementById('floatingStart');
const floatingPause = document.getElementById('floatingPause');
const closeFloating = document.getElementById('closeFloating');

// 日历界面
const calendarScreen = document.getElementById('calendarScreen');
const calendarTitle = document.getElementById('calendarTitle');
const calendarGrid = document.getElementById('calendarGrid');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const backToTasksFromCalendar = document.getElementById('backToTasksFromCalendar');

// 日期详情模态框
const dateDetailModal = document.getElementById('dateDetailModal');
const dateDetailTitle = document.getElementById('dateDetailTitle');
const completedTasksList = document.getElementById('completedTasksList');
const incompleteTasksList = document.getElementById('incompleteTasksList');
const completedCountDisplay = document.getElementById('completedCount');
const incompleteCountDisplay = document.getElementById('incompleteCount');
const datePomodoroCount = document.getElementById('datePomodoroCount');
const dateCompletionRate = document.getElementById('dateCompletionRate');
const closeDateDetail = document.getElementById('closeDateDetail');

// 设置模态框
const settingsModal = document.getElementById('settingsModal');
const closeModal = document.getElementById('closeModal');
const saveSettingsBtn = document.getElementById('saveSettings');

// 庆祝界面
const celebrationScreen = document.getElementById('celebrationScreen');
const fireworksCanvas = document.getElementById('fireworksCanvas');
const celebrationMessage = document.getElementById('celebrationMessage');
const continueCelebration = document.getElementById('continueCelebration');

// 通知
const notification = document.getElementById('notification');

// AI功能元素
const aiAssistBtn = document.getElementById('aiAssistBtn');
const aiAssistModal = document.getElementById('aiAssistModal');
const closeAiAssist = document.getElementById('closeAiAssist');
const aiTaskInput = document.getElementById('aiTaskInput');
const analyzeTaskBtn = document.getElementById('analyzeTaskBtn');
const aiResultSection = document.getElementById('aiResultSection');
const aiResultContent = document.getElementById('aiResultContent');

const aiSummaryBtn = document.getElementById('aiSummaryBtn');
const aiSummaryModal = document.getElementById('aiSummaryModal');
const closeAiSummary = document.getElementById('closeAiSummary');
const generateSummaryBtn = document.getElementById('generateSummaryBtn');
const summaryDate = document.getElementById('summaryDate');
const summaryTasks = document.getElementById('summaryTasks');
const summaryPomodoros = document.getElementById('summaryPomodoros');
const summaryFocusTime = document.getElementById('summaryFocusTime');
const aiInsightContent = document.getElementById('aiInsightContent');
const aiActionContent = document.getElementById('aiActionContent');

const upgradeModal = document.getElementById('upgradeModal');
const closeUpgrade = document.getElementById('closeUpgrade');
const refreshInsights = document.getElementById('refreshInsights');
const efficiencyPrediction = document.getElementById('efficiencyPrediction');
const aiRecommendation = document.getElementById('aiRecommendation');
const bestFocusTime = document.getElementById('bestFocusTime');

let aiUsageCount = 0; // 免费用户的AI使用次数
const FREE_AI_LIMIT = 3; // 每天免费使用3次
let isPro = false; // 是否为Pro用户

// ==================== 初始化 ====================
function init() {
    loadFromLocalStorage();
    setupEventListeners();
    
    // 检查是否已有用户名
    if (userName) {
        showTaskScreen();
        updateAIInsights(); // 初始化AI智能分析
    } else {
        showWelcomeScreen();
    }
}

// ==================== 本地存储 ====================
function saveToLocalStorage() {
    localStorage.setItem('pomodoroTasks', JSON.stringify(tasks));
    localStorage.setItem('pomodoroSettings', JSON.stringify(settings));
    localStorage.setItem('pomodoroStats', JSON.stringify(stats));
    localStorage.setItem('pomodoroUserName', userName);
    localStorage.setItem('pomodoroTaskHistory', JSON.stringify(taskHistory));
    
    // 保存今天的任务快照
    saveTodayTaskSnapshot();
}

function loadFromLocalStorage() {
    const savedTasks = localStorage.getItem('pomodoroTasks');
    const savedSettings = localStorage.getItem('pomodoroSettings');
    const savedStats = localStorage.getItem('pomodoroStats');
    const savedUserName = localStorage.getItem('pomodoroUserName');
    const savedTaskHistory = localStorage.getItem('pomodoroTaskHistory');

    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }

    if (savedSettings) {
        settings = { ...settings, ...JSON.parse(savedSettings) };
        applySettings();
    }

    if (savedStats) {
        const parsedStats = JSON.parse(savedStats);
        const today = new Date().toDateString();
        const savedDate = parsedStats.lastDate;

        if (savedDate === today) {
            stats = parsedStats;
        } else {
            stats.completedToday = 0;
            stats.pomodoroCount = parsedStats.pomodoroCount || 0;
            stats.lastDate = today;
        }
    } else {
        stats.lastDate = new Date().toDateString();
    }

    if (savedUserName) {
        userName = savedUserName;
    }

    if (savedTaskHistory) {
        taskHistory = JSON.parse(savedTaskHistory);
    }
}

function applySettings() {
    document.getElementById('workTime').value = settings.workTime;
    document.getElementById('shortBreakTime').value = settings.shortBreakTime;
    document.getElementById('longBreakTime').value = settings.longBreakTime;
    document.getElementById('autoStartBreak').checked = settings.autoStartBreak;
    document.getElementById('soundEnabled').checked = settings.soundEnabled;
}

// ==================== 视图切换 ====================
function showWelcomeScreen() {
    welcomeScreen.style.display = 'block';
    taskScreen.style.display = 'none';
    focusScreen.style.display = 'none';
    calendarScreen.style.display = 'none';
    floatingTimer.style.display = 'none';
    currentView = 'welcome';
}

function showTaskScreen() {
    welcomeScreen.style.display = 'none';
    taskScreen.style.display = 'block';
    focusScreen.style.display = 'none';
    calendarScreen.style.display = 'none';
    floatingTimer.style.display = 'none';
    document.getElementById('appFooter').style.display = 'block';
    currentView = 'tasks';
    
    updateGreeting();
    updateTaskList();
    updateStats();
}

function showFocusScreen() {
    welcomeScreen.style.display = 'none';
    taskScreen.style.display = 'none';
    focusScreen.style.display = 'block';
    calendarScreen.style.display = 'none';
    currentView = 'focus';
    
    updateFocusGreeting();
    updateDisplay();
    updateProgressCircle();
}

function showCalendarScreen() {
    welcomeScreen.style.display = 'none';
    taskScreen.style.display = 'none';
    focusScreen.style.display = 'none';
    calendarScreen.style.display = 'block';
    floatingTimer.style.display = 'none';
    document.getElementById('appFooter').style.display = 'block';
    currentView = 'calendar';
    
    currentCalendarDate = new Date();
    renderCalendar();
}

function updateGreeting() {
    const hour = new Date().getHours();
    let greeting = '';
    
    if (hour < 6) {
        greeting = '深夜了';
    } else if (hour < 12) {
        greeting = '早上好';
    } else if (hour < 14) {
        greeting = '中午好';
    } else if (hour < 18) {
        greeting = '下午好';
    } else {
        greeting = '晚上好';
    }
    
    greetingText.textContent = `${greeting}，${userName}！今天也要加油哦！`;
}

function updateFocusGreeting() {
    const messages = [
        `${userName}，加油！💪`,
        `专注当下，${userName}！🎯`,
        `你可以的，${userName}！✨`,
        `保持专注，${userName}！🔥`,
        `${userName}，全力以赴！⚡`
    ];
    focusGreeting.textContent = messages[Math.floor(Math.random() * messages.length)];
}

// ==================== 计时器功能 ====================
function startTimer() {
    if (timerState.isRunning) return;

    if (timerState.currentMode === 'work' && !timerState.currentTaskId && tasks.length > 0) {
        showNotification('请先选择一个任务', 'warning');
        return;
    }

    timerState.isRunning = true;
    timerState.isPaused = false;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    floatingStart.disabled = true;
    floatingPause.disabled = false;

    timerState.timerId = setInterval(() => {
        timerState.timeLeft--;

        if (timerState.timeLeft <= 0) {
            completeTimer();
        }

        updateDisplay();
        updateProgressCircle();
        updateFloatingTimer();
    }, 1000);
}

function pauseTimer() {
    if (!timerState.isRunning) return;

    clearInterval(timerState.timerId);
    timerState.isRunning = false;
    timerState.isPaused = true;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    floatingStart.disabled = false;
    floatingPause.disabled = true;
}

function resetTimer() {
    clearInterval(timerState.timerId);
    timerState.isRunning = false;
    timerState.isPaused = false;
    timerState.timeLeft = timerState.totalTime;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    floatingStart.disabled = false;
    floatingPause.disabled = true;

    updateDisplay();
    updateProgressCircle();
    updateFloatingTimer();
}

function completeTimer() {
    clearInterval(timerState.timerId);
    timerState.isRunning = false;

    if (settings.soundEnabled) {
        playNotificationSound();
    }

    if (timerState.currentMode === 'work') {
        stats.pomodoroCount++;

        if (timerState.currentTaskId) {
            const task = tasks.find(t => t.id === timerState.currentTaskId);
            if (task) {
                task.pomodoros++;
                updateTaskList();
            }
        }

        // 显示庆祝动画
        showCelebration();
    } else {
        showNotification('⏰ 休息时间结束！继续加油！', 'info');
    }

    updateStats();
    saveToLocalStorage();

    if (settings.autoStartBreak) {
        if (timerState.currentMode === 'work') {
            switchMode('shortBreak');
            setTimeout(() => startTimer(), 1000);
        } else {
            switchMode('work');
        }
    } else {
        resetTimer();
    }

    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('PomoFlow 提醒', {
            body: timerState.currentMode === 'work' ? '工作时间结束！' : '休息时间结束！',
            icon: '🍅'
        });
    }
}

function switchMode(mode) {
    clearInterval(timerState.timerId);
    timerState.isRunning = false;
    timerState.isPaused = false;
    timerState.currentMode = mode;

    switch (mode) {
        case 'work':
            timerState.totalTime = settings.workTime * 60;
            progressCircle.style.stroke = '#ff6b6b';
            break;
        case 'shortBreak':
            timerState.totalTime = settings.shortBreakTime * 60;
            progressCircle.style.stroke = '#4ecdc4';
            break;
        case 'longBreak':
            timerState.totalTime = settings.longBreakTime * 60;
            progressCircle.style.stroke = '#51cf66';
            break;
    }

    timerState.timeLeft = timerState.totalTime;

    modeBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    startBtn.disabled = false;
    pauseBtn.disabled = true;
    floatingStart.disabled = false;
    floatingPause.disabled = true;

    updateDisplay();
    updateProgressCircle();
    updateFloatingTimer();
}

// ==================== 显示更新 ====================
function updateDisplay() {
    const minutes = Math.floor(timerState.timeLeft / 60);
    const seconds = timerState.timeLeft % 60;
    const timeString = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    
    timeDisplay.textContent = timeString;

    if (timerState.currentTaskId) {
        const task = tasks.find(t => t.id === timerState.currentTaskId);
        if (task) {
            currentTaskDisplay.textContent = task.name;
        }
    } else {
        currentTaskDisplay.textContent = tasks.length > 0 ? '选择一个任务开始' : '添加任务开始工作';
    }

    // 更新页面标题
    document.title = `${timeString} - PomoFlow`;
}

function updateProgressCircle() {
    const progress = timerState.timeLeft / timerState.totalTime;
    const circumference = 2 * Math.PI * 140;
    const offset = circumference * (1 - progress);
    progressCircle.style.strokeDashoffset = offset;
}

function updateFloatingTimer() {
    const minutes = Math.floor(timerState.timeLeft / 60);
    const seconds = timerState.timeLeft % 60;
    floatingTime.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    if (timerState.currentTaskId) {
        const task = tasks.find(t => t.id === timerState.currentTaskId);
        if (task) {
            floatingTask.textContent = task.name;
        }
    } else {
        floatingTask.textContent = '番茄钟';
    }
}

// ==================== 任务管理 ====================
function addTask() {
    const taskName = taskInput.value.trim();
    if (!taskName) {
        showNotification('请输入任务名称', 'warning');
        return;
    }

    const task = {
        id: Date.now(),
        name: taskName,
        completed: false,
        pomodoros: 0,
        createdAt: new Date().toISOString()
    };

    tasks.push(task);
    taskInput.value = '';
    updateTaskList();
    saveToLocalStorage();
    showNotification('任务添加成功！', 'success');
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    
    if (timerState.currentTaskId === id) {
        timerState.currentTaskId = null;
        updateDisplay();
        updateFloatingTimer();
    }

    updateTaskList();
    saveToLocalStorage();
}

function toggleTaskComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        
        if (task.completed) {
            stats.completedToday++;
            showCelebration(true); // 显示任务完成庆祝
            updateAIInsights(); // 更新AI分析
        } else {
            stats.completedToday--;
            updateAIInsights(); // 更新AI分析
        }

        updateTaskList();
        updateStats();
        saveToLocalStorage();
    }
}

function selectTask(id) {
    if (timerState.isRunning) {
        showNotification('请先暂停计时器', 'warning');
        return;
    }

    timerState.currentTaskId = id;
    updateTaskList();
    
    if (timerState.currentMode !== 'work') {
        switchMode('work');
    }

    // 切换到专注界面
    showFocusScreen();
    
    // 显示悬浮窗口
    floatingTimer.style.display = 'block';
    updateFloatingTimer();
}

function updateTaskList() {
    taskList.innerHTML = '';

    if (tasks.length === 0) {
        taskList.innerHTML = '<li style="text-align: center; color: #6c757d; padding: 30px; font-size: 1.1rem;">还没有任务，添加一个开始吧！✨</li>';
    } else {
        tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = 'task-item';
            if (task.completed) li.classList.add('completed');
            if (task.id === timerState.currentTaskId) li.classList.add('active');

            li.innerHTML = `
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}">
                <div class="task-content">
                    <div class="task-name">${task.name}</div>
                    <div class="task-pomodoros">🍅 ${task.pomodoros} 个番茄</div>
                </div>
                <button class="task-delete" data-id="${task.id}">×</button>
            `;

            li.addEventListener('click', (e) => {
                if (!e.target.matches('.task-checkbox') && !e.target.matches('.task-delete')) {
                    selectTask(task.id);
                }
            });

            taskList.appendChild(li);
        });
    }

    taskCount.textContent = `${tasks.length} 个任务`;
}

function updateStats() {
    completedTodayDisplay.textContent = stats.completedToday;
    pomodoroCountDisplay.textContent = stats.pomodoroCount;
    saveToLocalStorage();
}

// ==================== 设置管理 ====================
function openSettings() {
    settingsModal.classList.add('show');
}

function closeSettings() {
    settingsModal.classList.remove('show');
}

function saveSettings() {
    settings.workTime = parseInt(document.getElementById('workTime').value);
    settings.shortBreakTime = parseInt(document.getElementById('shortBreakTime').value);
    settings.longBreakTime = parseInt(document.getElementById('longBreakTime').value);
    settings.autoStartBreak = document.getElementById('autoStartBreak').checked;
    settings.soundEnabled = document.getElementById('soundEnabled').checked;

    if (!timerState.isRunning) {
        switchMode(timerState.currentMode);
    }

    saveToLocalStorage();
    closeSettings();
    showNotification('设置已保存！', 'success');
}

// ==================== 烟花庆祝动画 ====================
function showCelebration(isTaskComplete = false) {
    celebrationScreen.classList.add('show');
    
    // 设置庆祝消息
    if (isTaskComplete) {
        celebrationMessage.textContent = `${userName}，恭喜你完成了一个任务！继续保持这份努力！🎊`;
    } else {
        const randomMessage = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];
        celebrationMessage.textContent = `${userName}，${randomMessage}`;
    }
    
    // 启动烟花动画
    startFireworks();
}

function startFireworks() {
    const canvas = fireworksCanvas;
    const ctx = canvas.getContext('2d');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const fireworks = [];
    const particles = [];
    
    class Firework {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = canvas.height;
            this.targetY = Math.random() * canvas.height * 0.5;
            this.speed = Math.random() * 3 + 2;
            this.color = `hsl(${Math.random() * 360}, 100%, 50%)`;
        }
        
        update() {
            this.y -= this.speed;
            return this.y <= this.targetY;
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }
    
    class Particle {
        constructor(x, y, color) {
            this.x = x;
            this.y = y;
            this.color = color;
            this.velocity = {
                x: (Math.random() - 0.5) * 6,
                y: (Math.random() - 0.5) * 6
            };
            this.alpha = 1;
            this.decay = Math.random() * 0.02 + 0.01;
        }
        
        update() {
            this.velocity.y += 0.1;
            this.x += this.velocity.x;
            this.y += this.velocity.y;
            this.alpha -= this.decay;
        }
        
        draw() {
            ctx.save();
            ctx.globalAlpha = this.alpha;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
            ctx.restore();
        }
    }
    
    function createParticles(x, y, color) {
        for (let i = 0; i < 50; i++) {
            particles.push(new Particle(x, y, color));
        }
    }
    
    let animationId;
    let frameCount = 0;
    
    function animate() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 创建新烟花
        if (frameCount % 20 === 0) {
            fireworks.push(new Firework());
        }
        
        // 更新和绘制烟花
        for (let i = fireworks.length - 1; i >= 0; i--) {
            fireworks[i].draw();
            if (fireworks[i].update()) {
                createParticles(fireworks[i].x, fireworks[i].y, fireworks[i].color);
                fireworks.splice(i, 1);
            }
        }
        
        // 更新和绘制粒子
        for (let i = particles.length - 1; i >= 0; i--) {
            particles[i].update();
            particles[i].draw();
            if (particles[i].alpha <= 0) {
                particles.splice(i, 1);
            }
        }
        
        frameCount++;
        
        // 6秒后停止动画
        if (frameCount < 360) {
            animationId = requestAnimationFrame(animate);
        }
    }
    
    animate();
}

function hideCelebration() {
    celebrationScreen.classList.remove('show');
}

// ==================== 通知功能 ====================
function showNotification(message, type = 'info') {
    notification.textContent = message;
    notification.className = `notification ${type} show`;

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// ==================== 任务历史管理 ====================
function saveTodayTaskSnapshot() {
    const today = formatDateKey(new Date());
    taskHistory[today] = tasks.map(task => ({...task}));
}

function formatDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatDateDisplay(dateStr) {
    const [year, month, day] = dateStr.split('-');
    return `${year}年${parseInt(month)}月${parseInt(day)}日`;
}

// ==================== 日历功能 ====================
function renderCalendar() {
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    
    // 更新标题
    calendarTitle.textContent = `${year}年${month + 1}月`;
    
    // 获取月份第一天和最后一天
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startWeekday = firstDay.getDay();
    
    // 获取上个月的最后几天
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    
    // 清空日历
    calendarGrid.innerHTML = '';
    
    // 今天的日期
    const today = new Date();
    const todayKey = formatDateKey(today);
    
    // 填充上个月的日期
    for (let i = startWeekday - 1; i >= 0; i--) {
        const day = prevMonthLastDay - i;
        const dayEl = createCalendarDay(day, true, null);
        calendarGrid.appendChild(dayEl);
    }
    
    // 填充本月的日期
    for (let day = 1; day <= daysInMonth; day++) {
        const currentDate = new Date(year, month, day);
        const dateKey = formatDateKey(currentDate);
        const isToday = dateKey === todayKey;
        const dayTasks = taskHistory[dateKey] || [];
        
        const dayEl = createCalendarDay(day, false, dayTasks);
        
        if (isToday) {
            dayEl.classList.add('today');
        }
        
        if (dayTasks.length > 0) {
            dayEl.classList.add('has-tasks');
        }
        
        dayEl.addEventListener('click', () => showDateDetail(dateKey));
        
        calendarGrid.appendChild(dayEl);
    }
    
    // 填充下个月的日期
    const totalCells = calendarGrid.children.length;
    const remainingCells = 42 - totalCells; // 6行 x 7列
    
    for (let day = 1; day <= remainingCells; day++) {
        const dayEl = createCalendarDay(day, true, null);
        calendarGrid.appendChild(dayEl);
    }
}

function createCalendarDay(day, isOtherMonth, dayTasks) {
    const dayEl = document.createElement('div');
    dayEl.className = 'calendar-day';
    
    if (isOtherMonth) {
        dayEl.classList.add('other-month');
    }
    
    const dayNumber = document.createElement('div');
    dayNumber.className = 'calendar-day-number';
    dayNumber.textContent = day;
    dayEl.appendChild(dayNumber);
    
    if (dayTasks && dayTasks.length > 0) {
        const indicators = document.createElement('div');
        indicators.className = 'calendar-day-indicators';
        
        const completedTasks = dayTasks.filter(t => t.completed).length;
        const incompleteTasks = dayTasks.length - completedTasks;
        
        // 显示完成的任务指示器
        for (let i = 0; i < Math.min(completedTasks, 3); i++) {
            const indicator = document.createElement('div');
            indicator.className = 'day-indicator completed';
            indicators.appendChild(indicator);
        }
        
        // 显示未完成的任务指示器
        for (let i = 0; i < Math.min(incompleteTasks, 3); i++) {
            const indicator = document.createElement('div');
            indicator.className = 'day-indicator incomplete';
            indicators.appendChild(indicator);
        }
        
        dayEl.appendChild(indicators);
    }
    
    return dayEl;
}

function showDateDetail(dateKey) {
    const dayTasks = taskHistory[dateKey] || [];
    
    if (dayTasks.length === 0) {
        showNotification('这天没有任务记录', 'info');
        return;
    }
    
    // 更新标题
    dateDetailTitle.textContent = formatDateDisplay(dateKey);
    
    // 分类任务
    const completed = dayTasks.filter(t => t.completed);
    const incomplete = dayTasks.filter(t => !t.completed);
    
    // 更新完成任务列表
    completedCountDisplay.textContent = completed.length;
    completedTasksList.innerHTML = '';
    completed.forEach(task => {
        const li = document.createElement('li');
        li.className = 'completed';
        li.textContent = `${task.name} (${task.pomodoros}个番茄)`;
        completedTasksList.appendChild(li);
    });
    
    // 更新未完成任务列表
    incompleteCountDisplay.textContent = incomplete.length;
    incompleteTasksList.innerHTML = '';
    incomplete.forEach(task => {
        const li = document.createElement('li');
        li.textContent = `${task.name} (${task.pomodoros}个番茄)`;
        incompleteTasksList.appendChild(li);
    });
    
    // 计算统计数据
    const totalPomodoros = dayTasks.reduce((sum, task) => sum + task.pomodoros, 0);
    const completionRate = dayTasks.length > 0 
        ? Math.round((completed.length / dayTasks.length) * 100) 
        : 0;
    
    datePomodoroCount.textContent = totalPomodoros;
    dateCompletionRate.textContent = `${completionRate}%`;
    
    // 显示模态框
    dateDetailModal.classList.add('show');
}

function closeDateDetailModal() {
    dateDetailModal.classList.remove('show');
}

function changeMonth(direction) {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + direction);
    renderCalendar();
}

function playNotificationSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

// ==================== AI功能 ====================
// 更新AI智能分析卡片
function updateAIInsights() {
    const hour = new Date().getHours();
    const completedCount = stats.completedToday;
    const pomodoroCount = stats.pomodoroCount;
    
    // 效率预测
    let efficiency = '高效';
    if (hour >= 9 && hour < 12) {
        efficiency = '⚡ 高效期（建议处理重要任务）';
    } else if (hour >= 14 && hour < 17) {
        efficiency = '💪 活跃期（适合协作沟通）';
    } else if (hour >= 20 || hour < 7) {
        efficiency = '😴 低效期（建议休息）';
    } else {
        efficiency = '🌤️ 适中（可处理常规任务）';
    }
    efficiencyPrediction.textContent = efficiency;
    
    // AI建议
    let recommendation = '';
    if (tasks.length === 0) {
        recommendation = '建议添加今天要完成的任务';
    } else if (completedCount === 0 && hour > 10) {
        recommendation = '已经过了最佳工作时段，抓紧开始第一个任务！';
    } else if (pomodoroCount > 8) {
        recommendation = '今天已经很努力了，记得适当休息哦';
    } else {
        const incompleteTasks = tasks.filter(t => !t.completed);
        if (incompleteTasks.length > 0) {
            recommendation = `还有 ${incompleteTasks.length} 个任务待完成，继续加油！`;
        } else {
            recommendation = '所有任务都完成了！真棒！';
        }
    }
    aiRecommendation.textContent = recommendation;
    
    // 最佳专注时段
    if (hour >= 8 && hour < 11) {
        bestFocusTime.textContent = '就是现在！上午黄金时段';
    } else if (hour >= 14 && hour < 16) {
        bestFocusTime.textContent = '下午2-4点，适合专注工作';
    } else {
        bestFocusTime.textContent = '明天 9:00-11:00';
    }
}

// 打开AI助手
function openAIAssist() {
    const taskText = taskInput.value.trim();
    if (taskText) {
        aiTaskInput.value = taskText;
    }
    aiAssistModal.classList.add('show');
    aiResultSection.style.display = 'none';
}

// 关闭AI助手
function closeAIAssistModal() {
    aiAssistModal.classList.remove('show');
}

// AI任务分析
function analyzeTask() {
    // 检查使用次数限制
    if (!isPro && aiUsageCount >= FREE_AI_LIMIT) {
        showUpgradeModal();
        return;
    }
    
    const taskText = aiTaskInput.value.trim();
    if (!taskText) {
        showNotification('请输入任务描述', 'warning');
        return;
    }
    
    // 模拟AI分析（实际应用中这里会调用真实的AI API）
    analyzeTaskBtn.textContent = '✨ 分析中...';
    analyzeTaskBtn.disabled = true;
    
    setTimeout(() => {
        const result = generateAIAnalysis(taskText);
        aiResultContent.innerHTML = result;
        aiResultSection.style.display = 'block';
        analyzeTaskBtn.textContent = '✨ 开始AI分析';
        analyzeTaskBtn.disabled = false;
        
        aiUsageCount++;
        showNotification('AI分析完成！', 'success');
    }, 1500);
}

// 生成AI分析结果（模拟）
function generateAIAnalysis(taskText) {
    const subtasks = [
        {
            title: '准备阶段',
            time: '1个番茄钟',
            desc: '收集相关资料和工具，明确任务目标'
        },
        {
            title: '执行阶段',
            time: '2-3个番茄钟',
            desc: '专注完成主要工作内容'
        },
        {
            title: '检查优化',
            time: '1个番茄钟',
            desc: '审查成果，进行必要的调整和优化'
        }
    ];
    
    let html = `
        <div style="margin-bottom: 20px;">
            <p><strong>📋 任务：</strong>${taskText}</p>
            <p><strong>⏱️ 预估时间：</strong>4-5个番茄钟（约2小时）</p>
            <p><strong>🎯 优先级：</strong>中高优先级，建议今日完成</p>
        </div>
        <div>
            <p style="font-weight: 600; margin-bottom: 12px;">🔨 建议拆分为以下子任务：</p>
    `;
    
    subtasks.forEach(subtask => {
        html += `
            <div class="ai-subtask">
                <div class="ai-subtask-header">
                    <span class="ai-subtask-title">${subtask.title}</span>
                    <span class="ai-subtask-time">${subtask.time}</span>
                </div>
                <div class="ai-subtask-desc">${subtask.desc}</div>
            </div>
        `;
    });
    
    html += `
        </div>
        <div style="margin-top: 20px; padding: 15px; background: #fff3cd; border-radius: 8px;">
            <p style="margin: 0;"><strong>💡 AI建议：</strong>建议在上午精力充沛时完成前两个阶段，留出完整的时间块，避免被打断。</p>
        </div>
    `;
    
    return html;
}

// 打开AI每日总结
function openAISummary() {
    const today = new Date();
    summaryDate.textContent = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;
    aiSummaryModal.classList.add('show');
}

// 关闭AI总结
function closeAISummaryModal() {
    aiSummaryModal.classList.remove('show');
}

// 生成AI总结
function generateAISummary() {
    // 检查使用次数限制
    if (!isPro && aiUsageCount >= FREE_AI_LIMIT) {
        showUpgradeModal();
        return;
    }
    
    generateSummaryBtn.textContent = '✨ 生成中...';
    generateSummaryBtn.disabled = true;
    
    setTimeout(() => {
        // 更新统计数据
        summaryTasks.textContent = stats.completedToday;
        summaryPomodoros.textContent = stats.pomodoroCount;
        summaryFocusTime.textContent = stats.pomodoroCount * 25;
        
        // 生成AI洞察
        let insight = '';
        if (stats.completedToday === 0) {
            insight = `${userName}，今天还没有完成任务。明天记得早点开始，给自己设定一个小目标，比如完成1-2个重要任务。保持专注，你一定可以的！`;
        } else if (stats.completedToday < 3) {
            insight = `${userName}，今天完成了 ${stats.completedToday} 个任务，还有进步空间。建议明天：
            <br>• 早上优先处理最重要的任务
            <br>• 减少任务切换，保持专注
            <br>• 每完成一个番茄钟就休息5分钟`;
        } else {
            insight = `太棒了${userName}！今天完成了 ${stats.completedToday} 个任务，效率很高！你的专注时间达到了 ${stats.pomodoroCount * 25} 分钟。继续保持这种节奏，你会取得更大的进步！`;
        }
        aiInsightContent.innerHTML = insight;
        
        // 生成明日建议
        const hour = new Date().getHours();
        let action = '';
        if (stats.completedToday >= 5) {
            action = `今天表现出色！明天可以：
            <br>• 挑战更具挑战性的任务
            <br>• 尝试提高番茄钟的利用效率
            <br>• 分享你的时间管理经验`;
        } else {
            action = `明天的行动计划：
            <br>• 列出3个最重要的任务，优先完成
            <br>• 使用番茄钟技巧，保持25分钟专注
            <br>• 每完成2个番茄钟，给自己一个小奖励
            <br>• 记得定期回顾和调整任务优先级`;
        }
        aiActionContent.innerHTML = action;
        
        generateSummaryBtn.textContent = '✨ 生成AI总结';
        generateSummaryBtn.disabled = false;
        
        aiUsageCount++;
        showNotification('AI总结生成完成！', 'success');
    }, 1500);
}

// 显示升级模态框
function showUpgradeModal() {
    upgradeModal.classList.add('show');
    showNotification(`您今天的免费AI分析次数已用完（${aiUsageCount}/${FREE_AI_LIMIT}），升级Pro解锁无限次数！`, 'warning');
}

// 关闭升级模态框
function closeUpgradeModal() {
    upgradeModal.classList.remove('show');
}

// ==================== 事件监听器 ====================
function setupEventListeners() {
    // 欢迎界面
    startJourneyBtn.addEventListener('click', () => {
        const name = userNameInput.value.trim();
        if (!name) {
            showNotification('请输入你的名字', 'warning');
            return;
        }
        userName = name;
        saveToLocalStorage();
        showTaskScreen();
        showNotification(`欢迎你，${userName}！`, 'success');
    });

    userNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            startJourneyBtn.click();
        }
    });

    // 任务管理
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    taskList.addEventListener('click', (e) => {
        if (e.target.matches('.task-checkbox')) {
            toggleTaskComplete(parseInt(e.target.dataset.id));
        } else if (e.target.matches('.task-delete')) {
            e.stopPropagation();
            deleteTask(parseInt(e.target.dataset.id));
        }
    });

    changeNameBtn.addEventListener('click', () => {
        if (confirm('确定要更改名字吗？')) {
            userName = '';
            saveToLocalStorage();
            showWelcomeScreen();
        }
    });

    // 计时器控制
    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);

    // 悬浮窗口控制
    floatingStart.addEventListener('click', startTimer);
    floatingPause.addEventListener('click', pauseTimer);
    closeFloating.addEventListener('click', () => {
        if (timerState.isRunning) {
            if (confirm('计时器正在运行，确定关闭悬浮窗口吗？')) {
                floatingTimer.style.display = 'none';
            }
        } else {
            floatingTimer.style.display = 'none';
        }
    });

    // 模式切换
    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (timerState.isRunning) {
                showNotification('请先暂停计时器', 'warning');
                return;
            }
            switchMode(btn.dataset.mode);
        });
    });

    // 返回任务列表
    backToTasksBtn.addEventListener('click', () => {
        if (timerState.isRunning) {
            floatingTimer.style.display = 'block';
        }
        showTaskScreen();
    });

    // 设置
    settingsBtn.addEventListener('click', openSettings);
    closeModal.addEventListener('click', closeSettings);
    saveSettingsBtn.addEventListener('click', saveSettings);

    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            closeSettings();
        }
    });

    // 日历
    calendarBtn.addEventListener('click', showCalendarScreen);
    backToTasksFromCalendar.addEventListener('click', showTaskScreen);
    prevMonthBtn.addEventListener('click', () => changeMonth(-1));
    nextMonthBtn.addEventListener('click', () => changeMonth(1));
    
    // 日期详情
    closeDateDetail.addEventListener('click', closeDateDetailModal);
    dateDetailModal.addEventListener('click', (e) => {
        if (e.target === dateDetailModal) {
            closeDateDetailModal();
        }
    });

    // AI功能
    aiAssistBtn.addEventListener('click', openAIAssist);
    closeAiAssist.addEventListener('click', closeAIAssistModal);
    analyzeTaskBtn.addEventListener('click', analyzeTask);
    aiAssistModal.addEventListener('click', (e) => {
        if (e.target === aiAssistModal) {
            closeAIAssistModal();
        }
    });

    aiSummaryBtn.addEventListener('click', openAISummary);
    closeAiSummary.addEventListener('click', closeAISummaryModal);
    generateSummaryBtn.addEventListener('click', generateAISummary);
    aiSummaryModal.addEventListener('click', (e) => {
        if (e.target === aiSummaryModal) {
            closeAISummaryModal();
        }
    });

    closeUpgrade.addEventListener('click', closeUpgradeModal);
    upgradeModal.addEventListener('click', (e) => {
        if (e.target === upgradeModal) {
            closeUpgradeModal();
        }
    });

    refreshInsights.addEventListener('click', () => {
        updateAIInsights();
        showNotification('AI分析已刷新', 'info');
    });

    // 升级按钮
    document.querySelectorAll('.btn-upgrade, .btn-upgrade-annual').forEach(btn => {
        btn.addEventListener('click', () => {
            showNotification('演示版本，实际使用时会跳转到支付页面', 'info');
        });
    });

    // AI升级提示点击
    document.querySelectorAll('.ai-upgrade-hint').forEach(hint => {
        hint.addEventListener('click', showUpgradeModal);
        hint.style.cursor = 'pointer';
    });

    // 庆祝界面
    continueCelebration.addEventListener('click', hideCelebration);
    celebrationScreen.addEventListener('click', (e) => {
        if (e.target === celebrationScreen) {
            hideCelebration();
        }
    });

    // 请求通知权限
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }

    // 键盘快捷键
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT') return;

        if (e.code === 'Space') {
            e.preventDefault();
            if (currentView === 'focus') {
                if (timerState.isRunning) {
                    pauseTimer();
                } else {
                    startTimer();
                }
            }
        } else if (e.code === 'KeyR') {
            if (currentView === 'focus') {
                resetTimer();
            }
        } else if (e.code === 'Escape') {
            if (currentView === 'focus') {
                backToTasksBtn.click();
            }
        }
    });

    // 窗口大小改变时重新调整canvas
    window.addEventListener('resize', () => {
        if (celebrationScreen.classList.contains('show')) {
            fireworksCanvas.width = window.innerWidth;
            fireworksCanvas.height = window.innerHeight;
        }
    });
}

// ==================== 启动应用 ====================
init();
