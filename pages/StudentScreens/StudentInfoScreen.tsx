import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ScrollView,
  Dimensions,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Ionicons from '@react-native-vector-icons/ionicons'
import Octicons from '@react-native-vector-icons/octicons'
import FontAwesome from '@react-native-vector-icons/fontawesome'
import { Colors } from '../../constants/Theme'
import { getStudentById } from '../../utils/getStudentById'

const { width } = Dimensions.get('window')

const StudentInfoScreen = ({ route, navigation }) => {
  const { studentId } = route.params || {}
  const [showAllSkills, setShowAllSkills] = useState(false)
  const [student, setStudent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const fetchStudent = async () => {
      setLoading(true)
      const { success, data, error } = await getStudentById(studentId)
      if (success) {
        setStudent(data)
      } else {
        setErrorMsg(error)
      }
      setLoading(false)
    }
    fetchStudent()
  }, [studentId])

  const userData = {
    name: student?.name,
    profession: student?.title,
    city: student?.city,
    availability: student?.status,
    rating: 4.8,
    workScore: 85,
    about: student?.about,
  }

  const reviewsData = [
    { id: '1', companyName: 'Tech Solutions Inc.', review: 'Excellent work! Highly recommended!' },
    { id: '2', companyName: 'StartupXYZ', review: 'Great communication and technical skills.' },
  ]

  const skillsData = [
    { id: '1', name: 'React Native', level: 'Advanced' },
    { id: '2', name: 'JavaScript', level: 'Advanced' },
    { id: '3', name: 'Node.js', level: 'Intermediate' },
    { id: '4', name: 'Python', level: 'Intermediate' },
  ]

  const portfolioData = [
    {
      id: '1',
      thumbnail: require('../../assets/business.jpg'),
      title: 'E-commerce Mobile App',
      description: 'A comprehensive e-commerce mobile application built with React Native.',
      techStack: ['React Native', 'Node.js', 'MongoDB'],
      resultType: 'none',
      result: null,
      verified: true,
    },
  ]

  const getAvailabilityColor = (status) => {
    return status === 'Open to work' ? '#28a745' : '#dc3545'
  }

  const getWorkScoreColor = (score) => {
    if (score > 80) return '#28a745'
    if (score >= 50) return '#ffc107'
    return '#dc3545'
  }

  const getSkillLevelColor = (level) => {
    switch (level) {
      case 'Advanced': return '#28a745'
      case 'Intermediate': return '#007bff'
      case 'Beginner': return '#6c757d'
      default: return '#6c757d'
    }
  }

  const renderStars = (rating) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0
    for (let i = 0; i < fullStars; i++) {
      stars.push(<FontAwesome key={i} name="star" size={16} color="#ffc107" />)
    }
    if (hasHalfStar) {
      stars.push(<FontAwesome key="half" name="star-half-o" size={16} color="#ffc107" />)
    }
    const emptyStars = 5 - Math.ceil(rating)
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<FontAwesome key={`empty-${i}`} name="star-o" size={16} color="#ffc107" />)
    }
    return stars
  }

  const renderReviewCard = ({ item }) => (
    <View style={styles.reviewCard}>
      <Text style={styles.companyName}>{item.companyName}</Text>
      <Text style={styles.reviewText}>{item.review}</Text>
    </View>
  )

  const renderSkillChip = ({ item }) => (
    <View style={[styles.skillChip, { borderColor: getSkillLevelColor(item.level) }]}> 
      <Text style={styles.skillName}>{item.name}</Text>
      <Text style={[styles.skillLevel, { color: getSkillLevelColor(item.level) }]}>
        {item.level}
      </Text>
    </View>
  )

  const renderPortfolioCard = ({ item }) => {
    const shortDescription = item.description.length > 100
      ? item.description.substring(0, 100) + '...'
      : item.description
    return (
      <View style={styles.portfolioCard}>
        <Image source={item.thumbnail} style={styles.portfolioThumbnail} />
        <View style={styles.portfolioContent}>
          <View style={styles.portfolioHeader}>
            <Text style={styles.portfolioTitle}>{item.title}</Text>
            {item.verified && (
              <View style={styles.verifiedBadge}>
                <Octicons name="verified" size={16} color="#28a745" />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            )}
          </View>
          <Text style={styles.portfolioDescription}>{shortDescription}</Text>
          <View style={styles.techStackContainer}>
            <Text style={styles.techStackLabel}>Tech Stack: </Text>
            <Text style={styles.techStackText}>{item.techStack.join(', ')}</Text>
          </View>
          <View style={styles.portfolioResult}>
            <View style={styles.resultButton}>
              <FontAwesome name="smile-o" size={16} color="#ffc107" />
              <Text style={styles.resultText}>Completed</Text>
            </View>
          </View>
        </View>
      </View>
    )
  }

  const displayedSkills = showAllSkills ? skillsData : skillsData.slice(0, 4)

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textGray, fontSize: 16 }}>Loading profile...</Text>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Student Info</Text>
        </View>

        <View style={styles.profileSection}>
          <Image
            source={
              student?.image && student.image.trim() !== ''
                ? { uri: student.image }
                : require('../../assets/user.png')
            }
            style={styles.profileImage}
            resizeMode="cover"
          />
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{userData.name}</Text>
            <Text style={styles.profession}>{userData.profession}</Text>
            <Text style={styles.city}>{userData.city}</Text>
            <Text style={[styles.availability, { color: getAvailabilityColor(userData.availability) }]}>
              {userData.availability}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.ratingsSection}>
          <View style={styles.ratingContainer}>
            <Text style={styles.sectionTitle}>Rating</Text>
            <View style={styles.starsContainer}>
              {renderStars(userData.rating)}
              <Text style={styles.ratingText}>({userData.rating})</Text>
            </View>
          </View>
          <View style={styles.scoreContainer}>
            <Text style={styles.sectionTitle}>Work Score</Text>
            <Text style={[styles.scoreText, { color: getWorkScoreColor(userData.workScore) }]}>
              {userData.workScore}/100
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Client Reviews</Text>
          <FlatList
            data={reviewsData}
            renderItem={renderReviewCard}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.reviewsList}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills</Text>
          <FlatList
            data={displayedSkills}
            renderItem={renderSkillChip}
            keyExtractor={(item) => item.id}
            numColumns={2}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
            columnWrapperStyle={styles.skillRow}
          />
          <TouchableOpacity
            style={styles.showAllButton}
            onPress={() => setShowAllSkills(!showAllSkills)}
          >
            <Text style={styles.showAllText}>
              {showAllSkills ? 'Show Less' : 'Show All Skills'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.aboutText}>{userData.about}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Portfolio</Text>
          <FlatList
            data={portfolioData}
            renderItem={renderPortfolioCard}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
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
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  profileSection: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: Colors.background,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 4,
  },
  profession: {
    fontSize: 16,
    color: Colors.textGray,
    marginBottom: 4,
  },
  city: {
    fontSize: 14,
    color: Colors.textGray,
    marginBottom: 8,
  },
  availability: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.tertiary,
    marginHorizontal: 20,
  },
  ratingsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    backgroundColor: '#ffffff',
  },
  ratingContainer: {
    alignItems: 'center',
  },
  scoreContainer: {
    alignItems: 'center',
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  ratingText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  scoreText: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 8,
  },
  section: {
    backgroundColor: '#ffffff',
    marginTop: 10,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
  },
  reviewsList: {
    paddingRight: 20,
  },
  reviewCard: {
    backgroundColor: Colors.background,
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    width: 250,
    borderLeftWidth: 4,
    borderLeftColor: Colors.tertiary,
  },
  companyName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 8,
  },
  reviewText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  skillRow: {
    justifyContent: 'space-between',
  },
  skillChip: {
    flex: 0.48,
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  skillName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  skillLevel: {
    fontSize: 12,
    fontWeight: '500',
  },
  showAllButton: {
    marginTop: 16,
    alignSelf: 'center',
  },
  showAllText: {
    fontSize: 14,
    color: Colors.tertiary,
    fontWeight: '600',
  },
  aboutText: {
    fontSize: 15,
    color: '#666',
    lineHeight: 24,
  },
  portfolioCard: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  portfolioThumbnail: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
  },
  portfolioContent: {
    flex: 1,
  },
  portfolioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  portfolioTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
    flex: 1,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f5e8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  verifiedText: {
    fontSize: 12,
    color: '#28a745',
    fontWeight: '600',
    marginLeft: 4,
  },
  portfolioDescription: {
    fontSize: 13,
    color: Colors.textGray,
    lineHeight: 18,
    marginBottom: 8,
  },
  techStackContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  techStackLabel: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
  },
  techStackText: {
    fontSize: 12,
    color: Colors.tertiary,
    fontWeight: '500',
    flex: 1,
  },
  portfolioResult: {
    alignSelf: 'flex-start',
  },
  resultButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  resultText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
    marginLeft: 4,
  },
})

export default StudentInfoScreen


