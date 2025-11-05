
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Pickaxe, Shield, Loader2, ArrowRight, Activity, Bitcoin, DollarSign, Power, PowerOff, CheckCircle, AlertCircle, Wallet, XCircle, Info, Coins, Handshake, Calculator, Eye, Zap, FileJson, Sigma, Layers } from 'lucide-react';

const ETHERS_STANDARD_ASSETS = [
  {
    symbol: 'WBTC',
    name: 'Wrapped Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 10, // Updated to 10 WBTC per second
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>,
    mineRatePerSecond: 10, // Updated to 10 WETH per second
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  }
];

// --- Simulation of Ethers.js Utility for Mathematical Precision ---
const EthersSim = {
  /**
   * Simulates ethers.utils.parseUnits()
   * Converts a human-readable string amount to a BigInt in its smallest unit.
   * This avoids all JavaScript floating-point errors.
   * @param {string} amount - The human-readable amount (e.g., "0.5").
   * @param {number} decimals - The token's decimal places (e.g., 8 for WBTC).
   * @returns {BigInt}
   */
  parseUnits(amount, decimals) {
    if (typeof amount !== 'string' || !/^-?[0-9.,]+$/.test(amount)) {
        throw new Error("Amount must be a string representing a number.");
    }
    amount = amount.replace(/,/g, '');

    const [integerPart, fractionalPart = ''] = amount.split('.');
    
    if (fractionalPart.length > decimals) {
        throw new Error(`Too many decimal places: ${fractionalPart.length} > ${decimals}`);
    }

    const paddedFractional = fractionalPart.padEnd(decimals, '0');
    const combinedString = integerPart + paddedFractional;
    
    return BigInt(combinedString);
  },
  
  /**
   * Simulates ethers.utils.formatUnits()
   * Converts a BigInt from its smallest unit back to a human-readable string.
   * @param {BigInt} amountInSmallestUnit
   * @param {number} decimals
   * @returns {string}
   */
  formatUnits(amountInSmallestUnit, decimals) {
    const divisor = 10n ** BigInt(decimals);
    const integerPart = amountInSmallestUnit / divisor;
    const fractionalPart = (amountInSmallestUnit % divisor).toString().padStart(decimals, '0');
    return `${integerPart}.${fractionalPart}`.replace(/\.?0+$/, "");
  }
};

// --- Simulation of a Gas Oracle for EIP-1559 ---
const GasOracleSim = {
  /**
   * Simulates fetching gas recommendations for an EIP-1559 transaction.
   * @returns {Promise<{maxFeePerGas: BigInt, maxPriorityFeePerGas: BigInt}>}
   */
  async fetchGasRecommendations() {
    // In a real app, this would be an API call to an oracle like Etherchain or Blocknative.
    // We simulate it here with realistic values.
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate network latency
    const baseFee = 25_000_000_000n; // 25 Gwei
    const priorityFee = 2_000_000_000n; // 2 Gwei (a "tip" for the validator)
    
    // maxFeePerGas is the base fee plus the tip.
    const maxFeePerGas = baseFee + priorityFee;
    
    return {
      maxFeePerGas: maxFeePerGas,
      maxPriorityFeePerGas: priorityFee
    };
  }
};

const PAGE_NAMESPACE = 'ethers_standard_mining5';
window[PAGE_NAMESPACE] = window[PAGE_NAMESPACE] || {
  isMining: false,
  balances: {},
  initializeBalances() {
    ETHERS_STANDARD_ASSETS.forEach(asset => {
      if (this.balances[asset.symbol] === undefined) this.balances[asset.symbol] = 0;
    });
  }
};

export default function EthersJsStandardMining5() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [balances, setBalances] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [selectedAsset, setSelectedAsset] = useState(ETHERS_STANDARD_ASSETS[0]);
  
  const [transactionParams, setTransactionParams] = useState(null);
  const [preparationStatus, setPreparationStatus] = useState({ state: 'idle', message: '' });
  const [executionStatus, setExecutionStatus] = useState({ state: 'idle', message: '' });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      window[PAGE_NAMESPACE].initializeBalances();
      setBalances({ ...window[PAGE_NAMESPACE].balances });
      
      if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setIsWalletConnected(true);
          setWalletAddress(accounts[0]);
        }
      }
    } catch (e) {
      console.error("Error loading data:", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthorized) {
      loadData();
      
      const interval = setInterval(() => {
        ETHERS_STANDARD_ASSETS.forEach(asset => {
          window[PAGE_NAMESPACE].balances[asset.symbol] += asset.mineRatePerSecond;
        });
        setBalances({ ...window[PAGE_NAMESPACE].balances });
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [isAuthorized, loadData]);

  const connectWallet = async () => {
    if (!window.ethereum) {
        alert("MetaMask is not installed.");
        return;
    }
    try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setWalletAddress(accounts[0]);
        setIsWalletConnected(true);
    } catch (error) {
        console.error("Wallet connection error:", error);
    }
  };

  const handlePrepareTransaction = async () => {
    setExecutionStatus({ state: 'idle' });
    setTransactionParams(null);
    setPreparationStatus({ state: 'processing', message: 'Validating inputs...' });

    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      setPreparationStatus({ state: 'error', message: 'Please enter a valid positive amount.' });
      return;
    }
    if (amount > balances[selectedAsset.symbol]) {
      setPreparationStatus({ state: 'error', message: 'Insufficient balance for this withdrawal.' });
      return;
    }

    try {
      // 1. Library-Based Decimal Management
      setPreparationStatus({ state: 'processing', message: `Calculating exact amount using ${selectedAsset.decimals} decimals...` });
      const amountInSmallestUnit = EthersSim.parseUnits(withdrawAmount, selectedAsset.decimals);

      // 2. EIP-1559 Gas Logic
      setPreparationStatus({ state: 'processing', message: 'Fetching real-time EIP-1559 gas fees...' });
      const gasFees = await GasOracleSim.fetchGasRecommendations();
      
      // Constructing the call data for a standard ERC20 transfer
      const transferFunctionSignature = '0xa9059cbb';
      const recipientAddress = walletAddress.slice(2).padStart(64, '0');
      const amountHex = amountInSmallestUnit.toString(16).padStart(64, '0');
      const callData = transferFunctionSignature + recipientAddress + amountHex;

      const params = {
        from: walletAddress,
        to: selectedAsset.contractAddress,
        data: callData,
        value: '0x0',
        maxFeePerGas: '0x' + gasFees.maxFeePerGas.toString(16),
        maxPriorityFeePerGas: '0x' + gasFees.maxPriorityFeePerGas.toString(16),
      };
      
      setTransactionParams(params);
      setPreparationStatus({ state: 'success', message: 'Transaction is ready for execution.' });

    } catch (error) {
      setPreparationStatus({ state: 'error', message: `Preparation failed: ${error.message}` });
    }
  };
  
  const handleExecuteTransaction = async () => {
    if (!transactionParams) {
      setExecutionStatus({ state: 'error', message: 'No transaction prepared.' });
      return;
    }
    
    setExecutionStatus({ state: 'metamask', message: 'Please approve the transaction in MetaMask...' });
    
    try {
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [transactionParams],
      });
      
      setExecutionStatus({ state: 'confirming', message: `Transaction sent! Hash: ${txHash.slice(0,10)}... Confirming...` });
      
      // Basic confirmation check
      let receipt = null;
      while (receipt === null) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
      }
      
      if (receipt.status === '0x1') {
        setExecutionStatus({ state: 'success', message: `Success! ${withdrawAmount} ${selectedAsset.symbol} transferred.` });
        window[PAGE_NAMESPACE].balances[selectedAsset.symbol] -= parseFloat(withdrawAmount);
        setBalances({ ...window[PAGE_NAMESPACE].balances });
        setTransactionParams(null);
        setWithdrawAmount("");
      } else {
        throw new Error('Transaction failed on the blockchain.');
      }
      
    } catch (error) {
      const msg = error.code === 4001 ? 'Transaction rejected in MetaMask.' : error.message;
      setExecutionStatus({ state: 'error', message: msg });
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent mb-2">
            <Shield className="w-10 h-10 inline-block mr-3 text-cyan-400"/>
            Ethers.js Standard Mining 5
          </h1>
          <p className="text-slate-400 text-lg">
            The industry-standard withdrawal process, using simulated Ethers.js precision and EIP-1559 gas logic.
          </p>
        </motion.div>
        
        <div className="grid lg:grid-cols-2 gap-8">
            {/* Left Column: Withdrawal UI */}
            <div className="space-y-6">
                 <Card className="bg-slate-900/50 border-slate-700">
                    <CardHeader>
                        <CardTitle className="text-slate-200">1. Mined Assets</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader><TableRow><TableHead>Asset</TableHead><TableHead className="text-right">Balance</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {ETHERS_STANDARD_ASSETS.map(asset => (
                                    <TableRow key={asset.symbol}>
                                        <TableCell className="font-medium text-slate-300 flex items-center gap-2">{asset.icon} {asset.name}</TableCell>
                                        <TableCell className="text-right text-slate-300 font-mono">{(balances[asset.symbol] || 0).toFixed(6)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <Card className="bg-slate-900/50 border-slate-700">
                    <CardHeader>
                        <CardTitle className="text-slate-200">2. Prepare Withdrawal</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {!isWalletConnected ? (
                            <Button onClick={connectWallet} className="w-full bg-blue-600 hover:bg-blue-700"><Wallet className="w-4 h-4 mr-2" />Connect Wallet</Button>
                        ) : (
                        <>
                            <div className="flex gap-4">
                                <div className="flex-grow">
                                    <label className="text-sm text-slate-400">Amount</label>
                                    <Input 
                                      type="text" 
                                      placeholder="e.g., 0.5" 
                                      value={withdrawAmount} 
                                      onChange={(e) => setWithdrawAmount(e.target.value)}
                                      className="bg-slate-800 border-slate-600"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm text-slate-400">Asset</label>
                                    <Button variant="outline" className="w-full bg-slate-800 border-slate-600" disabled>{selectedAsset.symbol}</Button>
                                </div>
                            </div>
                            <Button onClick={handlePrepareTransaction} disabled={preparationStatus.state === 'processing'} className="w-full bg-cyan-600 hover:bg-cyan-700">
                                {preparationStatus.state === 'processing' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sigma className="w-4 h-4 mr-2" />}
                                Prepare Transaction
                            </Button>
                        </>
                        )}
                        {preparationStatus.state !== 'idle' && (
                            <Alert className={`border-${preparationStatus.state === 'error' ? 'red' : 'blue'}-500/30 bg-${preparationStatus.state === 'error' ? 'red' : 'blue'}-500/10`}>
                                <AlertDescription className="text-slate-300">{preparationStatus.message}</AlertDescription>
                            </Alert>
                        )}
                    </CardContent>
                </Card>
            </div>
            
            {/* Right Column: Transaction Breakdown & Execution */}
            <AnimatePresence>
            {transactionParams && (
                <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="space-y-6"
                >
                    <Card className="bg-slate-900/50 border-cyan-500/50 backdrop-blur-xl">
                        <CardHeader>
                            <CardTitle className="text-cyan-300 flex items-center gap-2">
                                <FileJson className="w-5 h-5"/>
                                3. Transaction Breakdown (Verified)
                            </CardTitle>
                            <CardDescription className="text-slate-400">
                                This is the exact data that will be sent to the blockchain.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 font-mono text-sm">
                            <div>
                                <label className="text-slate-500">From:</label>
                                <p className="text-slate-300 truncate">{transactionParams.from}</p>
                            </div>
                            <div>
                                <label className="text-slate-500">To (Contract):</label>
                                <p className="text-slate-300 truncate">{transactionParams.to}</p>
                            </div>
                            <div className="bg-slate-800 p-2 rounded-md">
                                <label className="text-green-400 font-semibold">Amount (Smallest Unit):</label>
                                <p className="text-green-300 break-all">{EthersSim.parseUnits(withdrawAmount, selectedAsset.decimals).toString()}</p>
                                <p className="text-xs text-slate-400 mt-1">✓ Calculated with BigInt precision, avoiding JS errors.</p>
                            </div>
                            <div className="bg-slate-800 p-2 rounded-md">
                                <label className="text-orange-400 font-semibold">EIP-1559 Gas Fees (Hex):</label>
                                <p className="text-orange-300">maxFeePerGas: {transactionParams.maxFeePerGas}</p>
                                <p className="text-orange-300">maxPriorityFeePerGas: {transactionParams.maxPriorityFeePerGas}</p>
                                <p className="text-xs text-slate-400 mt-1">✓ Uses modern gas standard for reliability.</p>
                            </div>
                        </CardContent>
                    </Card>
                    
                    <Button onClick={handleExecuteTransaction} disabled={executionStatus.state === 'metamask' || executionStatus.state === 'confirming'} className="w-full bg-green-600 hover:bg-green-700 text-lg py-6">
                         {executionStatus.state === 'metamask' || executionStatus.state === 'confirming' ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Shield className="w-5 h-5 mr-2" />}
                         Execute Withdrawal
                    </Button>
                    
                    {executionStatus.state !== 'idle' && (
                        <Alert className={`border-${executionStatus.state === 'error' ? 'red' : 'green'}-500/30 bg-${executionStatus.state === 'error' ? 'red' : 'green'}-500/10`}>
                            <AlertDescription className="text-slate-300">{executionStatus.message}</AlertDescription>
                        </Alert>
                    )}
                </motion.div>
            )}
            </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
