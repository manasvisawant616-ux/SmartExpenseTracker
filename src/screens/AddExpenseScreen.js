
import React, { useState } from 'react';
import{ collection, addDoc, serverTimestamp } from 'firebase/firestore';
import{ auth, db }from '../firebase/firebaseConfig';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';

import {
  TextInput,
  Button,
  Snackbar,
  SegmentedButtons,
} from 'react-native-paper';

const AddExpenseScreen = ({ navigation }) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Assets');
  const [type, setType] = useState('expense');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!title.trim() || !amount.trim()) {
      setError('Please enter the title and amount.');
      return;
    }

    if (isNaN(Number(amount)) || Number(amount) <= 0) {
      setError('Please enter a valid amount.');
      return;
    }

    if (!auth.currentUser) {
      setError('Please login to save a transaction.');
      return;
    }

    try {
      setLoading(true);

      await addDoc(collection(db, 'expenses'), {
        userId: auth.currentUser.uid,
        title: title.trim(),
        amount: Number(amount),
        category: category,
        type: type,
        createdAt:serverTimestamp(),
        
    });

    Alert.alert(
      'Success',
      'Transaction saved successfully!',
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]
    );

    setTitle('');
    setAmount('');

  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Add Transaction</Text>
      <Text style={styles.subtitle}>
        Enter your income or expense details.
      </Text>

      <Text style={styles.label}>Transaction Type</Text>

      <SegmentedButtons
        value={type}
        onValueChange={setType}
        buttons={[
          { value: 'expense', label: 'Expense' },
          { value: 'income', label: 'Income' },
        ]}
      />

      <TextInput
        label="Title"
        value={title}
        onChangeText={setTitle}
        mode="outlined"
        style={styles.input}
      />

      <TextInput
        label="Amount (₹)"
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        mode="outlined"
        style={styles.input}
      />

      <Text style={styles.label}>Category</Text>

      <SegmentedButtons
        value={category}
        onValueChange={setCategory}
        buttons={[
          { value: 'Assets', label: 'Assets' },
          { value: 'Liability', label: 'Liability' },
          { value: 'Daily', label: 'Daily' },
          { value:  'Travel', label: 'Travel'},
        ]}
      />

      <Button
        mode="contained"
        onPress={handleSave}
        loading={loading}
        disabled={loading}
        style={styles.button}
        contentStyle={styles.buttonContent}
      >
        Save Transaction
      </Button>

      <Button
        mode="text"
        onPress={() => navigation.goBack()}
      >
        Back
      </Button>

      <Snackbar
        visible={!!error}
        onDismiss={() => setError('')}
        duration={3000}
      >
        {error}
      </Snackbar>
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
  },
  subtitle: {
    fontSize: 14,
    color: '#8A8FA8',
    marginTop: 8,
    marginBottom: 30,
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#25283D',
    marginBottom: 12,
    marginTop: 20,
  },
  input: {
    marginTop: 20,
    backgroundColor: '#FFFFFF',
  },
  button: {
    marginTop: 35,
    borderRadius: 10,
    backgroundColor: '#6C63FF',
  },
  buttonContent: {
    height: 50,
  },
});

export default AddExpenseScreen;
