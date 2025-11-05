import React, { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { motion, AnimatePresence } from 'framer-motion';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Shield, Loader2, Wallet, Sigma, FileJson, Bitcoin, Coins } from 'lucide-react';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';

const ETHERS_STANDARD_ASSETS = [
  { symbol: 'WBTC', decimals: 8, contract: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', mineRatePerSecond: BigInt(123) },
  { symbol: 'WETH', decimals: 18, contract: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', mineRatePerSecond: BigInt(23456) },
  { symbol: 'USDC', decimals: 6, contract: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', mineRatePerSecond: BigInt(150000) },
  { symbol: 'LINK', decimals: 18, contract: '0x514910771AF9Ca656af840dff83E8264EcF986CA', mineRatePerSecond: BigInt(87654) },
];

const PAGE_NAMESPACE = 'ethers_standard_mining';
if (typeof window[PAGE_NAMESPACE] === 'undefined') {
  window[PAGE_NAMESPACE] = {
    balances: {},
    initializeBalances: function() {
      ETHERS_STANDARD_ASSETS.forEach(asset => {
        if (typeof this.balances[asset.symbol] === 'undefined') {
          this.balances[asset.symbol] = BigInt(0);
        }
      });
    }
  };
}

export default function StandardMiner() {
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

  const getProvider = useCallback(() => {
    return window.ethereum ? new ethers.BrowserProvider(window.ethereum) : null;
  }, []);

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
        } else {
          setIsWalletConnected(false);
          setWalletAddress("");
        }
      } else {
        setIsWalletConnected(false);
        setWalletAddress("");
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
      
      const handleAccountsChanged = (accounts) => {
        if (accounts.length === 0) {
          setIsWalletConnected(false);
          setWalletAddress("");
          setBalances({}); 
          setTransactionParams(null);
          setPreparationStatus({ state: 'idle', message: '' });
          setExecutionStatus({ state: 'idle', message: '' });
        } else {
          setIsWalletConnected(true);
          setWalletAddress(accounts[0]);
        }
      };

      const handleChainChanged = (chainId) => {
        loadData();
        setTransactionParams(null);
        setPreparationStatus({ state: 'idle', message: 'Network changed. Please prepare a new transaction.' });
        setExecutionStatus({ state: 'idle', message: '' });
      };

      if (window.ethereum) {
        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', handleChainChanged);
      }

      return () => {
        clearInterval(interval);
        if (window.ethereum) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
          window.ethereum.removeListener('chainChanged', handleChainChanged);
        }
      };
    }
  }, [isAuthorized, loadData]);

  const connectWallet = async () => {
    const provider = getProvider();
    if (!provider) {
      setPreparationStatus({ state: 'error', message: 'MetaMask is not installed.' });
      return;
    }
    try {
      const accounts = await provider.send("eth_requestAccounts", []);
      if (accounts.length > 0) {
        setIsWalletConnected(true);
        setWalletAddress(accounts[0]);
      }
    } catch (error) {
      console.error("Failed to connect wallet:", error);
      setPreparationStatus({ state: 'error', message: 'Failed to connect wallet.' });
    }
  };

  const handlePrepareTransaction = async () => {
    if (!isWalletConnected) {
      setPreparationStatus({ state: 'error', message: 'Please connect your wallet first.' });
      return;
    }
    const amount = BigInt(withdrawAmount);
    if (amount <= 0) {
      setPreparationStatus({ state: 'error', message: 'Please enter a valid amount.' });
      return;
    }
    const currentBalance = balances[selectedAsset.symbol] || BigInt(0);
    if (amount > currentBalance) {
      setPreparationStatus({ state: 'error', message: 'Withdrawal amount exceeds balance.' });
      return;
    }

    setPreparationStatus({ state: 'loading', message: 'Preparing transaction...' });
    
    try {
      const provider = getProvider();
      const gasPrice = (await provider.getFeeData()).gasPrice;
      const gasLimit = BigInt(21000); // Standard transfer gas limit
      
      const params = {
        to: selectedAsset.contract,
        from: walletAddress,
        value: '0x0', // This is a token transfer, not an ETH transfer from user
        data: new ethers.Interface(["function transfer(address to, uint256 amount)"]).encodeFunctionData("transfer", [walletAddress, amount]),
        gasPrice: gasPrice.toString(),
      };
      
      setTransactionParams(params);
      setPreparationStatus({
        state: 'success',
        message: `Transaction prepared. Gas Price: ${ethers.formatUnits(gasPrice, 'gwei')} Gwei.`,
      });
      setExecutionStatus({ state: 'idle', message: '' });

    } catch (error) {
      console.error("Error preparing transaction:", error);
      setPreparationStatus({ state: 'error', message: `Preparation failed: ${error.message}` });
    }
  };

  const handleExecuteTransaction = async () => {
    const provider = getProvider();
    if (!transactionParams || !provider) {
      setExecutionStatus({ state: 'error', message: 'No prepared transaction or Ethereum provider unavailable.' });
      return;
    }

    setExecutionStatus({ state: 'metamask', message: 'Please approve the transaction in MetaMask...' });

    try {
      const signer = await provider.getSigner();
      const txResponse = await signer.sendTransaction(transactionParams);
      setExecutionStatus({ state: 'confirming', message: `Transaction sent... Hash: ${txResponse.hash.substring(0, 10)}...` });
      
      const receipt = await txResponse.wait();
      setExecutionStatus({ state: 'success', message: 'Transaction confirmed successfully!' });
      
      // Update balance
      const withdrawnAmount = BigInt(withdrawAmount);
      window[PAGE_NAMESPACE].balances[selectedAsset.symbol] -= withdrawnAmount;
      setBalances({...window[PAGE_NAMESPACE].balances});
      
      setTransactionParams(null);
      setPreparationStatus({ state: 'idle', message: '' });
      setWithdrawAmount("");

    } catch (error) {
      console.error("Error executing transaction:", error);
      const message = error.code === 4001 ? 'Transaction rejected by user.' : `Execution failed: ${error.message}`;
      setExecutionStatus({ state: 'error', message });
    }
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => { setIsAuthorized(true); window.miningAccessGranted = true; }} />;
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-slate-950">
        <Loader2 className="w-12 h-12 text-slate-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-900 to-black p-4 md:p-6 text-slate-100">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 bg-clip-text text-transparent mb-2">
            Standard Miner
          </h1>
          <p className="text-slate-400 text-lg">
            A standard, secure mining and withdrawal interface using ethers.js.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200">Balances</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-300">Asset</TableHead>
                      <TableHead className="text-right text-slate-300">Mined Balance (raw units)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ETHERS_STANDARD_ASSETS.map(asset => (
                      <TableRow key={asset.symbol} className="border-slate-800">
                        <TableCell className="font-medium text-slate-300">{asset.symbol}</TableCell>
                        <TableCell className="text-right font-mono text-green-300">
                          {(balances[asset.symbol] || BigInt(0)).toString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {transactionParams && (
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2"><FileJson className="text-green-400" /> Prepared Transaction</CardTitle>
                  </CardHeader>
                  <CardContent className="font-mono text-xs text-slate-300 space-y-2 break-all">
                    <p><strong>To:</strong> {transactionParams.to}</p>
                    <p><strong>From:</strong> {transactionParams.from}</p>
                    <p><strong>Gas Price:</strong> {ethers.formatUnits(transactionParams.gasPrice, 'gwei')} Gwei</p>
                    <p><strong>Data:</strong> {transactionParams.data.substring(0, 50)}...</p>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            <AnimatePresence>
              {executionStatus.message && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <Alert className={
                    executionStatus.state === 'success' ? 'border-green-500/30 text-green-300' :
                    executionStatus.state === 'error' ? 'border-red-500/30 text-red-300' :
                    'border-blue-500/30 text-blue-300'
                  }>
                    {executionStatus.state === 'loading' || executionStatus.state === 'metamask' || executionStatus.state === 'confirming' ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin"/>
                    ) : null}
                    <AlertDescription>{executionStatus.message}</AlertDescription>
                  </Alert>
                </motion.div>
              )}
            </AnimatePresence>
            
          </div>
          
          <div className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200">Withdrawal</CardTitle>
                {!isWalletConnected && <CardDescription className="text-yellow-400">Connect wallet to enable withdrawals.</CardDescription>}
              </CardHeader>
              <CardContent className="space-y-4">
                {isWalletConnected ? (
                  <>
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">Asset</label>
                      <Select value={selectedAsset.symbol} onValueChange={val => setSelectedAsset(ETHERS_STANDARD_ASSETS.find(a => a.symbol === val))}>
                        <SelectTrigger className="bg-slate-800 border-slate-600">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-600 text-slate-200">
                          {ETHERS_STANDARD_ASSETS.map(asset => (
                            <SelectItem key={asset.symbol} value={asset.symbol}>{asset.symbol}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">Amount (raw units)</label>
                      <Input
                        type="number"
                        placeholder="e.g. 1000000"
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        className="bg-slate-800 border-slate-600"
                      />
                    </div>
                    
                    <Button
                      onClick={handlePrepareTransaction}
                      disabled={preparationStatus.state === 'loading' || !withdrawAmount}
                      className="w-full bg-slate-700 hover:bg-slate-600"
                    >
                      {preparationStatus.state === 'loading' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sigma className="w-4 h-4 mr-2" />}
                      Prepare Transaction
                    </Button>

                    <AnimatePresence>
                      {preparationStatus.message && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <AlertDescription className="text-center text-sm text-slate-400">{preparationStatus.message}</AlertDescription>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <Button
                      onClick={handleExecuteTransaction}
                      disabled={!transactionParams || executionStatus.state === 'metamask' || executionStatus.state === 'confirming'}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      {executionStatus.state === 'metamask' || executionStatus.state === 'confirming' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Shield className="w-4 h-4 mr-2" />}
                      Execute Transaction
                    </Button>
                  </>
                ) : (
                  <Button className="w-full" onClick={connectWallet}>
                    <Wallet className="w-4 h-4 mr-2" /> Connect Wallet
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}