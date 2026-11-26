
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';

import { Card, ActivityIndicator } from 'react-native-paper';

import {
  collection,
  query,
  where,
  onSnapshot,
} from 'firebase/firestore';

import { auth, db } from '../firebase/firebaseConfig';

const TransactionHistoryScreen = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'expenses'),
      where('userId', '==', auth.currentUser.uid),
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
        console.log('Transaction fetch error:', error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Transaction History</Text>

      <Text style={styles.subtitle}>
        View all your income and expenses.
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color="#6C63FF" />
      ) : transactions.length === 0 ? (
        <Card style={styles.card}>
          <Card.Content style={styles.content}>
            <Text style={styles.icon}>📋</Text>

            <Text style={styles.emptyTitle}>
              No Transactions Yet
            </Text>

            <Text style={styles.emptyText}>
              Your transactions will appear here
              after you add your first transaction.
            </Text>
          </Card.Content>
        </Card>
      ) : (
        transactions.map((item) => (
          <Card key={item.id} style={styles.transactionCard}>
            <Card.Content style={styles.transactionContent}>
              <View style={styles.details}>
                <Text style={styles.transactionTitle}>
                  {item.title}
                </Text>

                <Text style={styles.category}>
                  {item.category} • {item.type}
                </Text>
              </View>

              <Text
                style={[
                  styles.amount,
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
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    marginTop: 15,
  },
  content: {
    alignItems: 'center',
    paddingVertical: 45,
  },
  icon: {
    fontSize: 50,
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#171A2D',
  },
  emptyText: {
    fontSize: 14,
    color: '#8A8FA8',
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
  },
  transactionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
  },
  transactionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  details: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#171A2D',
  },
  category: {
    fontSize: 13,
    color: '#8A8FA8',
    marginTop: 5,
    textTransform: 'capitalize',
  },
  amount: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});

export default TransactionHistoryScreen;
