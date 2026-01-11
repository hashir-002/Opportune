import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getProjectDetails } from '../../../utils/getProjectDetails';
import { Colors } from '../../../constants/Theme';

const { width } = Dimensions.get('window');

const ClientProjectDetailsScreen = ({ route }: any) => {

    const { projectId } = route.params;
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      const data = await getProjectDetails(projectId);
      setProject(data);
      setLoading(false);
    };

    fetchDetails();
  }, [projectId]);
  // Sample project data
  const projectData = {
 
    coverImage: require('../../../assets/cover.jpeg'),
    title: project?.title,
    category: project?.category,
    description: project?.description,
    techStack: project?.tech_stack,
    budget: `₹ ${project?.budget}`,
    deadline: project?.dead_line,
    status: project?.status,
  };

  const handleDeleteProject = () => {
    Alert.alert(
      'Delete Project',
      'Are you sure you want to delete this project? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            console.log('Project deleted');
            Alert.alert('Success', 'Project deleted successfully!');
          },
        },
      ]
    );
  };

  const handleEditProject = () => {
    console.log('Edit project pressed');
    // Navigate to edit project screen
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#28a745';
      case 'pending': return '#ffc107';
      case 'active': return '#007bff';
      default: return '#6c757d';
    }
  };


  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    )
  }
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Cover Image */}
        <Image source={projectData.coverImage} style={styles.coverImage} />

        {/* Content Section */}
        <View style={styles.content}>
          {/* Title */}
          <Text style={styles.title}>{projectData.title}</Text>

          {/* Category */}
          <Text style={styles.category}>{projectData.category}</Text>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Description</Text>
            <Text style={styles.description}>{projectData.description}</Text>
          </View>

          {/* Tech Stack */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Skills Required</Text>
            <Text style={[styles.sectionValue, { color: Colors.secondary }]}>{projectData.techStack}</Text>
          </View>

          {/* Budget */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Budget</Text>
            <Text style={[styles.sectionValue, styles.budgetText]}>
              {projectData.budget}
            </Text>
          </View>

          {/* Deadline */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Deadline</Text>
            <Text style={styles.sectionValue}>{projectData.deadline}</Text>
          </View>

          {/* Status */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Status</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(projectData.status) }]}>
              <Text style={styles.statusText}>{projectData.status}</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.button, styles.deleteButton]}
              onPress={handleDeleteProject}
            >
              <Text style={styles.deleteButtonText}>Delete Project</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.editButton]}
              onPress={handleEditProject}
            >
              <Text style={styles.editButtonText}>Edit Project</Text>
            </TouchableOpacity>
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
  coverImage: {
    width: '100%',
    height: 250,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 20,
    backgroundColor: Colors.background,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 8,
    lineHeight: 32,
  },
  category: {
    fontSize: 14,
    color: Colors.secondary,
    fontWeight: '600',
    marginBottom: 24,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: '#555',
    lineHeight: 24,
    textAlign: 'justify',
  },
  sectionValue: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
  },
  budgetText: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.secondary,
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  button: {
    flex: 0.48,
    paddingVertical: 14,
    borderRadius: 50,
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#dc3545',
  },
  deleteButtonText: {
    color: '#dc3545',
    fontSize: 16,
    fontWeight: '600',
  },
  editButton: {
    backgroundColor: Colors.tertiary,
    shadowColor: Colors.secondary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  editButtonText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ClientProjectDetailsScreen;