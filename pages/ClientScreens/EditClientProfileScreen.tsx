import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Theme';
import { uploadToCloudinary } from '../../utils/UploadToCloudinary';
import { EditClientProfile } from '../../utils/EditClientProfile';
import { getLoggedInClientDetails } from '../../utils/getLoggedinClientDetails'; 

const EditClientProfileScreen = () => {
  const [loading, setLoading] = useState(true);

  const [coverImage, setCoverImage] = useState(null);
  const [profileImage, setProfileImage] = useState(null);
  const [name, setName] = useState('Tech Solutions Inc.');
  const [type, setType] = useState('Organization');
  const [address, setAddress] = useState('Innovation Park, Silicon Valley');
  const [about, setAbout] = useState(
    'Leading technology solutions provider specializing in custom software development, mobile applications, and digital transformation services. We help businesses innovate and grow through cutting-edge technology solutions.'
  );

  // Load current client data
  useEffect(() => {
    const loadClientData = async () => {
      setLoading(true);
      const data = await getLoggedInClientDetails();

      if (data) {
        if (data.name) setName(data.name);
        if (data.type) setType(data.type);
        if (data.address) setAddress(data.address);
        if (data.about) setAbout(data.about);
        if (data.cover_img) setCoverImage(data.cover_img);
        if (data.profile_img) setProfileImage(data.profile_img);
      }
      setLoading(false);
    };

    loadClientData();
  }, []);

  const handleImagePick = async (imageType) => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 1,
      });

      if (result.didCancel) return;
      const localUri = result?.assets?.[0]?.uri;
      if (!localUri) return;

      const uploadedUrl = await uploadToCloudinary(localUri);

      if (imageType === 'cover') setCoverImage(uploadedUrl);
      else setProfileImage(uploadedUrl);
    } catch (err) {
      console.error('Image upload failed:', err);
      Alert.alert('Error', 'Failed to upload image. Please try again.');
    }
  };

  const handleSave = async () => {
    try {
      await EditClientProfile({
        name,
        type,
        address,
        about,
        cover_img: coverImage,
        profile_img: profileImage,
      });
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Profile update failed:', error);
      Alert.alert('Error', 'Could not update profile. Please try again.');
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Cover Image Section */}
        <View style={styles.coverSection}>
          <Image
            source={
              coverImage
                ? { uri: coverImage }
                : require('../../assets/user.png')
            }
            style={styles.coverImage}
          />
          <TouchableOpacity
            style={styles.editCoverButton}
            onPress={() => handleImagePick('cover')}
          >
            <Text style={styles.editImageIcon}>✎</Text>
          </TouchableOpacity>

          {/* Profile Image */}
          <View style={styles.profileImageContainer}>
            <Image
              source={
                profileImage
                  ? { uri: profileImage }
                  : require('../../assets/user.png')
              }
              style={styles.profileImage}
            />
            <TouchableOpacity
              style={styles.editProfileButton}
              onPress={() => handleImagePick('profile')}
            >
              <Text style={styles.editImageIcon}>✎</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Profile Details Section */}
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Profile details</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Company/Individual Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Enter company or individual name"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Type</Text>
            <TextInput
              style={styles.input}
              value={type}
              onChangeText={setType}
              placeholder="e.g., Organization, Agency, Contractor, Business"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Address</Text>
            <TextInput
              style={styles.input}
              value={address}
              onChangeText={setAddress}
              placeholder="Enter your address"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>About</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={about}
              onChangeText={setAbout}
              placeholder="Tell us about your company"
              placeholderTextColor="#999"
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => Alert.alert('Cancelled')}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.saveButton]}
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  coverSection: { height: 200, position: 'relative' },
  coverImage: { width: '100%', height: 150, backgroundColor: '#e9ecef' },
  editCoverButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: Colors.tertiary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editImageIcon: { color: '#fff', fontSize: 18, fontWeight: '600' },
  profileImageContainer: {
    position: 'absolute',
    bottom: 0,
    left: 20,
    borderWidth: 4,
    borderColor: Colors.tertiary,
    borderRadius: 60,
  },
  profileImage: { width: 100, height: 100, borderRadius: 50 },
  editProfileButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.tertiary,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.yellowLight,
  },
  content: { padding: 20, marginTop: 20 },
  sectionTitle: { fontSize: 24, fontWeight: '700', color: Colors.primary, marginBottom: 24 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 16, fontWeight: '600', color: Colors.primary, marginBottom: 8 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.textGray,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textArea: { minHeight: 120, paddingTop: 12 },
  actionButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  button: { flex: 0.48, paddingVertical: 14, borderRadius: 50, alignItems: 'center' },
  saveButton: { backgroundColor: Colors.primary },
  saveButtonText: { color: Colors.secondary, fontSize: 16, fontWeight: '600' },
  cancelButton: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#dc3545' },
  cancelButtonText: { color: '#dc3545', fontSize: 16, fontWeight: '600' },
});

export default EditClientProfileScreen;
