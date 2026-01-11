import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Colors } from '../../constants/Theme';
import { getStudentNotifications, StudentNotification } from '../../utils/getStudentNotifications';
import { supabase } from '../../lib/supabase';

const NotificationScreen = ({ navigation }: any) => {
  const [notifications, setNotifications] = useState<StudentNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    const { success, data } = await getStudentNotifications();
    if (success) {
      setNotifications(data || []);
    }
    setLoading(false);
  }, []);

  // Mark all notifications as viewed when screen is focused
  useFocusEffect(
    useCallback(() => {
      const markAsViewed = async () => {
        const { success, data } = await getStudentNotifications();
        if (success && data && data.length > 0) {
          const ids = data.map((n) => n.id);
          if (ids.length > 0) {
            await supabase
              .from('student_notifications')
              .update({ isViewed: true })
              .in('id', ids);
          }
        }
      };
      markAsViewed();
    }, [])
  );

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Realtime updates for student_notifications (for current user)
  useEffect(() => {
    let channel: any;
    const subscribe = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      channel = supabase
        .channel('student_notifications_realtime')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'student_notifications',
          filter: `to=eq.${user.id}`,
        }, () => {
          // Refetch notifications on any change
          fetchNotifications();
        })
        .subscribe();
    };
    subscribe();
    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [fetchNotifications]);

  const handleViewProject = (item: StudentNotification) => {
    const projectId = typeof item?.project_id === 'object' ? item?.project_id?.id : item?.project_id;
    if (projectId) {
      // Navigate to project details screen if navigation is available
      if (navigation) {
        navigation.navigate('StudentViewProject', { projectId });
      }
    }
  };

  const renderNotificationCard = ({ item }: { item: StudentNotification }) => (
    <View style={styles.notificationCard}>
      {/* Notification Message */}
      <Text style={styles.message}>{item.message || 'No message'}</Text>

      {/* Date */}
      <Text style={styles.date}>
        {item.created_at ? new Date(item.created_at).toLocaleString() : ''}
      </Text>

      {/* View Project Button */}
      {(() => {
        const projectId = typeof item?.project_id === 'object' ? item?.project_id?.id : item?.project_id;
        if (projectId) {
          return (
            <TouchableOpacity
              style={styles.viewProjectButton}
              onPress={() => handleViewProject(item)}
            >
              <Text style={styles.viewProjectButtonText}>View Project</Text>
            </TouchableOpacity>
          );
        }
        return null;
      })()}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{notifications.length}</Text>
        </View>
      </View>

      {/* Notifications List */}
      {loading ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Loading...</Text>
        </View>
      ) : notifications.length > 0 ? (
        <FlatList
          data={notifications}
          renderItem={renderNotificationCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No notifications yet</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    shadowColor: Colors.tertiary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.primary,
  },
  badge: {
    backgroundColor: Colors.warning,
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  listContainer: {
    padding: 16,
  },
  separator: {
    height: 16,
  },
  notificationCard: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    shadowColor: Colors.tertiary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: Colors.tertiary,
  },
  message: {
    fontSize: 15,
    color: Colors.text,
    lineHeight: 22,
    marginBottom: 12,
  },
  date: {
    fontSize: 13,
    color: Colors.textGray,
    marginBottom: 16,
  },
  viewProjectButton: {
    backgroundColor: Colors.secondary,
    paddingVertical: 12,
    borderRadius: 50,
    alignItems: 'center',
    shadowColor: Colors.tertiary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  viewProjectButtonText: {
    color: Colors.background,
    fontSize: 15,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textGray,
    textAlign: 'center',
  },
});

export default NotificationScreen;