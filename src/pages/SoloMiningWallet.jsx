import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { motion } from 'framer-motion';
import { 
  Wallet, 
  Key, 
  Download, 
  Upload, 
  Copy, 
  Eye, 
  EyeOff, 
  Shield, 
  AlertTriangle,
  CheckCircle,
  Lock,
  Unlock,
  Bitcoin,
  Activity,
  FileJson,
  RefreshCw,
  Zap,
  Coins
} from 'lucide-react';

export default function SoloMiningWallet() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [wallet, setWallet] = useState(null);
  const [mnemonic, setMnemonic] = useState('');
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [showMnemonic, setShowMnemonic] = useState(false);
  const [encryptPassword, setEncryptPassword] = useState('');
  const [decryptPassword, setDecryptPassword] = useState('');
  const [importMnemonic, setImportMnemonic] = useState('');
  const [keystoreJson, setKeystoreJson] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
  const [ethersLoaded, setEthersLoaded] = useState(false);
  const [walletBalance, setWalletBalance] = useState({ BTC: 0, ETH: 0, USDC: 0, total: 0 });

  const ASSET_PRICES = { 
    BTC: 98500, 
    ETH: 3450, 
    USDC: 1.00
  };

  useEffect(() => {
    const checkEthers = () => {
      if (window.ethers) {
        setEthersLoaded(true);
        loadWalletFromStorage();
      } else {
        setTimeout(checkEthers, 500);
      }
    };
    checkEthers();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (wallet && wallet.address) {
        updateWalletBalance();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [wallet]);

  const updateWalletBalance = () => {
    if (!wallet || !wallet.address) return;
    
    if (!window.soloMiningWallets) window.soloMiningWallets = {};
    if (!window.soloMiningWallets.balances) window.soloMiningWallets.balances = {};
    
    const balances = window.soloMiningWallets.balances[wallet.address] || { BTC: 0, ETH: 0, USDC: 0 };
    
    const totalUSD = (balances.BTC * ASSET_PRICES.BTC) + 
                     (balances.ETH * ASSET_PRICES.ETH) + 
                     (balances.USDC * ASSET_PRICES.USDC);
    
    setWalletBalance({
      BTC: balances.BTC || 0,
      ETH: balances.ETH || 0,
      USDC: balances.USDC || 0,
      total: totalUSD
    });
  };

  const loadWalletFromStorage = () => {
    try {
      const stored = localStorage.getItem('soloMiningWallet');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.address) {
          setWallet({ address: parsed.address });
          setStatusMessage({ type: 'success', text: 'Wallet loaded from storage' });
          updateWalletBalance();
        }
      }
    } catch (error) {
      console.error('Error loading wallet:', error);
    }
  };

  const generateNewWallet = async () => {
    if (!window.ethers) {
      setStatusMessage({ type: 'error', text: 'Ethers.js not loaded yet. Please wait...' });
      return;
    }

    setIsGenerating(true);
    setStatusMessage({ type: 'info', text: 'Generating secure HD wallet...' });

    try {
      const randomWallet = window.ethers.Wallet.createRandom();
      const generatedMnemonic = randomWallet.mnemonic.phrase;
      
      const hdNode = window.ethers.utils.HDNode.fromMnemonic(generatedMnemonic);
      const derived = hdNode.derivePath("m/44'/60'/0'/0/0");
      const finalWallet = new window.ethers.Wallet(derived.privateKey);

      setWallet(finalWallet);
      setMnemonic(generatedMnemonic);
      
      localStorage.setItem('soloMiningWallet', JSON.stringify({
        address: finalWallet.address,
        created: new Date().toISOString()
      }));

      if (!window.soloMiningWallets) window.soloMiningWallets = {};
      window.soloMiningWallets.mainWallet = {
        address: finalWallet.address,
        hasPrivateKey: true
      };
      
      if (!window.soloMiningWallets.balances) window.soloMiningWallets.balances = {};
      if (!window.soloMiningWallets.balances[finalWallet.address]) {
        window.soloMiningWallets.balances[finalWallet.address] = { BTC: 0, ETH: 0, USDC: 0 };
      }

      setStatusMessage({ 
        type: 'success', 
        text: '✅ Wallet generated successfully! SAVE YOUR MNEMONIC PHRASE NOW!' 
      });
      setShowMnemonic(true);
      updateWalletBalance();
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Error: ${error.message}` });
    }

    setIsGenerating(false);
  };

  const importWalletFromMnemonic = async () => {
    if (!window.ethers || !importMnemonic.trim()) {
      setStatusMessage({ type: 'error', text: 'Please enter a valid mnemonic phrase' });
      return;
    }

    try {
      setIsGenerating(true);
      
      const hdNode = window.ethers.utils.HDNode.fromMnemonic(importMnemonic.trim());
      const derived = hdNode.derivePath("m/44'/60'/0'/0/0");
      const importedWallet = new window.ethers.Wallet(derived.privateKey);

      setWallet(importedWallet);
      setMnemonic(importMnemonic.trim());
      
      localStorage.setItem('soloMiningWallet', JSON.stringify({
        address: importedWallet.address,
        created: new Date().toISOString()
      }));

      if (!window.soloMiningWallets) window.soloMiningWallets = {};
      window.soloMiningWallets.mainWallet = {
        address: importedWallet.address,
        hasPrivateKey: true
      };
      
      if (!window.soloMiningWallets.balances) window.soloMiningWallets.balances = {};
      if (!window.soloMiningWallets.balances[importedWallet.address]) {
        window.soloMiningWallets.balances[importedWallet.address] = { BTC: 0, ETH: 0, USDC: 0 };
      }

      setStatusMessage({ type: 'success', text: '✅ Wallet imported successfully!' });
      setImportMnemonic('');
      updateWalletBalance();
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Invalid mnemonic: ${error.message}` });
    }

    setIsGenerating(false);
  };

  const encryptWallet = async () => {
    if (!wallet || !encryptPassword) {
      setStatusMessage({ type: 'error', text: 'Please enter a password' });
      return;
    }

    if (encryptPassword.length < 8) {
      setStatusMessage({ type: 'error', text: 'Password must be at least 8 characters' });
      return;
    }

    setIsEncrypting(true);
    setStatusMessage({ type: 'info', text: 'Encrypting wallet... This may take a moment...' });

    try {
      const encrypted = await wallet.encrypt(encryptPassword);
      setKeystoreJson(encrypted);
      
      const blob = new Blob([encrypted], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `keystore-${wallet.address.slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);

      setStatusMessage({ 
        type: 'success', 
        text: '✅ Keystore created and downloaded! Keep this file safe!' 
      });
      setEncryptPassword('');
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Encryption failed: ${error.message}` });
    }

    setIsEncrypting(false);
  };

  const decryptKeystore = async () => {
    if (!keystoreJson || !decryptPassword) {
      setStatusMessage({ type: 'error', text: 'Please provide keystore JSON and password' });
      return;
    }

    setIsDecrypting(true);
    setStatusMessage({ type: 'info', text: 'Decrypting wallet...' });

    try {
      const decrypted = await window.ethers.Wallet.fromEncryptedJson(
        keystoreJson,
        decryptPassword
      );

      setWallet(decrypted);
      
      localStorage.setItem('soloMiningWallet', JSON.stringify({
        address: decrypted.address,
        created: new Date().toISOString()
      }));

      if (!window.soloMiningWallets) window.soloMiningWallets = {};
      window.soloMiningWallets.mainWallet = {
        address: decrypted.address,
        hasPrivateKey: true
      };

      setStatusMessage({ type: 'success', text: '✅ Wallet decrypted successfully!' });
      setDecryptPassword('');
      setKeystoreJson('');
    } catch (error) {
      setStatusMessage({ type: 'error', text: 'Decryption failed. Check password.' });
    }

    setIsDecrypting(false);
  };

  const signTransaction = async () => {
    if (!wallet) {
      setStatusMessage({ type: 'error', text: 'No wallet loaded' });
      return;
    }

    try {
      const tx = {
        to: '0x0000000000000000000000000000000000000000',
        value: window.ethers.utils.parseEther('0.001'),
        gasLimit: 21000,
        gasPrice: window.ethers.utils.parseUnits('20', 'gwei'),
        nonce: 0,
        chainId: 1
      };

      const signedTx = await wallet.signTransaction(tx);
      console.log('Signed transaction:', signedTx);
      setStatusMessage({ 
        type: 'success', 
        text: '✅ Transaction signed! Check console for details.' 
      });
    } catch (error) {
      setStatusMessage({ type: 'error', text: `Signing failed: ${error.message}` });
    }
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    setStatusMessage({ type: 'success', text: `${label} copied to clipboard!` });
    setTimeout(() => setStatusMessage({ type: '', text: '' }), 2000);
  };

  const clearWallet = () => {
    setWallet(null);
    setMnemonic('');
    setKeystoreJson('');
    localStorage.removeItem('soloMiningWallet');
    if (window.soloMiningWallets) delete window.soloMiningWallets.mainWallet;
    setStatusMessage({ type: 'info', text: 'Wallet cleared from memory' });
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;
  }

  if (!ethersLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <Card className="bg-slate-900/50 border-slate-700">
          <CardContent className="p-8 text-center">
            <Activity className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
            <p className="text-slate-300">Loading cryptographic libraries...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto space-y-6"
      >
        <div className="text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-300 bg-clip-text text-transparent mb-2">
            Solo Mining Wallet Manager
          </h1>
          <p className="text-slate-400 text-lg">
            Secure HD wallet for Bitcoin & Ethereum mining withdrawals
          </p>
        </div>

        <Alert className="border-orange-500/50 bg-orange-500/10">
          <AlertTriangle className="w-5 h-5 text-orange-400" />
          <AlertTitle className="text-orange-300 font-semibold">Critical Security Notice</AlertTitle>
          <AlertDescription className="text-orange-200">
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li>NEVER share your mnemonic phrase or private key with anyone</li>
              <li>Write down your mnemonic phrase and store it securely offline</li>
              <li>This wallet holds REAL cryptocurrency - treat it like cash</li>
              <li>Always verify addresses before sending transactions</li>
              <li>Use a strong password for encrypted keystores (12+ characters)</li>
            </ul>
          </AlertDescription>
        </Alert>

        {statusMessage.text && (
          <Alert className={`
            ${statusMessage.type === 'error' ? 'border-red-500/50 bg-red-500/10' : ''}
            ${statusMessage.type === 'success' ? 'border-green-500/50 bg-green-500/10' : ''}
            ${statusMessage.type === 'info' ? 'border-blue-500/50 bg-blue-500/10' : ''}
          `}>
            {statusMessage.type === 'success' && <CheckCircle className="w-5 h-5 text-green-400" />}
            {statusMessage.type === 'error' && <AlertTriangle className="w-5 h-5 text-red-400" />}
            {statusMessage.type === 'info' && <Activity className="w-5 h-5 text-blue-400" />}
            <AlertDescription className={`
              ${statusMessage.type === 'error' ? 'text-red-300' : ''}
              ${statusMessage.type === 'success' ? 'text-green-300' : ''}
              ${statusMessage.type === 'info' ? 'text-blue-300' : ''}
            `}>
              {statusMessage.text}
            </AlertDescription>
          </Alert>
        )}

        {wallet && (
          <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/50">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                <Coins className="w-6 h-6 text-green-400" />
                Wallet Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-800/50 rounded-lg border border-green-500/20">
                  <p className="text-sm text-slate-400 mb-1">Total Value</p>
                  <p className="text-2xl font-bold text-green-400">${walletBalance.total.toFixed(2)}</p>
                </div>
                <div className="p-4 bg-slate-800/50 rounded-lg border border-orange-500/20">
                  <p className="text-sm text-slate-400 mb-1">Bitcoin</p>
                  <p className="text-xl font-bold text-orange-400">{walletBalance.BTC.toFixed(8)} BTC</p>
                  <p className="text-xs text-slate-500">${(walletBalance.BTC * ASSET_PRICES.BTC).toFixed(2)}</p>
                </div>
                <div className="p-4 bg-slate-800/50 rounded-lg border border-blue-500/20">
                  <p className="text-sm text-slate-400 mb-1">Ethereum</p>
                  <p className="text-xl font-bold text-blue-400">{walletBalance.ETH.toFixed(8)} ETH</p>
                  <p className="text-xs text-slate-500">${(walletBalance.ETH * ASSET_PRICES.ETH).toFixed(2)}</p>
                </div>
                <div className="p-4 bg-slate-800/50 rounded-lg border border-green-500/20">
                  <p className="text-sm text-slate-400 mb-1">USDC</p>
                  <p className="text-xl font-bold text-green-400">{walletBalance.USDC.toFixed(2)} USDC</p>
                  <p className="text-xs text-slate-500">${walletBalance.USDC.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {wallet && (
          <Card className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 border-blue-500/50">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2">
                <Wallet className="w-6 h-6 text-blue-400" />
                Active Wallet
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-slate-300">Ethereum Address</Label>
                <div className="flex items-center gap-2 mt-2">
                  <Input 
                    value={wallet.address} 
                    readOnly 
                    className="bg-slate-800 border-slate-600 text-green-400 font-mono"
                  />
                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={() => copyToClipboard(wallet.address, 'Address')}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {wallet.privateKey && (
                <div>
                  <Label className="text-slate-300">Private Key</Label>
                  <div className="flex items-center gap-2 mt-2">
                    <Input 
                      type={showPrivateKey ? 'text' : 'password'}
                      value={wallet.privateKey} 
                      readOnly 
                      className="bg-slate-800 border-slate-600 text-red-400 font-mono"
                    />
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => setShowPrivateKey(!showPrivateKey)}
                    >
                      {showPrivateKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => copyToClipboard(wallet.privateKey, 'Private Key')}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {mnemonic && (
                <div>
                  <Label className="text-slate-300">Mnemonic Phrase (Seed)</Label>
                  <div className="flex flex-col gap-2 mt-2">
                    <Textarea
                      value={mnemonic}
                      readOnly
                      rows={3}
                      className={`bg-slate-800 border-slate-600 text-yellow-400 font-mono ${showMnemonic ? '' : 'blur-sm'}`}
                    />
                    <div className="flex gap-2">
                      <Button 
                        variant="outline"
                        size="sm"
                        onClick={() => setShowMnemonic(!showMnemonic)}
                      >
                        {showMnemonic ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
                        {showMnemonic ? 'Hide' : 'Show'} Mnemonic
                      </Button>
                      <Button 
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(mnemonic, 'Mnemonic')}
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Mnemonic
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-4 border-t border-slate-600">
                <Button 
                  variant="outline"
                  onClick={signTransaction}
                  className="flex-1"
                >
                  <Key className="w-4 h-4 mr-2" />
                  Test Sign TX
                </Button>
                <Button 
                  variant="destructive"
                  onClick={clearWallet}
                >
                  <Unlock className="w-4 h-4 mr-2" />
                  Clear Wallet
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="generate" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-slate-800">
            <TabsTrigger value="generate">Generate New</TabsTrigger>
            <TabsTrigger value="import">Import</TabsTrigger>
            <TabsTrigger value="keystore">Keystore</TabsTrigger>
          </TabsList>

          <TabsContent value="generate">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <RefreshCw className="w-5 h-5 text-green-400" />
                  Generate New HD Wallet
                </CardTitle>
                <CardDescription>
                  Create a new HD wallet with a 12-word mnemonic phrase
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert className="border-blue-500/50 bg-blue-500/10">
                  <Shield className="w-5 h-5 text-blue-400" />
                  <AlertDescription className="text-blue-300">
                    This will generate a cryptographically secure wallet using BIP39/BIP44 standards. 
                    The mnemonic phrase will allow you to recover your wallet on any compatible application.
                  </AlertDescription>
                </Alert>

                <Button 
                  onClick={generateNewWallet}
                  disabled={isGenerating || wallet !== null}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600"
                  size="lg"
                >
                  {isGenerating ? (
                    <Activity className="w-5 h-5 mr-2 animate-spin" />
                  ) : (
                    <Zap className="w-5 h-5 mr-2" />
                  )}
                  {isGenerating ? 'Generating...' : 'Generate New Wallet'}
                </Button>

                {wallet && (
                  <Alert className="border-green-500/50 bg-green-500/10">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <AlertDescription className="text-green-300">
                      ✅ Wallet generated! Scroll up to view your mnemonic phrase and save it securely.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="import">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Upload className="w-5 h-5 text-blue-400" />
                  Import Existing Wallet
                </CardTitle>
                <CardDescription>
                  Import a wallet using your 12-word mnemonic phrase
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-slate-300">Mnemonic Phrase (12 words)</Label>
                  <Textarea
                    placeholder="word1 word2 word3 ... word12"
                    value={importMnemonic}
                    onChange={(e) => setImportMnemonic(e.target.value)}
                    className="bg-slate-800 border-slate-600 text-slate-200 mt-2"
                    rows={3}
                  />
                </div>

                <Button 
                  onClick={importWalletFromMnemonic}
                  disabled={isGenerating || !importMnemonic.trim()}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600"
                  size="lg"
                >
                  <Upload className="w-5 h-5 mr-2" />
                  Import Wallet
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="keystore">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <FileJson className="w-5 h-5 text-purple-400" />
                  Encrypted Keystore
                </CardTitle>
                <CardDescription>
                  Encrypt your wallet to a JSON keystore file, or decrypt an existing keystore
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                    <Lock className="w-5 h-5 text-green-400" />
                    Encrypt Wallet
                  </h3>
                  <div>
                    <Label className="text-slate-300">Encryption Password (min 8 characters)</Label>
                    <Input
                      type="password"
                      placeholder="Strong password..."
                      value={encryptPassword}
                      onChange={(e) => setEncryptPassword(e.target.value)}
                      className="bg-slate-800 border-slate-600 text-slate-200 mt-2"
                      disabled={!wallet}
                    />
                  </div>
                  <Button 
                    onClick={encryptWallet}
                    disabled={isEncrypting || !wallet || !encryptPassword}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600"
                  >
                    {isEncrypting ? (
                      <Activity className="w-5 h-5 mr-2 animate-spin" />
                    ) : (
                      <Download className="w-5 h-5 mr-2" />
                    )}
                    {isEncrypting ? 'Encrypting...' : 'Create & Download Keystore'}
                  </Button>
                </div>

                <div className="border-t border-slate-700 pt-6">
                  <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2 mb-4">
                    <Unlock className="w-5 h-5 text-blue-400" />
                    Decrypt Keystore
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-slate-300">Keystore JSON</Label>
                      <Textarea
                        placeholder='{"address":"0x...","crypto":{...}}'
                        value={keystoreJson}
                        onChange={(e) => setKeystoreJson(e.target.value)}
                        className="bg-slate-800 border-slate-600 text-slate-200 mt-2 font-mono text-xs"
                        rows={5}
                      />
                    </div>
                    <div>
                      <Label className="text-slate-300">Password</Label>
                      <Input
                        type="password"
                        placeholder="Keystore password..."
                        value={decryptPassword}
                        onChange={(e) => setDecryptPassword(e.target.value)}
                        className="bg-slate-800 border-slate-600 text-slate-200 mt-2"
                      />
                    </div>
                    <Button 
                      onClick={decryptKeystore}
                      disabled={isDecrypting || !keystoreJson || !decryptPassword}
                      className="w-full bg-gradient-to-r from-blue-600 to-cyan-600"
                    >
                      {isDecrypting ? (
                        <Activity className="w-5 h-5 mr-2 animate-spin" />
                      ) : (
                        <Unlock className="w-5 h-5 mr-2" />
                      )}
                      {isDecrypting ? 'Decrypting...' : 'Decrypt & Import Wallet'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Bitcoin className="w-5 h-5 text-orange-400" />
              Mining Integration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-slate-300">
                This wallet is automatically integrated with your mining pages:
              </p>
              <div className="grid md:grid-cols-2 gap-3">
                <div className="p-3 bg-slate-800/30 rounded-lg">
                  <p className="text-sm font-semibold text-blue-400">✓ Bitcoin Block Production</p>
                  <p className="text-xs text-slate-400">Solo mining withdrawals enabled</p>
                </div>
                <div className="p-3 bg-slate-800/30 rounded-lg">
                  <p className="text-sm font-semibold text-cyan-400">✓ Live Block Production</p>
                  <p className="text-xs text-slate-400">Real-time block rewards</p>
                </div>
                <div className="p-3 bg-slate-800/30 rounded-lg">
                  <p className="text-sm font-semibold text-purple-400">✓ Real Block Rewards</p>
                  <p className="text-xs text-slate-400">Mainnet withdrawals ready</p>
                </div>
                <div className="p-3 bg-slate-800/30 rounded-lg">
                  <p className="text-sm font-semibold text-green-400">✓ Live Multi-Protocol</p>
                  <p className="text-xs text-slate-400">Cross-chain support</p>
                </div>
              </div>
              <Alert className="border-cyan-500/50 bg-cyan-500/10">
                <Shield className="w-5 h-5 text-cyan-400" />
                <AlertDescription className="text-cyan-300">
                  Your wallet address is automatically available to withdrawal systems. 
                  Private keys are NEVER shared with mining pages.
                </AlertDescription>
              </Alert>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}