import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ArrowRight, DollarSign, Zap, Shield, Wallet, Pickaxe, Clock } from 'lucide-react';

export default function WithdrawalConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  details,
}) {
  if (!isOpen || !details) return null;

  const { title, description, amount, asset, destinationAddress, networkFee, miningDetails } = details;
  const totalUsdValue = amount * asset.price;

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-700 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-slate-200 flex items-center gap-2">
            <Pickaxe className="w-5 h-5 text-cyan-400" />
            {title || "Confirm Mining Payout"}
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            {description || "Please review the mining payout details below."}
          </DialogDescription>
        </DialogHeader>
        
        <Alert className="border-green-500/30 bg-green-500/10 mb-4">
          <Shield className="h-4 w-4 text-green-400" />
          <AlertTitle className="font-semibold text-green-300">Mining Payout Transaction</AlertTitle>
          <AlertDescription className="text-green-300/90">
            This will mint {asset.symbol} tokens equivalent to your mined cryptocurrency value and deposit them directly to your wallet.
          </AlertDescription>
        </Alert>

        {miningDetails && (
          <div className="bg-slate-800/50 p-4 rounded-lg mb-4 space-y-2">
            <h4 className="text-slate-300 font-medium flex items-center gap-2">
              <Pickaxe className="w-4 h-4" />
              Mining Summary
            </h4>
            <div className="text-sm text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>Assets Mined:</span>
                <span>{miningDetails.totalAssets} cryptocurrencies</span>
              </div>
              <div className="flex justify-between">
                <span>Top Asset:</span>
                <span>{miningDetails.topAsset.symbol} (${miningDetails.topAsset.value.toFixed(2)})</span>
              </div>
              {miningDetails.miningDuration > 0 && (
                <div className="flex justify-between">
                  <span>Mining Duration:</span>
                  <span>{formatDuration(miningDetails.miningDuration)}</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="space-y-4 my-6">
          <div className="flex justify-between items-center bg-slate-800/50 p-4 rounded-lg">
            <div className="text-slate-200">
              <p className="text-2xl font-bold">${totalUsdValue.toLocaleString('en-US', {maximumFractionDigits: 2})}</p>
              <p className="text-lg text-slate-400">as {asset.symbol}</p>
            </div>
            <ArrowRight className="w-6 h-6 text-slate-500" />
            <div className="text-right">
              <p className="text-slate-400 text-sm flex items-center justify-end gap-2">
                <Wallet className="w-4 h-4"/>
                Your Wallet
              </p>
              <p className="font-mono text-slate-200 text-sm">
                {`${destinationAddress.slice(0, 6)}...${destinationAddress.slice(-4)}`}
              </p>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center border-t border-slate-700 pt-3">
              <span className="text-slate-400 flex items-center gap-1">
                <Zap className="w-4 h-4 text-yellow-400" />
                Est. Gas Fee:
              </span>
              <span className="text-slate-200 font-medium">${networkFee}</span>
            </div>
            <div className="flex justify-between items-center text-base font-bold border-t border-slate-700 pt-3">
              <span className="text-slate-200">You will receive:</span>
              <div className="text-right">
                <div className="text-green-400">{amount.toLocaleString('en-US', {maximumFractionDigits: 2})} {asset.symbol}</div>
              </div>
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="border-slate-600 text-slate-400 hover:text-slate-200">
            Cancel
          </Button>
          <Button onClick={onConfirm} className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
            <Pickaxe className="w-4 h-4 mr-2" />
            Confirm Mining Payout
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}