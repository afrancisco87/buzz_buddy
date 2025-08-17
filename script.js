class BACCalculator {
    constructor() {
        this.drinks = [];
        this.startTime = null;
        this.chart = null;
        this.currentBAC = 0;
        
        this.initializeEventListeners();
        this.initializeChart();
        this.startBACTimer();
    }

    initializeEventListeners() {
        // Drink button listeners
        document.querySelectorAll('.drink-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const drinkType = e.currentTarget.dataset.drink;
                this.showCustomizeSection(drinkType);
                this.addDrink(drinkType);
            });
        });

        // Weight and gender change listeners
        document.getElementById('weight').addEventListener('change', () => this.updateBAC());
        document.getElementById('gender').addEventListener('change', () => this.updateBAC());
    }

    showCustomizeSection(drinkType) {
        // Hide all customize sections
        document.querySelectorAll('.customize-section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Show the selected one
        document.getElementById(`${drinkType}-customize`).classList.add('active');
    }

    addDrink(type) {
        const now = new Date();
        // Round to nearest minute for new drinks
        now.setSeconds(0, 0);
        
        if (!this.startTime) {
            this.startTime = now;
        }

        // Get drink parameters
        const volume = parseFloat(document.getElementById(`${type}-volume`).value);
        const abv = parseFloat(document.getElementById(`${type}-abv`).value);

        const drink = {
            id: Date.now(),
            type: type,
            volume: volume,
            abv: abv,
            time: now,
            minutesFromStart: this.startTime ? (now - this.startTime) / (1000 * 60) : 0
        };

        this.drinks.push(drink);
        this.updateDrinkLog();
        this.updateBAC();
        this.updateChart();
    }

    calculateBAC() {
        if (this.drinks.length === 0) return 0;
        
        // Use the most recent drink's time as the reference point
        const mostRecentDrink = [...this.drinks].sort((a, b) => b.time - a.time)[0];
        const referenceTime = mostRecentDrink.time;
        
        return this.calculateBACAtTime(referenceTime);
    }

    updateBAC() {
        this.currentBAC = this.calculateBAC();
        document.getElementById('current-bac-value').textContent = this.currentBAC.toFixed(3);
        
        // Update status
        const statusElement = document.getElementById('bac-status');
        statusElement.className = 'bac-status';
        
        if (this.currentBAC < 0.01) {
            statusElement.textContent = 'Sober';
            statusElement.classList.add('status-sober');
        } else if (this.currentBAC < 0.08) {
            statusElement.textContent = 'Buzzed';
            statusElement.classList.add('status-buzzed');
        } else {
            statusElement.textContent = 'Drunk';
            statusElement.classList.add('status-drunk');
        }
        
        // Update driving prediction
        this.updateDrivingPrediction();
    }

    updateDrivingPrediction() {
        const predictionElement = document.getElementById('prediction-time');
        const predictionContainer = document.getElementById('driving-prediction');
        
        if (this.currentBAC <= 0.08) {
            predictionElement.textContent = 'Below Limit';
            predictionElement.className = 'prediction-time prediction-ready';
            predictionContainer.style.borderColor = '#48bb78';
        } else {
            const timeToSafe = this.calculateTimeToBAC(0.08);
            if (timeToSafe) {
                const hours = Math.floor(timeToSafe / 60);
                const minutes = Math.ceil(timeToSafe % 60);
                let timeString = '';
                
                if (hours > 0) {
                    timeString = `${hours}h ${minutes}m`;
                } else {
                    timeString = `${minutes}m`;
                }
                
                predictionElement.textContent = timeString;
                predictionElement.className = 'prediction-time prediction-waiting';
                predictionContainer.style.borderColor = '#ed8936';
            } else {
                predictionElement.textContent = 'Ready Now!';
                predictionElement.className = 'prediction-time prediction-ready';
                predictionContainer.style.borderColor = '#48bb78';
            }
        }
    }

    calculateTimeToBAC(targetBAC) {
        if (this.currentBAC <= targetBAC) return 0;
        
        // Use the most recent drink's time as the reference point
        const mostRecentDrink = [...this.drinks].sort((a, b) => b.time - a.time)[0];
        const referenceTime = mostRecentDrink ? mostRecentDrink.time : new Date();
        
        // Check every 15 minutes (same as graph resolution)
        for (let minutes = 0; minutes <= 720; minutes += 15) { // Check up to 12 hours
            const futureTime = new Date(referenceTime.getTime() + minutes * 60 * 1000);
            const bacAtTime = this.calculateBACAtTime(futureTime);
            
            if (bacAtTime <= targetBAC) {
                return minutes;
            }
        }
        
        return 720; // Max 12 hours if not found
    }

    updateDrinkLog() {
        const drinkList = document.getElementById('drink-list');
        
        if (this.drinks.length === 0) {
            drinkList.innerHTML = '<p class="no-drinks">No drinks logged yet</p>';
            return;
        }

        drinkList.innerHTML = this.drinks.map(drink => `
            <div class="drink-item" data-drink-id="${drink.id}">
                <div class="drink-info horizontal">
                    <select class="edit-type" onchange="bacCalculator.updateDrink(${drink.id}, 'type', this.value)">
                        <option value="beer" ${drink.type === 'beer' ? 'selected' : ''}>🍺 Beer</option>
                        <option value="wine" ${drink.type === 'wine' ? 'selected' : ''}>🍷 Wine</option>
                        <option value="mixed" ${drink.type === 'mixed' ? 'selected' : ''}>🍸 Mixed Drink</option>
                    </select>
                    
                    <div class="input-group-inline">
                        <input type="number" class="edit-volume" value="${drink.volume}" step="0.1" min="1" max="32"
                               onchange="bacCalculator.updateDrink(${drink.id}, 'volume', parseFloat(this.value))">
                        <span>oz</span>
                    </div>
                    
                    <div class="input-group-inline">
                        <input type="number" class="edit-abv" value="${drink.abv}" step="0.1" min="0.1" max="50"
                               onchange="bacCalculator.updateDrink(${drink.id}, 'abv', parseFloat(this.value))">
                        <span>%</span>
                    </div>
                    
                    <div class="datetime-group">
                        <input type="date" class="edit-date" value="${this.formatDate(drink.time)}"
                               onchange="bacCalculator.updateDrinkDateTime(${drink.id})">
                        <input type="time" class="edit-time" value="${this.formatTime(drink.time)}"
                               onchange="bacCalculator.updateDrinkDateTime(${drink.id})">
                    </div>
                </div>
                <button class="delete-btn" onclick="bacCalculator.removeDrink(${drink.id})">×</button>
            </div>
        `).join('');
    }

    formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    formatTime(date) {
        // Round to nearest minute
        const rounded = new Date(date);
        rounded.setSeconds(0, 0);
        rounded.setMinutes(Math.round(rounded.getMinutes()));
        
        const hours = String(rounded.getHours()).padStart(2, '0');
        const minutes = String(rounded.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
    }

    formatDateTimeLocal(date) {
        // Round to nearest minute
        const rounded = new Date(date);
        rounded.setSeconds(0, 0);
        rounded.setMinutes(Math.round(rounded.getMinutes()));
        
        // Format for datetime-local input
        const year = rounded.getFullYear();
        const month = String(rounded.getMonth() + 1).padStart(2, '0');
        const day = String(rounded.getDate()).padStart(2, '0');
        const hours = String(rounded.getHours()).padStart(2, '0');
        const minutes = String(rounded.getMinutes()).padStart(2, '0');
        
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    updateDrinkDateTime(id) {
        const drinkItem = document.querySelector(`[data-drink-id="${id}"]`);
        const dateInput = drinkItem.querySelector('.edit-date');
        const timeInput = drinkItem.querySelector('.edit-time');
        
        const dateValue = dateInput.value;
        const timeValue = timeInput.value;
        
        if (dateValue && timeValue) {
            const newDateTime = new Date(`${dateValue}T${timeValue}`);
            this.updateDrink(id, 'time', newDateTime);
        }
    }

    updateDrink(id, field, value) {
        const drink = this.drinks.find(d => d.id === id);
        if (!drink) return;
        
        // If drink type is changed, update to default volume and ABV
        if (field === 'type' && drink.type !== value) {
            const defaults = this.getDrinkDefaults(value);
            drink.type = value;
            drink.volume = defaults.volume;
            drink.abv = defaults.abv;
        } else {
            drink[field] = value;
        }
        
        // If time was updated, recalculate minutesFromStart
        if (field === 'time' && this.startTime) {
            drink.minutesFromStart = (drink.time - this.startTime) / (1000 * 60);
            
            // Re-sort drinks by time
            this.drinks.sort((a, b) => a.time - b.time);
            
            // Update start time if this drink is now the earliest
            const earliestDrink = this.drinks[0];
            if (earliestDrink.time < this.startTime) {
                this.startTime = earliestDrink.time;
                // Recalculate all minutesFromStart
                this.drinks.forEach(d => {
                    d.minutesFromStart = (d.time - this.startTime) / (1000 * 60);
                });
            }
        }
        
        this.updateDrinkLog();
        this.updateBAC();
        this.updateChart();
    }

    getDrinkDefaults(type) {
        const defaults = {
            beer: { volume: 12, abv: 5.0 },
            wine: { volume: 5, abv: 12.0 },
            mixed: { volume: 8, abv: 20.0 }
        };
        return defaults[type] || defaults.beer;
    }

    removeDrink(id) {
        this.drinks = this.drinks.filter(drink => drink.id !== id);
        this.updateDrinkLog();
        this.updateBAC();
        this.updateChart();
    }

    getDrinkEmoji(type) {
        const emojis = {
            beer: '🍺',
            wine: '🍷',
            mixed: '🍸'
        };
        return emojis[type] || '🥤';
    }

    formatDrinkType(type) {
        const types = {
            beer: 'Beer',
            wine: 'Wine',
            mixed: 'Mixed Drink'
        };
        return types[type] || type;
    }

    initializeChart() {
        const ctx = document.getElementById('bacChart').getContext('2d');
        
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'BAC',
                    data: [],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }, {
                    label: 'Current BAC',
                    data: [],
                    backgroundColor: '#f56565',
                    borderColor: '#f56565',
                    pointRadius: 8,
                    pointHoverRadius: 10,
                    showLine: false
                }, {
                    label: 'Legal Limit (0.08)',
                    data: [],
                    borderColor: '#dc2626',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderDash: [10, 5],
                    pointRadius: 0,
                    fill: false,
                    tension: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 0.3,
                        title: {
                            display: true,
                            text: 'Blood Alcohol Content (BAC)'
                        },
                        ticks: {
                            callback: function(value) {
                                return value.toFixed(3);
                            }
                        }
                    },
                    x: {
                        type: 'time',
                        time: {
                            unit: 'hour',
                            displayFormats: {
                                hour: 'h:mm a'
                            }
                        },
                        title: {
                            display: true,
                            text: 'Time of Day'
                        },
                        ticks: {
                            maxTicksLimit: 10
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: true
                    },
                    title: {
                        display: true,
                        text: 'BAC Over Time'
                    }
                }
            }
        });
    }

    updateChart() {
        if (!this.startTime) return;

        // Get the most recent drink to determine red dot position
        const mostRecentDrink = [...this.drinks].sort((a, b) => b.time - a.time)[0];
        const mostRecentTime = mostRecentDrink ? mostRecentDrink.time : this.startTime;
        
        // Calculate when BAC will return to zero from the most recent drink time
        let soberTime = new Date(mostRecentTime.getTime() + (8 * 60 * 60 * 1000)); // Default 8 hours
        
        // Find when BAC actually reaches zero by checking future time points
        for (let hours = 1; hours <= 12; hours++) {
            const testTime = new Date(mostRecentTime.getTime() + (hours * 60 * 60 * 1000));
            const bacAtTime = this.calculateBACAtTime(testTime);
            if (bacAtTime <= 0.001) { // Essentially zero
                soberTime = testTime;
                break;
            }
        }
        
        // Determine the end time (ensure we show until sober + 1 hour buffer)
        const endTime = new Date(soberTime.getTime() + (60 * 60 * 1000)); // Add 1 hour buffer
        
        // Generate BAC curve data starting from first drink time
        const dataPoints = [];
        
        // Create time points every 15 minutes from start to end
        for (let timePoint = new Date(this.startTime); timePoint <= endTime; timePoint.setMinutes(timePoint.getMinutes() + 15)) {
            const bac = this.calculateBACAtTime(timePoint);
            
            dataPoints.push({
                x: timePoint.getTime(), // Use timestamp for x-axis
                y: bac
            });
        }

        // Current BAC point (red dot) - positioned at most recent drink time
        const currentBACPoint = {
            x: mostRecentTime.getTime(),
            y: this.currentBAC
        };

        // Legal limit line data (0.08 BAC)
        const legalLimitData = [];
        for (let timePoint = new Date(this.startTime); timePoint <= endTime; timePoint.setMinutes(timePoint.getMinutes() + 15)) {
            legalLimitData.push({
                x: timePoint.getTime(),
                y: 0.08
            });
        }

        this.chart.data.datasets[0].data = dataPoints;
        this.chart.data.datasets[1].data = [currentBACPoint];
        this.chart.data.datasets[2].data = legalLimitData;
        
        this.chart.update();
    }

    formatTimeLabel(date) {
        // Format time as "5:30 PM" style
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    }

    calculateBACAtTime(targetTime) {
        const weight = parseFloat(document.getElementById('weight').value);
        const gender = document.getElementById('gender').value;
        const r = gender === 'male' ? 0.68 : 0.55;
        
        let totalAlcohol = 0;
        
        this.drinks.forEach(drink => {
            if (drink.time <= targetTime) {
                const alcoholGrams = (drink.volume * drink.abv / 100) * 23.36;
                const hoursElapsed = (targetTime - drink.time) / (1000 * 60 * 60);
                const remainingAlcohol = Math.max(0, alcoholGrams - (hoursElapsed * 4.5));
                totalAlcohol += remainingAlcohol;
            }
        });

        const bac = (totalAlcohol / (weight * 453.592 * r)) * 100;
        return Math.max(0, bac);
    }

    startBACTimer() {
        // Update BAC every minute
        setInterval(() => {
            this.updateBAC();
            if (this.drinks.length > 0) {
                this.updateChart();
            }
        }, 60000);
    }
}

// Initialize the app when the page loads
let bacCalculator;
document.addEventListener('DOMContentLoaded', () => {
    bacCalculator = new BACCalculator();
});
