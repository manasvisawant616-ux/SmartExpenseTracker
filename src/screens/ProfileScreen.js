
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';

import { Card, Button, ActivityIndicator } from 'react-native-paper';

import { signOut } from 'firebase/auth';

import { doc, getDoc } from 'firebase/firestore';

import { auth, db } from '../firebase/firebaseConfig';

const ProfileScreen = ({ navigation }) => {
  const [userName, setUserName] = useState('Expense Tracker User');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!auth.currentUser) {
        setLoading(false);
        return;
      }

      try {
        const userDoc = await getDoc(
          doc(db, 'users', auth.currentUser.uid)
        );

        if (userDoc.exists()) {
          setUserName(
            userDoc.data().name || 'Expense Tracker User'
          );
        }
      } catch (error) {
        console.log('Profile error:', error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      'Confirm Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
              navigation.replace('Welcome');
            } catch (error) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>My Profile</Text>

      <View style={styles.profileHeader}>
        <Text style={styles.avatar}>👤</Text>

        {loading ? (
          <ActivityIndicator color="#6C63FF" />
        ) : (
          <Text style={styles.name}>{userName}</Text>
        )}

        <Text style={styles.email}>
          {auth.currentUser?.email || 'No email available'}
        </Text>
      </View>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>
            Account Information
          </Text>

          <Text style={styles.label}>Full Name</Text>
          <Text style={styles.value}>{userName}</Text>

          <Text style={styles.label}>Email Address</Text>
          <Text style={styles.value}>
            {auth.currentUser?.email || 'Not available'}
          </Text>

          <Text style={styles.label}>Account ID</Text>
          <Text style={styles.value}>
            {auth.currentUser?.uid || 'Not available'}
          </Text>
        </Card.Content>
      </Card>

      <Button
        mode="contained"
        buttonColor="#FF5B6E"
        onPress={handleLogout}
        style={styles.logoutButton}
        contentStyle={styles.buttonContent}
      >
        Logout
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
    padding: 20,
  },
  heading: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#171A2D',
    marginTop: 35,
    marginBottom: 25,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 30,
  },
  avatar: {
    fontSize: 65,
    marginBottom: 10,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#171A2D',
  },
  email: {
    fontSize: 14,
    color: '#8A8FA8',
    marginTop: 5,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#171A2D',
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    color: '#8A8FA8',
    marginTop: 12,
  },
  value: {
    fontSize: 15,
    color: '#25283D',
    marginTop: 5,
  },
  logoutButton: {
    marginTop: 30,
    borderRadius: 10,
    marginBottom: 30,
  },
  buttonContent: {
    height: 50,
  },
});

export default ProfileScreen;
