import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, ArrowDownCircle, CheckCircle, AlertTriangle, Wallet } from 'lucide-react';

const WITHDRAWABLE_ASSETS = [
  { id: 'staked_eth', name: 'Staked ETH', symbol: 'ETH', balance: 5.2, type: 'Principal' },
  { id: 'staked_btc', name: 'Staked BTC', symbol: 'BTC', balance: 0.15, type: 'Principal' },
  { id: 'farm_rewards', name: 'FARM Rewards', symbol: 'FARM', balance: 89.7, type: 'Rewards' },
  { id: 'steth_rewards', name: 'stETH Rewards', symbol: 'stETH', balance: 2.45, type: 'Rewards' },
  { id: 'stable_vault', name: 'Staked USDC', symbol: 'USDC', balance: 2500, type: 'Principal' },
];

export default function StakingWithdrawal() {
  const [isConnected, setIsConnected] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState(WITHDRAWABLE_ASSETS[0].id);
  const [amount, setAmount] = useState('');
  const [txStatus, setTxStatus] = useState({ state: 'idle', message: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    const checkConnection = async () => {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        setIsConnected(accounts.length > 0);
        window.ethereum.on('accountsChanged', (newAccounts) => {
          setIsConnected(newAccounts.length > 0);
        });
      }
    };
    checkConnection();
  }, []);

  const connectWallet = async () => {
    setError('');
    if (!window.ethereum) {
      setError('MetaMask is not installed. Please install it to continue.');
      return;
    }
    try {
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      setIsConnected(true);
    } catch (e) {
      setError('Wallet connection was rejected.');
    }
  };

  const selectedAsset = WITHDRAWABLE_ASSETS.find(a => a.id === selectedAssetId);

  const handleWithdraw = async () => {
    setError('');
    if (!selectedAsset) {
      setError('Please select a valid asset.');
      return;
    }

    const withdrawAmount = parseFloat(amount);
    if (!withdrawAmount || withdrawAmount <= 0) {
      setError('Please enter a valid amount.');
      return;
    }
    if (withdrawAmount > selectedAsset.balance) {
      setError(`Insufficient balance. You can withdraw up to ${selectedAsset.balance} ${selectedAsset.symbol}.`);
      return;
    }

    setTxStatus({ state: 'processing', message: 'Preparing withdrawal transaction...' });
    
    // Simulate transaction
    setTimeout(() => {
      setTxStatus({ state: 'confirming', message: 'Please approve the transaction in your wallet.' });

      setTimeout(() => {
        setTxStatus({ state: 'success', message: `Successfully withdrew ${withdrawAmount} ${selectedAsset.symbol}.` });
        setAmount('');
        // In a real app, you would update the global state for balances here.
        // For now, we clear the success message after a few seconds.
        setTimeout(() => setTxStatus({ state: 'idle', message: '' }), 5000);
      }, 2500);
    }, 1500);
  };
  
  const isFormDisabled = !isConnected || ['processing', 'confirming'].includes(txStatus.state);

  return (
    <Card className="bg-slate-900/50 border-teal-500/30 backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-teal-300 flex items-center gap-2">
          <ArrowDownCircle className="w-5 h-5" />
          Staking Withdrawal
        </CardTitle>
        <CardDescription className="text-teal-400/70">
          Withdraw staked assets or rewards to your wallet.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!isConnected ? (
          <div className="text-center">
            <p className="text-slate-400 mb-4">Connect your wallet to withdraw.</p>
            <Button onClick={connectWallet} className="bg-teal-600 hover:bg-teal-700">
              <Wallet className="w-4 h-4 mr-2" /> Connect Wallet
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-300 mb-2 block">Asset to Withdraw</label>
              <Select value={selectedAssetId} onValueChange={setSelectedAssetId} disabled={isFormDisabled}>
                <SelectTrigger className="w-full bg-slate-800 border-slate-600 text-slate-200">
                  <SelectValue placeholder="Select an asset" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-600">
                  {WITHDRAWABLE_ASSETS.map(asset => (
                    <SelectItem key={asset.id} value={asset.id}>
                      {asset.name} ({asset.symbol})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {selectedAsset && (
              <div className="text-sm text-slate-400">
                Available to withdraw: <span className="font-semibold text-teal-400">{selectedAsset.balance.toLocaleString()} {selectedAsset.symbol}</span>
              </div>
            )}
            
            <Input
              type="number"
              placeholder="Amount to withdraw"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="bg-slate-800 border-slate-600 text-slate-200"
              disabled={isFormDisabled}
            />

            <Button onClick={handleWithdraw} className="w-full bg-teal-600 hover:bg-teal-700" disabled={isFormDisabled || !amount}>
              {['processing', 'confirming'].includes(txStatus.state) ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Wallet className="w-4 h-4 mr-2" />
                  Withdraw to Wallet
                </>
              )}
            </Button>
            
            {error && (
                <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300 text-xs">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {txStatus.state !== 'idle' && (
              <Alert className={`mt-4 ${
                txStatus.state === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                'border-blue-500/30 bg-blue-500/10 text-blue-300'
              }`}>
                {txStatus.state === 'confirming' || txStatus.state === 'processing' ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                <AlertTitle>{txStatus.state.charAt(0).toUpperCase() + txStatus.state.slice(1)}</AlertTitle>
                <AlertDescription>{txStatus.message}</AlertDescription>
              </Alert>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}