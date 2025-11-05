import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Wallet, PlusCircle, Info, CheckCircle } from 'lucide-react';

export default function AddTokenToWallet({ tokenAddress, tokenSymbol, tokenDecimals = 18 }) {
  const [status, setStatus] = useState('idle');

  const addToken = async () => {
    setStatus('loading');
    if (typeof window.ethereum === 'undefined') {
      setStatus('error');
      return;
    }

    try {
      const wasAdded = await window.ethereum.request({
        method: 'wallet_watchAsset',
        params: {
          type: 'ERC20',
          options: {
            address: tokenAddress,
            symbol: tokenSymbol,
            decimals: tokenDecimals,
          },
        },
      });

      if (wasAdded) {
        setStatus('success');
      } else {
        setStatus('idle');
      }
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="flex items-center gap-2 text-green-400">
        <CheckCircle className="w-5 h-5" />
        <span>{tokenSymbol} added to MetaMask!</span>
      </div>
    );
  }

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={addToken}
      disabled={status === 'loading'}
      className="w-full border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-slate-100"
    >
      <PlusCircle className="w-4 h-4 mr-2" />
      Add {tokenSymbol} to MetaMask
    </Button>
  );
}