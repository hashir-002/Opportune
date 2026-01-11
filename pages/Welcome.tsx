import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../constants/Theme';

const { width } = Dimensions.get('window');

const Welcome = ({ navigation }: any) => {
  

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Logo Section */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../assets/logo.png')} // Replace with your logo path
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: Colors.primary, marginTop: 15 }}>
            FORTUNIS
          </Text>
        </View>

        {/* Cards Section */}
        <View style={styles.cardsContainer}>
          {/* Register User Card */}
          <TouchableOpacity 
            style={styles.card}
            onPress={() => navigation.navigate('RegisterStudent')}
            activeOpacity={0.8}
          >
            <View style={styles.cardContent}>
              <Image
                source={require('../assets/student.png')} // Replace with your user icon
                style={styles.cardImage}
                resizeMode="contain"
              />
              <View style={styles.cardText}>
                <Text style={styles.cardTitle}>Register Student</Text>
                <Text style={styles.cardSubtitle}>
                  Join as a student and explore opportunities, freelance projects, and contracts.
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Register Client Card */}
          <TouchableOpacity 
            style={styles.card}
            onPress={() => navigation.navigate('RegisterClient')}
            activeOpacity={0.8}
          >
            <View style={styles.cardContent}>
              <Image
                source={require('../assets/business.jpg')} // Replace with your client icon
                style={styles.cardImage}
                resizeMode="cover"
              />
              <View style={styles.cardText}>
                <Text style={styles.cardTitle}>Register Client</Text>
                <Text style={styles.cardSubtitle}>
                  Find skilled students for your projects and contracts.
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Login Section */}
        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>
            Already have an account?{' '}
            <Text style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
              Login
            </Text>
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 200,
    height: 200,
    borderRadius: 20,
  },
  cardsContainer: {
    width: '100%',
    marginBottom: 40,
  },
  card: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardImage: {
    width: 50,
    height: 50,
    marginRight: 16,
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: Colors.textGray,
    lineHeight: 20,
  },
  loginContainer: {
    marginBottom: 40,
  },
  loginText: {
    fontSize: 16,
    color: '#333333',
    textAlign: 'center',
  },
  loginLink: {
    color: Colors.primary,
    fontWeight: '600',
  },
});

export default Welcome;