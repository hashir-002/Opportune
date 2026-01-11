import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { registerToApp } from '../../utils/registerToApp';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Theme';
import { supabase } from '../../lib/supabase';
 // adjust path

const { height } = Dimensions.get('window');

const RegisterStudent = ({navigation} : any) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');

 

  const handleLogin = () => {
    console.log('Navigate to Login screen');
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.imageContainer}>
            <Image
              source={require('../../assets/cover.jpeg')}
              style={styles.image}
              resizeMode="cover"
            />
          </View>

          <View style={styles.contentContainer}>
            <Text style={styles.title}>Login to your account</Text>

            <View style={styles.inputContainer}>

              <TextInput
                style={styles.input}
                placeholder="Email Address"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor="#999"
              />

              <TextInput
                style={styles.input}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholderTextColor="#999"
              />
            </View>

            <TouchableOpacity
              style={styles.registerButton}
              onPress={() => { supabase.auth.signInWithPassword({ email, password }) }}
              activeOpacity={0.8}
            >
              <Text style={styles.registerButtonText}>Login</Text>
            </TouchableOpacity>

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>
                Don't have an account?{' '}
                <Text style={styles.loginLink} onPress={() => navigation.navigate('Welcome')}> 
                  Register
                </Text>
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  keyboardContainer: { flex: 1 },
  scrollContainer: { flexGrow: 1 },
  imageContainer: {
    height: height * 0.25,
    width: '100%',
    backgroundColor: '#f0f0f0',
  },
  image: { width: '100%', height: '100%' },
  contentContainer: { flex: 1, paddingHorizontal: 30, paddingTop: 40 },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.primary,
    textAlign: 'center',
    marginBottom: 40,
  },
  inputContainer: { marginBottom: 30 },
  input: {
    backgroundColor: '#f4f4f4ff',
    borderRadius: 50,
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#dee2e6ff',
    color: '#333333',
  },
  registerButton: {
    backgroundColor: Colors.primary,
    borderRadius: 50,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: Colors.tertiary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  registerButtonText: {
    color: Colors.tertiary,
    fontSize: 18,
    fontWeight: '600',
  },
  loginContainer: { alignItems: 'center' },
  loginText: { fontSize: 16, color: Colors.textGray, textAlign: 'center' },
  loginLink: { color: Colors.secondary, fontWeight: '600' },
});

export default RegisterStudent;
