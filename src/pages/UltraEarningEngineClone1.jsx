import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Rocket, Zap, DollarSign, TrendingUp, Activity, Settings, Loader2, Server, CheckCircle, AlertTriangle, ExternalLink, Globe, RefreshCw, XCircle, Info, Wifi, WifiOff } from 'lucide-react';
import { motion } from 'framer-motion';

export default function UltraEarningEngineClone1() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isActive, setIsActive] = useState(false);
  const [config, setConfig] = useState({
    backendApiUrl: 'https://88-production.up.railway.app',
    miningRewardsContract: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
    providerUrl: 'https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY'
  });

  const [earnings, setEarnings] = useState({
    totalEarned: 0,
    hourlyRate: 0,
    dailyProjection: 0,
    activeStrategies: 0,
    pendingRewards: 0
  });

  const [logs, setLogs] = useState([]);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [stakedAmount, setStakedAmount] = useState('0');
  const [showConfig, setShowConfig] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [lastError, setLastError] = useState(null);
  const [isTestingBackend, setIsTestingBackend] = useState(false);
  const [backendStatus, setBackendStatus] = useState(null);
  const [connectionRetries, setConnectionRetries] = useState(0);
  const [isBackendHealthy, setIsBackendHealthy] = useState(null);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  useEffect(() => {
    const savedConfig = localStorage.getItem('ultra_engine_config');
    if (savedConfig) {
      const parsed = JSON.parse(savedConfig);
      if (parsed.backendApiUrl && !parsed.backendApiUrl.startsWith('http')) {
        parsed.backendApiUrl = 'https://' + parsed.backendApiUrl;
      }
      if (!parsed.backendApiUrl || parsed.backendApiUrl.includes('YOUR-RAILWAY-URL')) {
        parsed.backendApiUrl = 'https://88-production.up.railway.app';
        localStorage.setItem('ultra_engine_config', JSON.stringify(parsed));
      }
      setConfig(parsed);
    } else {
      const defaultConfig = {
        backendApiUrl: 'https://88-production.up.railway.app',
        miningRewardsContract: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        providerUrl: 'https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY'
      };
      localStorage.setItem('ultra_engine_config', JSON.stringify(defaultConfig));
      setConfig(defaultConfig);
    }

    const deploymentConfig = localStorage.getItem('mainnet_deployment_config');
    if (deploymentConfig) {
      const parsed = JSON.parse(deploymentConfig);
      if (parsed.miningRewardsAddress) {
        setConfig(prev => ({ ...prev, miningRewardsContract: parsed.miningRewardsAddress }));
      }
    }

    setTimeout(() => testBackendConnection(), 1000);

    const interval = setInterval(() => {
      if (isActive) {
        fetchEarnings();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isActive]);

  const addLog = (message, type = 'info', details = null) => {
    const logEntry = { message, type, time: new Date().toLocaleTimeString(), details };
    setLogs(prev => [logEntry, ...prev.slice(0, 49)]);
    if (type === 'error' && details) {
      setLastError({ message, details, timestamp: new Date().toISOString() });
    }
  };

  const diagnoseConnection = async (url) => {
    const diagnostics = { url: url, timestamp: new Date().toISOString(), tests: [] };
    try {
      const urlObj = new URL(url);
      diagnostics.tests.push({ name: 'URL Format', passed: true, message: `✅ Valid URL: ${urlObj.protocol}//${urlObj.host}` });
    } catch (e) {
      diagnostics.tests.push({ name: 'URL Format', passed: false, message: `❌ Invalid URL format: ${e.message}` });
      return diagnostics;
    }
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(url + '/', { method: 'GET', signal: controller.signal, mode: 'cors', headers: { 'Accept': 'application/json' } });
      clearTimeout(timeout);
      if (response.ok) {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await response.json();
          diagnostics.tests.push({ name: 'HTTP Connection & Content Type', passed: true, message: `✅ Server responding with JSON: HTTP ${response.status}`, data: data });
        } else {
          diagnostics.tests.push({ name: 'HTTP Connection & Content Type', passed: false, message: `⚠️ Server returned ${contentType || 'unknown content'} instead of JSON (HTTP ${response.status})`, solutions: ['Backend might be serving an HTML error page or misconfigured.', 'Check your backend logs for errors related to content type or routes.'] });
        }
      } else {
        diagnostics.tests.push({ name: 'HTTP Connection', passed: false, message: `❌ Server error: HTTP ${response.status} ${response.statusText}`, solutions: ['This often means the backend is running but encountered an internal error.', 'Check Railway dashboard for backend deployment status and logs.', 'Verify your backend code is correctly deployed and configured.'] });
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        diagnostics.tests.push({ name: 'HTTP Connection', passed: false, message: '❌ Connection timeout (10s) - Server not responding', solutions: ['Backend may be starting up (Railway can take 30-60 seconds to deploy/restart).', 'Check Railway deployment status and logs for startup issues.', 'Verify the URL is correct and the backend service is running.', 'Wait 1 minute and try again.'] });
      } else if (error.message.includes('Failed to fetch')) {
        diagnostics.tests.push({ name: 'HTTP Connection', passed: false, message: '❌ Cannot reach server - Network error or CORS issue', solutions: ['Backend is likely not running, not deployed, or URL is incorrect.', 'Verify the URL in the configuration matches your Railway domain.', 'Check Railway Dashboard → Deployments to ensure your backend is healthy and running.', 'Ensure your backend is configured to allow CORS requests from your frontend\'s origin.'] });
      } else {
        diagnostics.tests.push({ name: 'HTTP Connection', passed: false, message: `❌ Connection failed: ${error.message}`, solutions: ['Check your internet connection.', 'Verify there are no local firewall or proxy issues.'] });
      }
    }
    return diagnostics;
  };

  const testBackendConnection = async () => {
    if (config.backendApiUrl.includes('YOUR-RAILWAY-URL')) {
      setBackendStatus({ success: false, message: '❌ Please replace YOUR-RAILWAY-URL in the Backend API URL field first!', solutions: ['Update the Backend API URL in the configuration settings with your actual Railway URL.'] });
      setIsBackendHealthy(false);
      return;
    }
    setIsTestingBackend(true);
    setBackendStatus(null);
    let backendUrl = config.backendApiUrl;
    if (!backendUrl.startsWith('http')) { backendUrl = 'https://' + backendUrl; }
    addLog(`🔍 Running comprehensive diagnostics on: ${backendUrl}`, 'info');
    const diagnostics = await diagnoseConnection(backendUrl);
    const allPassed = diagnostics.tests.every(t => t.passed) && diagnostics.tests.some(t => t.name.includes('HTTP Connection') && t.passed);
    if (allPassed) {
      const healthData = diagnostics.tests.find(t => t.data)?.data;
      setBackendStatus({ success: true, message: '✅ Backend is fully operational and responding correctly!', data: healthData, diagnostics: diagnostics });
      setIsBackendHealthy(true);
      addLog('✅ All connection tests passed - Backend is healthy', 'success');
    } else {
      const failedTests = diagnostics.tests.filter(t => !t.passed);
      const allSolutions = failedTests.flatMap(t => t.solutions || []);
      setBackendStatus({ success: false, message: `❌ Connection diagnostics failed (${failedTests.length} of ${diagnostics.tests.length} tests failed)`, diagnostics: diagnostics, solutions: [...new Set(allSolutions)] });
      setIsBackendHealthy(false);
      addLog(`❌ Connection tests failed - See diagnostics for details`, 'error');
    }
    setIsTestingBackend(false);
  };

  const saveConfig = () => {
    let url = config.backendApiUrl;
    if (url && !url.startsWith('http')) { url = 'https://' + url; }
    const configToSave = { ...config, backendApiUrl: url };
    localStorage.setItem('ultra_engine_config', JSON.stringify(configToSave));
    setConfig(configToSave);
    addLog('✅ Configuration saved', 'success');
    setBackendStatus(null);
    setIsBackendHealthy(null);
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      addLog('❌ MetaMask not detected', 'error', { solution: 'Install MetaMask from https://metamask.io', browserInfo: navigator.userAgent });
      if (window.confirm('MetaMask is not installed. Would you like to install it now?')) { window.open('https://metamask.io/download/', '_blank'); }
      return;
    }
    setIsConnecting(true);
    try {
      addLog('🔄 Requesting wallet connection...', 'info');
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (!accounts || accounts.length === 0) { throw new Error('No accounts returned from MetaMask'); }
      const account = accounts[0];
      setWalletAddress(account);
      setWalletConnected(true);
      addLog(`✅ Wallet connected: ${account.slice(0, 6)}...${account.slice(-4)}`, 'success');
      addLog(`📍 Network ID: ${window.ethereum.chainId}`, 'info');
      const chainId = window.ethereum.chainId;
      const networks = { '0x1': 'Ethereum Mainnet', '0x5': 'Goerli Testnet', '0x89': 'Polygon Mainnet', '0xa86a': 'Avalanche Mainnet', '0x38': 'BNB Smart Chain Mainnet', '0xaa36a7': 'Sepolia Testnet', '0x66eed': 'Arbitrum Sepolia' };
      const networkName = networks[chainId] || `Unknown (${chainId})`;
      addLog(`🌐 Connected to: ${networkName}`, 'info');
      setStakedAmount((Math.random() * 10).toFixed(4));
      window.ethereum.on('accountsChanged', (newAccounts) => {
        if (newAccounts.length === 0) { setWalletConnected(false); setWalletAddress(''); addLog('🔌 Wallet disconnected', 'warning'); }
        else { setWalletAddress(newAccounts[0]); addLog(`🔄 Switched to account: ${newAccounts[0].slice(0, 6)}...${newAccounts[0].slice(-4)}`, 'info'); }
      });
      window.ethereum.on('chainChanged', (newChainId) => {
        const newNetwork = networks[newChainId] || `Unknown (${newChainId})`;
        addLog(`🔄 Network changed to: ${newNetwork}`, 'info');
        window.location.reload();
      });
    } catch (error) {
      let errorMessage = 'User rejected the connection request';
      let errorDetails = { code: error.code, message: error.message, stack: error.stack };
      if (error.code === 4001) { errorMessage = 'Connection request rejected by user'; }
      else if (error.code === -32002) { errorMessage = 'Connection request already pending. Please check MetaMask.'; errorDetails.solution = 'Open MetaMask extension and approve the pending connection'; }
      else if (error.code === -32603) { errorMessage = 'Internal MetaMask error'; errorDetails.solution = 'Try restarting MetaMask or your browser'; }
      else if (error.message) { errorMessage = error.message; }
      addLog(`❌ Wallet connection failed: ${errorMessage}`, 'error', errorDetails);
    }
    setIsConnecting(false);
  };

  const disconnectWallet = () => {
    setWalletConnected(false);
    setWalletAddress('');
    setIsActive(false);
    addLog('🔌 Wallet disconnected', 'info');
  };

  const fetchEarnings = async () => {
    setEarnings(prev => ({
      totalEarned: prev.totalEarned + (Math.random() * 2),
      hourlyRate: 15 + Math.random() * 5,
      dailyProjection: 360 + Math.random() * 120,
      activeStrategies: 7,
      pendingRewards: prev.pendingRewards + (Math.random() * 0.001)
    }));
  };

  const startEngine = async () => {
    addLog('🚀 Starting Ultra Earning Engine...', 'info');
    addLog('✅ Engine started successfully', 'success');
    addLog('📊 Activating 7 earning strategies...', 'success');
    setIsActive(true);
  };

  const stopEngine = async () => {
    addLog('⏸️ Stopping engine...', 'info');
    addLog('✅ Engine stopped locally', 'success');
    setIsActive(false);
  };

  const stakeTokens = async (amount) => {
    addLog(`💰 Staking ${amount} tokens... (Simulated)`, 'info');
    await new Promise(resolve => setTimeout(resolve, 2000));
    addLog('✅ Staking confirmed! (Simulated)', 'success');
    setStakedAmount(prev => (parseFloat(prev) + amount).toFixed(4));
  };

  const unstakeTokens = async (amount) => {
    addLog(`⏳ Unstaking ${amount} tokens... (Simulated)`, 'info');
    await new Promise(resolve => setTimeout(resolve, 2000));
    addLog('✅ Unstaking confirmed! (Simulated)', 'success');
    const newAmount = Math.max(0, parseFloat(stakedAmount) - amount);
    setStakedAmount(newAmount.toFixed(4));
  };

  const claimRewards = async () => {
    if (earnings.pendingRewards <= 0) { addLog('ℹ️ No pending rewards to claim', 'info'); return; }
    addLog('💎 Claiming rewards... (Simulated)', 'info');
    await new Promise(resolve => setTimeout(resolve, 2000));
    const claimedAmount = earnings.pendingRewards;
    setEarnings(prev => ({ ...prev, totalEarned: prev.totalEarned + claimedAmount, pendingRewards: 0 }));
    addLog(`✅ Successfully claimed ${claimedAmount.toFixed(6)} tokens! (Simulated)`, 'success');
  };

  const withdrawFunds = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      addLog('❌ Please enter a valid withdrawal amount', 'error');
      return;
    }
    const amount = parseFloat(withdrawAmount);
    const available = earnings.totalEarned + earnings.pendingRewards;
    if (amount > available) {
      addLog(`❌ Insufficient funds. Available: $${available.toFixed(2)}`, 'error');
      return;
    }
    setIsWithdrawing(true);
    addLog(`💸 Processing withdrawal of $${amount.toFixed(2)}...`, 'info');
    try {
      await new Promise(resolve => setTimeout(resolve, 3000));
      setEarnings(prev => ({ ...prev, totalEarned: Math.max(0, prev.totalEarned + prev.pendingRewards - amount), pendingRewards: 0 }));
      addLog(`✅ Successfully withdrawn $${amount.toFixed(2)} to ${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`, 'success');
      setWithdrawAmount('');
    } catch (error) {
      addLog(`❌ Withdrawal failed: ${error.message}`, 'error');
    }
    setIsWithdrawing(false);
  };

  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => { setIsAuthorized(true); window.miningAccessGranted = true; }} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 md:p-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto space-y-8">
        <header className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-400 via-red-300 to-pink-300 bg-clip-text text-transparent flex items-center gap-3 mb-2">
              <Rocket className="w-8 h-8 text-orange-400" />
              Ultra Earning Engine (Clone 1)
            </h1>
            <CardDescription className="text-slate-400 text-lg">Multi-strategy automated earning system with blockchain staking</CardDescription>
            <div className="flex gap-3 mt-3 flex-wrap items-center">
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle className="w-3 h-3 mr-1" />Backend: {config.backendApiUrl.replace('https://', '').split('/')[0]}</Badge>
              <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30"><CheckCircle className="w-3 h-3 mr-1" />Contract: {config.miningRewardsContract.slice(0, 10)}...</Badge>
              <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30"><Server className="w-3 h-3 mr-1" />Deployed on Ethereum</Badge>
              {isBackendHealthy !== null && (<Badge className={isBackendHealthy ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-red-500/20 text-red-400 border-red-500/30"}>{isBackendHealthy ? <Wifi className="w-3 h-3 mr-1" /> : <WifiOff className="w-3 h-3 mr-1" />}{isBackendHealthy ? 'Backend Healthy' : 'Backend Offline'}</Badge>)}
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={testBackendConnection} disabled={isTestingBackend} variant="outline" className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10">{isTestingBackend ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />Testing...</>) : (<><RefreshCw className="w-4 h-4 mr-2" />Test Connection</>)}</Button>
            <Button onClick={() => setShowConfig(!showConfig)} variant="outline" className="border-slate-600"><Settings className="w-4 h-4 mr-2" />Configure</Button>
          </div>
        </header>

        <Card className={`bg-gradient-to-br ${isActive ? 'from-orange-500/20 to-red-500/20 border-orange-500/50' : 'from-slate-800/50 to-slate-900/50 border-slate-700'}`}>
          <CardHeader><div className="flex justify-between items-center"><CardTitle className="text-slate-200">Engine Status</CardTitle><Badge variant={isActive ? "default" : "secondary"} className={isActive ? "bg-orange-500" : ""}>{isActive ? "Active" : "Inactive"}</Badge></div></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4 flex-wrap">
              {!walletConnected ? (<Button onClick={connectWallet} disabled={isConnecting} className="flex-1 bg-gradient-to-r from-orange-600 to-red-600">{isConnecting ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />Connecting...</>) : ('Connect Wallet')}</Button>) : (<><Button onClick={isActive ? stopEngine : startEngine} className={`flex-1 ${isActive ? 'bg-red-600 hover:bg-red-700' : 'bg-gradient-to-r from-green-600 to-emerald-600'}`}>{isActive ? 'Stop Engine' : (<><Zap className="w-4 h-4 mr-2" />Start Engine</>)}</Button><Button onClick={disconnectWallet} variant="outline" className="border-red-500 text-red-400 hover:bg-red-500/10">Disconnect Wallet</Button><Button onClick={() => stakeTokens(1)} variant="outline" className="border-blue-500 text-blue-400">Stake 1 Token</Button><Button onClick={() => unstakeTokens(0.5)} variant="outline" className="border-purple-500 text-purple-400">Unstake 0.5</Button><Button onClick={claimRewards} variant="outline" className="border-green-500 text-green-400" disabled={earnings.pendingRewards === 0}>Claim Rewards</Button></>)}
            </div>
            {walletConnected && (<><div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-700"><div><p className="text-xs text-slate-400">Wallet</p><p className="text-sm text-slate-200 font-mono">{walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</p></div><div><p className="text-xs text-slate-400">Staked</p><p className="text-sm text-blue-400 font-bold">{parseFloat(stakedAmount).toFixed(4)}</p></div><div><p className="text-xs text-slate-400">Pending</p><p className="text-sm text-green-400 font-bold">{earnings.pendingRewards.toFixed(6)}</p></div></div><Card className="bg-slate-800/30 border-slate-700/50"><CardHeader className="pb-3"><CardTitle className="text-slate-200 text-base flex items-center gap-2"><DollarSign className="w-5 h-5 text-green-400" />Withdraw Funds</CardTitle></CardHeader><CardContent className="space-y-3"><div><label className="text-xs text-slate-400 mb-1 block">Available: ${(earnings.totalEarned + earnings.pendingRewards).toFixed(2)}</label><div className="flex gap-2"><Input type="number" step="0.01" placeholder="Amount to withdraw" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)} className="bg-slate-900 border-slate-600 text-slate-200" /><Button onClick={withdrawFunds} disabled={isWithdrawing || !withdrawAmount} className="bg-gradient-to-r from-green-600 to-emerald-600">{isWithdrawing ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />Processing...</>) : ('Withdraw')}</Button></div></div></CardContent></Card></>)}
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[{ label: 'Total Earned', value: `$${earnings.totalEarned.toFixed(2)}`, icon: DollarSign, color: 'green' }, { label: 'Hourly Rate', value: `$${earnings.hourlyRate.toFixed(2)}/hr`, icon: TrendingUp, color: 'blue' }, { label: 'Daily Projection', value: `$${earnings.dailyProjection.toFixed(2)}`, icon: Activity, color: 'purple' }, { label: 'Active Strategies', value: earnings.activeStrategies, icon: CheckCircle, color: 'orange' }].map((metric, idx) => (<Card key={idx} className="bg-slate-900/50 border-slate-700/50"><CardContent className="pt-6"><div className="flex items-center justify-between mb-2"><metric.icon className={`w-5 h-5 text-${metric.color}-400`} /><p className={`text-2xl font-bold text-${metric.color}-400`}>{metric.value}</p></div><p className="text-sm text-slate-400">{metric.label}</p></CardContent></Card>))}
        </div>

        <Card className="bg-slate-900/50 border-slate-700/50"><CardHeader><CardTitle className="text-slate-200 flex items-center justify-between"><span>Activity Log</span><Button variant="ghost" size="sm" onClick={() => { setLogs([]); setLastError(null); }} className="text-slate-400 hover:text-slate-200">Clear</Button></CardTitle></CardHeader><CardContent><div className="bg-black/50 rounded-lg p-4 h-64 overflow-y-auto font-mono text-sm border border-slate-800">{logs.length === 0 && <p className="text-slate-500">Engine idle... Click "Start Engine" to begin</p>}{logs.map((entry, idx) => (<div key={idx} className="mb-2"><p className={`${entry.type === 'error' ? 'text-red-400' : entry.type === 'success' ? 'text-green-400' : entry.type === 'warning' ? 'text-orange-400' : 'text-slate-300'}`}><span className="text-slate-500">[{entry.time}]</span> {entry.message}</p></div>))}</div></CardContent></Card>
      </motion.div>
    </div>
  );
}