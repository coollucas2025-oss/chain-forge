import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

export default function CoinbaseWithdrawal({ isOpen, onClose, onConfirm, asset, amount }) {
  const [recipientAddress, setRecipientAddress] = useState('');
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (!recipientAddress.startsWith('0x') || recipientAddress.length !== 42) {
      setError('Please enter a valid Ethereum (0x...) address.');
      return;
    }
    setError('');
    onConfirm(recipientAddress);
  };

  if (!isOpen || !asset) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-700">
        <DialogHeader>
          <DialogTitle className="text-slate-200">Withdraw {asset.symbol} to Coinbase</DialogTitle>
          <DialogDescription className="text-slate-400">
            Send your mined {asset.symbol} directly to your Coinbase account.
          </DialogDescription>
        </DialogHeader>

        <Alert className="border-yellow-500/30 bg-yellow-500/10 mt-4">
          <AlertTriangle className="h-4 w-4 text-yellow-400" />
          <AlertTitle className="text-yellow-300 font-bold">⚠️ IMPORTANT: USE CORRECT DEPOSIT ADDRESS</AlertTitle>
          <AlertDescription className="text-yellow-300/90 space-y-2">
            <p>To deposit {asset.symbol} to Coinbase, you MUST use your Coinbase **{asset.symbol} (ERC-20)** deposit address. It will start with "0x".</p>
            <p><strong>Ensure the network selected on Coinbase is Ethereum (ERC-20). Using the wrong address or network will result in the permanent loss of your funds.</strong></p>
          </AlertDescription>
        </Alert>

        <div className="space-y-4 my-4">
          <div>
            <h3 className="text-slate-300 font-medium mb-2">How to find your Coinbase Deposit Address:</h3>
            <ol className="list-decimal list-inside text-sm text-slate-400 space-y-1">
              <li>Login to Coinbase and go to <strong>Assets</strong>.</li>
              <li>Find and select <strong>{asset.name} ({asset.symbol})</strong>.</li>
              <li>Click <strong>Receive</strong>.</li>
              <li>Make sure the network is <strong>Ethereum (ERC-20)</strong>.</li>
              <li>Copy the "0x..." address provided.</li>
            </ol>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-400 mb-2 block">
              Paste your Coinbase Ethereum (ERC-20) Deposit Address
            </label>
            <Input
              placeholder="0x..."
              value={recipientAddress}
              onChange={(e) => setRecipientAddress(e.target.value)}
              className="bg-slate-800 border-slate-600 text-slate-200"
            />
            {error && <p className="text-sm text-red-400 mt-2">{error}</p>}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="border-slate-600 text-slate-300 hover:text-slate-200">Cancel</Button>
          <Button onClick={handleConfirm} disabled={!recipientAddress} className="bg-blue-600 hover:bg-blue-700">Confirm & Withdraw {amount.toLocaleString()} {asset.symbol}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}