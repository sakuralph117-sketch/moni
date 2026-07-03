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
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { TagProvider } from './src/context/TagContext';

const Tab = createBottomTabNavigator();

function AppNavigator() {
  const { theme } = useTheme();

  return (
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
          tabBarActiveTintColor: theme.primary,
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
              <View style={[
                styles.recordTabIcon,
                { borderColor: theme.primary, backgroundColor: theme.bgLight },
                focused && { backgroundColor: theme.primary },
              ]}>
                <Ionicons
                  name="mic"
                  size={(size ?? 24) - 2}
                  color={focused ? '#fff' : theme.primary}
                />
              </View>
            ),
            tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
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
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <TagProvider>
        <CategoryProvider>
          <AppNavigator />
        </CategoryProvider>
      </TagProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  recordTabIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
    borderWidth: 2,
  },
});
