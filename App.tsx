import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { View, StyleSheet } from 'react-native';

import HomeScreen from './src/screens/HomeScreen';
import RecordScreen from './src/screens/RecordScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import ReportScreen from './src/screens/ReportScreen';
import { CategoryProvider } from './src/context/CategoryContext';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <CategoryProvider>
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#fff',
            borderTopColor: '#f0f0f0',
            borderTopWidth: 1,
            height: 85,
            paddingBottom: 20,
            paddingTop: 8,
          },
          tabBarActiveTintColor: '#FF6CAB',
          tabBarInactiveTintColor: '#C0C0C0',
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarLabel: 'ホーム',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home-outline" size={size ?? 24} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Record"
          component={RecordScreen}
          options={{
            tabBarLabel: '記録する',
            tabBarIcon: ({ focused, size }) => (
              // 中央の目立つ丸ボタン
              <View style={[styles.recordTabIcon, focused && styles.recordTabIconActive]}>
                <Ionicons
                  name="mic"
                  size={(size ?? 24) - 2}
                  color={focused ? '#fff' : '#FF6CAB'}
                />
              </View>
            ),
            tabBarLabelStyle: { fontSize: 11, fontWeight: '700', color: '#FF6CAB' },
          }}
        />
        <Tab.Screen
          name="History"
          component={HistoryScreen}
          options={{
            tabBarLabel: '記録一覧',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="list-outline" size={size ?? 24} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="Report"
          component={ReportScreen}
          options={{
            tabBarLabel: 'レポート',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="bar-chart-outline" size={size ?? 24} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
    </CategoryProvider>
  );
}

const styles = StyleSheet.create({
  recordTabIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFE0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
    borderWidth: 2,
    borderColor: '#FF6CAB',
  },
  recordTabIconActive: {
    backgroundColor: '#FF6CAB',
    borderColor: '#FF6CAB',
  },
});
