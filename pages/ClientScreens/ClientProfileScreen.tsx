import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Theme';
import { getLoggedInClientDetails } from '../../utils/getLoggedinClientDetails';
import { getAllClientProjects } from '../../utils/getAllClientProjects';

const ClientProfileScreen = ({ navigation }) => {
  const [client, setClient] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [clientDetails, clientProjects] = await Promise.all([
          getLoggedInClientDetails(),
          getAllClientProjects(),
        ]);

        setClient(clientDetails);
        setProjects(clientProjects || []);
      } catch (err: any) {
        console.error('Error loading client profile:', err.message);
        setClient(null);
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleEditProfile = () => {
    navigation.navigate('EditClientProfile');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return '#28a745';
      case 'pending':
        return '#ffc107';
      case 'active':
        return '#007bff';
      default:
        return '#6c757d';
    }
  };

  const renderProjectCard = ({ item }) => (
    <TouchableOpacity
      style={styles.projectCard}
      onPress={() =>
        navigation.navigate('ClientProjectDetails', { projectId: item.id })
      }
      activeOpacity={0.7}
    >
      <Image
        source={
          item?.project_img ? { uri: item.project_img } : require('../../assets/cover.jpeg')
        }
        style={styles.projectImage}
      />
      <View style={styles.projectContent}>
        <Text style={styles.projectTitle}>{item.title}</Text>
        <Text style={styles.projectDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.projectDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Category:</Text>
            <Text style={styles.detailValue}>{item.category || 'Not specified'}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Deadline:</Text>
            <Text style={styles.detailValue}>
              {item.dead_line
                ? new Date(item.dead_line).toLocaleDateString()
                : 'Not set'}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Budget:</Text>
            <Text style={styles.detailValue}>
              {item.budget ? `₹ ${item.budget}` : 'Not provided'}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Status:</Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(item.status) },
              ]}
            >
              <Text style={styles.statusText}>
                {item.status ? item.status.toUpperCase() : 'UNKNOWN'}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </SafeAreaView>
    );
  }

  if (!client) {
    return (
      <SafeAreaView style={styles.loaderContainer}>
        <Text style={{ color: 'red' }}>Seems you have't yet created your profile. create your Client profile here</Text>
        <TouchableOpacity
            style={styles.editButton}
            onPress={handleEditProfile}
          >
            <Text style={styles.editButtonText}>Create Profile</Text>
          </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate('ClientOptionsScreen')}
        >
          <View style={styles.menuBar} />
          <View style={styles.menuBar} />
          <View style={styles.menuBar} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Cover and Profile Section */}
        <View style={styles.coverSection}>
          <Image
            source={
              client.cover_img
                ? { uri: client.cover_img }
                : require('../../assets/cover.jpeg')
            }
            style={styles.coverImage}
          />
          <View style={styles.profileImageContainer}>
            <Image
              source={
                client.profile_img
                  ? { uri: client.profile_img }
                  : require('../../assets/user.png')
              }
              style={styles.profileImage}
            />
          </View>
        </View>

        {/* Identity Section */}
        <View style={styles.identitySection}>
          <Text style={styles.companyName}>{client.name}</Text>
          <Text style={styles.companyType}>Type: {client.type}</Text>
          <Text
            style={{
              color: Colors.textGray,
              marginBottom: 20,
              fontSize: 14,
            }}
          >
            Address: {client.address}
          </Text>

          <TouchableOpacity
            style={styles.editButton}
            onPress={handleEditProfile}
          >
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Projects Section */}
        <View style={styles.projectsSection}>
          <Text style={styles.sectionTitle}>All Projects</Text>
          <Text style={styles.projectCount}>{projects.length} Projects</Text>
          <FlatList
            data={projects}
            renderItem={renderProjectCard}
            keyExtractor={(item) => item.id?.toString()}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
            contentContainerStyle={styles.projectsList}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>
                  You haven't created any projects yet.
                </Text>
                <TouchableOpacity
                  style={[styles.editButton, { marginTop: 12 }]}
                  onPress={() => navigation.navigate('AddProjectScreen')}
                >
                  <Text style={styles.editButtonText}>Create Your First Project</Text>
                </TouchableOpacity>
              </View>
            }
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: Colors.primary },
  menuButton: { padding: 4 },
  menuBar: {
    width: 24,
    height: 3,
    backgroundColor: Colors.primary,
    marginBottom: 4,
    borderRadius: 2,
  },
  coverSection: { height: 200, position: 'relative' },
  coverImage: { width: '100%', height: 150, backgroundColor: '#e9ecef' },
  profileImageContainer: {
    position: 'absolute',
    bottom: 0,
    left: 20,
    borderWidth: 4,
    borderColor: Colors.tertiary,
    borderRadius: 60,
  },
  profileImage: { width: 100, height: 100, borderRadius: 50 },
  identitySection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  companyName: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 8,
  },
  companyType: { fontSize: 15, color: Colors.secondary, marginBottom: 20 },
  editButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 50,
    alignSelf: 'flex-start',
  },
  editButtonText: { color: Colors.tertiary, fontSize: 16, fontWeight: '600' },
  projectsSection: {
    backgroundColor: '#fff',
    marginTop: 10,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 4,
  },
  projectCount: {
    fontSize: 14,
    color: Colors.tertiary,
    fontWeight: '500',
    marginBottom: 20,
  },
  projectsList: { paddingBottom: 10 },
  projectCard: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  projectImage: { width: '100%', height: 180 },
  projectContent: { padding: 16 },
  projectTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 8,
  },
  projectDescription: {
    fontSize: 14,
    color: Colors.textGray,
    lineHeight: 20,
    marginBottom: 16,
  },
  projectDetails: { gap: 8 },
  detailItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  detailLabel: {
    fontSize: 14,
    color: Colors.textGray,
    fontWeight: '500',
    minWidth: 80,
  },
  detailValue: { fontSize: 14, color: Colors.primary, fontWeight: '600' },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  emptyState: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    color: Colors.textGray,
    textAlign: 'center',
  },
});

export default ClientProfileScreen;
