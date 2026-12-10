
import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  const [message, setMessage] = useState('Connecting...');
  const [error, setError] = useState('');

  useEffect(() => {
    const testConnection = async () => {
      try {
        const response = await axios.get('http://localhost:5000/');

        setMessage(response.data.message);
      } catch (err) {
        setError(err.message);
      }
    };

    testConnection();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-4">
          EventHub
        </h1>

        {error ? (
          <p className="text-red-400">{error}</p>
        ) : (
          <p className="text-green-400">{message}</p>
        )}
      </div>
    </div>
  );
}

export default App;
