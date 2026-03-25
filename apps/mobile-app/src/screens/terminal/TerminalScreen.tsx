import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, ScrollView, Alert } from 'react-native';
import { useAuthStore } from '../../store/authStore';

const WS_URL = 'ws://10.0.2.2:3000/ws'; // Android emulator localhost

interface TerminalMessage {
  type: string;
  payload: Record<string, unknown>;
}

export function TerminalScreen() {
  const [output, setOutput] = useState<string[]>(['Welcome to DevLink Terminal', '$ ']);
  const [input, setInput] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const { token, user, deviceId } = useAuthStore();

  useEffect(() => {
    if (!token || !user || !deviceId) {
      Alert.alert('Error', 'Please connect to a device first');
      return;
    }

    // Connect to WebSocket
    const wsUrl = `${WS_URL}?token=${token}&deviceId=${deviceId}&type=mobile`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setIsConnected(true);
      setOutput(prev => [...prev, '✓ Connected to DevLink']);
    };

    ws.onmessage = (event) => {
      try {
        const message: TerminalMessage = JSON.parse(event.data);
        
        if (message.type === 'terminal:output') {
          setOutput(prev => [...prev, message.payload.data as string]);
        } else if (message.type === 'peer:disconnected') {
          setIsConnected(false);
          setOutput(prev => [...prev, '⚠ Device disconnected']);
        }
      } catch (e) {
        setOutput(prev => [...prev, event.data]);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setOutput(prev => [...prev, '✗ Connection error']);
    };

    ws.onclose = () => {
      setIsConnected(false);
      setOutput(prev => [...prev, '⚠ Disconnected']);
    };

    wsRef.current = ws;

    return () => {
      ws.close();
    };
  }, [token, user, deviceId]);

  const handleSend = () => {
    if (!input.trim() || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    
    // Echo locally
    setOutput(prev => [...prev, `$ ${input}`]);
    
    // Send to relay server
    wsRef.current.send(JSON.stringify({
      type: 'terminal:input',
      payload: {
        sessionId: 'default',
        data: input,
      },
    }));
    
    setInput('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Terminal</Text>
        <View style={styles.status}>
          <View style={[styles.statusDot, { backgroundColor: isConnected ? '#10b981' : '#ef4444' }]} />
          <Text style={[styles.statusText, { color: isConnected ? '#10b981' : '#ef4444' }]}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.terminal}>
        {output.map((line, index) => (
          <Text key={index} style={styles.line}>{line}</Text>
        ))}
      </ScrollView>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Enter command..."
          placeholderTextColor="#6b7280"
          onSubmitEditing={handleSend}
        />
        <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  status: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10b981' },
  statusText: { fontSize: 13, color: '#10b981' },
  terminal: { flex: 1, padding: 16, backgroundColor: '#0d0d1a' },
  line: { fontFamily: 'monospace', fontSize: 14, color: '#a9b1d6', lineHeight: 20 },
  inputRow: { flexDirection: 'row', padding: 16, gap: 12, backgroundColor: '#2d2d4a' },
  input: { flex: 1, backgroundColor: '#3d3d5a', borderRadius: 8, padding: 12, color: '#fff', fontSize: 14 },
  sendButton: { backgroundColor: '#7c3aed', borderRadius: 8, padding: 12, justifyContent: 'center' },
  sendText: { color: '#fff', fontWeight: '600' },
});
