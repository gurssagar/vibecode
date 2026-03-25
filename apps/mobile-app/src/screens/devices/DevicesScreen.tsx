import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, Alert } from 'react-native';
import { Monitor, Smartphone, Plus } from '../../components/Icons';
import { useAuthStore } from '../../store/authStore';
import axios from 'axios';

const API_URL = 'http://10.0.2.2:3000';

interface Device {
  id: string;
  name: string;
  type: 'desktop' | 'mobile' | 'tablet';
  isOnline: boolean;
  lastSeenAt: string | null;
}

export function DevicesScreen() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const { token } = useAuthStore();

  const fetchDevices = async () => {
    if (!token) return;
    
    try {
      const response = await axios.get<Device[]>(`${API_URL}/devices`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDevices(response.data);
    } catch (error) {
      console.error('Failed to fetch devices:', error);
      Alert.alert('Error', 'Failed to fetch devices');
    }
  };

  useEffect(() => {
    fetchDevices();
  }, [token]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDevices().finally(() => setRefreshing(false));
  };

  const renderDevice = ({ item }: { item: Device }) => (
    <TouchableOpacity style={styles.deviceCard}>
      <View style={styles.deviceIcon}>
        {item.type === 'desktop' ? (
          <Monitor color={item.isOnline ? '#10b981' : '#6b7280'} size={28} />
        ) : (
          <Smartphone color={item.isOnline ? '#10b981' : '#6b7280'} size={28} />
        )}
      </View>
      <View style={styles.deviceInfo}>
        <Text style={styles.deviceName}>{item.name}</Text>
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: item.isOnline ? '#10b981' : '#6b7280' }]} />
          <Text style={styles.statusText}>
            {item.isOnline ? 'Online' : `Last seen ${item.lastSeenAt ? new Date(item.lastSeenAt).toLocaleString() : 'unknown'}`}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Devices</Text>
        <TouchableOpacity style={styles.addButton}>
          <Plus color="#fff" size={20} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={devices}
        renderItem={renderDevice}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7c3aed" />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No devices found</Text>
            <Text style={styles.emptySubtext}>Add a device to get started</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#7c3aed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 16,
    gap: 12,
  },
  deviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2d2d4a',
    borderRadius: 16,
    padding: 16,
    gap: 16,
  },
  deviceIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#3d3d5a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 13,
    color: '#9ca3af',
  },
  empty: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#9ca3af',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6b7280',
  },
});
