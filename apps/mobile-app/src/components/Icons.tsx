import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface IconProps {
  color?: string;
  size?: number;
}

export function Terminal({ color = '#6b7280', size = 24 }: IconProps) {
  return (
    <View style={{ width: size, height: size }}>
      <Text style={{ color, fontSize: size }}>⌨</Text>
    </View>
  );
}

export function Monitor({ color = '#6b7280', size = 24 }: IconProps) {
  return (
    <View style={{ width: size, height: size }}>
      <Text style={{ color, fontSize: size }}>🖥</Text>
    </View>
  );
}

export function Globe({ color = '#6b7280', size = 24 }: IconProps) {
  return (
    <View style={{ width: size, height: size }}>
      <Text style={{ color, fontSize: size }}>🌐</Text>
    </View>
  );
}

export function Settings({ color = '#6b7280', size = 24 }: IconProps) {
  return (
    <View style={{ width: size, height: size }}>
      <Text style={{ color, fontSize: size }}>⚙</Text>
    </View>
  );
}

export function Smartphone({ color = '#6b7280', size = 24 }: IconProps) {
  return (
    <View style={{ width: size, height: size }}>
      <Text style={{ color, fontSize: size }}>📱</Text>
    </View>
  );
}

export function Plus({ color = '#6b7280', size = 24 }: IconProps) {
  return (
    <View style={{ width: size, height: size }}>
      <Text style={{ color, fontSize: size }}>+</Text>
    </View>
  );
}

export function ExternalLink({ color = '#6b7280', size = 24 }: IconProps) {
  return (
    <View style={{ width: size, height: size }}>
      <Text style={{ color, fontSize: size }}>↗</Text>
    </View>
  );
}
