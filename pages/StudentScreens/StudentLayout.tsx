import { StyleSheet, Text, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import StudentHomeScreen from './StudentHomeScreen';
import StudentProfileScreen from './StudentProfileScreen';
import Octicons from '@react-native-vector-icons/octicons';
import { Colors } from '../../constants/Theme';
import FontAwesome from '@react-native-vector-icons/fontawesome';
import SearchScreen from './SearchScreen';
import NotificationScreen from './NotificationScreen';
import { getStudentNotifications } from '../../utils/getStudentNotifications';
import { supabase } from '../../lib/supabase';

const StudentLayout = () => {
    const Tab = createBottomTabNavigator();
    const [showBellDot, setShowBellDot] = useState(false);

    useEffect(() => {
      const loadNotifications = async () => {
        const { success, data } = await getStudentNotifications();
        if (success) {
          const hasUnviewed = data.some((n) => n.isViewed === false);
          setShowBellDot(hasUnviewed);
        }
      };
      loadNotifications();
      // Realtime subscribe to student_notifications for current user
      let channel: any;
      const subscribe = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        channel = supabase
          .channel('student_notifications_badge_realtime')
          .on('postgres_changes', {
            event: '*',
            schema: 'public',
            table: 'student_notifications',
            filter: `to=eq.${user.id}`,
          }, async () => {
            await loadNotifications();
          })
          .subscribe();
      };
      subscribe();
      return () => {
        if (channel) {
          supabase.removeChannel(channel);
        }
      };
    }, []);

  return (
    <Tab.Navigator screenOptions={{headerShown:false, tabBarShowLabel:false, tabBarActiveTintColor: Colors.tertiary, tabBarInactiveTintColor: Colors.primary, tabBarStyle:{backgroundColor: Colors.background, elevation:0, shadowColor: Colors.tertiary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, borderTopWidth:0}}}>
      <Tab.Screen name="StudentHome" component={StudentHomeScreen} options={{
        title: 'Home',
        tabBarIcon: ({color}) => <Octicons name='home-fill' size={24} color={color} />
      }}/>
      <Tab.Screen name="StudentSearch" component={SearchScreen} options={{
        title: 'Search',
        tabBarIcon: ({color}) => <FontAwesome name='search' size={24} color={color} />
      }} />
      <Tab.Screen name="StudentNotification" component={NotificationScreen} options={{
        title: 'Notifications',
        tabBarIcon: ({color}) => (
          <View>
            <FontAwesome name='bell' size={24} color={color} />
            {showBellDot && (
              <View style={{ position: 'absolute', top: -2, right: -2, width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.error }} />
            )}
          </View>
        )
      }} />
      <Tab.Screen name="StudentProfile" component={StudentProfileScreen} options={{
        title: 'Profile',
        tabBarIcon: ({color}) => <FontAwesome name='user' size={24} color={color} />
      }} />
      
    </Tab.Navigator>
  )
}

export default StudentLayout

const styles = StyleSheet.create({})