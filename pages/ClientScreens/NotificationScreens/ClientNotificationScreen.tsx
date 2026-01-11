import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Colors } from '../../../constants/Theme';
import { getClientNotifications, ClientNotification } from '../../../utils/getClientNotifications';
import { supabase } from '../../../lib/supabase';
import { acceptApplication } from '../../../utils/acceptApplication';
import { notifyStudent } from '../../../utils/notifyStudent';

const { width } = Dimensions.get('window');

const ClientNotificationScreen = ({ navigation }: any) => {
  const [notifications, setNotifications] = useState<ClientNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    const { success, data } = await getClientNotifications();
    if (success) {
      setNotifications(data || []);
    }
    setLoading(false);
  }, []);

  // Mark all notifications as viewed when screen is focused
  useFocusEffect(
    useCallback(() => {
      const markAsViewed = async () => {
        const { success, data } = await getClientNotifications();
        if (success && data && data.length > 0) {
          const ids = data.map((n) => n.id);
          if (ids.length > 0) {
            await supabase
              .from('client_notifications')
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

  // Realtime updates for client_notifications (for current user)
  useEffect(() => {
    let channel: any;
    const subscribe = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      channel = supabase
        .channel('client_notifications_realtime')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'client_notifications',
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

  const handleViewProfile = (item: ClientNotification) => {
    const studentId = item?.from?.id;
    if (studentId) {
      navigation.navigate('StudentInfoScreen', { studentId });
    }
  };

  const handleViewProject = (item: ClientNotification) => {
    const projectId = typeof item?.project_id === 'object' ? item?.project_id?.id : item?.project_id;
    if (projectId) {
      navigation.navigate('ClientProjectDetails', { projectId });
    }
  };

  const handleAccept = async (item: ClientNotification) => {
    const projectId = typeof item?.project_id === 'object' ? item?.project_id?.id : item?.project_id;
    const studentId = item?.from?.id;
    const projectTitle = typeof item?.project_id === 'object' ? item?.project_id?.title : '';
    if (!projectId || !studentId) return;
    
    const { success } = await acceptApplication({ projectId, studentId });
    if (success) {
      // Notify the student about acceptance
      const message = `Your application to the project ${projectTitle} is accepted, hope you start working on it. And submit on or before given deadline`;
      await notifyStudent({ projectId, studentId, message });
      await fetchNotifications();
    }
  };

  const renderNotificationCard = ({ item }: { item: ClientNotification }) => (
    <View style={styles.notificationCard}>
      {/* Message */}
      <Text style={styles.message}>
        A student has applied to your Project <Text style={styles.projectTitle}>{typeof item?.project_id === 'object' ? (item?.project_id?.title || '') : ''}</Text>
      </Text>

      {/* Student Info - Tappable */}
      <TouchableOpacity
        style={styles.studentInfo}
        onPress={() => handleViewProfile(item)}
        activeOpacity={0.7}
      >
        <Image source={require('../../../assets/student.png')} style={styles.studentImage} />
        <View style={styles.studentDetails}>
          <Text style={styles.studentName}>{item?.from?.name || 'Student'}</Text>
          <Text style={styles.tapToView}>Tap to view profile</Text>
        </View>
      </TouchableOpacity>

      {/* Timestamp */}
      <Text style={styles.timestamp}>{item?.created_at ? new Date(item.created_at).toLocaleString() : ''}</Text>

      {/* Action Buttons */}
      {(() => {
        const projectStatus = typeof item?.project_id === 'object' ? item?.project_id?.status : null;
        const isAccepted = projectStatus && projectStatus !== 'pending';
        
        if (isAccepted) {
          return (
            <>
              <Text style={styles.acceptedText}>It seems you have already accepted this application</Text>
              <TouchableOpacity
                style={[styles.button, styles.viewProjectButton, styles.viewProjectButtonFull]}
                onPress={() => handleViewProject(item)}
              >
                <Text style={styles.viewProjectButtonText}>View Project</Text>
              </TouchableOpacity>
            </>
          );
        }
        
        return (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.button, styles.viewProjectButton]}
              onPress={() => handleViewProject(item)}
            >
              <Text style={styles.viewProjectButtonText}>View Project</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.acceptButton]}
              onPress={() => handleAccept(item)}
            >
              <Text style={styles.acceptButtonText}>Accept</Text>
            </TouchableOpacity>
          </View>
        );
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
      {notifications.length > 0 ? (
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
    backgroundColor: Colors.error,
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
    borderRadius: 20,
    padding: 16,
    shadowColor: Colors.cyanDark,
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
    marginBottom: 16,
  },
  projectTitle: {
    fontWeight: '700',
    color: Colors.primary,
  },
  studentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    padding: 12,
    backgroundColor: Colors.tertiary,
    borderRadius: 8,
  },
  studentImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  studentDetails: {
    flex: 1,
  },
  studentName: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.secondary,
    marginBottom: 4,
  },
  tapToView: {
    fontSize: 13,
    color: Colors.textGray,
    fontStyle: 'italic',
  },
  timestamp: {
    fontSize: 12,
    color: '#999',
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 0.48,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewProjectButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  viewProjectButtonText: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  acceptButton: {
    backgroundColor: Colors.success,
    shadowColor: Colors.tertiary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  acceptButtonText: {
    color: '#fff',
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
    color: '#999',
    textAlign: 'center',
  },
  acceptedText: {
    fontSize: 14,
    color: Colors.textGray,
    fontStyle: 'italic',
    marginBottom: 12,
    textAlign: 'center',
  },
  viewProjectButtonFull: {
    flex: 1,
    width: '100%',
  },
});

export default ClientNotificationScreen;