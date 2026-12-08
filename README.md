# Smart Vehicle Telemetry & Cockpit Dashboard

A React Native and Expo-based automotive cockpit dashboard prototype that simulates vehicle telemetry and provides interactive vehicle health monitoring, multiple driving modes, trip analytics, and sensor diagnostics.

## 🚗 Project Overview

The **Smart Vehicle Telemetry & Cockpit Dashboard** is a mobile application prototype designed to demonstrate automotive cockpit interface concepts and vehicle monitoring functionality.

It simulates vehicle parameters and provides real-time dashboard updates, health alerts, sensor fault detection, and diagnostic history.

## ✨ Features

### 1. Live Vehicle Telemetry
- Simulated vehicle speed
- Engine RPM monitoring
- Fuel level monitoring
- Engine temperature monitoring
- Battery voltage monitoring
- Start, pause, and reset controls

### 2. Multiple Driving Modes
- **Eco Mode:** Lower acceleration and speed limits.
- **Normal Mode:** Balanced driving behaviour.
- **Sport Mode:** Higher acceleration and speed limits.

### 3. Vehicle Health Monitoring
- Dynamic vehicle health status.
- Healthy, warning, and critical states.
- Smart alerts based on simulated vehicle parameters.

### 4. Trip Analytics
- Distance travelled
- Average speed
- Maximum speed
- Trip duration
- Selected driving mode

### 5. Sensor Diagnostics
- Engine sensor monitoring
- Battery sensor monitoring
- Fuel sensor monitoring
- Temperature sensor monitoring
- Individual sensor health status
- Overall system health percentage

### 6. Sensor Fault Overview
- Active fault identification
- Critical fault count
- Fault severity monitoring
- Sensor-level diagnostic messages

### 7. Diagnostic History
- Records newly detected faults.
- Tracks changes in fault severity.
- Records when faults are resolved.
- Stores diagnostic history locally using AsyncStorage.
- Displays recent events and supports viewing the full history.



## 📸 Application Screenshots

<p align="center">
  <img src="screenshots/img%201%20.jpeg" width="220" alt="Cockpit Dashboard" />
  <img src="screenshots/img%202%20.jpeg" width="220" alt="Vehicle Health Monitoring" />
</p>

<p align="center">
  <img src="screenshots/img%203.jpeg" width="220" alt="Trip Analytics" />
  <img src="screenshots/img%204.jpeg" width="220" alt="Sensor Diagnostics" />
</p>

<p align="center">
  <img src="screenshots/img%205.jpeg" width="220" alt="Sensor Fault Overview and Diagnostic History" />
</p>



## 🛠️ Technology Stack

- **React Native** – Mobile application development
- **Expo** – Development and testing environment
- **JavaScript** – Application logic and telemetry simulation
- **React Hooks** – State management and lifecycle handling
- **React Native StyleSheet** – UI styling
- **React Native Safe Area Context** – Safe area handling
- **AsyncStorage** – Local diagnostic history persistence
- **Git & GitHub** – Version control and source code management

## 📱 Getting Started

### Prerequisites

- Node.js and npm
- VS Code
- Expo Go installed on an Android device

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/shahwaz-55/smart-vehicle-telemetry-cockpit-dashboard.git
   ```

2. Navigate to the project directory:

   ```bash
   cd smart-vehicle-telemetry-cockpit-dashboard
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the Expo development server:

   ```bash
   npx expo start
   ```

5. Scan the displayed QR code using Expo Go on your Android device. Keep your phone and computer connected to the same Wi-Fi network.

## 🎯 Project Objectives

- Explore automotive cockpit dashboard concepts.
- Understand vehicle telemetry visualization.
- Implement sensor monitoring and fault detection logic.
- Develop dynamic vehicle health alerts.
- Practice mobile application development using React Native and Expo.
- Demonstrate local data persistence for diagnostic events.

## ⚠️ Important Disclaimer

This application is a **simulation-based prototype** developed for learning and demonstration purposes.

All vehicle telemetry values and sensor readings are generated demo data. The application is not connected to a real vehicle, ECU, OBD device, or embedded controller.

Diagnostic thresholds are illustrative and are not manufacturer-approved vehicle specifications. This prototype is not intended for real-world vehicle monitoring or safety-critical use.

## 🚀 Future Improvements

- Integration with real vehicle data through supported hardware interfaces.
- Native Android implementation.
- Cloud-based vehicle data storage and synchronization.
- Advanced diagnostic analytics.
- Historical trip storage and reporting.

## 👨‍💻 Developer

**Shahwaz Alam**

GitHub: [@shahwaz-55](https://github.com/shahwaz-55)

**Repository:** [Smart Vehicle Telemetry & Cockpit Dashboard](https://github.com/shahwaz-55/smart-vehicle-telemetry-cockpit-dashboard)