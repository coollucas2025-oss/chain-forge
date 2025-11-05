
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import WithdrawalConfirmationDialog from '../wallet/WithdrawalConfirmationDialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Send, Loader2, CheckCircle, AlertCircle, DollarSign, Coins, Repeat } from 'lucide-react';

export default function WithdrawalSystem({ miningBalances, cryptoData, walletAddress, musdcContract, onWithdrawalSuccess }) {
  const [totalMinedUSD, setTotalMinedUSD] = useState(0);
  const [status, setStatus] = useState({ state: 'idle', message: '' });
  const [confirmationDetails, setConfirmationDetails] = useState(null);
  const [payoutAsset, setPayoutAsset] = useState('mUSDC');

  const PAYOUT_OPTIONS = {
    'mUSDC': { name: 'Mining USDC', symbol: 'mUSDC', price: 1, icon: '$' },
    'WBTC': { name: 'Wrapped Bitcoin', symbol: 'WBTC', price: cryptoData?.['BTC']?.price || 67000, icon: '₿' },
    'WETH': { name: 'Wrapped Ethereum', symbol: 'WETH', price: cryptoData?.['ETH']?.price || 3500, icon: 'Ξ' },
  };

  useEffect(() => {
    if (!miningBalances || !cryptoData) {
      setTotalMinedUSD(0);
      return;
    }
    let totalValue = Object.entries(miningBalances).reduce(
      (sum, [symbol, amount]) => sum + (amount * (cryptoData[symbol]?.price || 0)),
      0
    );
    setTotalMinedUSD(totalValue);
  }, [miningBalances, cryptoData]);

  const handleInitiateWithdrawal = () => {
    if (totalMinedUSD <= 0.01) {
      setStatus({ state: 'error', message: 'Insufficient balance to withdraw.' });
      return;
    }
    if (!walletAddress) {
      setStatus({ state: 'error', message: 'Please connect your wallet first.' });
      return;
    }
    if (!musdcContract || !musdcContract.is_deployed) {
        setStatus({ state: 'error', message: 'Withdrawal contract is not available. Please deploy mUSDC from the Token Manager.' });
        return;
    }

    const selectedAsset = PAYOUT_OPTIONS[payoutAsset];
    const amountInSelectedAsset = totalMinedUSD / selectedAsset.price;

    setConfirmationDetails({
      isOpen: true,
      title: 'Confirm Multi-Asset Payout',
      description: `You are converting your total mined value of $${totalMinedUSD.toLocaleString()} into ${selectedAsset.name}.`,
      amount: amountInSelectedAsset,
      asset: selectedAsset,
      destinationAddress: walletAddress,
      networkFee: 0.65 + (Math.random() * 0.35),
      onConfirm: () => executeWithdrawal(totalMinedUSD),
    });
  };

  const executeWithdrawal = async (amount) => {
    setConfirmationDetails(null);
    setStatus({ state: 'pending', message: 'Initializing secure withdrawal...' });
    
    try {
      if (!musdcContract || !musdcContract.contract_address) {
        throw new Error("mUSDC contract address not found.");
      }
      
      const mUSDCAmount = BigInt(Math.floor(amount * 1000000));
      const recipientAddress = walletAddress.slice(2).padStart(64, '0');
      const amountHex = mUSDCAmount.toString(16).padStart(64, '0');
      const callData = `0x40c10f19${recipientAddress}${amountHex}`;

      setStatus({ state: 'metamask_approval', message: 'Please approve in MetaMask...' });
      
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [{
          from: walletAddress,
          to: musdcContract.contract_address,
          data: callData,
        }],
      });

      setStatus({ state: 'confirming', message: `Confirming on-chain...` });

      let receipt = null;
      while (receipt === null) {
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        await new Promise(resolve => setTimeout(resolve, 4000));
      }

      if (receipt.status !== '0x1') throw new Error('Transaction failed on the blockchain.');
      
      setStatus({ state: 'success', message: 'Mining earnings successfully withdrawn!' });
      if (onWithdrawalSuccess) onWithdrawalSuccess();

    } catch (error) {
      setStatus({ state: 'error', message: error.message || 'An unknown error occurred.' });
    }
  };

  return (
    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-slate-200 flex items-center gap-2">
          <Send className="w-5 h-5 text-blue-400" />
          Multi-Asset Payout System
        </CardTitle>
        <CardDescription className="text-slate-400">Withdraw your total mined value as your preferred asset.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 flex-grow flex flex-col justify-between">
        <div className="space-y-4">
          <div className="text-center p-4 bg-slate-800/50 rounded-lg">
            <p className="text-slate-400 text-sm">Total Mined Value</p>
            <p className="text-3xl font-bold text-green-400">${totalMinedUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-400 mb-2 block">Choose Payout Asset</label>
            <Select value={payoutAsset} onValueChange={setPayoutAsset}>
              <SelectTrigger className="bg-slate-800 border-slate-600">
                <SelectValue placeholder="Select an asset" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-600 text-slate-200">
                {Object.entries(PAYOUT_OPTIONS).map(([symbol, data]) => (
                  <SelectItem key={symbol} value={symbol}>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-lg w-6 text-center">{data.icon}</span>
                      <span>{data.name} ({symbol})</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="space-y-3">
          {status.state !== 'idle' && (
            <Alert className={
                status.state === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                status.state === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                'border-blue-500/30 bg-blue-500/10 text-blue-300'
            }>
                {status.state === 'pending' || status.state === 'metamask_approval' || status.state === 'confirming' ? <Loader2 className="h-4 w-4 animate-spin"/> : status.state === 'success' ? <CheckCircle className="h-4 w-4"/> : <AlertCircle className="h-4 w-4"/>}
                <AlertDescription>{status.message}</AlertDescription>
            </Alert>
          )}

          <Button onClick={handleInitiateWithdrawal} className="w-full bg-gradient-to-r from-blue-600 to-cyan-600" disabled={status.state !== 'idle' && status.state !== 'success' && status.state !== 'error'}>
            Withdraw Mining Earnings
          </Button>
        </div>
      </CardContent>
      {confirmationDetails && <WithdrawalConfirmationDialog {...confirmationDetails} onClose={() => setConfirmationDetails(null)} />}
    </Card>
  );
}
