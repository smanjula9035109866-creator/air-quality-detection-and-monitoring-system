// Constants for AQI Breakpoints (Simplified US EPA Standards)
const breakpoints = {
    pm25: [
        { cLow: 0.0, cHigh: 12.0, iLow: 0, iHigh: 50 },
        { cLow: 12.1, cHigh: 35.4, iLow: 51, iHigh: 100 },
        { cLow: 35.5, cHigh: 55.4, iLow: 101, iHigh: 150 },
        { cLow: 55.5, cHigh: 150.4, iLow: 151, iHigh: 200 },
        { cLow: 150.5, cHigh: 250.4, iLow: 201, iHigh: 300 },
        { cLow: 250.5, cHigh: 350.4, iLow: 301, iHigh: 400 },
        { cLow: 350.5, cHigh: 500.4, iLow: 401, iHigh: 500 }
    ],
    pm10: [
        { cLow: 0, cHigh: 54, iLow: 0, iHigh: 50 },
        { cLow: 55, cHigh: 154, iLow: 51, iHigh: 100 },
        { cLow: 155, cHigh: 254, iLow: 101, iHigh: 150 },
        { cLow: 255, cHigh: 354, iLow: 151, iHigh: 200 },
        { cLow: 355, cHigh: 424, iLow: 201, iHigh: 300 },
        { cLow: 425, cHigh: 504, iLow: 301, iHigh: 400 },
        { cLow: 505, cHigh: 604, iLow: 401, iHigh: 500 }
    ],
    co: [
        { cLow: 0.0, cHigh: 4.4, iLow: 0, iHigh: 50 },
        { cLow: 4.5, cHigh: 9.4, iLow: 51, iHigh: 100 },
        { cLow: 9.5, cHigh: 12.4, iLow: 101, iHigh: 150 },
        { cLow: 12.5, cHigh: 15.4, iLow: 151, iHigh: 200 },
        { cLow: 15.5, cHigh: 30.4, iLow: 201, iHigh: 300 },
        { cLow: 30.5, cHigh: 40.4, iLow: 301, iHigh: 400 },
        { cLow: 40.5, cHigh: 50.4, iLow: 401, iHigh: 500 }
    ],
    no2: [
        { cLow: 0, cHigh: 53, iLow: 0, iHigh: 50 },
        { cLow: 54, cHigh: 100, iLow: 51, iHigh: 100 },
        { cLow: 101, cHigh: 360, iLow: 101, iHigh: 150 },
        { cLow: 361, cHigh: 649, iLow: 151, iHigh: 200 },
        { cLow: 650, cHigh: 1249, iLow: 201, iHigh: 300 },
        { cLow: 1250, cHigh: 1649, iLow: 301, iHigh: 400 },
        { cLow: 1650, cHigh: 2049, iLow: 401, iHigh: 500 }
    ],
    so2: [
        { cLow: 0, cHigh: 35, iLow: 0, iHigh: 50 },
        { cLow: 36, cHigh: 75, iLow: 51, iHigh: 100 },
        { cLow: 76, cHigh: 185, iLow: 101, iHigh: 150 },
        { cLow: 186, cHigh: 304, iLow: 151, iHigh: 200 },
        { cLow: 305, cHigh: 604, iLow: 201, iHigh: 300 },
        { cLow: 605, cHigh: 804, iLow: 301, iHigh: 400 },
        { cLow: 805, cHigh: 1004, iLow: 401, iHigh: 500 }
    ],
    // Custom mapping for CO2 indoor air quality as a pseudo-AQI index
    co2: [
        { cLow: 0, cHigh: 1000, iLow: 0, iHigh: 50 },
        { cLow: 1001, cHigh: 1500, iLow: 51, iHigh: 100 },
        { cLow: 1501, cHigh: 2000, iLow: 101, iHigh: 150 },
        { cLow: 2001, cHigh: 5000, iLow: 151, iHigh: 200 },
        { cLow: 5001, cHigh: 10000, iLow: 201, iHigh: 300 },
        { cLow: 10001, cHigh: 40000, iLow: 301, iHigh: 500 }
    ]
};

const aqiCategories = [
    { max: 50, color: '#22c55e', label: 'Good', desc: 'Air quality is considered satisfactory, and air pollution poses little or no risk.' },
    { max: 100, color: '#eab308', label: 'Moderate', desc: 'Air quality is acceptable; however, there may be a moderate health concern for a very small number of people.' },
    { max: 150, color: '#f97316', label: 'Unhealthy for Sensitive Groups', desc: 'Members of sensitive groups may experience health effects. The general public is not likely to be affected.' },
    { max: 200, color: '#ef4444', label: 'Unhealthy', desc: 'Everyone may begin to experience health effects; members of sensitive groups may experience more serious health effects.' },
    { max: 300, color: '#8b5cf6', label: 'Very Unhealthy', desc: 'Health warnings of emergency conditions. The entire population is more likely to be affected.' },
    { max: Infinity, color: '#ef4444', label: 'Hazardous', desc: 'Health alert: everyone may experience more serious health effects.' } // Adjusted to red for hazardous
];

// Elements
const form = document.getElementById('aqi-form');
const inputs = form.querySelectorAll('input');
const overallAqiEl = document.getElementById('overall-aqi');
const aqiStatusEl = document.getElementById('aqi-status');
const aqiDescEl = document.getElementById('aqi-description');
const aqiCircleEl = document.getElementById('aqi-circle');
const dominantPollutantContainer = document.getElementById('dominant-pollutant-container');
const dominantPollutantEl = document.getElementById('dominant-pollutant');
const subIndicesContainer = document.getElementById('sub-indices');
const healthStatusTextEl = document.getElementById('health-status-text');
const healthStatusContainer = document.getElementById('health-status-container');
let barChartInstance = null;
let pieChartInstance = null;

// Helper Function: Calculate individual AQI
function calculateSubIndex(pollutant, value) {
    if (value === null || isNaN(value)) return null;
    
    const table = breakpoints[pollutant];
    // Find the matching range
    const range = table.find(r => value >= r.cLow && value <= r.cHigh);
    
    if (range) {
        // Linear interpolation formula
        const aqi = ((range.iHigh - range.iLow) / (range.cHigh - range.cLow)) * (value - range.cLow) + range.iLow;
        return Math.round(aqi);
    }
    
    // If value exceeds max defined in table, extrapolate based on highest category
    const lastRange = table[table.length - 1];
    if (value > lastRange.cHigh) {
        const aqi = ((lastRange.iHigh - lastRange.iLow) / (lastRange.cHigh - lastRange.cLow)) * (value - lastRange.cLow) + lastRange.iLow;
        return Math.round(aqi);
    }
    
    return null;
}

// Helper Function: Get category info based on AQI value
function getCategoryInfo(aqi) {
    return aqiCategories.find(c => aqi <= c.max);
}

// Update UI
function updateUI() {
    let subIndices = [];
    
    inputs.forEach(input => {
        const value = parseFloat(input.value);
        if (!isNaN(value)) {
            const aqi = calculateSubIndex(input.id, value);
            if (aqi !== null) {
                subIndices.push({
                    name: input.id.toUpperCase(),
                    value: aqi
                });
            }
        }
    });

    if (subIndices.length === 0) {
        // Reset state
        overallAqiEl.textContent = '--';
        aqiStatusEl.textContent = 'Enter values to calculate';
        aqiStatusEl.style.color = 'var(--text-primary)';
        aqiDescEl.textContent = 'Please enter at least one pollutant concentration to see the dynamic AQI.';
        aqiCircleEl.style.background = `conic-gradient(from 0deg, var(--bg-color), var(--bg-color))`;
        aqiCircleEl.style.boxShadow = `0 0 30px rgba(0,0,0,0.3)`;
        overallAqiEl.style.color = 'var(--text-primary)';
        dominantPollutantContainer.classList.remove('show');
        subIndicesContainer.innerHTML = '';
        if (barChartInstance) { barChartInstance.destroy(); barChartInstance = null; }
        if (pieChartInstance) { pieChartInstance.destroy(); pieChartInstance = null; }
        healthStatusContainer.style.borderLeftColor = 'var(--text-secondary)';
        healthStatusTextEl.textContent = 'Enter values or fetch a location to see health recommendations.';
        return;
    }

    // Determine Overall AQI
    const overallAqiObj = subIndices.reduce((prev, current) => (prev.value > current.value) ? prev : current);
    const overallAqi = overallAqiObj.value;
    const dominantName = overallAqiObj.name;
    
    const categoryInfo = getCategoryInfo(overallAqi);

    // Update Main Display
    overallAqiEl.textContent = overallAqi;
    overallAqiEl.style.color = categoryInfo.color;
    aqiStatusEl.textContent = categoryInfo.label;
    aqiStatusEl.style.color = categoryInfo.color;
    aqiDescEl.textContent = categoryInfo.desc;

    // Animate Circle
    aqiCircleEl.style.background = `conic-gradient(from 0deg, ${categoryInfo.color} ${Math.min(overallAqi / 500 * 360, 360)}deg, transparent 0)`;
    aqiCircleEl.style.boxShadow = `0 0 40px ${categoryInfo.color}66`;

    // Update Dominant Pollutant
    dominantPollutantEl.textContent = dominantName;
    dominantPollutantContainer.classList.add('show');

    // Update Sub-Indices Cards
    subIndicesContainer.innerHTML = '';
    subIndices.forEach((sub, index) => {
        const catInfo = getCategoryInfo(sub.value);
        const card = document.createElement('div');
        card.className = 'sub-index-card';
        card.style.borderTopColor = catInfo.color;
        card.style.animationDelay = `${index * 0.1}s`;
        
        card.innerHTML = `
            <span class="name">${sub.name}</span>
            <span class="val" style="color: ${catInfo.color}">${sub.value}</span>
        `;
        subIndicesContainer.appendChild(card);
    });

    // Update Health Status
    healthStatusContainer.style.borderLeftColor = categoryInfo.color;
    
    let healthRec = '';
    if (overallAqi <= 50) healthRec = "It's a great day to be active outside! Open your windows to bring in fresh air.";
    else if (overallAqi <= 100) healthRec = "Unusually sensitive people should consider reducing prolonged or heavy exertion.";
    else if (overallAqi <= 150) healthRec = "The general public is not likely to be affected. Sensitive groups should reduce prolonged outdoor exertion.";
    else if (overallAqi <= 200) healthRec = "Everyone may begin to experience health effects. Avoid prolonged or heavy exertion outdoors.";
    else if (overallAqi <= 300) healthRec = "Health warnings of emergency conditions. Children, active adults, and people with respiratory disease should avoid all outdoor exertion.";
    else healthRec = "Health alert: everyone may experience more serious health effects. Stay indoors and keep activity levels low.";
    
    healthStatusTextEl.textContent = healthRec;

    // Charts update
    const labels = subIndices.map(s => s.name);
    const data = subIndices.map(s => s.value);
    const colors = subIndices.map(s => getCategoryInfo(s.value).color);

    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = "'Outfit', sans-serif";
    Chart.defaults.font.size = 13;

    // Common Tooltip Styling (Material Look)
    const tooltipOptions = {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleFont: { size: 14, weight: '600' },
        bodyFont: { size: 14 },
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1
    };

    // Bar Chart
    const barCtx = document.getElementById('barChart').getContext('2d');
    if (barChartInstance) barChartInstance.destroy();
    barChartInstance = new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'AQI Sub-Index',
                data: data,
                backgroundColor: colors,
                borderRadius: 6,
                borderWidth: 0,
                barPercentage: 0.6,
                categoryPercentage: 0.8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                title: { display: true, text: 'Pollutant AQI Comparison', color: '#f8fafc', font: { size: 16, weight: '600' }, padding: { bottom: 20 } },
                tooltip: tooltipOptions
            },
            scales: {
                y: { 
                    beginAtZero: true, 
                    grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
                    border: { display: false }
                },
                x: { 
                    grid: { display: false, drawBorder: false },
                    border: { display: false }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            }
        }
    });

    // Pie Chart
    const pieCtx = document.getElementById('pieChart').getContext('2d');
    if (pieChartInstance) pieChartInstance.destroy();
    pieChartInstance = new Chart(pieCtx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderWidth: 0,
                hoverOffset: 10,
                cutout: '65%'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: 10 },
            plugins: {
                legend: { 
                    position: 'bottom',
                    labels: { padding: 20, usePointStyle: true, pointStyle: 'circle' }
                },
                title: { display: true, text: 'Pollutant Breakdown', color: '#f8fafc', font: { size: 16, weight: '600' }, padding: { bottom: 10 } },
                tooltip: tooltipOptions
            },
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            }
        }
    });
}

// Event Listeners
inputs.forEach(input => {
    input.addEventListener('input', updateUI);
});

form.addEventListener('reset', () => {
    // Small timeout to allow the reset to happen before updating UI
    setTimeout(updateUI, 10);
});

// Initial Setup
updateUI();

// Location Fetch Logic
const locationInput = document.getElementById('location-input');
const fetchLocationBtn = document.getElementById('fetch-location-btn');

fetchLocationBtn.addEventListener('click', async () => {
    const location = locationInput.value.trim();
    if (!location) {
        alert("Please enter a location.");
        return;
    }

    fetchLocationBtn.disabled = true;
    fetchLocationBtn.textContent = 'Fetching...';

    try {
        // Step 1: Geocoding
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`);
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
            alert("Location not found. Try another city name.");
            return;
        }

        const { latitude, longitude, name, admin1, country } = geoData.results[0];

        // Step 2: Air Quality API
        const aqiRes = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,carbon_dioxide`);
        const aqiData = await aqiRes.json();
        
        const current = aqiData.current;

        // Fill Inputs and trigger UI update
        // Open-Meteo returns most values in μg/m³, carbon_dioxide in ppm
        if (current.pm2_5 !== null) document.getElementById('pm25').value = current.pm2_5;
        if (current.pm10 !== null) document.getElementById('pm10').value = current.pm10;
        
        // Convert CO from μg/m³ to ppm (1 ppm ≈ 1145 μg/m³)
        if (current.carbon_monoxide !== null) {
            document.getElementById('co').value = (current.carbon_monoxide / 1145).toFixed(2);
        }
        
        // Convert NO2 from μg/m³ to ppb (1 ppb ≈ 1.88 μg/m³)
        if (current.nitrogen_dioxide !== null) {
            document.getElementById('no2').value = Math.round(current.nitrogen_dioxide / 1.88);
        }
        
        // Convert SO2 from μg/m³ to ppb (1 ppb ≈ 2.62 μg/m³)
        if (current.sulphur_dioxide !== null) {
            document.getElementById('so2').value = Math.round(current.sulphur_dioxide / 2.62);
        }

        // CO2 is provided in ppm
        if (current.carbon_dioxide !== null) {
            document.getElementById('co2').value = Math.round(current.carbon_dioxide);
        } else {
            document.getElementById('co2').value = '';
        }
        
        // Update input field with formatted location name
        locationInput.value = `${name}, ${admin1 || country}`;
        
        updateUI();

    } catch (error) {
        console.error(error);
        alert("Failed to fetch air quality data. Please check your connection.");
    } finally {
        fetchLocationBtn.disabled = false;
        fetchLocationBtn.textContent = 'Fetch Real-Time Data';
    }
});
