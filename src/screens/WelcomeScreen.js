
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  StatusBar,
} from 'react-native';

import { Button } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';

import { COLORS } from '../constants/theme';

const WelcomeScreen = ({ navigation }) => {
  return (
    <LinearGradient
      colors={['#171A2D', '#30266B', '#5141A8']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />

      <View style={styles.content}>

        <Image
          source={require('../../assets/icon.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.title}>
          Smart Expense Tracker
        </Text>

        <Text style={styles.subtitle}>
          Manage your money, track your expenses
          and achieve your financial goals.
        </Text>

        <View style={styles.features}>
          <Text style={styles.featureText}>
            ✓  Track your daily expenses
          </Text>

          <Text style={styles.featureText}>
            ✓  Manage your monthly budget
          </Text>

          <Text style={styles.featureText}>
            ✓  Understand your spending habits
          </Text>
        </View>

        <View style={styles.buttons}>

          <Button
            mode="contained"
            buttonColor="#6C63FF"
            textColor="#FFFFFF"
            style={styles.button}
            contentStyle={styles.buttonContent}
            onPress={() => navigation.navigate('Register')}
          >
            Get Started
          </Button>

          <Button
            mode="outlined"
            textColor="#FFFFFF"
            style={styles.loginButton}
            contentStyle={styles.buttonContent}
            onPress={() => navigation.navigate('Login')}
          >
            Already have an account? Login
          </Button>

        </View>

      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
  },

  logo: {
    width: 175,
    height: 175,
    marginBottom: 25,
  },

  title: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 15,
  },

  subtitle: {
    fontSize: 15,
    color: '#D8D5F5',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 35,
  },

  features: {
    width: '100%',
    marginBottom: 40,
  },

  featureText: {
    color: '#FFFFFF',
    fontSize: 15,
    marginVertical: 10,
  },

  buttons: {
    width: '100%',
  },

  button: {
    borderRadius: 12,
    marginBottom: 15,
  },

  loginButton: {
    borderColor: '#FFFFFF',
    borderRadius: 12,
  },

  buttonContent: {
    height: 52,
  },
});

export default WelcomeScreen;
