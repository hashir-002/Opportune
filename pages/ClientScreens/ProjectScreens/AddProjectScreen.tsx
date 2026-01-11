import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  Alert,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import Categories from '../../../constants/Categories';
import { Colors } from '../../../constants/Theme';
import { AddProject } from '../../../utils/AddProject';

const AddProjectScreen = () => {
  const [title, setTitle] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showCategoryList, setShowCategoryList] = useState(false);
  const [description, setDescription] = useState('');
  const [techStack, setTechStack] = useState('');
  const [budget, setBudget] = useState('');
  const [deadline, setDeadline] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Categories array
  const allCategories = Categories;

  const handleCategorySearch = (text) => {
    setCategorySearch(text);
    setShowCategoryList(true);
  };

  const handleSelectCategory = (category) => {
    setSelectedCategory(category);
    setCategorySearch(category);
    setShowCategoryList(false);
  };

  const handleDateChange = (event, selectedDate) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }

    if (event.type === 'set' && selectedDate) {
      setDeadline(selectedDate.getTime());
      if (Platform.OS === 'ios') {
        setShowDatePicker(false);
      }
    } else if (event.type === 'dismissed') {
      setShowDatePicker(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Project',
      'Are you sure you want to delete this project?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // Clear all fields
            setTitle('');
            setCategorySearch('');
            setSelectedCategory('');
            setDescription('');
            setTechStack('');
            setBudget('');
            setDeadline(null);
            Alert.alert('Success', 'Project deleted successfully!');
          },
        },
      ]
    );
  };

  const handleUploadProject = async () => {
  if (!title.trim()) return Alert.alert('Error', 'Please enter project title');
  if (!selectedCategory) return Alert.alert('Error', 'Please select a category');
  if (!description.trim()) return Alert.alert('Error', 'Please enter project description');
  if (!techStack.trim()) return Alert.alert('Error', 'Please enter tech stack');
  if (!budget.trim()) return Alert.alert('Error', 'Please enter budget');
  if (!deadline) return Alert.alert('Error', 'Please select a deadline');

  try {
    const result = await AddProject({
      title,
      description,
      category: selectedCategory,
      tech_stack: techStack,
      budget: parseInt(budget),
      dead_line: deadline,
    });

    console.log('Project added:', result);
    Alert.alert('Success', 'Project uploaded successfully!');
  } catch (error) {
    console.error('Error uploading project:', error);
    Alert.alert('Error', error.message || 'Failed to upload project');
  }
};


  const filteredCategories = allCategories.filter(category =>
    category.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      style={styles.categoryItem}
      onPress={() => handleSelectCategory(item)}
    >
      <Text style={styles.categoryItemText}>{item}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Add Project</Text>
        </View>

        <View style={styles.content}>
          {/* Title Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Project Title</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Enter project title"
              placeholderTextColor="#999"
            />
          </View>

          {/* Category Search */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Category</Text>
            <TextInput
              style={styles.input}
              value={categorySearch}
              onChangeText={handleCategorySearch}
              onFocus={() => setShowCategoryList(true)}
              placeholder="Search category"
              placeholderTextColor="#999"
            />
            {showCategoryList && categorySearch.length > 0 && (
              <View style={styles.categoryListContainer}>
                <FlatList
                  data={filteredCategories}
                  renderItem={renderCategoryItem}
                  keyExtractor={(item, index) => index.toString()}
                  style={styles.categoryList}
                  scrollEnabled={false}
                  nestedScrollEnabled={true}
                />
              </View>
            )}
            {selectedCategory && !showCategoryList && (
              <View style={styles.selectedCategoryBadge}>
                <Text style={styles.selectedCategoryText}>{selectedCategory}</Text>
              </View>
            )}
          </View>

          {/* Description Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Enter project description"
              placeholderTextColor="#999"
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>

          {/* Tech Stack Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Tech Stack</Text>
            <TextInput
              style={styles.input}
              value={techStack}
              onChangeText={setTechStack}
              placeholder="e.g., React Native, Node.js, MongoDB"
              placeholderTextColor="#999"
            />
          </View>

          {/* Budget Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Budget</Text>
            <View style={styles.budgetInputContainer}>
              <Text style={styles.currencySymbol}>₹</Text>
              <TextInput
                style={[styles.input, styles.budgetInput]}
                value={budget}
                onChangeText={setBudget}
                placeholder="Enter budget amount"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Deadline Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Deadline</Text>
            <TouchableOpacity
              style={styles.dateInputContainer}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={[styles.dateText, !deadline && styles.dateTextPlaceholder]}>
                {deadline ? formatDate(deadline) : 'Select deadline'}
              </Text>
              <Text style={styles.calendarIcon}>📅</Text>
            </TouchableOpacity>
          </View>

          {/* Date Picker */}
          {showDatePicker && (
            <>
              {Platform.OS === 'ios' && (
                <View style={styles.iosDatePickerContainer}>
                  <DateTimePicker
                    value={deadline ? new Date(deadline) : new Date()}
                    mode="date"
                    display="spinner"
                    onChange={handleDateChange}
                    minimumDate={new Date()}
                  />
                  <TouchableOpacity
                    style={styles.iosDatePickerDone}
                    onPress={() => setShowDatePicker(false)}
                  >
                    <Text style={styles.iosDatePickerDoneText}>Done</Text>
                  </TouchableOpacity>
                </View>
              )}
              {Platform.OS === 'android' && (
                <DateTimePicker
                  value={deadline ? new Date(deadline) : new Date()}
                  mode="date"
                  display="default"
                  onChange={handleDateChange}
                  minimumDate={new Date()}
                />
              )}
            </>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.button, styles.deleteButton]}
              onPress={handleDelete}
            >
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.uploadButton]}
              onPress={handleUploadProject}
            >
              <Text style={styles.uploadButtonText}>Upload Project</Text>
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
  header: {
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
  content: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textArea: {
    minHeight: 100,
    paddingTop: 12,
  },
  categoryListContainer: {
    marginTop: 8,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
    maxHeight: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryList: {
    maxHeight: 200,
  },
  categoryItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  categoryItemText: {
    fontSize: 15,
    color: Colors.cyanDark,
  },
  selectedCategoryBadge: {
    marginTop: 8,
    backgroundColor: Colors.tertiary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  selectedCategoryText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  budgetInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
    paddingLeft: 16,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginRight: 8,
  },
  budgetInput: {
    flex: 1,
    borderWidth: 0,
    paddingLeft: 0,
  },
  dateInputContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  dateTextPlaceholder: {
    color: '#999',
  },
  calendarIcon: {
    fontSize: 20,
  },
  iosDatePickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  iosDatePickerDone: {
    backgroundColor: '#007bff',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  iosDatePickerDoneText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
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
  uploadButton: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.tertiary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  uploadButtonText: {
    color: Colors.tertiary,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AddProjectScreen;