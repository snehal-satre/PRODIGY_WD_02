// ===================================
// DOM Elements Selection
// ===================================
const hoursDisplay = document.getElementById('hours');
const minutesDisplay = document.getElementById('minutes');
const secondsDisplay = document.getElementById('seconds');
const millisecondsDisplay = document.getElementById('milliseconds');

const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const lapBtn = document.getElementById('lapBtn');
const clearLapsBtn = document.getElementById('clearLapsBtn');

const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const lapList = document.getElementById('lapList');
const lapCount = document.getElementById('lapCount');

const fastestLapDisplay = document.getElementById('fastestLap');
const averageLapDisplay = document.getElementById('averageLap');
const totalTimeDisplay = document.getElementById('totalTime');

// ===================================
// Stopwatch State Variables
// ===================================
let startTime = 0;
let elapsedTime = 0;
let timerInterval = null;
let isRunning = false;
let isPaused = false;
let lapTimes = [];
let lapCounter = 0;

// ===================================
// Stopwatch Core Functions
// ===================================

/**
 * Start the stopwatch
 * Initializes the timer and begins counting time
 */
function startStopwatch() {
    if (!isRunning) {
        // Ensure clean start from zero if this is a fresh start
        if (!isPaused && elapsedTime === 0) {
            startTime = Date.now();
        } else {
            // Resume from paused state
            startTime = Date.now() - elapsedTime;
        }
        
        timerInterval = setInterval(updateDisplay, 10); // Update every 10ms for smooth display
        isRunning = true;
        isPaused = false;
        
        console.log('Stopwatch started from:', formatTime(elapsedTime));
        
        // Update UI state
        updateButtonStates();
        updateStatus('running');
        
        // Add visual feedback
        addStartAnimation();
    }
}

/**
 * Pause the stopwatch
 * Stops the timer but preserves the current time
 */
function pauseStopwatch() {
    if (isRunning) {
        clearInterval(timerInterval);
        isRunning = false;
        isPaused = true;
        
        // Update UI state
        updateButtonStates();
        updateStatus('paused');
        
        // Add visual feedback
        addPauseAnimation();
    }
}

/**
 * Reset the stopwatch
 * Clears all time and lap data
 */
function resetStopwatch() {
    // Stop the timer
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    // Reset state variables
    startTime = 0;
    elapsedTime = 0;
    isRunning = false;
    isPaused = false;
    lapTimes = [];
    lapCounter = 0;
    
    // Reset display to zero
    hoursDisplay.textContent = '00';
    minutesDisplay.textContent = '00';
    secondsDisplay.textContent = '00';
    millisecondsDisplay.textContent = '00';
    totalTimeDisplay.textContent = '00:00:00:00';
    
    // Clear lap times
    clearLapTimes();
    
    // Reset statistics
    fastestLapDisplay.textContent = '--:--:--:--';
    averageLapDisplay.textContent = '--:--:--:--';
    
    // Update UI state
    updateButtonStates();
    updateStatus('stopped');
    
    // Add visual feedback
    addResetAnimation();
    
    console.log('Stopwatch reset to 00:00:00:00');
}

/**
 * Record a lap time
 * Captures the current time and adds it to the lap list
 */
function recordLap() {
    if (isRunning && elapsedTime > 0) {
        lapCounter++;
        
        // Create lap time object
        const lapTime = {
            number: lapCounter,
            time: elapsedTime,
            formattedTime: formatTime(elapsedTime),
            diff: calculateLapDifference(elapsedTime)
        };
        
        // Add to lap times array
        lapTimes.push(lapTime);
        
        console.log('Lap recorded:', lapTime);
        
        // Update display
        addLapToDisplay(lapTime);
        updateLapCount();
        updateStatistics();
        
        // Add visual feedback
        addLapAnimation();
        
        // Scroll to latest lap
        scrollToLatestLap();
    } else {
        console.log('Cannot record lap - stopwatch not running or no time elapsed');
    }
}

/**
 * Update the time display
 * Calculates elapsed time and updates all display elements
 */
function updateDisplay() {
    elapsedTime = Date.now() - startTime;
    
    const time = formatTime(elapsedTime);
    
    // Update display elements with smooth transitions
    updateTimeDisplay(hoursDisplay, time.hours);
    updateTimeDisplay(minutesDisplay, time.minutes);
    updateTimeDisplay(secondsDisplay, time.seconds);
    updateTimeDisplay(millisecondsDisplay, time.milliseconds);
    
    // Update total time display
    totalTimeDisplay.textContent = `${time.hours}:${time.minutes}:${time.seconds}:${time.milliseconds}`;
}

/**
 * Format time into hours, minutes, seconds, and milliseconds
 * @param {number} time - Time in milliseconds
 * @returns {object} Formatted time object
 */
function formatTime(time) {
    const totalSeconds = Math.floor(time / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = Math.floor((time % 1000) / 10);
    
    return {
        hours: padZero(hours),
        minutes: padZero(minutes),
        seconds: padZero(seconds),
        milliseconds: padZero(milliseconds)
    };
}

/**
 * Pad single digit numbers with leading zero
 * @param {number} num - Number to pad
 * @returns {string} Padded number as string
 */
function padZero(num) {
    return num.toString().padStart(2, '0');
}

/**
 * Update individual time display with animation
 * @param {HTMLElement} element - Display element to update
 * @param {string} value - New time value
 */
function updateTimeDisplay(element, value) {
    if (element.textContent !== value) {
        element.style.transform = 'scale(1.1)';
        element.textContent = value;
        setTimeout(() => {
            element.style.transform = 'scale(1)';
        }, 100);
    }
}

/**
 * Calculate lap time difference
 * @param {number} currentTime - Current lap time in milliseconds
 * @returns {string} Formatted time difference
 */
function calculateLapDifference(currentTime) {
    if (lapTimes.length === 0) {
        return '+00:00:00:00';
    }
    
    const previousLapTime = lapTimes[lapTimes.length - 1].time;
    const difference = currentTime - previousLapTime;
    const formattedDiff = formatTime(difference);
    
    return `+${formattedDiff.hours}:${formattedDiff.minutes}:${formattedDiff.seconds}:${formattedDiff.milliseconds}`;
}

// ===================================
// UI Update Functions
// ===================================

/**
 * Update button states based on stopwatch status
 */
function updateButtonStates() {
    startBtn.disabled = isRunning;
    pauseBtn.disabled = !isRunning;
    resetBtn.disabled = !isRunning && !isPaused && elapsedTime === 0;
    lapBtn.disabled = !isRunning;
    clearLapsBtn.disabled = lapTimes.length === 0;
}

/**
 * Update status indicator
 * @param {string} status - Current status ('running', 'paused', 'stopped')
 */
function updateStatus(status) {
    // Remove all status classes
    statusDot.classList.remove('running', 'paused', 'stopped');
    
    // Add current status class
    statusDot.classList.add(status);
    
    // Update status text
    switch (status) {
        case 'running':
            statusText.textContent = 'Running';
            break;
        case 'paused':
            statusText.textContent = 'Paused';
            break;
        case 'stopped':
            statusText.textContent = 'Ready';
            break;
        default:
            statusText.textContent = 'Ready';
    }
}

/**
 * Update lap count display
 */
function updateLapCount() {
    const count = lapTimes.length;
    lapCount.textContent = `${count} ${count === 1 ? 'lap' : 'laps'}`;
}

/**
 * Add lap time to display
 * @param {object} lapTime - Lap time object
 */
function addLapToDisplay(lapTime) {
    // Remove empty state if this is the first lap
    if (lapTimes.length === 1) {
        lapList.innerHTML = '';
    }
    
    // Create lap element
    const lapElement = document.createElement('div');
    lapElement.className = 'lap-item latest';
    lapElement.innerHTML = `
        <span class="lap-number">Lap ${lapTime.number}</span>
        <span class="lap-time">${lapTime.formattedTime}</span>
        <span class="lap-diff">${lapTime.diff}</span>
    `;
    
    // Add to beginning of list (latest first)
    lapList.insertBefore(lapElement, lapList.firstChild);
    
    // Remove latest class from previous lap
    const previousLatest = lapList.querySelector('.lap-item:nth-child(2)');
    if (previousLatest) {
        previousLatest.classList.remove('latest');
    }
}

/**
 * Clear all lap times
 */
function clearLapTimes() {
    lapList.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-hourglass-start"></i>
            <p>No lap times recorded yet</p>
            <p>Start the stopwatch and press "Lap" to record times</p>
        </div>
    `;
    updateLapCount();
}

/**
 * Update statistics display
 */
function updateStatistics() {
    if (lapTimes.length === 0) {
        fastestLapDisplay.textContent = '--:--:--:--';
        averageLapDisplay.textContent = '--:--:--:--';
        return;
    }
    
    // Calculate fastest lap
    const fastestLap = lapTimes.reduce((fastest, current) => 
        current.time < fastest.time ? current : fastest
    );
    fastestLapDisplay.textContent = fastestLap.formattedTime;
    
    // Calculate average lap time
    const totalTime = lapTimes.reduce((sum, lap) => sum + lap.time, 0);
    const averageTime = totalTime / lapTimes.length;
    const formattedAverage = formatTime(averageTime);
    averageLapDisplay.textContent = `${formattedAverage.hours}:${formattedAverage.minutes}:${formattedAverage.seconds}:${formattedAverage.milliseconds}`;
}

// ===================================
// Animation Functions
// ===================================

/**
 * Add start animation
 */
function addStartAnimation() {
    startBtn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        startBtn.style.transform = 'scale(1)';
    }, 200);
    
    // Add pulse effect to display
    const timeContainer = document.querySelector('.time-container');
    timeContainer.style.animation = 'pulse 0.5s ease';
    setTimeout(() => {
        timeContainer.style.animation = '';
    }, 500);
}

/**
 * Add pause animation
 */
function addPauseAnimation() {
    pauseBtn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        pauseBtn.style.transform = 'scale(1)';
    }, 200);
}

/**
 * Add reset animation
 */
function addResetAnimation() {
    resetBtn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        resetBtn.style.transform = 'scale(1)';
    }, 200);
    
    // Add fade effect to display
    const timeDigits = document.querySelectorAll('.time-digit');
    timeDigits.forEach(digit => {
        digit.style.opacity = '0.5';
        setTimeout(() => {
            digit.style.opacity = '1';
        }, 300);
    });
}

/**
 * Add lap animation
 */
function addLapAnimation() {
    lapBtn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        lapBtn.style.transform = 'scale(1)';
    }, 200);
}

/**
 * Scroll to latest lap in the list
 */
function scrollToLatestLap() {
    const latestLap = lapList.firstElementChild;
    if (latestLap) {
        latestLap.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest'
        });
    }
}

// ===================================
// Event Listeners
// ===================================

// Start button
startBtn.addEventListener('click', startStopwatch);

// Pause button
pauseBtn.addEventListener('click', pauseStopwatch);

// Reset button
resetBtn.addEventListener('click', resetStopwatch);

// Lap button
lapBtn.addEventListener('click', recordLap);

// Clear laps button
clearLapsBtn.addEventListener('click', () => {
    lapTimes = [];
    lapCounter = 0;
    clearLapTimes();
    updateStatistics();
    updateButtonStates();
    
    // Add visual feedback
    clearLapsBtn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        clearLapsBtn.style.transform = 'scale(1)';
    }, 200);
});

// ===================================
// Keyboard Shortcuts
// ===================================

document.addEventListener('keydown', (e) => {
    // Prevent shortcuts when typing in input fields
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
    }
    
    switch (e.key) {
        case ' ':
        case 'Space':
            e.preventDefault();
            if (!isRunning) {
                startStopwatch();
            } else {
                pauseStopwatch();
            }
            break;
        case 'r':
        case 'R':
            e.preventDefault();
            resetStopwatch();
            break;
        case 'l':
        case 'L':
            e.preventDefault();
            if (isRunning) {
                recordLap();
            }
            break;
        case 'Escape':
            e.preventDefault();
            if (isRunning) {
                pauseStopwatch();
            }
            break;
    }
});

// ===================================
// Initialize Application
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    // Reset all values to ensure clean start from zero
    startTime = 0;
    elapsedTime = 0;
    isRunning = false;
    isPaused = false;
    lapTimes = [];
    lapCounter = 0;
    
    // Clear any existing timer
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    // Initialize display with zeros
    hoursDisplay.textContent = '00';
    minutesDisplay.textContent = '00';
    secondsDisplay.textContent = '00';
    millisecondsDisplay.textContent = '00';
    totalTimeDisplay.textContent = '00:00:00:00';
    
    // Initialize UI state
    updateButtonStates();
    updateStatus('stopped');
    
    // Clear lap display
    clearLapTimes();
    
    // Reset statistics
    fastestLapDisplay.textContent = '--:--:--:--';
    averageLapDisplay.textContent = '--:--:--:--';
    
    // Add loading animation removal
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
    
    // Add helpful console messages for development
    console.log('Chrono Stopwatch Application Initialized Successfully!');
    console.log('Features:');
    console.log('- Precision timing with millisecond accuracy');
    console.log('- Lap time recording and statistics');
    console.log('- Keyboard shortcuts (Space: Start/Pause, R: Reset, L: Lap)');
    console.log('- Responsive design for all devices');
    console.log('- Modern glassmorphism UI design');
    console.log('Stopwatch is ready to start from 00:00:00:00');
});

// ===================================
// Utility Functions
// ===================================

/**
 * Export functions for potential use in other scripts
 */
window.Chrono = {
    start: startStopwatch,
    pause: pauseStopwatch,
    reset: resetStopwatch,
    lap: recordLap,
    getTime: () => elapsedTime,
    getLapTimes: () => [...lapTimes],
    formatTime
};
