import axios from 'axios';

let lastSeenCoins = [];

export default async function handler(req, res) {
  try {
    const { data } = await axios.get('https://api.binance.com/api/v3/ticker/price');
    const newCoins = data.filter(coin => !lastSeenCoins.includes(coin.symbol) && !coin.symbol.includes('USDT')).slice(0, 5);
    lastSeenCoins = [...lastSeenCoins, ...newCoins.map(c => c.symbol)];

    const coinsDetails = await Promise.all(newCoins.map(async coin => {
      try {
        const detailRes = await axios.get(`https://api.coingecko.com/api/v3/coins/${coin.symbol.toLowerCase()}`);
        const coinData = detailRes.data;
        return {
          name: coinData.name,
          symbol: coinData.symbol,
          network: coinData.platforms ? Object.keys(coinData.platforms)[0] : 'Unknown',
          description: coinData.description.en ? coinData.description.en.split('. ')[0] + '.' : '',
          price: coin.price || 'N/A',
          market_cap: coinData.market_data?.market_cap?.usd || 'N/A',
          binance_url: `https://www.binance.com/en/trade/${coin.symbol}_USDT`
        };
      } catch (e) {
        return {
          name: coin.symbol,
          symbol: coin.symbol,
          network: 'Unknown',
          description: '',
          price: coin.price,
          market_cap: 'N/A',
          binance_url: `https://www.binance.com/en/trade/${coin.symbol}_USDT`
        };
      }
    }));

    res.status(200).json(coinsDetails);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}