import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import Welcome from './pages/Welcome';
import RegisterStudent from './pages/Authent/RegisterStudent';
import RegisterClient from './pages/Authent/RegisterClient';
import LoginScreen from './pages/Authent/LoginScreen';
import { supabase } from './lib/supabase';
import StudentLayout from './pages/StudentScreens/StudentLayout';
import ClientLayout from './pages/ClientScreens/ClientLayout';
import StudentOptionsScreen from './pages/StudentScreens/StudentOptionsScreen';
import EditStudentProfile from './pages/StudentScreens/EditStudentProfile';
import ClientOptionsScreen from './pages/ClientScreens/ClientOptionsScreen';
import EditClientProfileScreen from './pages/ClientScreens/EditClientProfileScreen';
import AddProjectScreen from './pages/ClientScreens/ProjectScreens/AddProjectScreen';
import ClientProjectDetailsScreen from './pages/ClientScreens/ProjectScreens/ClientProjectDetailsScreen';
import StudentViewProject from './pages/StudentScreens/StudentViewProject';
import StudentInfoScreen from './pages/StudentScreens/StudentInfoScreen';

const Stack = createStackNavigator();

const App = () => {
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | null>(null); // "student" | "client" | null

  const fetchUserRole = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('id', userId)
        .single();

      if (error || !data) {
        setRole(null);
      } else {
        setRole(data.role);
      }
    } catch (err) {
      console.error('Error fetching role:', err);
      setRole(null);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await fetchUserRole(user.id);
      } else {
        setRole(null);
      }
      setLoading(false);
    };

    initAuth();

    // 🔑 Subscribe to login/logout events
    const { data: subscription } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          await fetchUserRole(session.user.id);
        } else {
          setRole(null);
        }
      }
    );

    return () => {
      subscription?.subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar barStyle="dark-content" />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {role === null ? (
          // Not logged in → Show Welcome & Auth flow
          <>
            <Stack.Screen name="Welcome" component={Welcome} />
            <Stack.Screen name="RegisterStudent" component={RegisterStudent} />
            <Stack.Screen name="RegisterClient" component={RegisterClient} />
            <Stack.Screen name="Login" component={LoginScreen} />
          </>
        ) : role === 'student' ? (
          // Logged in student → Show student home
          <>
            <Stack.Screen name="StudentTabs" component={StudentLayout} />
            <Stack.Screen name="StudentOptionsScreen" component={StudentOptionsScreen} />
            <Stack.Screen name="EditStudentProfile" component={EditStudentProfile} />
            <Stack.Screen name="StudentViewProject" component={StudentViewProject} />

          </>
        ) : role === 'client' ? (
          // Logged in client → Show client home
          <>
            <Stack.Screen name="ClientTabs" component={ClientLayout} />
            <Stack.Screen name="ClientOptionsScreen" component={ClientOptionsScreen} />
            <Stack.Screen name="EditClientProfile" component={EditClientProfileScreen} />
            <Stack.Screen name="AddProjectScreen" component={AddProjectScreen} />
            <Stack.Screen name="ClientProjectDetails" component={ClientProjectDetailsScreen} />
            <Stack.Screen name="StudentInfoScreen" component={StudentInfoScreen} />
          </>
        ) : (
          // Fallback → Welcome
          <Stack.Screen name="Welcome" component={Welcome} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;
