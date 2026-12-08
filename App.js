import React, { useEffect, useState, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

const initialTelemetry = {
  speed: 0,
  rpm: 820,
  fuel: 72,
  temperature: 88,
  battery: 12.6,

  distance: 0,
  maxSpeed: 0,
  elapsedSeconds: 0,
};
const DRIVE_MODES = {
  Eco: {
    maxSpeed: 80,
    acceleration: 2,
    deceleration: 2,
    rpmFactor: 26,
    fuelUsage: 0.04,
  },
  Normal: {
    maxSpeed: 120,
    acceleration: 4,
    deceleration: 3,
    rpmFactor: 32,
    fuelUsage: 0.08,
  },
  Sport: {
    maxSpeed: 180,
    acceleration: 7,
    deceleration: 4,
    rpmFactor: 40,
    fuelUsage: 0.12,
  },
};

function getVehicleAlerts(data) {
  const alerts = [];

  if (data.temperature >= 100) {
    alerts.push({
      level: "critical",
      message: "Critical engine temperature detected",
    });
  } else if (data.temperature >= 95) {
    alerts.push({
      level: "warning",
      message: "Engine temperature is elevated",
    });
  }

  if (data.fuel <= 15) {
    alerts.push({
      level: "critical",
      message: "Critical fuel level - refuel required",
    });
  } else if (data.fuel <= 25) {
    alerts.push({
      level: "warning",
      message: "Fuel level is running low",
    });
  }

  if (data.battery < 11.8) {
    alerts.push({
      level: "critical",
      message: "Critical battery voltage detected",
    });
  } else if (data.battery < 12.2) {
    alerts.push({
      level: "warning",
      message: "Battery voltage is below normal",
    });
  }

  return alerts;
}

function getSensorDiagnostics(telemetry) {
  const sensors = [
    {
      name: "Engine Sensor",
      value: telemetry.rpm,
      unit: "RPM",
      healthy: telemetry.rpm < 6000,
      severity: telemetry.rpm >= 6000 ? "critical" : "normal",
      message:
        telemetry.rpm >= 6000
          ? "Engine RPM is above the safe demo threshold"
          : "Engine sensor operating normally",
    },
    {
      name: "Battery Sensor",
      value: telemetry.battery,
      unit: "V",
      healthy: telemetry.battery >= 12.2,
      severity:
        telemetry.battery < 11.8
          ? "critical"
          : telemetry.battery < 12.2
          ? "warning"
          : "normal",
      message:
        telemetry.battery < 11.8
          ? "Critical battery voltage detected"
          : telemetry.battery < 12.2
          ? "Battery voltage is low"
          : "Battery sensor operating normally",
    },
    {
      name: "Fuel Sensor",
      value: telemetry.fuel,
      unit: "%",
      healthy: telemetry.fuel > 15,
      severity:
        telemetry.fuel <= 15
          ? "critical"
          : telemetry.fuel <= 25
          ? "warning"
          : "normal",
      message:
        telemetry.fuel <= 15
          ? "Critical fuel level detected"
          : telemetry.fuel <= 25
          ? "Fuel level is low"
          : "Fuel sensor operating normally",
    },
    {
      name: "Temperature Sensor",
      value: telemetry.temperature,
      unit: "°C",
      healthy: telemetry.temperature < 95,
      severity:
        telemetry.temperature >= 100
          ? "critical"
          : telemetry.temperature >= 95
          ? "warning"
          : "normal",
      message:
        telemetry.temperature >= 100
          ? "Critical engine temperature detected"
          : telemetry.temperature >= 95
          ? "Engine temperature is elevated"
          : "Temperature sensor operating normally",
    },
  ];

  const healthyCount = sensors.filter(
    (sensor) => sensor.healthy
  ).length;

  const activeFaults = sensors.filter(
    (sensor) => !sensor.healthy
  );

  return {
    sensors,
    healthPercentage: Math.round(
      (healthyCount / sensors.length) * 100
    ),
    activeFaults,
    faultCount: activeFaults.length,
  };
}

function MetricCard({ label, value, unit, accent, footer, progress }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>

      <View style={styles.metricValueRow}>
        <Text style={styles.metricValue}>{value}</Text>
        <Text style={styles.metricUnit}>{unit}</Text>
      </View>

      <View style={styles.metricTrack}>
        <View
          style={[
            styles.metricFill,
            {
              width: `${Math.max(0, Math.min(progress, 100))}%`,
              backgroundColor: accent,
            },
          ]}
        />
      </View>

      {!!footer && (
        <Text style={styles.metricFooter}>{footer}</Text>
      )}
    </View>
  );
}

export default function App() {
  const [running, setRunning] = useState(false);
  const [telemetry, setTelemetry] = useState(initialTelemetry);
  const [driveMode, setDriveMode] = useState("Normal");
  const [diagnosticHistory, setDiagnosticHistory] = useState([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [showAllHistory, setShowAllHistory] = useState(false);

  const previousFaultsRef = useRef({});
  
  const averageSpeed =
  telemetry.elapsedSeconds > 0
    ? telemetry.distance / (telemetry.elapsedSeconds / 3600)
    : 0;
  useEffect(() => {
  const loadDiagnosticHistory = async () => {
    try {
      const savedHistory = await AsyncStorage.getItem(
        "diagnosticHistory"
      );

      if (savedHistory) {
        const parsedHistory = JSON.parse(savedHistory);

        if (Array.isArray(parsedHistory)) {
          setDiagnosticHistory(parsedHistory);
        }
      }
    } catch (error) {
      console.log("Failed to load diagnostic history:", error);
    } finally {
      setHistoryLoaded(true);
    }
  };

  loadDiagnosticHistory();
}, []);

useEffect(() => {
  if (!historyLoaded) return;

  const saveDiagnosticHistory = async () => {
    try {
      await AsyncStorage.setItem(
        "diagnosticHistory",
        JSON.stringify(diagnosticHistory)
      );
    } catch (error) {
      console.log("Failed to save diagnostic history:", error);
    }
  };

  saveDiagnosticHistory();
}, [diagnosticHistory, historyLoaded]);

  

  useEffect(() => {
  if (!running) return undefined;

  const config = DRIVE_MODES[driveMode];

  const timer = setInterval(() => {
    setTelemetry((current) => {
      const change =
        Math.random() > 0.48
          ? config.acceleration
          : -config.deceleration;

      const nextSpeed = Math.max(
        0,
        Math.min(config.maxSpeed, current.speed + change)
      );

      return {
        ...current,
        speed: nextSpeed,

        rpm: Math.round(
          820 + nextSpeed * config.rpmFactor + Math.random() * 180
        ),

        fuel: Math.max(0, current.fuel - config.fuelUsage),

        temperature: Math.min(
          108,
          Math.round(88 + nextSpeed * 0.17)
        ),

        battery: Number(
          (11.7 + Math.random() * 1.1).toFixed(1)
        ),

        distance:
          current.distance + (nextSpeed * 1.2) / 3600,

        maxSpeed: Math.max(current.maxSpeed, nextSpeed),

        elapsedSeconds: current.elapsedSeconds + 1.2,
      };
    });
  }, 1200);

  return () => clearInterval(timer);
}, [running, driveMode]);

  const reset = () => {
    setRunning(false);
    setTelemetry({ ...initialTelemetry });
  };

  const alerts = getVehicleAlerts(telemetry);
  const diagnostics = getSensorDiagnostics(telemetry);
  
useEffect(() => {
  if (!historyLoaded) return;

  const previousFaults = previousFaultsRef.current;
  const currentFaults = {};
  const newEvents = [];

  diagnostics.activeFaults.forEach((fault) => {
    currentFaults[fault.name] = fault;

    const previousFault = previousFaults[fault.name];

    if (!previousFault) {
      newEvents.push({
        id: `${Date.now()}-${fault.name}`,
        name: fault.name,
        severity: fault.severity,
        message: fault.message,
        status: "ACTIVE",
        timestamp: new Date().toLocaleString(),
      });
    } else if (previousFault.severity !== fault.severity) {
      newEvents.push({
        id: `${Date.now()}-${fault.name}`,
        name: fault.name,
        severity: fault.severity,
        message: `Severity changed: ${fault.message}`,
        status: "UPDATED",
        timestamp: new Date().toLocaleString(),
      });
    }
  });

  Object.keys(previousFaults).forEach((name) => {
    if (!currentFaults[name]) {
      newEvents.push({
        id: `${Date.now()}-${name}-resolved`,
        name,
        severity: previousFaults[name].severity,
        message: `${name} returned to normal`,
        status: "RESOLVED",
        timestamp: new Date().toLocaleString(),
      });
    }
  });

  previousFaultsRef.current = currentFaults;

  if (newEvents.length > 0) {
    setDiagnosticHistory((current) =>
      [...newEvents, ...current].slice(0, 20)
    );
  }
}, [
  telemetry.rpm,
  telemetry.battery,
  telemetry.fuel,
  telemetry.temperature,
  historyLoaded,
]);

  const activeFaultCount = diagnostics.faultCount;
  const criticalFaultCount = diagnostics.activeFaults.filter(
  (fault) => fault.severity === "critical"
).length;
  const tripMinutes = Math.floor(telemetry.elapsedSeconds / 60);

const tripSeconds = Math.floor(telemetry.elapsedSeconds % 60);

const tripDuration = `${String(tripMinutes).padStart(2, "0")}:${String(
  tripSeconds
).padStart(2, "0")}`;

  const criticalCount = alerts.filter(
    (alert) => alert.level === "critical"
  ).length;

  const warningCount = alerts.filter(
    (alert) => alert.level === "warning"
  ).length;

  const vehicleStatus =
    criticalCount > 0
      ? "Critical"
      : warningCount > 0
      ? "Warning"
      : "Healthy";

  const alertColors =
    vehicleStatus === "Critical"
      ? {
          background: "#351A20",
          border: "#873B46",
          iconBackground: "#71303A",
          icon: "!",
          title: "#FFB5BC",
          description: "#D99AA2",
        }
      : vehicleStatus === "Warning"
      ? {
          background: "#352B18",
          border: "#80602C",
          iconBackground: "#755522",
          icon: "!",
          title: "#FFD68B",
          description: "#D9BA83",
        }
      : {
          background: "#102721",
          border: "#205343",
          iconBackground: "#1C5B48",
          icon: "OK",
          title: "#B5EBD3",
          description: "#7FAE9B",
        };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#080D16"
      />

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>
              SMART VEHICLE SYSTEMS
            </Text>

            <Text style={styles.heading}>
              Cockpit{" "}
              <Text style={styles.headingAccent}>
                Dashboard
              </Text>
            </Text>

            <Text style={styles.subheading}>
              VEHICLE TELEMETRY - SIMULATION MODE
            </Text>
          </View>

          <View
            style={[
              styles.statusPill,
              running ? styles.statusLive : styles.statusIdle,
            ]}
          >
            <View
              style={[
                styles.statusDot,
                running && styles.statusDotLive,
              ]}
            />

            <Text style={styles.statusText}>
              {running ? "LIVE" : "STANDBY"}
            </Text>
          </View>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <Text style={styles.cardOverline}>
              CURRENT SPEED
            </Text>

            <Text style={styles.modeTag}>
              D - NORMAL
            </Text>
          </View>

          <View style={styles.speedRow}>
            <Text style={styles.speedValue}>
              {Math.round(telemetry.speed)}
            </Text>

            <Text style={styles.speedUnit}>
              km/h
            </Text>
          </View>

          <View style={styles.speedTrack}>
            <View
              style={[
                styles.speedFill,
                {
                  width: `${(telemetry.speed / 120) * 100}%`,
                },
              ]}
            />
          </View>

          <View style={styles.speedScale}>
            {["0", "30", "60", "90", "120"].map((value) => (
              <Text key={value} style={styles.scaleText}>
                {value}
              </Text>
            ))}
          </View>

          <View style={styles.heroDivider} />

          <View style={styles.engineRow}>
            <View>
              <Text style={styles.smallLabel}>
                ENGINE RPM
              </Text>

              <Text style={styles.engineValue}>
                {telemetry.rpm.toLocaleString("en-IN")}{" "}
                <Text style={styles.engineUnit}>rpm</Text>
              </Text>
            </View>

            <View style={styles.engineRight}>
              <Text style={styles.smallLabel}>GEAR</Text>

              <Text style={styles.gearValue}>
                {running ? "D" : "P"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.driveModeSection}>
  <Text style={styles.driveModeTitle}>
    DRIVE MODE
  </Text>

  <View style={styles.driveModeRow}>
    {Object.keys(DRIVE_MODES).map((mode) => (
      <TouchableOpacity
        key={mode}
        activeOpacity={0.8}
        style={[
          styles.driveModeButton,
          driveMode === mode && styles.driveModeButtonActive,
        ]}
        onPress={() => setDriveMode(mode)}
      >
        <Text
          style={[
            styles.driveModeButtonText,
            driveMode === mode && styles.driveModeButtonTextActive,
          ]}
        >
          {mode.toUpperCase()}
        </Text>
      </TouchableOpacity>
    ))}
  </View>
</View>

        <View style={styles.sectionHeadingRow}>
          <Text style={styles.sectionTitle}>
            Vehicle Health
          </Text>

          <Text style={styles.sectionHint}>
            LIVE SENSOR DATA
          </Text>
        </View>

        <View style={styles.metricsGrid}>
          <MetricCard
            label="FUEL LEVEL"
            value={Math.round(telemetry.fuel)}
            unit="%"
            accent="#F6B94A"
            progress={telemetry.fuel}
            footer="Estimated tank level"
          />

          <MetricCard
            label="ENGINE TEMP."
            value={telemetry.temperature}
            unit="°C"
            accent="#FF806B"
            progress={(telemetry.temperature / 120) * 100}
            footer="Operating temperature"
          />

          <MetricCard
            label="BATTERY"
            value={telemetry.battery.toFixed(1)}
            unit="V"
            accent="#55D69E"
            progress={(telemetry.battery / 15) * 100}
            footer="Electrical system"
          />

          <MetricCard
            label="ENGINE LOAD"
            value={
              running
                ? Math.min(
                    92,
                    Math.round(18 + telemetry.speed * 0.5)
                  )
                : 0
            }
            unit="%"
            accent="#7EA7FF"
            progress={
              running
                ? Math.min(92, 18 + telemetry.speed * 0.5)
                : 0
            }
            footer="Calculated simulation"
          />
        </View>

        <View
          style={[
            styles.alertCard,
            {
              backgroundColor: alertColors.background,
              borderColor: alertColors.border,
            },
          ]}
        >
          <View
            style={[
              styles.alertIcon,
              { backgroundColor: alertColors.iconBackground },
            ]}
          >
            <Text style={styles.alertIconText}>
              {alertColors.icon}
            </Text>
          </View>

          <View style={styles.alertCopy}>
            <Text
              style={[
                styles.alertTitle,
                { color: alertColors.title },
              ]}
            >
              Vehicle Status: {vehicleStatus}
            </Text>

            <Text
              style={[
                styles.alertDescription,
                { color: alertColors.description },
              ]}
            >
              {alerts.length === 0
                ? "No simulated warnings detected. All monitored values are within demo limits."
                : `${criticalCount} critical and ${warningCount} warning alert(s) detected.`}
            </Text>
          </View>
        </View>

        {alerts.length > 0 && (
          <View style={styles.warningList}>
            <Text style={styles.warningHeading}>
              ACTIVE WARNINGS
            </Text>

            {alerts.map((alert, index) => (
              <View key={`${alert.message}-${index}`} style={styles.warningItem}>
                <View
                  style={[
                    styles.warningDot,
                    {
                      backgroundColor:
                        alert.level === "critical"
                          ? "#FF6474"
                          : "#F6B94A",
                    },
                  ]}
                />

                <View style={styles.warningTextContainer}>
                  <Text style={styles.warningMessage}>
                    {alert.message}
                  </Text>

                  <Text style={styles.warningLevel}>
                    {alert.level.toUpperCase()}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.tripSection}>
  <View style={styles.tripHeader}>
    <Text style={styles.tripTitle}>Trip Analytics</Text>
    <Text style={styles.tripHint}>SESSION SUMMARY</Text>
  </View>

  <View style={styles.tripGrid}>
    <View style={styles.tripCard}>
      <Text style={styles.tripLabel}>DISTANCE</Text>
      <Text style={styles.tripValue}>
        {telemetry.distance.toFixed(2)}
        <Text style={styles.tripUnit}> km</Text>
      </Text>
    </View>

    <View style={styles.tripCard}>
      <Text style={styles.tripLabel}>AVERAGE SPEED</Text>
      <Text style={styles.tripValue}>
        {averageSpeed.toFixed(1)}
        <Text style={styles.tripUnit}> km/h</Text>
      </Text>
    </View>

    <View style={styles.tripCard}>
      <Text style={styles.tripLabel}>MAX SPEED</Text>
      <Text style={styles.tripValue}>
        {telemetry.maxSpeed}
        <Text style={styles.tripUnit}> km/h</Text>
      </Text>
    </View>

    <View style={styles.tripCard}>
      <Text style={styles.tripLabel}>DURATION</Text>
      <Text style={styles.tripValue}>
        {tripDuration}
        <Text style={styles.tripUnit}> min</Text>
      </Text>
    </View>

    <View style={styles.tripCard}>
      <Text style={styles.tripLabel}>DRIVE MODE</Text>
      <Text style={styles.tripValue}>{driveMode}</Text>
    </View>
  </View>
</View>

<View style={styles.diagnosticsSection}>
  <Text style={styles.diagnosticsTitle}>
    Sensor Diagnostics
  </Text>

  <View style={styles.healthOverview}>
    <Text style={styles.healthLabel}>
      Overall System Health
    </Text>
    <Text style={styles.healthPercentage}>
      {diagnostics.healthPercentage}%
    </Text>
  </View>

  {diagnostics.sensors.map((sensor) => (
    <View key={sensor.name} style={styles.sensorCard}>
      <View>
        <Text style={styles.sensorName}>
          {sensor.name}
        </Text>
        <Text style={styles.sensorValue}>
          {sensor.value} {sensor.unit}
        </Text>
      </View>

      <Text
        style={[
          styles.sensorStatus,
          {
            color: sensor.healthy ? "#16A34A" : "#DC2626",
          },
        ]}
      >
        {sensor.healthy ? "HEALTHY" : "CHECK"}
      </Text>
    </View>
  ))}
</View>

<View style={styles.faultSection}>
  <Text style={styles.faultTitle}>
    Sensor Fault Overview
  </Text>

  <View style={styles.faultSummary}>
    <View style={styles.faultCard}>
      <Text style={styles.faultNumber}>
        {activeFaultCount}
      </Text>
      <Text style={styles.faultLabel}>
        Active Faults
      </Text>
    </View>

    <View style={styles.faultCard}>
      <Text style={[styles.faultNumber, { color: "#DC2626" }]}>
        {criticalFaultCount}
      </Text>
      <Text style={styles.faultLabel}>
        Critical Faults
      </Text>
    </View>
  </View>

  {diagnostics.activeFaults.length === 0 ? (
    <Text style={styles.noFaultText}>
      All sensors are operating normally.
    </Text>
  ) : (
    diagnostics.activeFaults.map((fault) => (
      <View key={fault.name} style={styles.faultItem}>
        <View style={{ flex: 1 }}>
          <Text style={styles.faultSensorName}>
            {fault.name}
          </Text>
          <Text style={styles.faultMessage}>
            {fault.message}
          </Text>
        </View>

        <Text
          style={[
            styles.faultSeverity,
            {
              color:
                fault.severity === "critical"
                  ? "#DC2626"
                  : "#D97706",
            },
          ]}
        >
          {fault.severity.toUpperCase()}
        </Text>
      </View>
    ))
  )}
  
</View>
<View style={styles.historySection}>
  <View style={styles.historyHeader}>
    <Text style={styles.historyTitle}>
      Diagnostic History
    </Text>

    <Text style={styles.historyCount}>
      {diagnosticHistory.length} Events
    </Text>
  </View>

  {diagnosticHistory.length === 0 ? (
    <Text style={styles.emptyHistory}>
      No diagnostic events recorded yet.
    </Text>
  ) : (
    (showAllHistory
  ? diagnosticHistory
  : diagnosticHistory.slice(0, 3)
).map((event) => (
      <View key={event.id} style={styles.historyItem}>
        <View style={{ flex: 1 }}>
          <Text style={styles.historySensor}>
            {event.name}
          </Text>

          <Text style={styles.historyMessage}>
            {event.message}
          </Text>

          <Text style={styles.historyTimestamp}>
            {event.timestamp}
          </Text>
        </View>

        <View>
          <Text
            style={[
              styles.historyStatus,
              {
                color:
                  event.status === "RESOLVED"
                    ? "#16A34A"
                    : event.severity === "critical"
                    ? "#DC2626"
                    : "#D97706",
              },
            ]}
          >
            {event.status}
          </Text>

          <Text style={styles.historySeverity}>
            {event.severity.toUpperCase()}
          </Text>
        </View>
      </View>
        ))
  )}

  {diagnosticHistory.length > 3 && (
    <TouchableOpacity
      style={styles.historyToggle}
      onPress={() => setShowAllHistory((prev) => !prev)}
    >
      <Text style={styles.historyToggleText}>
        {showAllHistory ? "Show Less" : "View All History"}
      </Text>
    </TouchableOpacity>
  )}
</View>

        <View style={styles.controls}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.primaryButton,
              running && styles.stopButton,
            ]}
            onPress={() => setRunning((value) => !value)}
          >
            <Text style={styles.primaryButtonText}>
              {running
                ? "PAUSE SIMULATION"
                : "START SIMULATION"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.resetButton}
            onPress={reset}
          >
            <Text style={styles.resetButtonText}>
              RESET
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.disclaimer}>
          DEMO PROTOTYPE - SIMULATED TELEMETRY - NOT CONNECTED TO A REAL VEHICLE
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#080D16",
  },

  container: {
    padding: 20,
    paddingBottom: 34,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 22,
  },

  eyebrow: {
    color: "#6F849F",
    fontSize: 10,
    letterSpacing: 2.2,
    fontWeight: "800",
    marginBottom: 8,
  },

  heading: {
    color: "#F3F7FC",
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.8,
  },

  headingAccent: {
    color: "#36D6C5",
  },

  subheading: {
    color: "#71839A",
    fontSize: 9,
    letterSpacing: 1.3,
    marginTop: 7,
    fontWeight: "700",
  },

  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },

  statusLive: {
    backgroundColor: "#102B2B",
    borderColor: "#246A61",
  },

  statusIdle: {
    backgroundColor: "#182231",
    borderColor: "#34445B",
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#8391A5",
    marginRight: 6,
  },

  statusDotLive: {
    backgroundColor: "#36D6C5",
  },

  statusText: {
    color: "#B7C7D9",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },

  heroCard: {
    backgroundColor: "#111B2A",
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: "#223248",
  },

  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cardOverline: {
    color: "#8DA0B8",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  modeTag: {
    color: "#36D6C5",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },

  speedRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginTop: 10,
  },

  speedValue: {
    color: "#F5F8FC",
    fontSize: 76,
    lineHeight: 82,
    fontWeight: "300",
    letterSpacing: -4,
  },

  speedUnit: {
    color: "#91A4BC",
    fontSize: 14,
    marginLeft: 10,
    marginBottom: 14,
    fontWeight: "600",
  },

  speedTrack: {
    height: 7,
    backgroundColor: "#26364B",
    borderRadius: 8,
    overflow: "hidden",
    marginTop: 18,
  },

  speedFill: {
    height: 7,
    backgroundColor: "#36D6C5",
    borderRadius: 8,
  },

  speedScale: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },

  scaleText: {
    color: "#667B95",
    fontSize: 9,
  },

  heroDivider: {
    height: 1,
    backgroundColor: "#26364A",
    marginVertical: 18,
  },

  engineRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  smallLabel: {
    color: "#7E91AA",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
  },

  engineValue: {
    color: "#F1F5FA",
    fontSize: 23,
    fontWeight: "700",
    marginTop: 5,
  },

  engineUnit: {
    color: "#8194AC",
    fontSize: 11,
    fontWeight: "500",
  },

  engineRight: {
    alignItems: "flex-end",
  },

  gearValue: {
    color: "#36D6C5",
    fontSize: 25,
    fontWeight: "800",
    marginTop: 2,
  },

  sectionHeadingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 25,
    marginBottom: 13,
  },

  sectionTitle: {
    color: "#EDF3FA",
    fontSize: 16,
    fontWeight: "800",
  },

  sectionHint: {
    color: "#6E829B",
    fontSize: 8,
    letterSpacing: 1,
    fontWeight: "800",
  },

  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  metricCard: {
    width: "48.2%",
    backgroundColor: "#111B2A",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#223248",
    padding: 14,
    marginBottom: 12,
  },

  metricLabel: {
    color: "#8295AD",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },

  metricValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 10,
  },

  metricValue: {
    color: "#F3F7FC",
    fontSize: 27,
    fontWeight: "700",
  },

  metricUnit: {
    color: "#8A9DB4",
    fontSize: 11,
    marginLeft: 5,
  },

  metricTrack: {
    height: 4,
    backgroundColor: "#29394E",
    borderRadius: 5,
    marginTop: 12,
    overflow: "hidden",
  },

  metricFill: {
    height: 4,
    borderRadius: 5,
  },

  metricFooter: {
    color: "#667B95",
    fontSize: 9,
    marginTop: 8,
  },

  alertCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 15,
    padding: 14,
    marginTop: 3,
  },

  alertIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  alertIconText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
  },

  alertCopy: {
    flex: 1,
  },

  alertTitle: {
    fontSize: 12,
    fontWeight: "800",
  },

  alertDescription: {
    fontSize: 9,
    marginTop: 4,
    lineHeight: 14,
  },

  warningList: {
    backgroundColor: "#111B2A",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#29394E",
    padding: 14,
    marginTop: 12,
  },

  warningHeading: {
    color: "#8295AD",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 12,
  },

  warningItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 11,
  },

  warningDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
  },

  warningTextContainer: {
    flex: 1,
  },

  warningMessage: {
    color: "#E5EDF7",
    fontSize: 11,
    fontWeight: "600",
  },

  warningLevel: {
    color: "#8A9DB4",
    fontSize: 8,
    fontWeight: "800",
    marginTop: 4,
    letterSpacing: 1,
  },

  controls: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 19,
  },

  primaryButton: {
    flex: 1,
    backgroundColor: "#27BBAE",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },

  stopButton: {
    backgroundColor: "#B95C55",
  },

  primaryButtonText: {
    color: "#07151A",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.7,
  },

  resetButton: {
    paddingHorizontal: 17,
    paddingVertical: 15,
    marginLeft: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#34465D",
  },

  resetButtonText: {
    color: "#AFC0D3",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },

  disclaimer: {
    color: "#53677F",
    textAlign: "center",
    fontSize: 8,
    letterSpacing: 0.7,
    lineHeight: 14,
    marginTop: 20,
  },
    driveModeSection: {
    marginTop: 22,
    marginBottom: 5,
  },

  driveModeTitle: {
    color: "#EDF3FA",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 12,
  },

  driveModeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },

  driveModeButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#111B2A",
    borderWidth: 1,
    borderColor: "#34465D",
  },

  driveModeButtonActive: {
    backgroundColor: "#123C3B",
    borderColor: "#36D6C5",
  },

  driveModeButtonText: {
    color: "#AFC0D3",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },

  driveModeButtonTextActive: {
    color: "#36D6C5",
  },
    tripSection: {
    marginTop: 24,
    marginBottom: 5,
  },

  tripHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },

  tripTitle: {
    color: "#EDF3FA",
    fontSize: 16,
    fontWeight: "800",
  },

  tripHint: {
    color: "#6E829B",
    fontSize: 8,
    letterSpacing: 1,
    fontWeight: "800",
  },

  tripGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  tripCard: {
    width: "48.2%",
    backgroundColor: "#111B2A",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#223248",
    padding: 14,
    marginBottom: 12,
  },

  tripLabel: {
    color: "#8295AD",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },

  tripValue: {
    color: "#36D6C5",
    fontSize: 22,
    fontWeight: "800",
    marginTop: 10,
  },

  tripUnit: {
    color: "#8A9DB4",
    fontSize: 10,
    fontWeight: "500",
  },
  diagnosticsSection: {
  backgroundColor: "#FFFFFF",
  marginHorizontal: 16,
  marginTop: 20,
  padding: 16,
  borderRadius: 16,
  borderWidth: 1,
  borderColor: "#E2E8F0",
},

diagnosticsTitle: {
  fontSize: 20,
  fontWeight: "bold",
  color: "#0F172A",
  marginBottom: 16,
},

healthOverview: {
  backgroundColor: "#F0FDF4",
  padding: 16,
  borderRadius: 12,
  marginBottom: 14,
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
},

healthLabel: {
  fontSize: 14,
  color: "#166534",
  fontWeight: "600",
},

healthPercentage: {
  fontSize: 24,
  fontWeight: "bold",
  color: "#16A34A",
},

sensorCard: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  paddingVertical: 14,
  borderBottomWidth: 1,
  borderBottomColor: "#E2E8F0",
},

sensorName: {
  fontSize: 15,
  fontWeight: "600",
  color: "#1E293B",
},

sensorValue: {
  fontSize: 13,
  color: "#64748B",
  marginTop: 4,
},

sensorStatus: {
  fontSize: 12,
  fontWeight: "bold",
},
faultSection: {
  backgroundColor: "#FFFFFF",
  marginHorizontal: 16,
  marginTop: 20,
  padding: 16,
  borderRadius: 16,
  borderWidth: 1,
  borderColor: "#E2E8F0",
},

faultTitle: {
  fontSize: 20,
  fontWeight: "bold",
  color: "#0F172A",
  marginBottom: 16,
},

faultSummary: {
  flexDirection: "row",
  gap: 12,
  marginBottom: 16,
},

faultCard: {
  flex: 1,
  backgroundColor: "#F8FAFC",
  padding: 14,
  borderRadius: 12,
  alignItems: "center",
},

faultNumber: {
  fontSize: 26,
  fontWeight: "bold",
  color: "#0F172A",
},

faultLabel: {
  fontSize: 12,
  color: "#64748B",
  marginTop: 4,
},

faultItem: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  paddingVertical: 14,
  borderTopWidth: 1,
  borderTopColor: "#E2E8F0",
},

faultSensorName: {
  fontSize: 14,
  fontWeight: "bold",
  color: "#1E293B",
},

faultMessage: {
  fontSize: 12,
  color: "#64748B",
  marginTop: 4,
},

faultSeverity: {
  fontSize: 11,
  fontWeight: "bold",
  marginLeft: 8,
},

noFaultText: {
  fontSize: 13,
  color: "#16A34A",
  paddingVertical: 12,
  fontWeight: "600",
},
historySection: {
  backgroundColor: "#FFFFFF",
  marginHorizontal: 16,
  marginTop: 20,
  padding: 16,
  borderRadius: 16,
  borderWidth: 1,
  borderColor: "#E2E8F0",
},

historyHeader: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 14,
},

historyTitle: {
  fontSize: 20,
  fontWeight: "bold",
  color: "#0F172A",
},

historyCount: {
  fontSize: 12,
  color: "#64748B",
  fontWeight: "600",
},

emptyHistory: {
  fontSize: 13,
  color: "#64748B",
  paddingVertical: 16,
  textAlign: "center",
},

historyItem: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  paddingVertical: 14,
  borderTopWidth: 1,
  borderTopColor: "#E2E8F0",
},

historySensor: {
  fontSize: 14,
  fontWeight: "bold",
  color: "#1E293B",
},

historyMessage: {
  fontSize: 12,
  color: "#64748B",
  marginTop: 4,
},

historyTimestamp: {
  fontSize: 10,
  color: "#94A3B8",
  marginTop: 5,
},

historyStatus: {
  fontSize: 11,
  fontWeight: "bold",
  textAlign: "right",
},

historySeverity: {
  fontSize: 10,
  color: "#64748B",
  marginTop: 5,
  textAlign: "right",
},
historyToggle: {
  marginTop: 12,
  paddingVertical: 12,
  alignItems: "center",
  borderTopWidth: 1,
  borderTopColor: "#E2E8F0",
},

historyToggleText: {
  fontSize: 13,
  fontWeight: "bold",
  color: "#2563EB",
},
});
