
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';

import {
  TextInput,
  Button,
  Card,
  Snackbar,
  ActivityIndicator,
} from 'react-native-paper';

import {
  doc,
  setDoc,
  onSnapshot,
  collection,
  query,
  where,
} from 'firebase/firestore';

import { auth, db } from '../firebase/firebaseConfig';

const BudgetScreen = () => {
  const [budget, setBudget] = useState('');
  const [savedBudget, setSavedBudget] = useState(0);
  const [monthlyExpenses, setMonthlyExpenses] = useState(0);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    const budgetRef = doc(db, 'budgets', auth.currentUser.uid);

    const unsubscribeBudget = onSnapshot(
      budgetRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const amount = snapshot.data().amount;
          setSavedBudget(Number(amount) || 0);
          setBudget(String(amount));
        }
        setLoading(false);
      },
      (error) => {
        console.log('Budget error:', error.message);
        setMessage('Unable to load budget.');
        setLoading(false);
      }
    );

    const expensesQuery = query(
      collection(db, 'expenses'),
      where('userId', '==', auth.currentUser.uid),
      where('type', '==', 'expense')
    );

    const unsubscribeExpenses = onSnapshot(
      expensesQuery,
      (snapshot) => {
        const now = new Date();

        const total = snapshot.docs.reduce((sum, item) => {
          const data = item.data();

          if (!data.createdAt) return sum;

          const date = data.createdAt.toDate();

          if (
            date.getMonth() === now.getMonth() &&
            date.getFullYear() === now.getFullYear()
          ) {
            return sum + Number(data.amount);
          }

          return sum;
        }, 0);

        setMonthlyExpenses(total);
      },
      (error) => {
        console.log('Expense loading error:', error.message);
      }
    );

    return () => {
      unsubscribeBudget();
      unsubscribeExpenses();
    };
  }, []);

  const handleSaveBudget = async () => {
    if (
      !budget.trim() ||
      isNaN(Number(budget)) ||
      Number(budget) <= 0
    ) {
      setMessage('Please enter a valid budget amount.');
      return;
    }

    if (!auth.currentUser) {
      setMessage('Please login to save your budget.');
      return;
    }

    try {
      await setDoc(
        doc(db, 'budgets', auth.currentUser.uid),
        {
          userId: auth.currentUser.uid,
          amount: Number(budget),
          updatedAt: new Date(),
        }
      );

      setMessage('Monthly budget saved successfully!');
    } catch (error) {
      setMessage(error.message);
    }
  };

  const remainingBudget = savedBudget - monthlyExpenses;

  const progress =
    savedBudget > 0
      ? Math.min((monthlyExpenses / savedBudget) * 100, 100)
      : 0;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Monthly Budget</Text>

      <Text style={styles.subtitle}>
        Plan your spending and manage your money.
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color="#6C63FF" />
      ) : (
        <>
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.label}>Your Monthly Budget</Text>

              <Text style={styles.amount}>
                ₹ {savedBudget.toFixed(2)}
              </Text>

              <Text style={styles.description}>
                Set a limit for your monthly expenses.
              </Text>
            </Card.Content>
          </Card>

          <Card style={styles.detailsCard}>
            <Card.Content>
              <Text style={styles.detailTitle}>
                Monthly Spending
              </Text>

              <View style={styles.row}>
                <Text style={styles.detailLabel}>
                  Total Expenses
                </Text>
                <Text style={styles.expense}>
                  ₹ {monthlyExpenses.toFixed(2)}
                </Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.detailLabel}>
                  Remaining Budget
                </Text>
                <Text
                  style={[
                    styles.remaining,
                    {
                      color:
                        remainingBudget < 0
                          ? '#FF5B6E'
                          : '#20BF85',
                    },
                  ]}
                >
                  ₹ {remainingBudget.toFixed(2)}
                </Text>
              </View>

              <View style={styles.progressBackground}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${progress}%` },
                  ]}
                />
              </View>

              <Text style={styles.percentage}>
                {progress.toFixed(1)}% of budget used
              </Text>

              {savedBudget > 0 && remainingBudget < 0 && (
                <Text style={styles.warning}>
                  You have exceeded your monthly budget!
                </Text>
              )}
            </Card.Content>
          </Card>

          <Text style={styles.sectionTitle}>Set Your Budget</Text>

          <TextInput
            label="Enter Monthly Budget (₹)"
            value={budget}
            onChangeText={setBudget}
            keyboardType="decimal-pad"
            mode="outlined"
            style={styles.input}
          />

          <Button
            mode="contained"
            onPress={handleSaveBudget}
            style={styles.button}
            contentStyle={styles.buttonContent}
          >
            Save Budget
          </Button>
        </>
      )}

      <Snackbar
        visible={!!message}
        onDismiss={() => setMessage('')}
        duration={3000}
      >
        {message}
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
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#6C63FF',
    borderRadius: 15,
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    color: '#E0DEFF',
  },
  amount: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 12,
  },
  description: {
    fontSize: 13,
    color: '#E0DEFF',
    marginTop: 8,
  },
  detailsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    marginBottom: 25,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#171A2D',
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  detailLabel: {
    fontSize: 14,
    color: '#8A8FA8',
  },
  expense: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FF5B6E',
  },
  remaining: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  progressBackground: {
    height: 12,
    backgroundColor: '#E9EAF0',
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 10,
  },
  progressFill: {
    height: 12,
    backgroundColor: '#6C63FF',
    borderRadius: 10,
  },
  percentage: {
    fontSize: 12,
    color: '#8A8FA8',
    marginTop: 8,
  },
  warning: {
    color: '#FF5B6E',
    fontWeight: 'bold',
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#171A2D',
    marginBottom: 15,
  },
  input: {
    backgroundColor: '#FFFFFF',
  },
  button: {
    marginTop: 25,
    marginBottom: 25,
    borderRadius: 10,
    backgroundColor: '#6C63FF',
  },
  buttonContent: {
    height: 50,
  },
});

export default BudgetScreen;
