import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, Alert } from 'react-native';
import { Globe, Plus, ExternalLink } from '../../components/Icons';
import { useAuthStore } from '../../store/authStore';
import axios from 'axios';

const API_URL = 'http://10.0.2.2:3000';

interface Port { 
  id: string; 
  name: string; 
  localPort: number; 
  remotePort: number; 
  isActive: boolean;
}

export function PortsScreen() {
  const [ports, setPorts] = useState<Port[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const { token } = useAuthStore();

  const fetchPorts = async () => {
    if (!token) return;
    
    try {
      const response = await axios.get<Port[]>(`${API_URL}/port-forwards`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPorts(response.data);
    } catch (error) {
      console.error('Failed to fetch ports:', error);
    }
  };

  useEffect(() => {
    fetchPorts();
  }, [token]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPorts().finally(() => setRefreshing(false));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Ports</Text>
        <TouchableOpacity style={styles.addButton}><Plus color="#fff" size={20} /></TouchableOpacity>
      </View>
      <FlatList
        data={ports}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7c3aed" />
        }
        renderItem={({ item }) => (
          <View style={styles.portCard}>
            <View style={styles.portIcon}><Globe color={item.isActive ? '#10b981' : '#6b7280'} size={24} /></View>
            <View style={styles.portInfo}>
              <Text style={styles.portName}>{item.name}</Text>
              <Text style={styles.portPorts}>:{item.localPort} → :{item.remotePort}</Text>
            </View>
            <TouchableOpacity style={styles.openButton}><ExternalLink color="#fff" size={16} /></TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  addButton: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#7c3aed', justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16, gap: 12 },
  portCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#2d2d4a', borderRadius: 16, padding: 16, gap: 12 },
  portIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#3d3d5a', justifyContent: 'center', alignItems: 'center' },
  portInfo: { flex: 1 },
  portName: { fontSize: 15, fontWeight: '600', color: '#fff' },
  portPorts: { fontSize: 13, color: '#9ca3af' },
  openButton: { width: 36, height: 36, borderRadius: 8, backgroundColor: '#7c3aed', justifyContent: 'center', alignItems: 'center' },
});
