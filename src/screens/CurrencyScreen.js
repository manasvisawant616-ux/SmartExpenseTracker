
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
  Button,
  TextInput,
} from 'react-native-paper';

import { fetchCurrencyRates } from '../services/currencyService';

const CurrencyScreen = () => {
  const [rates, setRates] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [amount, setAmount] = useState('1');
  const [selectedCurrency, setSelectedCurrency] = useState('USD');

  const loadRates = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await fetchCurrencyRates();

      setRates(data);
    } catch (err) {
      setError('Unable to load currency rates. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRates();
  }, []);

  const currencies = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
];
const convertedAmount =
  rates && amount.trim() && !isNaN(Number(amount)) && Number(amount) > 0
    ? (Number(amount) * rates.rates[selectedCurrency]).toFixed(2)
    : '0.00';

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Currency Exchange</Text>

      <Text style={styles.subtitle}>
        Exchange rates based on Indian Rupee (INR)
      </Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#6C63FF"
          style={styles.loader}
        />
      ) : error ? (
        <View>
          <Text style={styles.error}>{error}</Text>

          <Button mode="contained" onPress={loadRates}>
            Try Again
          </Button>
        </View>
      ) : (
        <>
          <Card style={styles.mainCard}>
            <Card.Content>
              <Text style={styles.cardLabel}>Base Currency</Text>
              <Text style={styles.baseCurrency}>₹ 1 INR</Text>

              <Text style={styles.updateText}>
                Last updated: {rates.time_last_update_utc}
              </Text>
            </Card.Content>
          </Card>
          <Card style={styles.rateCard}>
  <Card.Content>
    <Text style={styles.sectionTitle}>
      Currency Converter
    </Text>

    <Text style={styles.currencyDescription}>
      Enter amount in INR
    </Text>

    <TextInput
      label="Amount in INR"
      value={amount}
      onChangeText={setAmount}
      keyboardType="numeric"
      mode="outlined"
      style={{ marginTop: 10 }}
    />

    <Text style={styles.currencyDescription}>
      Select Currency
    </Text>

    {currencies.map((currency) => (
      <Button
        key={currency.code}
        mode={selectedCurrency === currency.code ? 'contained' : 'outlined'}
        onPress={() => setSelectedCurrency(currency.code)}
        style={{ marginTop: 8 }}
      >
        {currency.code}
      </Button>
    ))}

    <Text style={styles.sectionTitle}>
      Converted Amount
    </Text>

    <Text style={styles.rateValue}>
      {currencies.find((c) => c.code === selectedCurrency)?.symbol}
      {convertedAmount}
    </Text>
  </Card.Content>
</Card>

          <Text style={styles.sectionTitle}>
            Exchange Rates
          </Text>

          {currencies.map((currency) => (
  <Card key={currency.code} style={styles.rateCard}>
    <Card.Content style={styles.rateContent}>
      <View>
        <Text style={styles.currencyName}>
          {currency.symbol} {currency.code}
        </Text>

        <Text style={styles.currencyDescription}>
          {currency.name}
        </Text>
      </View>

      <Text style={styles.rateValue}>
        {currency.symbol}
        {rates.rates[currency.code]?.toFixed(4) || 'N/A'}
      </Text>
    </Card.Content>
  </Card>
))}

          <Button
            mode="contained"
            onPress={loadRates}
            style={styles.refreshButton}
          >
            Refresh Rates
          </Button>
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
    marginTop: 25,
  },
  subtitle: {
    color: '#8A8FA8',
    marginTop: 8,
    marginBottom: 20,
  },
  loader: {
    marginTop: 60,
  },
  mainCard: {
    backgroundColor: '#171A2D',
    borderRadius: 15,
    marginBottom: 25,
  },
  cardLabel: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  baseCurrency: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 10,
  },
  updateText: {
    color: '#D0D1DC',
    fontSize: 11,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#171A2D',
    marginBottom: 12,
  },
  rateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 10,
  },
  rateContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  currencyName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#25283D',
  },
  rateValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6C63FF',
  },
  error: {
    color: '#FF5B6E',
    marginBottom: 15,
  },
  refreshButton: {
    marginTop: 15,
    marginBottom: 30,
    borderRadius: 10,
    backgroundColor: '#6C63FF',
  },
  currencyDescription: {
    fontSize: 12,
    color: '#8A8FA8',
    marginTop: 4,
  }
});

export default CurrencyScreen;
