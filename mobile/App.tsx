import React from 'react';
import { Text } from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from './screens/HomeScreen';
import CategoryScreen from './screens/CategoryScreen';
import ArticleScreen from './screens/ArticleScreen';
import SavedScreen from './screens/SavedScreen';
import SearchScreen from './screens/SearchScreen';

import { SavedArticlesProvider } from './hooks/SavedArticlesContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#101010',
          borderTopColor: '#262626',
          height: 65,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: '#777777',
        tabBarIcon: ({ color }) => (
          <Text style={{ color, fontSize: 19 }}>
            {route.name === 'Feed' ? '▤' : '◉'}
          </Text>
        ),
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      })}
    >
      <Tab.Screen name="Feed" component={HomeScreen} />
      <Tab.Screen name="News" component={CategoryScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SavedArticlesProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="Article" component={ArticleScreen} />
          <Stack.Screen name="Saved" component={SavedScreen} />
          <Stack.Screen name="Search" component={SearchScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SavedArticlesProvider>
  );
}
