
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';

import {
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

const AnalyticsScreen = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;

    if (!user) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'expenses'),
      where('userId', '==', user.uid)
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
        console.log('Analytics error:', error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  // Include only expense transactions
  const expenses = transactions.filter(
    (item) => item.type === 'expense'
  );

  // Calculate current month's expenses
  const now = new Date();

  const monthlyExpenses = expenses
    .filter((item) => {
      if (!item.createdAt?.toDate) return false;

      const date = item.createdAt.toDate();

      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    })
    .reduce(
      (total, item) => total + Number(item.amount || 0),
      0
    );

  // Calculate category totals from actual Firestore data
  const categoryTotals = {};

  expenses.forEach((item) => {
    const category = item.category || 'Other';

    categoryTotals[category] =
      (categoryTotals[category] || 0) +
      Number(item.amount || 0);
  });

  const categories = Object.entries(categoryTotals);

  // Calculate total expenses across all categories
  const totalExpenses = expenses.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  // Find highest spending category
  const highestCategory = categories.length > 0
    ? categories.reduce((highest, current) =>
        current[1] > highest[1] ? current : highest
      )
    : null;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Analytics</Text>

      <Text style={styles.subtitle}>
        Understand your spending patterns.
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color="#6C63FF" />
      ) : (
        <>
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.cardTitle}>
                Monthly Expenses
              </Text>

              <Text style={styles.amount}>
                ₹ {monthlyExpenses.toFixed(2)}
              </Text>

              <Text style={styles.description}>
                Total expenses this month
              </Text>
            </Card.Content>
          </Card>

          <Text style={styles.sectionTitle}>
            Expense Categories
          </Text>

          <Card style={styles.card}>
            <Card.Content>
              {categories.length === 0 ? (
                <Text style={styles.emptyText}>
                  No expense data available yet.
                </Text>
              ) : (
                categories.map(([category, amount]) => {
                  const percentage =
                    totalExpenses > 0
                      ? (amount / totalExpenses) * 100
                      : 0;

                  return (
                    <View
                      key={category}
                      style={styles.categoryContainer}
                    >
                      <View style={styles.categoryHeader}>
                        <Text style={styles.categoryName}>
                          {category}
                        </Text>

                        <Text style={styles.categoryAmount}>
                          ₹ {amount.toFixed(2)}
                        </Text>
                      </View>

                      <View style={styles.progressBackground}>
                        <View
                          style={[
                            styles.progressFill,
                            { width: `${percentage}%` },
                          ]}
                        />
                      </View>

                      <Text style={styles.percentage}>
                        {percentage.toFixed(1)}% of total expenses
                      </Text>
                    </View>
                  );
                })
              )}
            </Card.Content>
          </Card>

          <Text style={styles.sectionTitle}>
            Spending Insights
          </Text>

          <Card style={styles.card}>
            <Card.Content>
              {categories.length === 0 ? (
                <Text style={styles.emptyText}>
                  Your spending insights will appear here
                  after you add transactions.
                </Text>
              ) : (
                <>
                  <Text style={styles.insightText}>
                    Your total spending is ₹
                    {totalExpenses.toFixed(2)}.
                  </Text>

                  <Text style={styles.insightText}>
                    You have recorded expenses in{' '}
                    {categories.length} categories.
                  </Text>

                  {highestCategory && (
                    <Text style={styles.insightText}>
                      Highest spending category:{' '}
                      {highestCategory[0]}.
                    </Text>
                  )}
                </>
              )}
            </Card.Content>
          </Card>
        </>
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
    marginBottom: 18,
  },
  cardTitle: {
    fontSize: 16,
    color: '#8A8FA8',
  },
  amount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#6C63FF',
    marginTop: 12,
  },
  description: {
    fontSize: 13,
    color: '#8A8FA8',
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#171A2D',
    marginTop: 15,
    marginBottom: 15,
  },
  emptyText: {
    fontSize: 14,
    color: '#8A8FA8',
    textAlign: 'center',
    padding: 20,
  },
  categoryContainer: {
    marginBottom: 22,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#25283D',
  },
  categoryAmount: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#6C63FF',
  },
  progressBackground: {
    height: 10,
    backgroundColor: '#E9EAF0',
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: 10,
    backgroundColor: '#6C63FF',
    borderRadius: 10,
  },
  percentage: {
    fontSize: 12,
    color: '#8A8FA8',
    marginTop: 6,
  },
  insightText: {
    fontSize: 14,
    color: '#25283D',
    marginBottom: 12,
    lineHeight: 21,
  },
});

export default AnalyticsScreen;
