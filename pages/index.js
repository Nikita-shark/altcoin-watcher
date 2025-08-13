import { useEffect, useState } from 'react';
import axios from 'axios';

export default function Home() {
  const [coins, setCoins] = useState([]);

  const fetchCoins = async () => {
    try {
      const res = await axios.get('/api/newCoins');
      const data = res.data;
      setCoins(data);
      data.forEach(coin => {
        if (Notification.permission === 'granted') {
          new Notification(`Новая монета: ${coin.name}`, {
            body: `Сеть: ${coin.network} | Цена: ${coin.price} | ${coin.market_cap} USD`,
          });
        }
      });
    } catch (err) {
      console.error('Ошибка получения монет', err);
    }
  };

  useEffect(() => {
    fetchCoins();
    const interval = setInterval(fetchCoins, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (Notification.permission !== 'granted') {
      Notification.requestPermission();
    }
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>Новые монеты на Binance</h1>
      {coins.length === 0 && <p>Загрузка...</p>}
      {coins.map(coin => (
        <div key={coin.symbol} style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '10px' }}>
          <h2>{coin.name} ({coin.symbol})</h2>
          <p>Сеть: {coin.network}</p>
          <p>Цена: {coin.price}</p>
          <p>Капитализация: {coin.market_cap}</p>
          <p>{coin.description}</p>
          <a href={coin.binance_url} target="_blank">Купить на Binance</a>
        </div>
      ))}
    </div>
  );
}