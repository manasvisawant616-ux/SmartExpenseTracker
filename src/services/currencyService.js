
export const fetchCurrencyRates = async () => {
  try {
    const response = await fetch(
      'https://open.er-api.com/v6/latest/INR'
    );

    if (!response.ok) {
      throw new Error('Unable to fetch currency rates.');
    }

    const data = await response.json();

    if (data.result !== 'success') {
      throw new Error('Currency API request failed.');
    }

    return data;

  } catch (error) {
    console.log('Currency API Error:', error.message);
    throw error;
  }
};
