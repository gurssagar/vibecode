import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useAuthStore } from '../store/authStore';

export function SettingsScreen() {
  const { signOut } = useAuth();
  const { user } = useAuthStore();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{user?.email || 'Not signed in'}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.label}>Name</Text>
          <Text style={styles.value}>{user?.name || 'N/A'}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Connection</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Server URL</Text>
          <Text style={styles.value}>wss://relay.devlink.dev</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.signOutButton} onPress={signOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={styles.version}>DevLink v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', paddingTop: 60 },
  header: { padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  section: { padding: 16, gap: 12 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#6b7280', marginBottom: 8, marginLeft: 4 },
  card: { backgroundColor: '#2d2d4a', borderRadius: 12, padding: 16 },
  label: { fontSize: 13, color: '#9ca3af', marginBottom: 4 },
  value: { fontSize: 16, color: '#fff' },
  signOutButton: { margin: 20, backgroundColor: '#dc2626', borderRadius: 12, padding: 16, alignItems: 'center' },
  signOutText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  version: { textAlign: 'center', color: '#6b7280', fontSize: 13, paddingBottom: 40 },
});
