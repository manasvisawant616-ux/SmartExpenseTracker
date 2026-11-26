
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';

import {
  Button,
  Card,
  ActivityIndicator,
} from 'react-native-paper';

import {
  collection,
  query,
  where,
  onSnapshot,
} from 'firebase/firestore';

import { auth, db } from '../firebase/firebaseConfig';

const DashboardScreen = ({ navigation }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'expenses'),
      where('userId', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setTransactions(data);
        setLoading(false);
      },
      (error) => {
        console.log('Dashboard error:', error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const income = transactions
    .filter((item) => item.type === 'income')
    .reduce((total, item) => total + Number(item.amount), 0);

  const expenses = transactions
    .filter((item) => item.type === 'expense')
    .reduce((total, item) => total + Number(item.amount), 0);

  const balance = income - expenses;

  const recentTransactions = [...transactions]
    .sort((a, b) => {
      const dateA = a.createdAt?.toMillis?.() || 0;
      const dateB = b.createdAt?.toMillis?.() || 0;
      return dateB - dateA;
    })
    .slice(0, 5);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello!</Text>
        <Text style={styles.title}>Smart Expense Tracker</Text>
        <Text style={styles.subtitle}>
          Here's your financial overview.
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#6C63FF" />
      ) : (
        <>
          <Card style={styles.balanceCard}>
            <Card.Content>
              <Text style={styles.balanceLabel}>Total Balance</Text>
              <Text style={styles.balance}>
                ₹ {balance.toFixed(2)}
              </Text>
            </Card.Content>
          </Card>

          <View style={styles.row}>
            <Card style={styles.smallCard}>
              <Card.Content>
                <Text style={styles.cardLabel}>Income</Text>
                <Text style={styles.income}>
                  ₹ {income.toFixed(2)}
                </Text>
              </Card.Content>
            </Card>

            <Card style={styles.smallCard}>
              <Card.Content>
                <Text style={styles.cardLabel}>Expenses</Text>
                <Text style={styles.expense}>
                  ₹ {expenses.toFixed(2)}
                </Text>
              </Card.Content>
            </Card>
          </View>

          <Button
            mode="contained"
            icon="plus"
            buttonColor="#6C63FF"
            style={styles.addButton}
            contentStyle={{ height: 50 }}
            onPress={() => navigation.navigate('AddExpense')}
          >
            Add Transaction
          </Button>

          <Text style={styles.sectionTitle}>
            Recent Transactions
          </Text>

          {recentTransactions.length === 0 ? (
            <Card style={styles.transactionCard}>
              <Card.Content>
                <Text style={styles.emptyText}>
                  No transactions yet.
                </Text>
              </Card.Content>
            </Card>
          ) : (
            recentTransactions.map((item) => (
              <Card key={item.id} style={styles.transactionCard}>
                <Card.Content style={styles.transactionContent}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.transactionTitle}>
                      {item.title}
                    </Text>
                    <Text style={styles.transactionCategory}>
                      {item.category}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.transactionAmount,
                      {
                        color:
                          item.type === 'income'
                            ? '#20BF85'
                            : '#FF5B6E',
                      },
                    ]}
                  >
                    {item.type === 'income' ? '+' : '-'}₹
                    {Number(item.amount).toFixed(2)}
                  </Text>
                </Card.Content>
              </Card>
            ))
          )}
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  header: {
    marginTop: 35,
    marginBottom: 25,
  },
  greeting: {
    fontSize: 16,
    color: '#8A8FA8',
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#636991',
    marginTop: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#8A8FA8',
    marginTop: 8,
  },
  balanceCard: {
    backgroundColor: '#DDF2EA',
    borderRadius: 18,
    marginBottom: 18,
    elevation: 3,
  },
  cardLabel: {
    fontSize: 14,
    color: '#8A8FA8',
    marginBottom: 12,
  },
  balanceLabel: {
  fontSize: 14,
  color: '#426B64',
  marginBottom: 12,
  },
  balance: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#173B3A',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  smallCard: {
    flex: 1,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
  },
  income: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#20BF85',
  },
  expense: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF5B6E',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6c74a5',
    marginTop: 30,
    marginBottom: 15,
  },
  transactionCard: {
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: '#8A8FA8',
    padding: 15,
  },
  addButton: {
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 15,
  },
  transactionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6c75b1',
  },
  transactionCategory: {
    fontSize: 13,
    color: '#8A8FA8',
    marginTop: 5,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default DashboardScreen;
