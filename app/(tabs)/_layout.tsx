import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

import { HapticTab } from '@/components/HapticTab';
import { IconSymbol } from '@/components/ui/IconSymbol';
import TabBarBackground from '@/components/ui/TabBarBackground';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import auth from '@react-native-firebase/auth';
import { router } from 'expo-router';

export default function TabLayout() {
  const colorScheme = useColorScheme();

 useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(user => {
      if (!user) {router.replace('/signin');}
    });
 return unsubscribe;
 }, []);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            // Use a transparent background on iOS to show the blur effect
            position: 'absolute',
          },
          default: {},
        }),
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
 <Tabs.Screen
        name="disciplinas"
        options={{
 title: 'Disciplinas',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="book.closed.fill" color={color} />, // Example icon, choose a suitable one
        }}
 />
    </Tabs>
  );
}


import { useEffect } from 'react';


export default function TabLayout() {
  const colorScheme = useColorScheme();

 useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(user => {
      if (!user) {
        // If the user is not logged in, redirect them to the sign-in screen
        router.replace('/signin');
      }
    });

    // Clean up the subscription when the component unmounts
    return unsubscribe;
 }, []); // Empty dependency array means this effect runs only once on mount

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            // Use a transparent background on iOS to show the blur effect
            position: 'absolute',
          },
          default: {},
        }),
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
 <Tabs.Screen
 name="disciplinas"
 options={{
 title: 'Disciplinas',
 tabBarIcon: ({ color }) => <IconSymbol size={28} name="book.closed.fill" color={color} />, // Example icon, choose a suitable one
 }}
 />
    </Tabs>
  );
}
