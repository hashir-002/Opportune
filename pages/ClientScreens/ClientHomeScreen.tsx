import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Theme';
import { getPendingProjects } from '../../utils/getPendingProjects';
import { getActiveProjects } from '../../utils/getActiveProjects';
import { getLoggedInClientDetails } from '../../utils/getLoggedinClientDetails';
import { checkClientProfileExists } from '../../utils/checkClientProfileExists';

const { width } = Dimensions.get('window');

const ClientHomeScreen = ({ navigation }) => {
  const [showAllActive, setShowAllActive] = useState(false);
  const [showAllPending, setShowAllPending] = useState(false);
  const [loading, setLoading] = useState(true);

  const [pendingProjectsData, setPendingProjectsData] = useState<any[]>([]);
  const [activeProjectsData, setActiveProjectsData] = useState<any[]>([]);
  const [userName, setUserName] = useState('Client');
  const [hasClientProfile, setHasClientProfile] = useState<boolean | null>(null);

  // Load client info + active + pending projects
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      try {
        const profileExists = await checkClientProfileExists();
        setHasClientProfile(profileExists);

        if (!profileExists) {
          return;
        }

        const [pending, active, user] = await Promise.all([
          getPendingProjects(),
          getActiveProjects(),
          getLoggedInClientDetails(),
        ]);

        setPendingProjectsData(pending || []);
        setActiveProjectsData(active || []);
        setUserName(user?.name || 'Client');
      } catch (err) {
        console.error('Error loading dashboard data:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleAddProject = () => {
    navigation.navigate('AddProjectScreen');
  };

  const handleViewProject = (projectId: string) => {
    navigation.navigate('ClientProjectDetails', { projectId });
  };

  const handleCancelProject = (projectId: string) => {
    console.log('Cancel project:', projectId);
  };

  const handleViewDetails = (projectId: string) => {
    navigation.navigate('ClientProjectDetails', { projectId });
  };

  const handleDeleteProject = (projectId: string) => {
    console.log('Delete project:', projectId);
  };

  const getPaymentTypeColor = (type: string) => {
    switch (type) {
      case 'Advance': return '#007bff';
      case 'Preview': return '#ffc107';
      case 'Complete': return '#28a745';
      default: return '#6c757d';
    }
  };

  const renderActiveProjectCard = ({ item }) => (
    <View style={styles.projectCard}>
      <Text style={styles.projectTitle}>{item.title}</Text>

      <View style={styles.freelancerInfo}>
        <Image
          source={require('../../assets/student.png')}
          style={styles.freelancerImage}
        />
        <View style={styles.freelancerDetails}>
          <Text style={styles.freelancerLabel}>Assigned to:</Text>
          <Text style={styles.freelancerName}>
            {item.assigned_to?.name || 'Unassigned'}
          </Text>
        </View>
      </View>

      <View style={styles.projectDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Deadline:</Text>
          <Text style={styles.detailValue}>{item.dead_line || 'N/A'}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Budget:</Text>
          <Text style={[styles.detailValue, { color: Colors.primary }]}>
            ₹ {item.budget}
          </Text>
        </View>
      </View>

      <View style={styles.projectButtons}>
        <TouchableOpacity
          style={[styles.projectButton, styles.viewButton]}
          onPress={() => handleViewProject(item.id)}
        >
          <Text style={styles.viewButtonText}>View Project</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.projectButton, styles.cancelButton]}
          onPress={() => handleCancelProject(item.id)}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPendingProjectCard = ({ item }) => (
    <View style={styles.projectCard}>
      <Text style={styles.projectTitle}>{item.title}</Text>
      <Text style={styles.projectDescription}>
        {item.description?.substring(0, 100)}...
      </Text>

      <View style={styles.projectButtons}>
        <TouchableOpacity
          style={[styles.projectButton, styles.viewButton]}
          onPress={() => handleViewDetails(item.id)}
        >
          <Text style={styles.viewButtonText}>View Details</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.projectButton, styles.deleteButton]}
          onPress={() => handleDeleteProject(item.id)}
        >
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const displayedActiveProjects = showAllActive
    ? activeProjectsData
    : activeProjectsData.slice(0, 3);

  const displayedPendingProjects = showAllPending
    ? pendingProjectsData
    : pendingProjectsData.slice(0, 3);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 50 }} />
      </SafeAreaView>
    );
  }

  if (hasClientProfile === false) {
    return (
      <SafeAreaView style={[styles.container, styles.missingProfileContainer]}>
        <Text style={styles.missingProfileText}>
          You do not have a client profile.
        </Text>
        <TouchableOpacity
          style={styles.missingProfileButton}
          onPress={() => navigation.navigate('EditClientProfile')}
        >
          <Text style={styles.missingProfileButtonText}>Create Profile</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Image
            source={require('../../assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.headerTitle}>Opportune</Text>
        </View>

        {/* Main Content */}
        <View style={styles.content}>
          {/* Greeting */}
          <Text style={styles.greeting}>Welcome back, {userName}!</Text>

          {/* Add Project Section */}
          <View style={styles.addProjectSection}>
            <Text style={styles.addProjectText}>Add projects</Text>
            <TouchableOpacity style={styles.addButton} onPress={handleAddProject}>
              <Text style={styles.addButtonText}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Active Projects Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Active Projects</Text>
            <FlatList
              data={displayedActiveProjects}
              renderItem={renderActiveProjectCard}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
              ListEmptyComponent={<Text>No active projects found.</Text>}
            />
            {activeProjectsData.length > 3 && (
              <TouchableOpacity
                style={styles.viewMoreButton}
                onPress={() => setShowAllActive(!showAllActive)}
              >
                <Text style={styles.viewMoreText}>
                  {showAllActive ? 'Show Less' : 'View More'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Pending Projects Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pending Projects</Text>
            <Text style={styles.sectionSubtitle}>
              Projects awaiting freelancer assignment
            </Text>
            <FlatList
              data={displayedPendingProjects}
              renderItem={renderPendingProjectCard}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
              ListEmptyComponent={
                <View style={styles.projectCard}>
                  <Text style={styles.projectDetails}>No pending projects found.</Text>
                </View>
              }
            />
            {pendingProjectsData.length > 3 && (
              <TouchableOpacity
                style={styles.viewMoreButton}
                onPress={() => setShowAllPending(!showAllPending)}
              >
                <Text style={styles.viewMoreText}>
                  {showAllPending ? 'Show Less' : 'View More'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  missingProfileContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  missingProfileText: {
    fontSize: 16,
    color: Colors.textGray,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 22,
  },
  missingProfileButton: {
    backgroundColor: Colors.tertiary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  missingProfileButtonText: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: 15,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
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
  logo: {
    width: 32,
    height: 32,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.primary,
  },
  content: {
    padding: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 20,
  },
  addProjectSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  addProjectText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.secondary,
  },
  addButton: {
    backgroundColor: Colors.primary,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: Colors.secondary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  addButtonText: {
    fontSize: 28,
    color: Colors.tertiary,
    fontWeight: '300',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.textGray,
    marginBottom: 12,
  },
  projectCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: Colors.secondary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  projectTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 12,
  },
  freelancerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  freelancerImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  freelancerDetails: {
    flex: 1,
  },
  freelancerLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  freelancerName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.secondary,
  },
  projectDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  projectDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  projectButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  projectButton: {
    flex: 0.48,
    paddingVertical: 12,
    borderRadius: 50,
    alignItems: 'center',
  },
  viewButton: {
    backgroundColor: Colors.tertiary,
  },
  viewButtonText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#dc3545',
  },
  cancelButtonText: {
    color: '#dc3545',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#dc3545',
  },
  deleteButtonText: {
    color: '#dc3545',
    fontSize: 14,
    fontWeight: '600',
  },
  viewMoreButton: {
    marginTop: 12,
    alignSelf: 'center',
  },
  viewMoreText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
});

export default ClientHomeScreen;
