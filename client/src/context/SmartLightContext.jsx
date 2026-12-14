import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { evaluateAllPoles } from '../logic/engine';

const SmartLightContext = createContext(null);

const INITIAL_POLES = [
  { id: 1, name: 'Pole 01', M: false, F: false, wattage: 150, location: 'Sector A - North Entry' },
  { id: 2, name: 'Pole 02', M: false, F: false, wattage: 150, location: 'Sector A - Mid Span' },
  { id: 3, name: 'Pole 03', M: false, F: false, wattage: 150, location: 'Sector B - Central Junction' },
  { id: 4, name: 'Pole 04', M: false, F: false, wattage: 150, location: 'Sector B - Commercial Strip' },
  { id: 5, name: 'Pole 05', M: false, F: false, wattage: 150, location: 'Sector C - South Exit' },
];

const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '');
const API_BASE = configuredApiBase
  ? (configuredApiBase.endsWith('/api') ? configuredApiBase : `${configuredApiBase}/api`)
  : import.meta.env.DEV
    ? '/api'
    : `${window.location.protocol}//${window.location.hostname}:5000/api`;

async function request(path, options) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, options);
  } catch (error) {
    throw new Error(`Could not reach the API at ${API_BASE}: ${error.message}. Start the backend and check its port.`);
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.error || body?.message || `API request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  if (!body) throw new Error(`The API at ${API_BASE}${path} returned an invalid or empty JSON response.`);
  return body;
}

export function SmartLightProvider({ children }) {
  const [env, setEnv] = useState({
    isDark: true,
    isRaining: false,
    isPeakHours: false,
    isEmergency: false,
  });

  const [poles, setPoles] = useState(INITIAL_POLES);
  const [faults, setFaults] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [settings, setSettings] = useState({
    maintenanceEmail: 'maintenance-team@smartlight-ai.gov',
    emailAlertsEnabled: 'true',
    autoCompensation: 'true',
    luxThreshold: '50',
  });
  const [backendOnline, setBackendOnline] = useState(false);
  const [apiStatus, setApiStatus] = useState('CHECKING');
  const [databaseStatus, setDatabaseStatus] = useState('CHECKING');
  const [backendError, setBackendError] = useState('');
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [hardware, setHardware] = useState({ connected: false, connectionStatus: 'Disconnected', selectedPort: null, baudRate: 9600, ldrValue: null, isDark: null, ledState: null, lastUpdated: null, sensorCommunication: 'No data received', sensorOnline: false });
  const [hardwareReadings, setHardwareReadings] = useState([]);
  const [hardwareLogs, setHardwareLogs] = useState([]);

  const evaluatedPoles = evaluateAllPoles(poles, env);
  const prevPolesRef = useRef([]);
  const serialPortRef = useRef(null);
  const serialReaderRef = useRef(null);
  const serialReadTaskRef = useRef(null);
  const serialConnectInProgressRef = useRef(false);
  const intentionalDisconnectRef = useRef(false);
  const mountedRef = useRef(true);
  const previousReadingRef = useRef(null);

  const addToast = useCallback((title, message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const checkBackendHealth = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/health`);
      const health = await response.json();
      const apiOnline = health.api?.status === 'ONLINE';
      const databaseOnline = health.database?.status === 'ONLINE';
      setApiStatus(apiOnline ? 'ONLINE' : 'OFFLINE');
      setDatabaseStatus(health.database?.status || 'UNKNOWN');
      const healthError = health.api?.error || health.database?.error || '';
      setBackendError(healthError || (apiOnline && databaseOnline ? '' : `Health check returned HTTP ${response.status}.`));
      return { apiOnline, databaseOnline };
    } catch (error) {
      setApiStatus('OFFLINE');
      setDatabaseStatus('UNKNOWN');
      setBackendError(`Health check failed at ${API_BASE}/health: ${error.message}`);
      return { apiOnline: false, databaseOnline: false };
    }
  }, []);

  const noteBackendError = useCallback((error) => {
    const message = error?.message || String(error);
    setBackendError(message);
    setBackendOnline(false);
  }, []);

  const fetchBackendData = useCallback(async () => {
    const health = await checkBackendHealth();
    if (!health.apiOnline || !health.databaseOnline) {
      setBackendOnline(false);
      return;
    }
    try {
      const [faultData, alertData, settingsData] = await Promise.all([
        request('/faults'), request('/alerts'), request('/settings'),
      ]);
      setFaults(faultData.faults || []);
      setAlerts(alertData.alerts || []);
      if (settingsData.settings) setSettings((prev) => ({ ...prev, ...settingsData.settings }));
      setBackendOnline(true);
      setBackendError('');
    } catch (error) {
      setBackendOnline(false);
      noteBackendError(error);
    }
  }, [checkBackendHealth, noteBackendError]);

  useEffect(() => {
    fetchBackendData();
    const timer = setInterval(fetchBackendData, 5000);
    return () => clearInterval(timer);
  }, [fetchBackendData]);

  const appendHardwareLog = useCallback((eventType, description, createdAt = new Date().toISOString()) => {
    setHardwareLogs((previous) => [...previous, { eventType, description, createdAt }].slice(-200));
  }, []);

  const consumeSerialPort = useCallback(async (port, reader) => {
    let pending = '';
    const decoder = new TextDecoder();
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        pending += decoder.decode(value, { stream: true });
        if (pending.length > 256 && !pending.includes('\n')) pending = '';
        const lines = pending.split(/\r?\n/);
        pending = lines.pop() || '';
        for (const line of lines) {
          const reading = line.trim();
          if (reading !== '0' && reading !== '1') continue;
          const ldrValue = Number(reading);
          const isDark = ldrValue === 1;
          const ledState = isDark ? 'ON' : 'OFF';
          const createdAt = new Date().toISOString();
          if (!mountedRef.current) continue;
          if (previousReadingRef.current?.isDark !== isDark) {
            appendHardwareLog(isDark ? 'DARKNESS_DETECTED' : 'DAYLIGHT_DETECTED', isDark ? 'Arduino detected darkness.' : 'Arduino detected light.', createdAt);
          }
          if (previousReadingRef.current?.ledState !== ledState) {
            appendHardwareLog(isDark ? 'LED_ON' : 'LED_OFF', `Arduino LED turned ${ledState}.`, createdAt);
          }
          previousReadingRef.current = { isDark, ledState };
          setHardware((previous) => ({
            ...previous,
            connected: true,
            connectionStatus: 'Connected',
            ldrValue,
            isDark,
            ledState,
            lastUpdated: createdAt,
            sensorCommunication: 'Live',
            sensorOnline: true,
          }));
          setHardwareReadings((previous) => [...previous, { ldrValue, isDark, ledState, createdAt }].slice(-300));
        }
      }
    } catch (error) {
      if (!intentionalDisconnectRef.current && mountedRef.current) {
        const createdAt = new Date().toISOString();
        setHardware((previous) => ({ ...previous, connected: false, connectionStatus: 'Error', sensorOnline: false, sensorCommunication: 'USB connection lost' }));
        appendHardwareLog('COMMUNICATION_ERROR', `Serial reader stopped: ${error.message}`, createdAt);
      }
    } finally {
      try { reader.releaseLock(); } catch { /* The browser may already have released the lock. */ }
      if (serialReaderRef.current === reader) serialReaderRef.current = null;
      if (serialPortRef.current === port && !intentionalDisconnectRef.current) {
        serialPortRef.current = null;
        if (mountedRef.current) {
          const createdAt = new Date().toISOString();
          setHardware((previous) => ({ ...previous, connected: false, connectionStatus: 'Disconnected', sensorOnline: false, sensorCommunication: 'Disconnected' }));
          appendHardwareLog('DISCONNECTED', 'Arduino serial stream ended or the USB device was removed.', createdAt);
        }
        try { await port.close(); } catch { /* The device may already have been unplugged. */ }
      }
    }
  }, [appendHardwareLog]);

  const connectHardware = useCallback(async () => {
    if (!('serial' in navigator)) {
      throw new Error('Web Serial is unavailable in this browser. Use Chrome or Edge on HTTPS or localhost.');
    }
    if (serialPortRef.current || serialConnectInProgressRef.current) throw new Error('An Arduino serial connection is already open or opening.');

    serialConnectInProgressRef.current = true;
    setHardware((previous) => ({ ...previous, connected: false, connectionStatus: 'Connecting', sensorOnline: false, sensorCommunication: 'Choose the Arduino USB port' }));
    intentionalDisconnectRef.current = false;
    let port;
    try {
      // requestPort must run directly from the user's button click for the browser permission prompt.
      port = await navigator.serial.requestPort();
      await port.open({ baudRate: 9600 });
      if (!mountedRef.current) throw new Error('The hardware page closed before the serial connection completed.');
      if (!port.readable) throw new Error('The selected serial port is not readable. Check the USB cable and try again.');
      serialPortRef.current = port;
      const reader = port.readable.getReader();
      serialReaderRef.current = reader;
      const info = port.getInfo?.() || {};
      previousReadingRef.current = null;
      const usbId = info.usbVendorId ? `USB ${info.usbVendorId.toString(16).padStart(4, '0')}:${(info.usbProductId || 0).toString(16).padStart(4, '0')}` : 'Arduino USB serial';
      setHardware((previous) => ({ ...previous, connected: true, connectionStatus: 'Connected', selectedPort: usbId, baudRate: 9600, sensorOnline: false, sensorCommunication: 'Waiting for sensor data' }));
      appendHardwareLog('CONNECTED', `Browser opened ${usbId} at 9600 baud.`);
      const readTask = consumeSerialPort(port, reader);
      serialReadTaskRef.current = readTask;
      readTask.finally(() => { if (serialReadTaskRef.current === readTask) serialReadTaskRef.current = null; });
      serialConnectInProgressRef.current = false;
      return { connected: true, selectedPort: usbId };
    } catch (error) {
      serialConnectInProgressRef.current = false;
      if (port && serialPortRef.current !== port) {
        try { if (port.readable) await port.close(); } catch { /* Ignore close errors after failed opens. */ }
      }
      const cancelled = error.name === 'AbortError';
      setHardware((previous) => ({ ...previous, connected: false, connectionStatus: cancelled ? 'Disconnected' : 'Error', sensorOnline: false, sensorCommunication: cancelled ? 'Port selection cancelled' : 'Connection failed' }));
      if (!cancelled) appendHardwareLog('COMMUNICATION_ERROR', error.message || 'Could not open the selected serial port.');
      const message = cancelled
        ? 'Port selection was cancelled.'
        : error.name === 'NotFoundError'
          ? 'No serial port was selected.'
          : error.name === 'NotAllowedError'
            ? 'Serial permission was denied. Allow access to the Arduino port in the browser prompt and try again.'
            : error.message;
      throw new Error(message);
    }
  }, [appendHardwareLog, consumeSerialPort]);

  const disconnectHardware = useCallback(async () => {
    const port = serialPortRef.current;
    if (!port) {
      setHardware((previous) => ({ ...previous, connected: false, connectionStatus: 'Disconnected', sensorOnline: false, sensorCommunication: 'Disconnected' }));
      return;
    }
    intentionalDisconnectRef.current = true;
    const reader = serialReaderRef.current;
    try { await reader?.cancel(); } catch { /* A removed device may already have stopped reading. */ }
    try { await serialReadTaskRef.current; } catch { /* The read loop reports connection errors itself. */ }
    try { if (port.readable || port.writable) await port.close(); } catch { /* The USB device may have been removed. */ }
    serialPortRef.current = null;
    serialReaderRef.current = null;
    serialReadTaskRef.current = null;
    intentionalDisconnectRef.current = false;
    if (mountedRef.current) {
      setHardware((previous) => ({ ...previous, connected: false, connectionStatus: 'Disconnected', sensorOnline: false, sensorCommunication: 'Disconnected' }));
      appendHardwareLog('DISCONNECTED', 'Arduino disconnected by operator.');
    }
  }, [appendHardwareLog]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      intentionalDisconnectRef.current = true;
      const reader = serialReaderRef.current;
      const port = serialPortRef.current;
      reader?.cancel().catch(() => {});
      serialReadTaskRef.current?.finally(() => port?.close().catch(() => {}));
    };
  }, []);

  useEffect(() => {
    if (!hardware.connected || !hardware.sensorOnline || !hardware.lastUpdated) return undefined;
    const timer = setInterval(() => {
      if (Date.now() - Date.parse(hardware.lastUpdated) <= 15000) return;
      setHardware((previous) => previous.sensorOnline
        ? { ...previous, sensorOnline: false, sensorCommunication: 'Timed out' }
        : previous);
    }, 1000);
    return () => clearInterval(timer);
  }, [hardware.connected, hardware.lastUpdated, hardware.sensorOnline]);

  // Detect fault transitions and report to SQLite backend
  useEffect(() => {
    const prev = prevPolesRef.current;
    evaluatedPoles.forEach((p, idx) => {
      const old = prev[idx];
      if (old && !old.propositions.F && p.propositions.F) {
        addToast('Fault Detected', `${p.name} switched OFF. Neighbours elevated to HIGH.`, 'danger');
        request('/faults', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            poleId: p.id,
            poleName: p.name,
            faultType: 'Luminaire / Driver Fault',
            description: `Rule R2 triggered at ${p.name}. Neighbours compensated to HIGH (100%).`,
            severity: 'CRITICAL',
          }),
        })
          .then(() => fetchBackendData())
          .catch((error) => {
            noteBackendError(error);
            addToast('Fault Log Failed', error.message, 'danger');
          });
      }
    });
    prevPolesRef.current = evaluatedPoles;
  }, [evaluatedPoles, addToast, fetchBackendData, noteBackendError]);

  const togglePoleMotion = (poleId) => {
    setPoles((prev) => prev.map((p) => (p.id === poleId ? { ...p, M: !p.M } : p)));
  };

  const togglePoleFault = (poleId) => {
    setPoles((prev) => prev.map((p) => (p.id === poleId ? { ...p, F: !p.F } : p)));
  };

  const resolveFault = async (faultId, poleId) => {
    setLoading(true);
    try {
      await request(`/faults/${faultId}/resolve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: 'Resolved via SmartLight AI Control Room' }),
      });
      if (poleId) {
        setPoles((prev) => prev.map((p) => (p.id === poleId ? { ...p, F: false } : p)));
      }
      addToast('Fault Resolved', `Incident ${faultId} marked as resolved.`, 'success');
      await fetchBackendData();
    } catch (error) {
      noteBackendError(error);
      addToast('Error', error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const clearAllFaults = async () => {
    setLoading(true);
    try {
      await request('/faults', { method: 'DELETE' });
      setPoles((prev) => prev.map((p) => ({ ...p, F: false })));
      addToast('Logs Cleared', 'All fault records cleared from SQLite.', 'info');
      await fetchBackendData();
    } catch (error) {
      noteBackendError(error);
      addToast('Error', error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async (newSettings) => {
    setSettings(newSettings);
    try {
      await request('/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings),
      });
      addToast('Settings Saved', 'Configuration persisted to SQLite.', 'success');
    } catch (error) {
      noteBackendError(error);
      addToast('Settings Not Saved', error.message, 'danger');
    }
  };

  const resetSimulation = () => {
    setEnv({ isDark: true, isRaining: false, isPeakHours: false, isEmergency: false });
    setPoles(INITIAL_POLES);
    addToast('Simulation Reset', 'All 5 poles restored to night baseline.', 'info');
  };

  // KPI calculations
  const totalPoles = evaluatedPoles.length;
  const activePoles = evaluatedPoles.filter((p) => p.decision.brightness > 0).length;
  const faultyPoles = evaluatedPoles.filter((p) => p.propositions.F).length;
  const totalPowerWatts = evaluatedPoles.reduce((sum, p) => sum + (p.wattage * p.decision.brightness) / 100, 0);
  const maxPowerWatts = evaluatedPoles.reduce((sum, p) => sum + p.wattage, 0);
  const energySavedPercent = maxPowerWatts > 0 ? Math.round(((maxPowerWatts - totalPowerWatts) / maxPowerWatts) * 100) : 0;
  const activeAlertsCount = faults.filter((f) => f.status === 'ACTIVE').length;

  return (
    <SmartLightContext.Provider
      value={{
        env,
        setEnv,
        poles: evaluatedPoles,
        togglePoleMotion,
        togglePoleFault,
        faults,
        alerts,
        hardware,
        hardwareReadings,
        hardwareLogs,
        connectHardware,
        disconnectHardware,
        settings,
        saveSettings,
        resolveFault,
        clearAllFaults,
        resetSimulation,
        backendOnline,
        apiStatus,
        databaseStatus,
        backendError,
        loading,
        toasts,
        addToast,
        kpis: {
          totalPoles,
          activePoles,
          faultyPoles,
          totalPowerWatts,
          maxPowerWatts,
          energySavedPercent,
          activeAlertsCount,
        },
      }}
    >
      {children}
    </SmartLightContext.Provider>
  );
}

export function useSmartLight() {
  const ctx = useContext(SmartLightContext);
  if (!ctx) throw new Error('useSmartLight must be used within SmartLightProvider');
  return ctx;
}
