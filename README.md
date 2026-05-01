# Breathe - Dynamic Air Quality Index Calculator

A premium, glassmorphism-styled web application to dynamically calculate the Air Quality Index (AQI) based on various pollutant levels. It features real-time calculation and the ability to fetch live air quality data for any location.

## How it Works
The application uses the standard US EPA mathematical formulas and breakpoints to calculate sub-indices for PM2.5, PM10, CO, NO2, and SO2. It instantly determines the overall AQI and the primary pollutant.

## How to Run

Since this is a lightweight Vanilla HTML/CSS/JS application, there are no dependencies to install and no complex servers to start.

### Method 1: Direct File Opening (Easiest)
1. Open your file explorer (`Finder` on Mac).
2. Navigate to the project folder: `/Users/sheethal/Documents/projects/air_quality_determine`.
3. Double-click the `index.html` file.
4. It will open directly in your default web browser.

### Method 2: Using VS Code Live Server (Recommended for Editing)
If you are modifying the code and want to see changes automatically:
1. Open this folder in VS Code.
2. Install the **Live Server** extension by Ritwick Dey.
3. Right-click the `index.html` file in the sidebar and select **Open with Live Server** (or click "Go Live" in the bottom right corner).
4. The app will launch in your browser at `http://127.0.0.1:5500`.

### Method 3: Simple Python Server (Terminal)
If you prefer running a local server from the terminal:
1. Open your terminal.
2. Navigate to the project directory: `cd /Users/sheethal/Documents/projects/air_quality_determine`
3. Run the following command: `python3 -m http.server 8000`
4. Open your browser and go to `http://localhost:8000`

## How to Stop

Because this is a static website, "stopping" it depends on how you ran it:

- **If you used Method 1 (Direct Open):** Simply close the browser tab where the application is open. There is no background process running.
- **If you used Method 2 (Live Server):** Click the "Port: 5500" button in the bottom right corner of VS Code to stop the server, then close the browser tab.
- **If you used Method 3 (Python Server):** Go to the terminal where you ran the command and press `Ctrl + C` on your keyboard to terminate the server. Then close your browser tab.

# air-quality-detection-and-monitoring-system
