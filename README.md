# Smart Vehicle Telemetry & Cockpit Dashboard

A React Native and Expo-based automotive cockpit dashboard prototype that simulates real-time vehicle telemetry and provides vehicle health monitoring, drive modes, trip analytics, and sensor diagnostics.

## Features

- **Live Vehicle Telemetry:** Simulated speed, RPM, fuel level, engine temperature, and battery voltage.
- **Drive Modes:** Eco, Normal, and Sport modes with different simulated driving behaviours.
- **Vehicle Health Monitoring:** Dynamic vehicle health status with warning and critical alerts.
- **Trip Analytics:** Distance travelled, average speed, maximum speed, trip duration, and selected drive mode.
- **Sensor Diagnostics:** Engine, battery, fuel, and temperature sensor status monitoring.
- **System Health Overview:** Overall system health percentage based on simulated sensor readings.
- **Dashboard Controls:** Start, pause, and reset simulation.

## Technology Stack

- React Native
- Expo
- JavaScript
- React Native StyleSheet
- React Native Safe Area Context

## Getting Started

### Prerequisites

- Node.js
- VS Code
- Expo Go installed on an Android or iOS device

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

5. Scan the QR code using Expo Go on your phone. Keep your phone and computer connected to the same Wi-Fi network.

## Project Purpose

This project demonstrates an interactive automotive cockpit dashboard concept, focusing on vehicle telemetry visualization, driving modes, health monitoring, and diagnostic feedback.

## Important Disclaimer

This is a **simulation-based prototype** developed for learning and demonstration purposes. All vehicle telemetry and sensor readings are generated demo values. The application is not connected to a real vehicle, ECU, OBD device, or embedded controller. Diagnostic thresholds are illustrative and are not manufacturer-approved vehicle specifications.

## Future Improvements

- Real vehicle data integration through supported hardware interfaces
- Native Android implementation
- Historical trip data and analytics
- Advanced diagnostic monitoring
- Cloud-based vehicle data storage
