import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Theme';


import { supabase } from '../../lib/supabase';
import { uploadToCloudinary } from '../../utils/UploadToCloudinary';
import { editProfile } from '../../utils/EditProfile';
import { getLoggedInStudentDetails } from '../../utils/getLoggedInStudentDetails';

const EditStudentProfile = () => {
  const [student, setStudent] = useState<any | null>(null);
  const [profileImage, setProfileImage] = useState<any>(require('../../assets/user.png'));
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [name, setName] = useState<string>('John Doe');
  const [title, setTitle] = useState<string>('Full Stack Developer');
  const [city, setCity] = useState<string>('San Francisco, CA');
  const [status, setStatus] = useState<string>('Open to work');
  const [about, setAbout] = useState<string>('Passionate developer with 5+ years of experience...');
  const [yourSkills, setYourSkills] = useState<string[]>(['React Native', 'JavaScript', 'Node.js']);
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [skillSearch, setSkillSearch] = useState('');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [errorMsg, setErrorMsg] = useState('');

  const allSkills = [
    'React Native', 'JavaScript', 'Node.js', 'Python', 'Java', 'Swift',
    'Kotlin', 'TypeScript', 'React', 'Angular', 'Vue.js', 'Flutter',
    'MongoDB', 'PostgreSQL', 'MySQL', 'Firebase', 'AWS', 'Azure',
    'Docker', 'Kubernetes', 'GraphQL', 'REST API', 'Git', 'CI/CD',
    'Machine Learning', 'Data Science', 'UI/UX Design', 'Figma',
    'Adobe XD', 'Photoshop', 'Illustrator', 'HTML', 'CSS', 'SASS',
    'Redux', 'Express', 'Django', 'Flask', 'Spring Boot', 'Laravel',
  ];

  const statusOptions = ['Open to work', 'Busy'];

  // --- 🔹 Image Picker + Cloudinary Upload ---
  const handleImagePick = async () => {
    const options = { mediaType: 'photo', quality: 1 };

    launchImageLibrary(options, async (response) => {
      if (response.didCancel) return;
      if (response.errorCode) {
        Alert.alert('Error', response.errorMessage);
        return;
      }

      if (response.assets && response.assets[0]) {
        const localUri = response.assets[0].uri;
        setProfileImage({ uri: localUri });
        setUploading(true);

        try {
          const uploadedUrl = await uploadToCloudinary(localUri);
          setUploadedImageUrl(uploadedUrl);
          Alert.alert('Success', 'Image uploaded successfully!');
        } catch (error) {
          Alert.alert('Upload failed', error.message);
        } finally {
          setUploading(false);
        }
      }
    });
  };

  // --- 🔹 Save to Supabase using editProfile() ---
  const handleSave = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Error', 'You must be logged in to update your profile.');
        return;
      }

      const userID = user.id;

      await editProfile({
        userId: userID,
        name,
        city,
        status,
        about,
        title,
        image: uploadedImageUrl || (profileImage.uri ?? null),
      });

      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Profile update failed:', error);
      Alert.alert('Error', 'Could not update profile. Please try again.');
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Discard Changes',
      'Are you sure you want to discard your changes?',
      [
        { text: 'No', style: 'cancel' },
        { text: 'Yes', onPress: () => console.log('Changes discarded') },
      ]
    );
  };

  const filteredSkills = allSkills.filter(skill =>
    skill.toLowerCase().includes(skillSearch.toLowerCase()) &&
    !yourSkills.includes(skill)
  );

  const handleAddSkill = (skill) => {
    if (!yourSkills.includes(skill)) {
      setYourSkills([...yourSkills, skill]);
      setSkillSearch('');
      setShowAddSkill(false);
    } else {
      Alert.alert('Skill Already Added', 'This skill is already in your list.');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setYourSkills(yourSkills.filter(skill => skill !== skillToRemove));
  };

  const renderSkillChip = ({ item }) => (
    <View style={styles.skillChip}>
      <Text style={styles.skillChipText}>{item}</Text>
      <TouchableOpacity onPress={() => handleRemoveSkill(item)}>
        <Text style={styles.removeSkillText}>×</Text>
      </TouchableOpacity>
    </View>
  );

  const renderSearchedSkill = ({ item }) => (
    <TouchableOpacity
      style={styles.searchedSkillItem}
      onPress={() => handleAddSkill(item)}
    >
      <Text style={styles.searchedSkillText}>{item}</Text>
    </TouchableOpacity>
  );



  useEffect(() => {
      const fetchStudent = async () => {
        setLoading(true);
        const { success, data, error } = await getLoggedInStudentDetails();
  
        if (success && data) {
          setStudent(data);
          setName(data.name ?? 'John Doe');
          setTitle(data.title ?? 'Full Stack Developer');
          setCity(data.city ?? 'San Francisco, CA');
          setStatus(data.status ?? 'Open to work');
          setAbout(data.about ?? 'Passionate developer with 5+ years of experience...');
          if (data.image) {
            // if the image is a remote URL, use { uri: ... } for Image source
            setProfileImage({ uri: data.image });
            setUploadedImageUrl(data.image);
          }
        } else {
          setErrorMsg(error);
        }
  
        setLoading(false);
      };
  
      fetchStudent();
    }, []);

  const renderStatusOption = ({ item }) => (
    <TouchableOpacity
      style={[styles.statusOption, status === item && styles.statusOptionSelected]}
      onPress={() => {
        setStatus(item);
        setShowStatusModal(false);
      }}
    >
      <Text
        style={[styles.statusOptionText, status === item && styles.statusOptionTextSelected]}
      >
        {item}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color={Colors.secondary} />  
       </View>
    )
  }
  // --- UI ---
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Image */}
        <View style={styles.imageSection}>
          <View style={styles.imageContainer}>
            <Image source={profileImage} style={styles.profileImage} />
            {uploading && (
              <View style={styles.uploadOverlay}>
                <ActivityIndicator size="large" color="#fff" />
              </View>
            )}
            <TouchableOpacity style={styles.editImageButton} onPress={handleImagePick}>
              <Text style={styles.editImageIcon}>✎</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Profile Details */}
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Profile details</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Name</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Title</Text>
            <TextInput style={styles.input} value={title} onChangeText={setTitle} />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>City</Text>
            <TextInput style={styles.input} value={city} onChangeText={setCity} />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Status</Text>
            <TouchableOpacity style={styles.selectInput} onPress={() => setShowStatusModal(true)}>
              <Text style={styles.selectText}>{status}</Text>
              <Text style={styles.selectArrow}>▼</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>About</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={about}
              onChangeText={setAbout}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>

          {/* Skills */}
          <View style={styles.skillsSection}>
            <Text style={styles.label}>Your Skills</Text>
            {yourSkills.length > 0 ? (
              <FlatList
                data={yourSkills}
                renderItem={renderSkillChip}
                keyExtractor={(item, index) => index.toString()}
                numColumns={2}
                scrollEnabled={false}
                columnWrapperStyle={styles.skillsRow}
              />
            ) : (
              <Text style={styles.noSkillsText}>No skills added yet</Text>
            )}
          </View>

          {/* Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={handleCancel}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={handleSave}>
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Status Modal */}
      <Modal visible={showStatusModal} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowStatusModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Status</Text>
            <FlatList
              data={statusOptions}
              renderItem={renderStatusOption}
              keyExtractor={(item) => item}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

// --- Keep your styles untouched ---
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: Colors.background, }, imageSection: { alignItems: 'center', paddingVertical: 30, backgroundColor: Colors.background, }, imageContainer: { position: 'relative', }, profileImage: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: '#e9ecef', }, editImageButton: { position: 'absolute', bottom: 0, right: 0, backgroundColor: Colors.tertiary, width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#fff', }, editImageIcon: { color: '#fff', fontSize: 16, fontWeight: '600', }, content: { padding: 20, }, sectionTitle: { fontSize: 24, fontWeight: '700', color: Colors.primary, marginBottom: 24, }, inputGroup: { marginBottom: 20, }, label: { fontSize: 16, fontWeight: '600', color: Colors.primary, marginBottom: 8, }, input: { backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: '#333', borderWidth: 1, borderColor: '#e9ecef', }, textArea: { minHeight: 100, paddingTop: 12, }, selectInput: { backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12, borderWidth: 1, borderColor: '#e9ecef', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', }, selectText: { fontSize: 16, color: Colors.primary, }, selectArrow: { fontSize: 12, color: Colors.secondary, }, skillsSection: { marginBottom: 24, }, skillsRow: { justifyContent: 'space-between', }, skillChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, borderRadius: 20, paddingVertical: 8, paddingLeft: 16, paddingRight: 12, marginTop: 10, flex: 0.48, }, skillChipText: { color: Colors.tertiary, fontSize: 14, fontWeight: '500', flex: 1, }, removeSkillText: { color: Colors.tertiary, fontSize: 20, fontWeight: '700', marginLeft: 8, }, noSkillsText: { fontSize: 14, color: '#999', fontStyle: 'italic', marginTop: 10, marginBottom: 10, }, addSkillButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', borderRadius: 8, paddingVertical: 12, marginTop: 16, borderWidth: 2, borderColor: Colors.primary, borderStyle: 'dashed', }, addSkillIcon: { fontSize: 20, color: Colors.tertiary, marginRight: 8, }, addSkillText: { fontSize: 16, color: Colors.tertiary, fontWeight: '600', }, addSkillContainer: { marginTop: 16, }, skillSearchInput: { backgroundColor: '#fff', borderRadius: 50, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: '#333', borderWidth: 2, borderColor: Colors.tertiary, }, closeSearchButton: { position: 'absolute', right: 12, top: 5, }, closeSearchText: { fontSize: 28, color: Colors.textGray, fontWeight: '300', }, searchResultsContainer: { marginTop: 8, }, searchResults: { maxHeight: 200, }, searchedSkillItem: { backgroundColor: '#fff', padding: 12, borderBottomWidth: 1, borderBottomColor: '#e9ecef', }, searchedSkillText: { fontSize: 15, color: '#333', }, actionButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, }, button: { flex: 0.48, paddingVertical: 14, borderRadius: 30, alignItems: 'center', }, saveButton: { backgroundColor: Colors.primary, }, saveButtonText: { color: Colors.tertiary, fontSize: 16, fontWeight: '600', }, cancelButton: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#dc3545', }, cancelButtonText: { color: '#dc3545', fontSize: 16, fontWeight: '600', }, modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', }, modalContent: { backgroundColor: Colors.background, borderRadius: 12, padding: 20, width: '80%', maxWidth: 300, }, modalTitle: { fontSize: 18, fontWeight: '700', color: '#333', marginBottom: 16, textAlign: 'center', }, statusOption: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 50, marginBottom: 8, backgroundColor: Colors.tertiary + '20', }, statusOptionSelected: { backgroundColor: Colors.primary, }, statusOptionText: { fontSize: 16, color: '#333', textAlign: 'center', }, statusOptionTextSelected: { color: '#fff', fontWeight: '600', }, });

export default EditStudentProfile;
