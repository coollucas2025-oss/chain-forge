
import React, { useState, useEffect } from "react";
import { SmartContract } from "@/api/entities";
import { InvokeLLM } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { PieChart, Loader2, Wand2, FileText, BarChart, Users } from "lucide-react";
import { User } from "@/api/entities"; // Added import
import { useLocation } from 'react-router-dom'; // Added import
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt'; // Added import

export default function DistributionPlanner() {
  const [contracts, setContracts] = useState([]);
  const [selectedContractId, setSelectedContractId] = useState("");
  const [projectDetails, setProjectDetails] = useState({
    totalSupply: "1000000000",
    description: "",
    targetAudience: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [plan, setPlan] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false); // Added state
  const [submissionStatus, setSubmissionStatus] = useState(null); // Added state
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false); // Added state

  const location = useLocation(); // Added hook

  useEffect(() => {
    if (!isAuthorized) return; // Added authorization check
    const fetchContracts = async () => {
      const allContracts = await SmartContract.list("-created_date");
      const tokenContracts = allContracts.filter(c => c.contract_type === 'token');
      setContracts(tokenContracts);
    };
    fetchContracts();
  }, [isAuthorized]); // Added isAuthorized to dependency array
  
  const handleGeneratePlan = async () => {
    if (!selectedContractId) return;
    
    setIsLoading(true);
    setPlan("");
    
    const selectedContract = contracts.find(c => c.id === selectedContractId);
    
    const prompt = `
You are a world-class tokenomics and cryptocurrency strategy expert. Your task is to create a comprehensive and actionable distribution plan for a new cryptocurrency project.

**Project Details:**
- **Contract Name:** ${selectedContract.name}
- **Total Supply:** ${projectDetails.totalSupply} tokens
- **Project Goals & Description:** ${projectDetails.description}
- **Target Audience:** ${projectDetails.targetAudience}

**Your Task:**
Generate a detailed token distribution plan. The plan must be well-structured, using Markdown for formatting (headings, tables, lists). Cover the following sections in detail:

### 1. Token Allocation Breakdown
Provide a Markdown table showing the allocation of tokens across key categories (e.g., Team, Advisors, Private Sale, Public Sale, Ecosystem/Community Fund, Liquidity, Staking Rewards, Treasury). Include percentages and the corresponding number of tokens.

### 2. Vesting Schedules
Provide a detailed vesting plan for the 'Team' and 'Advisors' allocation. Specify cliff periods (e.g., 6-month cliff) and the linear vesting schedule (e.g., vesting monthly over 36 months). Explain the importance of this for building long-term trust.

### 3. Go-to-Market & Launch Strategy
- **Initial Liquidity:** Recommend a strategy for providing initial liquidity on a Decentralized Exchange (DEX). Specify what percentage of the total supply should be allocated for this.
- **Airdrop Campaign:** Propose a creative and effective airdrop strategy. Define the target audience for the airdrop and the criteria for eligibility.
- **Public Sale/IDO:** Outline a potential Initial DEX Offering (IDO) plan.

### 4. Community & Ecosystem Growth
- **Staking Rewards:** Describe how the 'Staking Rewards' allocation will be used to incentivize long-term holding.
- **Community Treasury/Grants:** Explain how the treasury or ecosystem fund will be used to foster development and community engagement.

Your tone should be professional, insightful, and encouraging. The output should be ready to be presented to potential investors and the community.
    `;
    
    try {
        const response = await InvokeLLM({ prompt });
        setPlan(response);
    } catch (error) {
        console.error("Error generating plan:", error);
        setPlan("Sorry, an error occurred while generating the plan. Please try again.");
    } finally {
        setIsLoading(false);
    }
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-400 via-cyan-300 to-sky-300 bg-clip-text text-transparent mb-2">
            AI Tokenomics & Distribution Planner
          </h1>
          <p className="text-slate-400 text-lg">
            Create a professional distribution strategy for your new cryptocurrency.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          {/* Configuration */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Wand2 className="w-5 h-5 text-teal-400" />
                  Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-300 mb-2 block">
                    1. Select Your Token Contract
                  </label>
                  <Select value={selectedContractId} onValueChange={setSelectedContractId}>
                    <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                      <SelectValue placeholder="Choose a contract..." />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-600">
                      {contracts.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label htmlFor="totalSupply" className="text-sm font-medium text-slate-300 mb-2 block">
                    2. Total Token Supply
                  </label>
                  <Input 
                    id="totalSupply"
                    value={projectDetails.totalSupply}
                    onChange={(e) => setProjectDetails(p => ({...p, totalSupply: e.target.value}))}
                    className="bg-slate-800 border-slate-600 text-slate-200"
                  />
                </div>
                <div>
                  <label htmlFor="description" className="text-sm font-medium text-slate-300 mb-2 block">
                    3. Project Goals & Vision
                  </label>
                  <Textarea 
                    id="description"
                    placeholder="Describe your project, its mission, and what problem it solves..."
                    value={projectDetails.description}
                    onChange={(e) => setProjectDetails(p => ({...p, description: e.target.value}))}
                    className="bg-slate-800 border-slate-600 text-slate-200 h-24"
                  />
                </div>
                <div>
                  <label htmlFor="targetAudience" className="text-sm font-medium text-slate-300 mb-2 block">
                    4. Target Audience
                  </label>
                  <Input 
                    id="targetAudience"
                    placeholder="e.g., DeFi users, gamers, developers"
                    value={projectDetails.targetAudience}
                    onChange={(e) => setProjectDetails(p => ({...p, targetAudience: e.target.value}))}
                    className="bg-slate-800 border-slate-600 text-slate-200"
                  />
                </div>
                <Button 
                  onClick={handleGeneratePlan} 
                  disabled={isLoading || !selectedContractId}
                  className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
                >
                  {isLoading ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</>
                  ) : (
                    <><Wand2 className="w-4 h-4 mr-2" /> Generate Plan</>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Result */}
          <div className="lg:col-span-2">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl min-h-[400px]">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-cyan-400" />
                  Your Distribution Plan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AnimatePresence mode="wait">
                  {isLoading && (
                    <motion.div 
                      key="loader"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center text-slate-400 text-center py-12"
                    >
                      <Loader2 className="w-12 h-12 mb-4 animate-spin text-cyan-400" />
                      <h3 className="text-lg font-semibold text-slate-300">AI is drafting your plan...</h3>
                      <p>This may take a moment.</p>
                    </motion.div>
                  )}
                  {!isLoading && !plan && (
                    <motion.div 
                      key="placeholder"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center text-slate-400 text-center py-12"
                    >
                      <PieChart className="w-16 h-16 mb-4 text-slate-600" />
                      <h3 className="text-lg font-semibold text-slate-300">Your plan will appear here</h3>
                      <p>Fill out the form to get started.</p>
                    </motion.div>
                  )}
                  {!isLoading && plan && (
                    <motion.div
                      key="plan"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="prose prose-invert prose-headings:text-cyan-300 prose-a:text-teal-400 prose-strong:text-slate-100 max-w-none"
                    >
                      <ReactMarkdown>{plan}</ReactMarkdown>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
