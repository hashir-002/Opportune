import FontAwesome from '@react-native-vector-icons/fontawesome';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Theme';
import { getStudentPendingProjects } from '../../utils/getStudentPendingProjects';

const { width } = Dimensions.get('window');

const StudentHomeScreen = ({navigation} : any) => {
  const [jobData, setJobData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      const data = await getStudentPendingProjects(); // 👈 Fetch from Supabase
      setJobData(data);
      setLoading(false);
    };
    fetchProjects();
  }, []);

  const handleBookmark = (itemId) => {
    console.log('Bookmark pressed for item:', itemId);
  };

  const handleApply = (itemId) => {
    navigation.navigate('StudentViewProject', { projectId: itemId });
  };

  const renderJobCard = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Image
          source={
            item.from?.profile_img
              ? { uri: item.from.profile_img }
              : require('../../assets/business.jpg')
          }
          style={styles.cardImage}
        />
        <View style={styles.cardTitleContainer}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.clientText}>
            From: {item.from?.name || 'Unknown Client'}
          </Text>
        </View>
      </View>

      <Text style={styles.description}>{item.description.substring(0, 100) + '....'}</Text>

      <View style={styles.categoryContainer}>
        <View style={{ flexDirection: 'row', marginBottom: 4 }}>
          <Text style={styles.categoryLabel}>Category: </Text>
          <Text style={styles.categoryValue}>{item.category || 'N/A'}</Text>
        </View>
        <View style={{ flexDirection: 'row', marginBottom: 4 }}>
          <Text style={styles.categoryLabel}>Budget: </Text>
          <Text style={styles.categoryValue}>{item.budget || 'Not specified'}</Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.applicantsContainer}>
          <FontAwesome name="user" size={16} color="#666" />
          <Text style={styles.applicantsText}>{item.applicants || 0}</Text>
        </View>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={styles.bookmarkButton}
            onPress={() => handleBookmark(item.id)}
          >
            <FontAwesome name="bookmark-o" size={18} color={Colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.applyButton}
            onPress={() => handleApply(item.id)}
          >
            <Text style={styles.applyButtonText}>Apply</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </SafeAreaView>
    );
  }

  if (jobData.length === 0) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={{ color: Colors.textGray }}>No pending projects available right now.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Image
          source={require('../../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.headerTitle}>Fortunium</Text>
      </View>

      {/* FlatList */}
      <FlatList
        data={jobData}
        renderItem={renderJobCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    width: 35,
    height: 35,
    marginRight: 12,
    borderRadius: 8.5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.primary,
  },
  listContainer: {
    padding: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  cardImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  cardTitleContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 4,
  },
  clientText: {
    fontSize: 14,
    color: '#666666',
    fontStyle: 'italic',
  },
  description: {
    fontSize: 15,
    color: '#555555',
    lineHeight: 22,
    marginBottom: 12,
  },
  categoryContainer: {
    flexDirection: 'column',
    marginBottom: 16,
  },
  categoryLabel: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  categoryValue: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  applicantsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  applicantsText: {
    fontSize: 14,
    color: '#666666',
    marginLeft: 6,
    fontWeight: '500',
  },
  buttonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookmarkButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: Colors.tertiary,
  },
  applyButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: Colors.secondary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 4,
  },
  applyButtonText: {
    color: Colors.tertiary,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default StudentHomeScreen;
