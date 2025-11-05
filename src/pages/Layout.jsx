

import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Code, Zap, Brain, Rocket, Settings, FileText, PieChart, RadioTower, DollarSign, Bot, Megaphone, Landmark, Pickaxe, Cpu, TrendingDown, ChevronsUp, CreditCard, Shield, Coins, Droplets, Tractor, Gift, Wallet, Gem, Bitcoin, Handshake, Server, Layers, BarChart2, ArrowRightLeft, Crown, Copy, CheckCircle, FileJson, Sigma, Target, Eye, Edit3, Calculator, Trophy, Vault, GraduationCap, Lock, Terminal, Flame, Award, Users, Book, Radio, Blocks, BarChart3, Vote, Database } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

const navigationItems = [
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: Zap,
  },
  {
    title: "🚀 HYPER ULTRA ENGINE (2X EFFICIENCY)",
    url: createPageUrl("HyperUltraEarningEngine"),
    icon: Rocket,
  },
  {
    title: "⛏️ BITCOIN EARNING ENGINE (REAL BTC)",
    url: createPageUrl("BitcoinEarningEngine"),
    icon: Bitcoin,
  },
  {
    title: "🧠 AI UNIFIED CRYPTO HUB (12 STRATEGIES)",
    url: createPageUrl("AIUnifiedCryptoHub"),
    icon: Brain,
  },
  {
    title: "₿ BITCOIN ULTRA EARNING (NO DEPOSIT)",
    url: createPageUrl("BitcoinUltraEarning"),
    icon: Bitcoin,
  },
  {
    title: "👑 TRILLION DOLLAR ENGINE (2500% APY)",
    url: createPageUrl("TrillionDollarEngine"),
    icon: Crown,
  },
  {
    title: "💰 MILLION DOLLAR ENGINE ($1M/YEAR)",
    url: createPageUrl("MillionDollarEarningEngine"),
    icon: Crown,
  },
  {
    title: "⚡ HYPER EARNING CONTRACT (2X SPEED)",
    url: createPageUrl("HyperEarningContract"),
    icon: Flame,
  },
  {
    title: "🚀 HYPER EARNING BACKEND (2X DEPLOY)",
    url: createPageUrl("HyperEarningBackend"),
    icon: Rocket,
  },
  {
    title: "🔥 Ultra Earning Engine",
    url: createPageUrl("UltraEarningEngine"),
    icon: Flame,
  },
  {
    title: "💎 PRODUCTION DEPLOYMENT HUB ($50K+)",
    url: createPageUrl("ProductionDeploymentHub"),
    icon: Server,
  },
  {
    title: "🔥 REAL SYSTEM SETUP (PRODUCTION)",
    url: createPageUrl("RealSystemSetup"),
    icon: Server,
  },
  {
    title: "📝 PRODUCTION CODE VIEWER (FULL SOURCE)",
    url: createPageUrl("ProductionCodeViewer"),
    icon: FileText,
  },
  {
    title: "💻 BACKEND INTEGRATION GUIDE (CODE)",
    url: createPageUrl("BackendIntegrationGuide"),
    icon: Terminal,
  },
  {
    title: "🚀 SMART CONTRACT DEPLOYMENT",
    url: createPageUrl("SmartContractDeployment"),
    icon: Rocket,
  },
  {
    title: "💎 RESERVE MANAGEMENT (YOUR FUNDS)",
    url: createPageUrl("ReserveManagement"),
    icon: Database,
  },
  {
    title: "⛏️ REAL BITCOIN MINING (MAINNET)",
    url: createPageUrl("RealBitcoinMining"),
    icon: Bitcoin,
  },
  {
    title: "💼 Solo Mining Wallet (HD WALLET)",
    url: createPageUrl("SoloMiningWallet"),
    icon: Wallet,
  },
  {
    title: "🦊 MetaMask Wallet (CONNECTED)",
    url: createPageUrl("MetaMaskWallet"),
    icon: Wallet,
  },
  {
    title: "🚀 PRODUCTION SETUP GUIDE",
    url: createPageUrl("ProductionReadyGuide"),
    icon: Rocket,
  },
  {
    title: "₿ Bitcoin Block Production (ALL 8 LIVE)",
    url: createPageUrl("BitcoinBlockProduction"),
    icon: Bitcoin,
  },
  {
    title: "📦 Live Block Production (ALL 8 LIVE BLOCKS)",
    url: createPageUrl("LiveBlockProductionEarning"),
    icon: Blocks,
  },
  {
    title: "🔷 Real Block Rewards (8 LIVE Mainnet)",
    url: createPageUrl("RealBlockRewards"),
    icon: Database,
  },
  {
    title: "📡 Live Multi-Protocol (ALL 8 LIVE)",
    url: createPageUrl("LiveMultiProtocolEarning"),
    icon: Radio,
  },
  {
    title: "💰 Real Staking Earning (6 LIVE)",
    url: createPageUrl("RealStakingEarning"),
    icon: Coins,
  },
  {
    title: "💧 Real Liquidity Mining (6 LIVE)",
    url: createPageUrl("RealLiquidityMining"),
    icon: Droplets,
  },
  {
    title: "📊 Real Yield Aggregator (8 LIVE)",
    url: createPageUrl("RealYieldAggregator"),
    icon: BarChart3,
  },
  {
    title: "⚡ Real MEV & Arbitrage (8 LIVE)",
    url: createPageUrl("RealMEVArbitrage"),
    icon: Rocket,
  },
  {
    title: "🏆 Real Governance Rewards (8 LIVE)",
    url: createPageUrl("RealGovernanceRewards"),
    icon: Trophy,
  },
  {
    title: "⚡ Advanced Multi-Protocol Earning",
    url: createPageUrl("AdvancedMultiProtocolEarning"),
    icon: Rocket,
  },
  {
    title: "🚀 Hybrid Earning Ecosystem (REAL AAVE)",
    url: createPageUrl("HybridEarningEcosystem"),
    icon: Rocket,
  },
  {
    title: "📖 Blockchain Deployment Guide",
    url: createPageUrl("BlockchainDeploymentGuide"),
    icon: Book,
  },
  {
    title: "⚡ Real Blockchain Integration",
    url: createPageUrl("RealBlockchainIntegration"),
    icon: Zap,
  },
  {
    title: "🚀 Ultimate Earning Ecosystem",
    url: createPageUrl("UltimateEarningEcosystem"),
    icon: Rocket,
  },
  {
    title: "🌐 Blockchain Earning Engine",
    url: createPageUrl("BlockchainEarningEngine"),
    icon: Rocket,
  },
  {
    title: "💎 AI Dividend Hedge Fund",
    url: createPageUrl("DividendHedgeFund"),
    icon: Award,
  },
  {
    title: "💰 Affordable Hedge Fund",
    url: createPageUrl("AffordableHedgeFund"),
    icon: Users,
  },
  {
    title: "💰 Real Crypto Setup",
    url: createPageUrl("RealCryptoSetup"),
    icon: DollarSign,
  },
  {
    title: "📋 Contract Dashboard",
    url: createPageUrl("ContractDashboard"),
    icon: FileText,
  },
  {
    title: "📝 Smart Contract Codes",
    url: createPageUrl("SmartContractCodes"),
    icon: Code,
  },
  // The original "Smart Contract Deployment" item was here and is now moved and retitled to the top
  {
    title: "⚙️ Blockchain Setup",
    url: createPageUrl("BlockchainSetup"),
    icon: Settings,
  },
  {
    title: "🤖 AI Trading Bot",
    url: createPageUrl("AITradingBot"),
    icon: Bot,
  },
  // Removed from here as per outline and moved higher: { title: "🔥 Ultra Earning Engine", url: createPageUrl("UltraEarningEngine"), icon: Flame, },
  {
    title: "AI Crypto Code Generator",
    url: createPageUrl("AICryptoCodeGenerator"),
    icon: Terminal,
  },
  {
    title: "Secure Blockchain Mining",
    url: createPageUrl("SecureBlockchainMining"),
    icon: Shield,
  },
  {
    title: "Crypto Vault System",
    url: createPageUrl("VaultSystem"),
    icon: Lock,
  },
  {
    title: "On-Chain Vault & Treasury",
    url: createPageUrl("OnChainVaultTreasury"),
    icon: Vault,
  },
  {
    title: "Crypto Economics Education",
    url: createPageUrl("CryptoEconomicsEducation"),
    icon: GraduationCap,
  },
  {
    title: "MyToken Mining",
    url: createPageUrl("MyTokenMining"),
    icon: Pickaxe,
  },
  {
    title: "WBTC Dashboard",
    url: createPageUrl("WBTCDashboard"),
    icon: Coins,
  },
  {
    title: "Earnings",
    url: createPageUrl("Earnings"),
    icon: DollarSign,
  },
  {
    title: "AI Assistant",
    url: createPageUrl("AIAssistant"),
    icon: Brain,
  },
  {
    title: "AI-Powered Premium Mining",
    url: createPageUrl("AIPoweredPremiumMining"),
    icon: Brain,
  },
  {
    title: "Code Editor",
    url: createPageUrl("CodeEditor"),
    icon: Code,
  },
  {
    title: "Templates",
    url: createPageUrl("Templates"),
    icon: FileText,
  },
  {
    title: "Smart Wallets",
    url: createPageUrl("SmartWallets"),
    icon: Landmark,
  },
  {
    title: "Treasury Wallet",
    url: createPageUrl("TreasuryWallet"),
    icon: Wallet,
  },
  {
    title: "Fund Contracts",
    url: createPageUrl("ContractFunding"),
    icon: DollarSign,
  },
  {
    title: "Liquidity & Pricing",
    url: createPageUrl("LiquidityPricing"),
    icon: BarChart2,
  },
  {
    title: "Crypto Faucet Miner",
    url: createPageUrl("CryptoFaucetMiner"),
    icon: Droplets,
  },
  {
    title: "Mining Dashboard",
    url: createPageUrl("MiningDashboard"),
    icon: Pickaxe,
  },
  {
    title: "Real Blockchain Mining",
    url: createPageUrl("RealBlockchainMining"),
    icon: Handshake,
  },
  {
    title: "Real Blockchain Mining (Clone)",
    url: createPageUrl("WBTCMining"),
    icon: Bitcoin,
  },
  {
    title: "Real Blockchain Mining (Half Gas)",
    url: createPageUrl("MiningCommitmentHalfGas"),
    icon: Handshake,
  },
  {
    title: "High-Performance Mining",
    url: createPageUrl("HighPerformanceMining"),
    icon: Cpu,
  },
  {
    title: "Mining Operations",
    url: createPageUrl("MiningOperations"),
    icon: Server,
  },
  {
    title: "Medium-Cost Mining",
    url: createPageUrl("MediumCostMining"),
    icon: TrendingDown,
  },
  {
    title: "High-Priority Mining",
    url: createPageUrl("HighPriorityMining"),
    icon: ChevronsUp,
  },
  {
    title: "High-Value Mining",
    url: createPageUrl("HighValueMining"),
    icon: Gem,
  },
  {
    title: "WBTC Mining (Half Gas)",
    url: createPageUrl("WBTCMiningHalfGas"),
    icon: Bitcoin,
  },
  {
    title: "Premium Mining",
    url: createPageUrl("PremiumMining"),
    icon: Crown,
  },
  {
    title: "Ultra-Low-Cost Mining",
    url: createPageUrl("UltraLowCostMining"),
    icon: DollarSign,
  },
  {
    title: "Real Crypto Mining (Ultra-Low-Cost)",
    url: createPageUrl("RealCryptoMining"),
    icon: DollarSign,
  },
  {
    title: "Mainstream Mining",
    url: createPageUrl("MainstreamMining"),
    icon: Layers,
  },
  {
    title: "Mainstream Mining 1",
    url: createPageUrl("MainstreamMining1"),
    icon: Layers,
  },
  {
    title: "Mainstream Mining 2",
    url: createPageUrl("MainstreamMining2"),
    icon: Layers,
  },
  {
    title: "Mainstream Mining 3",
    url: createPageUrl("MainstreamMining3"),
    icon: Layers,
  },
  {
    title: "Mainstream Mining 4",
    url: createPageUrl("MainstreamMining4"),
    icon: Layers,
  },
  {
    title: "Mainstream Mining (WETH/WBTC)",
    url: createPageUrl("MainstreamMiningWETH"),
    icon: Handshake,
  },
  {
    title: "Mainstream Mining (Exact Clone)",
    url: createPageUrl("MainstreamMiningExactClone"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 1",
    url: createPageUrl("MainstreamMiningClone1"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 2",
    url: createPageUrl("MainstreamMiningClone2"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 3",
    url: createPageUrl("MainstreamMiningClone3"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 4",
    url: createPageUrl("MainstreamMiningClone4"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 6",
    url: createPageUrl("MainstreamMiningClone6"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 7",
    url: createPageUrl("MainstreamMiningClone7"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 8",
    url: createPageUrl("MainstreamMiningClone8"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 9",
    url: createPageUrl("MainstreamMiningClone9"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 10",
    url: createPageUrl("MainstreamMiningClone10"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 11",
    url: createPageUrl("MainstreamMiningClone11"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 12",
    url: createPageUrl("MainstreamMiningClone12"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 13",
    url: createPageUrl("MainstreamMiningClone13"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 14",
    url: createPageUrl("MainstreamMiningClone14"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 15",
    url: createPageUrl("MainstreamMiningClone15"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 16",
    url: createPageUrl("MainstreamMiningClone16"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 17",
    url: createPageUrl("MainstreamMiningClone17"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 18",
    url: createPageUrl("MainstreamMiningClone18"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 19",
    url: createPageUrl("MainstreamMiningClone19"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 20",
    url: createPageUrl("MainstreamMiningClone20"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 21",
    url: createPageUrl("MainstreamMiningClone21"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 22",
    url: createPageUrl("MainstreamMiningClone22"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 23",
    url: createPageUrl("MainstreamMiningClone23"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 24 (Optimized)",
    url: createPageUrl("MainstreamMiningClone24"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 25",
    url: createPageUrl("MainstreamMiningClone25"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 26",
    url: createPageUrl("MainstreamMiningClone26"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 27",
    url: createPageUrl("MainstreamMiningClone27"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 28",
    url: createPageUrl("MainstreamMiningClone28"),
    icon: CheckCircle,
  },
  {
    title: "Corrected Full Balance Mining",
    url: createPageUrl("CorrectWithdrawalMining"),
    icon: CheckCircle,
  },
  {
    title: "Ultra-Low-Cost Precision Mining",
    url: createPageUrl("MainstreamMiningClone29"),
    icon: CheckCircle,
  },
  {
    title: "Interactive Precision Mining",
    url: createPageUrl("MainstreamMiningClone30"),
    icon: Cpu,
  },
  {
    title: "Advanced String Precision",
    url: createPageUrl("MainstreamMiningClone31"),
    icon: FileJson,
  },
  {
    title: "Scaled Integer Precision",
    url: createPageUrl("MainstreamMiningClone32"),
    icon: Layers,
  },
  {
    title: "Scientific E-Notation Precision",
    url: createPageUrl("MainstreamMiningClone33"),
    icon: Sigma,
  },
  {
    title: "Mainstream Mining Clone 34",
    url: createPageUrl("MainstreamMiningClone34"),
    icon: Target,
  },
  {
    title: "Mainstream Mining Clone 35",
    url: createPageUrl("MainstreamMiningClone35"),
    icon: Crown,
  },
  {
    title: "Mainstream Mining Clone 36",
    url: createPageUrl("MainstreamMiningClone36"),
    icon: Gem,
  },
  {
    title: "WYSIWYG Mining (Clone 37)",
    url: createPageUrl("MainstreamMiningClone37"),
    icon: Eye,
  },
  {
    title: "Mainstream Mining Clone 38",
    url: createPageUrl("MainstreamMiningClone38"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 39",
    url: createPageUrl("MainstreamMiningClone39"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 40",
    url: createPageUrl("MainstreamMiningClone40"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 41",
    url: createPageUrl("MainstreamMiningClone41"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 42",
    url: createPageUrl("MainstreamMiningClone42"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 43",
    url: createPageUrl("MainstreamMiningClone43"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 44",
    url: createPageUrl("MainstreamMiningClone44"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 45",
    url: createPageUrl("MainstreamMiningClone45"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 46",
    url: createPageUrl("MainstreamMiningClone46"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 47",
    url: createPageUrl("MainstreamMiningClone47"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 48",
    url: createPageUrl("MainstreamMiningClone48"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 49 ($5 Gas)",
    url: createPageUrl("MainstreamMiningClone49"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 50",
    url: createPageUrl("MainstreamMiningClone50"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 51",
    url: createPageUrl("MainstreamMiningClone51"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 52",
    url: createPageUrl("MainstreamMiningClone52"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 53",
    url: createPageUrl("MainstreamMiningClone53"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 54",
    url: createPageUrl("MainstreamMiningClone54"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 55",
    url: createPageUrl("MainstreamMiningClone55"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 56",
    url: createPageUrl("MainstreamMiningClone56"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 57",
    url: createPageUrl("MainstreamMiningClone57"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 58",
    url: createPageUrl("MainstreamMiningClone58"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 59",
    url: createPageUrl("MainstreamMiningClone59"),
    icon: Copy,
  },
  {
    title: "Ultra-Low Gas Custom Withdraw",
    url: createPageUrl("UltraLowGasCustomWithdraw"),
    icon: Edit3,
  },
  {
    title: "Cloned Mining Dashboard",
    url: createPageUrl("ClonedMiningDashboard"),
    icon: Layers,
  },
  {
    title: "KCLONE Mining (High-Fee)",
    url: createPageUrl("KCloneMining"),
    icon: Copy,
  },
  {
    title: "KCLONE Mining ($100 Gas)",
    url: createPageUrl("KCloneMining2"),
    icon: Shield,
  },
  {
    title: "KCLONE Mining ($25 Gas)",
    url: createPageUrl("KCloneMining3"),
    icon: Shield,
  },
  {
    title: "KLONE Ultra-Micro Mining",
    url: createPageUrl("KloneMining"),
    icon: CreditCard,
  },
  {
    title: "Mining Transfer Withdraws",
    url: createPageUrl("MiningTransferWithdraws"),
    icon: ArrowRightLeft,
  },
  {
    title: "Deposit / Withdraw",
    url: createPageUrl("Deposit2"),
    icon: ArrowRightLeft,
  },
  {
    title: "Deposit / Withdraw ($10 Gas)",
    url: createPageUrl("Deposit3"),
    icon: ArrowRightLeft,
  },
  {
    title: "Deposit / Withdraw ($12.50 Gas)",
    url: createPageUrl("Deposit5"),
    icon: ArrowRightLeft,
  },
  {
    title: "Staking Dashboard",
    url: createPageUrl("StakingDashboard"),
    icon: Coins,
  },
  {
    title: "Liquid Staking",
    url: createPageUrl("LiquidStaking"),
    icon: Droplets,
  },
  {
    title: "Yield Farming",
    url: createPageUrl("YieldFarming"),
    icon: Tractor,
  },
  {
    title: "Staking Rewards",
    url: createPageUrl("StakingRewards"),
    icon: Gift,
  },
  {
    title: "Distribution",
    url: createPageUrl("DistributionPlanner"),
    icon: PieChart,
  },
  {
    title: "Event-Driven Minting",
    url: createPageUrl("EventDrivenMinting"),
    icon: RadioTower,
  },
  {
    title: "Automation Hub",
    url: createPageUrl("AutomationHub"),
    icon: Bot,
  },
  {
    title: "Marketing AI",
    url: createPageUrl("MarketingAssistant"),
    icon: Megaphone,
  },
  {
    title: "Monetization AI",
    url: createPageUrl("MonetizationAssistant"),
    icon: DollarSign,
  },
  {
    title: "Deploy",
    url: createPageUrl("Deploy"),
    icon: Rocket,
  },
  {
    title: "Token Manager",
    url: createPageUrl("TokenManager"),
    icon: Shield,
  },
  {
    title: "Mainstream Mining Clone 60 ($10 Gas)",
    url: createPageUrl("MainstreamMiningClone60"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 61 ($10 Gas)",
    url: createPageUrl("MainstreamMiningClone61"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 62 ($10 Gas)",
    url: createPageUrl("MainstreamMiningClone62"),
    icon: Copy,
  },
  {
    title: "Mainstream Mining Clone 63 ($10 Gas - 10,000x)",
    url: createPageUrl("MainstreamMiningClone63"),
    icon: Zap,
  },
  {
    title: "Mainstream Mining Clone 64 ($10 Gas - 10,000x)",
    url: createPageUrl("MainstreamMiningClone64"),
    icon: Zap,
  },
  {
    title: "Mainstream Mining Clone 65 ($10 Gas - 10,000x)",
    url: createPageUrl("MainstreamMiningClone65"),
    icon: Zap,
  },
  {
    title: "Ultra-High-Performance Mining (Clone 66)",
    url: createPageUrl("MainstreamMiningClone66"),
    icon: Rocket,
  },
  {
    title: "Mainstream Mining Clone 67",
    url: createPageUrl("MainstreamMiningClone67"),
    icon: Copy,
  },
  {
    title: "Mathematical Precision Mining (Clone 68)",
    url: createPageUrl("MainstreamMiningClone68"),
    icon: Calculator,
  },
  {
    title: "Verified Withdrawal Mining",
    url: createPageUrl("VerifiedWithdrawalMining"),
    icon: Eye,
  },
  {
    title: "Standard Miner",
    url: createPageUrl("StandardMiner"),
    icon: Shield,
  },
  {
    title: "Ethers.js Standard Mining 1",
    url: createPageUrl("EthersJsStandardMining1"),
    icon: Shield,
  },
  {
    title: "Ethers.js Standard Mining 2",
    url: createPageUrl("EthersJsStandardMining2"),
    icon: Shield,
  },
  {
    title: "Ethers.js Standard Mining 3",
    url: createPageUrl("EthersJsStandardMining3"),
    icon: Shield,
  },
  {
    title: "Ethers.js Standard Mining 4",
    url: createPageUrl("EthersJsStandardMining4"),
    icon: Shield,
  },
  {
    title: "Ethers.js Standard Mining ($6 Gas)",
    url: createPageUrl("EthersJsStandardMining6DollarGas"),
    icon: Shield,
  },
  {
    title: "Ethers.js Standard Mining ($6 Gas) 1",
    url: createPageUrl("EthersJsStandardMining6DollarGas1"),
    icon: Shield,
  },
  {
    title: "Ethers.js Standard Mining ($6 Gas) 2",
    url: createPageUrl("EthersJsStandardMining6DollarGas2"),
    icon: Shield,
  },
  {
    title: "Ethers.js Standard Mining 5",
    url: createPageUrl("EthersJsStandardMining5"),
    icon: Shield,
  },
  {
    title: "Ethers.js Standard Mining 6",
    url: createPageUrl("EthersJsStandardMining6"),
    icon: Shield,
  },
  {
    title: "Ethers.js Standard Mining 7",
    url: createPageUrl("EthersJsStandardMining7"),
    icon: Shield,
  },
  {
    title: "Ethers.js Standard Mining 8 (Enhanced)",
    url: createPageUrl("EthersJsStandardMining8"),
    icon: Shield,
  },
  {
    title: "Ethers.js Standard Mining 9 (Enhanced)",
    url: createPageUrl("EthersJsStandardMining9"),
    icon: Shield,
  },
  {
    title: "Ethers.js Standard Mining 10 (Enhanced)",
    url: createPageUrl("EthersJsStandardMining10"),
    icon: Shield,
  },
  {
    title: "Faucet Miner",
    url: createPageUrl("FaucetMiner"),
    icon: Droplets,
  },
  {
    title: "FaucetMiner Operation",
    url: createPageUrl("FaucetMinerOperation"),
    icon: Droplets,
  },
  {
    title: "Withdrawal Approval Admin",
    url: createPageUrl("WithdrawalApprovalAdmin"),
    icon: Shield,
  },
  {
    title: "AI Hash Miner",
    url: createPageUrl("AIHashMiner"),
    icon: Brain,
  },
  {
    title: "FreeFlow AI Boost",
    url: createPageUrl("FreeFlowAIBoost"),
    icon: Brain,
  },
  {
    title: "FreeFlow Crypto Earning",
    url: createPageUrl("FreeFlowCryptoEarning"),
    icon: Coins,
  },
  {
    title: "FreeFlow Protocol",
    url: createPageUrl("FreeFlowProtocol"),
    icon: Trophy,
  },
  {
    title: "Mining Emission (PoW)",
    url: createPageUrl("MiningEmissionProof"),
    icon: Cpu,
  },
  {
    title: "Faucet Miner Staking",
    url: createPageUrl("FaucetMinerStaking"),
    icon: Coins,
  },
  {
    title: "Large Amount Faucet",
    url: createPageUrl("LargeAmountFaucet"),
    icon: Droplets,
  },
  {
    title: "Contract-Powered Miner",
    url: createPageUrl("ContractPoweredMiner"),
    icon: FileJson,
  },
  {
    title: "Predictive Miner",
    url: createPageUrl("PredictiveMiner"),
    icon: Brain,
  },
  {
    title: "Live AI Miner",
    url: createPageUrl("LiveAIMiner"),
    icon: Server,
  },
  {
    title: "Python Miner",
    url: createPageUrl("PythonMiner"),
    icon: Sigma,
  },
  {
    title: "Node Miner",
    url: createPageUrl("NodeMiner"),
    icon: Server,
  },
  {
    title: "Node Miner (Educational)",
    url: createPageUrl("NodeMinerEducational"),
    icon: Server,
  },
  {
    title: "Python Miner (Educational)",
    url: createPageUrl("PythonMinerEducational"),
    icon: Sigma,
  },
  {
    title: "Predictive Miner (Educational)",
    url: createPageUrl("PredictiveMinerEducational"),
    icon: Brain,
  },
  {
    title: "Live AI Miner (Educational)",
    url: createPageUrl("LiveAIMinerEducational"),
    icon: Server,
  },
  {
    title: "AI Hash Miner (Educational)",
    url: createPageUrl("AIHashMinerEducational"),
    icon: Brain,
  },
  {
    title: "Contract Miner (Educational)",
    url: createPageUrl("ContractPoweredMinerEducational"),
    icon: FileJson,
  },
  {
    title: "Large Faucet (Educational)",
    url: createPageUrl("LargeAmountFaucetEducational"),
    icon: Droplets,
  },
  {
    title: "Faucet Staking (Educational)",
    url: createPageUrl("FaucetMinerStakingEducational"),
    icon: Coins,
  },
  {
    title: "FreeFlow Protocol (Educational)",
    url: createPageUrl("FreeFlowProtocolEducational"),
    icon: Trophy,
  }
];

// Deduplicate navigation items by title
const uniqueNavigationItems = navigationItems.reduce((acc, current) => {
  if (!acc.find((item) => item.title === current.title)) {
    acc.push(current);
  }
  return acc;
}, []);


export default function Layout({ children, currentPageName }) {
  const location = useLocation();

  const isSelected = (url) => {
    return location.pathname === url;
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-slate-900 test-slate-200">
        <Sidebar>
          <SidebarContent>
            <SidebarHeader>
              <h2 className="text-xl font-semibold text-white">ChainForge</h2>
            </SidebarHeader>
            <SidebarMenu>
              <SidebarGroup>
                <SidebarGroupLabel>Menu</SidebarGroupLabel>
                <SidebarGroupContent>
                  {uniqueNavigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <Link to={item.url} className="w-full">
                        <SidebarMenuButton
                          icon={item.icon}
                          selected={isSelected(item.url)}
                          className="text-slate-300 hover:bg-slate-700/50 hover:text-white data-[selected=true]:bg-slate-700 data-[selected=true]:text-white"
                        >
                          {item.title}
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>
                  ))}
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarMenu>
            <SidebarFooter>
              {/* Footer content can go here */}
            </SidebarFooter>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 overflow-y-auto bg-slate-950">
          <div className="sticky top-0 z-10 flex h-14 md:h-16 items-center justify-between border-b border-slate-800/50 bg-slate-900/80 backdrop-blur-md px-4 md:px-6 shadow-lg">
            <div className="flex items-center gap-3 md:gap-4">
              <SidebarTrigger className="text-slate-400 hover:text-white transition-colors" />
              <h1 className="text-base md:text-lg font-semibold text-white truncate">{currentPageName}</h1>
            </div>
            <div className="flex items-center gap-2 md:gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs text-slate-400">Live</span>
              </div>
            </div>
          </div>
          <div className="p-4 md:p-6">{children}</div>
        </main>
      </div>
    </SidebarProvider>
  );
}

