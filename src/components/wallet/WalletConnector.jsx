import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Wallet, LogOut, Copy } from "lucide-react";
import { motion } from "framer-motion";

export default function WalletConnector({ onConnect, onDisconnect }) {
  const [address, setAddress] = useState(null);
  const [balance, setBalance] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleConnect = async () => {
    setIsLoading(true);
    setError(null);
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        const account = accounts[0];
        setAddress(account);
        if (onConnect) onConnect(account);
        
        const balanceWei = await window.ethereum.request({ method: "eth_getBalance", params: [account, "latest"] });
        const balanceEth = parseFloat(balanceWei) / 1e18;
        setBalance(balanceEth.toFixed(4));

      } catch (err) {
        setError("Connection rejected. Please try again.");
        console.error("MetaMask connection error:", err);
      }
    } else {
      setError("MetaMask is not installed. Please install it to connect.");
    }
    setIsLoading(false);
  };

  const handleDisconnect = () => {
    setAddress(null);
    setBalance(null);
    if (onDisconnect) onDisconnect();
  };

  useEffect(() => {
    const checkConnection = async () => {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: "eth_accounts" });
          if (accounts.length > 0) {
            const account = accounts[0];
            setAddress(account);
            if (onConnect) onConnect(account);

            const balanceWei = await window.ethereum.request({ method: 'eth_getBalance', params: [account, 'latest'] });
            const balanceEth = parseFloat(balanceWei) / 1e18;
            setBalance(balanceEth.toFixed(4));
          }
        } catch (err) {
          console.error("Could not check for connected accounts:", err);
        }
      }
    };
    checkConnection();
  }, [onConnect]);

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
    }
  };

  return (
    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-slate-200 flex items-center gap-2">
          <Wallet className="w-5 h-5 text-green-400" />
          Wallet Connection
        </CardTitle>
      </CardHeader>
      <CardContent>
        {address ? (
          <div className="space-y-4">
            <div>
              <p className="text-sm text-slate-400 mb-1">Connected Address</p>
              <div className="flex items-center gap-2">
                <code className="text-green-400 font-mono text-sm truncate">
                  {address}
                </code>
                <Button variant="ghost" size="icon" onClick={copyAddress} className="h-6 w-6">
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
            </div>
            <div>
              <p className="text-sm text-slate-400">Balance</p>
              <p className="text-lg font-bold text-slate-200">{balance} ETH</p>
            </div>
            <Button
              onClick={handleDisconnect}
              variant="outline"
              className="w-full border-slate-600 hover:bg-slate-800"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Disconnect
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-slate-400 text-sm">
              Connect your MetaMask wallet to deploy and interact with contracts.
            </p>
            <Button
              onClick={handleConnect}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
            >
              {isLoading ? "Connecting..." : "Connect MetaMask"}
            </Button>
            {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}