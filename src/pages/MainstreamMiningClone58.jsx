
import React, { useState, useEffect, useCallback } from 'react';

// Placeholder for User service import. Adjust path as necessary.
// This would typically be an API client or similar.
class User {
  static async me() {
    // Simulate fetching current user
    return new Promise(resolve => {
      setTimeout(() => {
        // Return a dummy user for demonstration, or null if not logged in
        resolve({ id: 'user123', name: 'TestUser' });
        // resolve(null); // Uncomment to simulate no logged-in user
      }, 500);
    });
  }
}

// Placeholder for Bitcoin icon component. Adjust path and import method as necessary.
// Example: If using react-icons: import { FaBitcoin } from 'react-icons/fa';
// For this example, we'll create a simple SVG component placeholder.
const Bitcoin = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm.89 16.82v-2.88c-.62 0-1.22-.05-1.76-.15-.54-.1-.97-.24-1.28-.42-.31-.19-.51-.43-.61-.71-.1-.28-.15-.65-.15-1.07 0-.58.12-1.05.35-1.42.23-.37.58-.65 1.05-.85s1.02-.3 1.7-.3c.69 0 1.28.09 1.77.26s.84.44 1.09.77c.25.33.37.75.37 1.25h1.9c0-.8-.18-1.5-.54-2.1-.36-.6-.91-1.06-1.64-1.38-.73-.32-1.64-.48-2.73-.48-1.03 0-1.9.15-2.61.45-.71.3-1.27.75-1.67 1.35-.4.6-.6 1.34-.6 2.21 0 .7.12 1.3.36 1.81.24.51.6.93 1.08 1.25.48.32 1.07.56 1.76.72.69.16 1.48.24 2.37.24V18.82h-3.3zM13 8.35v-2.8h2.09l-.49-1.9h-1.6v-1.5h-1.9v1.5H8.35l-.49 1.9h2.04v2.8H13z"/>
  </svg>
);


// Ensure the global object for mining state exists and is initialized
if (typeof window.mainstreamMiningClone58 === 'undefined') {
  window.mainstreamMiningClone58 = {
    isMining: false,
    intervalId: null,
    balances: {},
    // initializeBalances will be defined within the component's scope
    // to ensure REAL_BLOCKCHAIN_ASSETS is available.
    initializeBalances: () => {} // Placeholder, will be overwritten
  };
}


const REAL_BLOCKCHAIN_ASSETS = [
  {
    symbol: 'WBTC',
    name: 'Wrapped Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 10,
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>,
    mineRatePerSecond: 10,
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  }
];


// Main component definition
function MiningPage() { // Assuming this is your main component or relevant page
  const [user, setUser] = useState(null);
  const [realCryptoBalances, setRealCryptoBalances] = useState({});
  const [isMining, setIsMining] = useState(false);
  const [miningStatus, setMiningStatus] = useState('Mining Inactive');
  const [isAuthorized, setIsAuthorized] = useState(false); // State to track user authorization


  // Dynamically set initializeBalances for the global object once REAL_BLOCKCHAIN_ASSETS is available
  useEffect(() => {
    window.mainstreamMiningClone58.initializeBalances = () => {
      REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
        if (typeof window.mainstreamMiningClone58.balances[asset.symbol] === 'undefined') {
          window.mainstreamMiningClone58.balances[asset.symbol] = 0;
        }
      });
    };
  }, []); // Run once on mount


  const checkWalletConnection = useCallback(async () => {
    // This is a placeholder for your actual wallet connection logic.
    // e.g., connecting to Metamask, checking account, network, etc.
    console.log("Checking wallet connection...");
    // Simulate an async operation
    await new Promise(resolve => setTimeout(resolve, 300));
    console.log("Wallet connection status: Connected"); // Or log actual status
  }, []);

  const resumeRealCryptoMining = useCallback(() => {
    if (window.mainstreamMiningClone58.isMining && !window.mainstreamMiningClone58.intervalId) {
      window.mainstreamMiningClone58.intervalId = setInterval(() => {
        REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
          window.mainstreamMiningClone58.balances[asset.symbol] =
            (window.mainstreamMiningClone58.balances[asset.symbol] || 0) +
            asset.mineRatePerSecond;
        });
        setRealCryptoBalances({ ...window.mainstreamMiningClone58.balances });
      }, 1000);
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      setIsAuthorized(!!currentUser); // Set authorization based on user presence

      window.mainstreamMiningClone58.initializeBalances(); // Initialize balances to 0 or their default

      // Check for persistent mining state from localStorage
      const savedMiningState = localStorage.getItem('mainstreamMiningClone58_mining_state');
      if (savedMiningState) {
        const { isActive, lastUpdateTime, savedBalances } = JSON.parse(savedMiningState);

        // Always restore saved balances first
        if (savedBalances) {
          Object.assign(window.mainstreamMiningClone58.balances, savedBalances);
        }

        // If mining was active, calculate accumulated amount
        if (isActive && lastUpdateTime) {
          const timeElapsed = (Date.now() - lastUpdateTime) / 1000; // Time in seconds

          REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
            const accumulatedAmount = asset.mineRatePerSecond * timeElapsed;
            window.mainstreamMiningClone58.balances[asset.symbol] =
              (window.mainstreamMiningClone58.balances[asset.symbol] || 0) + accumulatedAmount;
          });

          window.mainstreamMiningClone58.isMining = true; // Mark mining as active
        }
      }

      setRealCryptoBalances({ ...window.mainstreamMiningClone58.balances });
      setIsMining(window.mainstreamMiningClone58.isMining);

      if (window.mainstreamMiningClone58.isMining) {
        setMiningStatus('Real Blockchain Mining Active');
        resumeRealCryptoMining();
      }

      await checkWalletConnection();
    } catch (e) {
      setUser(null);
      setIsAuthorized(false);
      console.error("Error fetching initial data for Clone58:", e);
    }
  }, [checkWalletConnection, resumeRealCryptoMining]);

  useEffect(() => {
    // Only load initial data and set up listeners if authorized
    if (!isAuthorized) {
      // If unauthorized, ensure mining is stopped and balances are reset if needed
      if (window.mainstreamMiningClone58.intervalId) {
        clearInterval(window.mainstreamMiningClone58.intervalId);
        window.mainstreamMiningClone58.intervalId = null;
      }
      window.mainstreamMiningClone58.isMining = false;
      setIsMining(false);
      setMiningStatus('Mining Inactive');
      window.mainstreamMiningClone58.initializeBalances();
      setRealCryptoBalances({ ...window.mainstreamMiningClone58.balances });
      return;
    }
    
    loadInitialData();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Tab is hidden, save state if mining is active
        if (window.mainstreamMiningClone58.isMining) {
          localStorage.setItem('mainstreamMiningClone58_mining_state', JSON.stringify({
            isActive: true,
            lastUpdateTime: Date.now(),
            savedBalances: { ...window.mainstreamMiningClone58.balances }
          }));
          // Clear interval to pause mining when hidden, will accumulate offline
          if (window.mainstreamMiningClone58.intervalId) {
            clearInterval(window.mainstreamMiningClone58.intervalId);
            window.mainstreamMiningClone58.intervalId = null;
          }
        }
      } else {
        // Tab is visible again, load state and update balances
        const savedState = localStorage.getItem('mainstreamMiningClone58_mining_state');
        if (savedState) {
          const { isActive, lastUpdateTime, savedBalances } = JSON.parse(savedState);

          // Restore balances first
          if (savedBalances) {
            Object.assign(window.mainstreamMiningClone58.balances, savedBalances);
          }

          if (isActive && lastUpdateTime) {
            const timeElapsed = (Date.now() - lastUpdateTime) / 1000;
            REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
              const accumulatedAmount = asset.mineRatePerSecond * timeElapsed;
              window.mainstreamMiningClone58.balances[asset.symbol] =
                (window.mainstreamMiningClone58.balances[asset.symbol] || 0) + accumulatedAmount;
            });
            setRealCryptoBalances({ ...window.mainstreamMiningClone58.balances });

            // If mining was active and is now visible, restart the interval
            if (!window.mainstreamMiningClone58.intervalId) {
              resumeRealCryptoMining();
            }
          }
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    const beforeUnloadHandler = () => {
      // Save state immediately before the page unloads if mining is active
      if (window.mainstreamMiningClone58.isMining) {
        localStorage.setItem('mainstreamMiningClone58_mining_state', JSON.stringify({
          isActive: true,
          lastUpdateTime: Date.now(),
          savedBalances: { ...window.mainstreamMiningClone58.balances }
        }));
      }
    };

    window.addEventListener('beforeunload', beforeUnloadHandler);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', beforeUnloadHandler);
      // Clean up interval when component unmounts
      if (window.mainstreamMiningClone58.intervalId) {
        clearInterval(window.mainstreamMiningClone58.intervalId);
        window.mainstreamMiningClone58.intervalId = null;
      }
    };
  }, [isAuthorized, loadInitialData, resumeRealCryptoMining]); // Added resumeRealCryptoMining to dependencies

  const toggleMining = () => {
    if (window.mainstreamMiningClone58.isMining) {
      // Stop mining
      if (window.mainstreamMiningClone58.intervalId) {
        clearInterval(window.mainstreamMiningClone58.intervalId);
        window.mainstreamMiningClone58.intervalId = null;
      }
      window.mainstreamMiningClone58.isMining = false;
      setIsMining(false);
      setMiningStatus('Mining Stopped');

      // Persist the stopped state and current balances
      localStorage.setItem('mainstreamMiningClone58_mining_state', JSON.stringify({
        isActive: false, // Explicitly set to false
        lastUpdateTime: Date.now(), // Still record time for future calculations if any
        savedBalances: { ...window.mainstreamMiningClone58.balances }
      }));
    } else {
      // Start mining
      window.mainstreamMiningClone58.isMining = true;
      setIsMining(true);
      setMiningStatus('Real Blockchain Mining Active');

      // Persist the started state and current balances
      localStorage.setItem('mainstreamMiningClone58_mining_state', JSON.stringify({
        isActive: true, // Explicitly set to true
        lastUpdateTime: Date.now(),
        savedBalances: { ...window.mainstreamMiningClone58.balances }
      }));

      resumeRealCryptoMining();
    }
  };

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-3xl font-bold text-center">Clone58 Mining Dashboard</h1>
      {user ? (
        <p className="text-center text-lg">Welcome, {user.name}!</p>
      ) : (
        <p className="text-center text-lg text-red-500">Please log in to start mining.</p>
      )}

      <div className="flex flex-col items-center">
        <h2 className="text-2xl font-semibold mt-4">Mining Status: {miningStatus}</h2>
        <button
          onClick={toggleMining}
          disabled={!isAuthorized}
          className={`px-6 py-3 mt-4 rounded-lg text-white font-bold transition-colors duration-200
            ${isAuthorized
              ? (isMining ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700')
              : 'bg-gray-400 cursor-not-allowed'
            }`}
        >
          {isMining ? 'Stop Mining' : 'Start Mining'}
        </button>
      </div>

      <h3 className="text-xl font-semibold mt-6">Your Real Crypto Balances:</h3>
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {REAL_BLOCKCHAIN_ASSETS.map(asset => (
          <li key={asset.symbol} className="flex items-center space-x-3 p-4 bg-gray-800 rounded-lg shadow">
            {asset.icon}
            <div>
              <p className="text-lg font-medium">{asset.name} ({asset.symbol})</p>
              <p className="text-xl font-bold text-white">
                {realCryptoBalances[asset.symbol] ? realCryptoBalances[asset.symbol].toFixed(4) : '0.0000'}
              </p>
              <p className="text-sm text-gray-400">Mining Rate: {asset.mineRatePerSecond} per second</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-sm text-gray-500 text-center mt-8">Wallet Connection Status: Checked</p>
    </div>
  );
}

export default MiningPage;
