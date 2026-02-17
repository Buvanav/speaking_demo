import { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Vibration } from 'react-native';
import * as Speech from 'expo-speech';

export default function App() {
  const [isCalibrated, setIsCalibrated] = useState(false);
  const [appSwitches, setAppSwitches] = useState(0);
  const [distractionScore, setDistractionScore] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [status, setStatus] = useState('Idle');
  const [sessionTime, setSessionTime] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      const score = Math.min(100, appSwitches * 10 + sessionTime / 60);
      setDistractionScore(score);
      setSessionTime(prev => prev + 1);
      
      if (score > 80 && !isSpeaking && isCalibrated) {
        Vibration.vibrate(500);
        triggerUrgentNudge(appSwitches);
      }
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [appSwitches, isSpeaking, isCalibrated]);

  const triggerUrgentNudge = (switches) => {
    Speech.speak(`CRISIS! ${switches} app switches. Focus now!`, { rate: 1.0 });
    setIsSpeaking(true);
    setTimeout(() => setIsSpeaking(false), 4000);
  };

  const onAppSwitchDetected = (switchCount) => {
    setAppSwitches(switchCount);
  };

  const calibrateVoice = () => {
    setIsCalibrated(true);
    Alert.alert('🚀', 'Dynamic mode active!');
  };

  const resetStats = () => {
    setAppSwitches(0);
    setDistractionScore(0);
    setSessionTime(0);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎯 CRISIS COMMANDERS</Text>
      
      <View style={styles.statsCard}>
        <Text style={styles.stat}>📱 Switches: <Text style={styles.number}>{appSwitches}</Text></Text>
        <Text style={styles.stat}>⚡ Score: <Text style={styles.number}>{Math.round(distractionScore)}%</Text></Text>
        <Text style={styles.status}>{status}</Text>
      </View>

      {!isCalibrated ? (
        <TouchableOpacity style={styles.button} onPress={calibrateVoice}>
          <Text style={styles.buttonText}>🚀 START DYNAMIC MODE</Text>
        </TouchableOpacity>
      ) : (
        <>
          <TouchableOpacity style={[styles.button, styles.switchBtn]} onPress={() => onAppSwitchDetected(appSwitches + 1)}>
            <Text style={styles.buttonText}>📱 SIMULATE SWITCH #{appSwitches + 1}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.resetBtn]} onPress={resetStats}>
            <Text style={styles.buttonText}>🔄 RESET</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30, backgroundColor: '#0f172a' },
  title: { fontSize: 32, fontWeight: 'bold', color: '#60a5fa', marginBottom: 30 },
  statsCard: { backgroundColor: '#1e293b', padding: 25, borderRadius: 15, marginBottom: 30, minWidth: 300 },
  stat: { fontSize: 18, color: '#cbd5e1', marginVertical: 5 },
  number: { fontWeight: 'bold', fontSize: 20, color: '#f8fafc' },
  status: { fontSize: 24, fontWeight: 'bold', marginTop: 10, color: '#10b981' },
  button: { backgroundColor: '#8b5cf6', padding: 18, borderRadius: 12, marginVertical: 8, minWidth: 300, alignItems: 'center' },
  switchBtn: { backgroundColor: '#ef4444' },
  resetBtn: { backgroundColor: '#6b7280' },
  buttonText: { color: 'white', fontSize: 18, fontWeight: '700' }
});

