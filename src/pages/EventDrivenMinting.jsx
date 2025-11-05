
import React, { useState, useEffect } from "react";
import { SmartContract } from "@/api/entities";
import { InvokeLLM } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { RadioTower, Loader2, Wand2, FileText, Settings, Info, Code, Brain, Sparkles } from "lucide-react";
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

export default function EventDrivenMinting() {
  const [contracts, setContracts] = useState([]);
  const [selectedContractId, setSelectedContractId] = useState("");
  const [rule, setRule] = useState({
    triggerType: "onChain",
    source: "",
    condition: "greaterThan",
    value: "",
    mintAmount: "",
    recipient: ""
  });
  const [customEvent, setCustomEvent] = useState({
    description: "",
    mintAmount: "",
    recipient: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isAILoading, setIsAILoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState("");
  const [explanation, setExplanation] = useState("");
  const [aiGeneratedCode, setAIGeneratedCode] = useState("");
  const [aiExplanation, setAIExplanation] = useState("");
  const [logEntries, setLogEntries] = useState([]); // Added from outline
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false); // Added from outline

  const ecosystemTemplates = [ // Added from outline
  ];

  useEffect(() => {
    if (!isAuthorized) return; // Added from outline
    const fetchContracts = async () => {
      const allContracts = await SmartContract.list("-created_date");
      const tokenContracts = allContracts.filter(c => c.contract_type === 'token');
      setContracts(tokenContracts);
    };
    fetchContracts();
  }, [isAuthorized]); // Added isAuthorized to dependency array

  const handleGenerateRule = () => {
    if (!selectedContractId) return;
    setIsLoading(true);

    const selectedContract = contracts.find(c => c.id === selectedContractId);
    
    // Simulate generating the explanation and code
    setTimeout(() => {
      const exp = `
### Rule Explanation

This rule sets up an automated minting mechanism for your **${selectedContract.name}** token. Here's how it works:

1. **Oracle Integration:** Your smart contract will be configured to listen to a trusted Oracle. Oracles are services that fetch external, real-world data and bring it onto the blockchain securely.
2. **Trigger:** The Oracle will monitor the specified data source (\`${rule.source}\`).
3. **Condition:** When the data from the Oracle shows that \`${rule.source}\` is ${rule.condition.replace(/([A-Z])/g, ' $1').toLowerCase()} \`${rule.value}\`, it will trigger a function on your smart contract.
4. **Action:** Upon successful trigger, the contract will automatically mint **${rule.mintAmount}** tokens and send them to the address \`${rule.recipient}\`.

This creates a dynamic, responsive token supply that can react to market conditions or real-world events automatically.
      `;
      
      const code = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.7;

import "@chainlink/contracts/src/v0.8/interfaces/AggregatorV3Interface.sol";
import "./${selectedContract.name}.sol"; // Assuming your token contract is in this file

/**
 * @title Event-Driven Minter for ${selectedContract.name}
 * @author ChainForge AI
 * @notice This contract mints new tokens when a specific condition is met,
 * as reported by a Chainlink Price Feed Oracle.
 */
contract ${selectedContract.name}EventMinter {
    AggregatorV3Interface internal priceFeed;
    ${selectedContract.name} public token;

    address public lastRecipient;
    uint256 public lastMintAmount;
    int256 public lastObservedPrice;

    /**
     * @notice Set the oracle address and the token contract address
     * @param _priceFeedAddress Address of the Chainlink price feed
     * @param _tokenAddress Address of your ERC20 token contract
     */
    constructor(address _priceFeedAddress, address _tokenAddress) {
        priceFeed = AggregatorV3Interface(_priceFeedAddress);
        token = ${selectedContract.name}(_tokenAddress);
    }

    /**
     * @notice This function is called to check the condition and mint tokens.
     * It can be called by anyone, but it's most effective when automated by a service like Chainlink Keepers.
     */
    function performUpkeep() external {
        int256 currentPrice = getLatestPrice();
        lastObservedPrice = currentPrice;
        
        // Condition: IF ${rule.source} ${rule.condition} ${rule.value}
        // Note: Chainlink prices have decimals, so we compare accordingly.
        // This is a simplified example.
        if (currentPrice > ${rule.value} * 1e8) { // Assuming 8 decimals for price feed
            uint256 mintAmount = ${rule.mintAmount} * 10**token.decimals();
            address recipient = ${rule.recipient !== '' ? rule.recipient : 'msg.sender'};
            
            // Action: Mint tokens
            token.mint(recipient, mintAmount);

            lastRecipient = recipient;
            lastMintAmount = mintAmount;
        }
    }

    /**
     * @notice Get the latest price from the Chainlink oracle
     */
    function getLatestPrice() public view returns (int256) {
        (
            /* uint80 roundID */,
            int256 price,
            /*uint256 startedAt*/,
            /*uint256 timeStamp*/,
            /*uint80 answeredInRound*/
        ) = priceFeed.latestRoundData();
        return price;
    }
}
`;
      setExplanation(exp);
      setGeneratedCode(code);
      setIsLoading(false);
    }, 2000);
  };

  const handleGenerateAIEvent = async () => {
    if (!selectedContractId || !customEvent.description) return;
    
    setIsAILoading(true);
    setAIGeneratedCode("");
    setAIExplanation("");

    const selectedContract = contracts.find(c => c.id === selectedContractId);

    const prompt = `You are an expert Solidity developer and blockchain architect. Your task is to create a comprehensive event-driven minting smart contract.

**Project Details:**
- Token Name: ${selectedContract.name}
- Event Description: "${customEvent.description}"
- Mint Amount: ${customEvent.mintAmount} tokens
- Recipient: ${customEvent.recipient || "the event trigger address"}

**Your Task:**
Create a complete Solidity smart contract that can handle the described event and automatically mint tokens when it occurs. The contract should:

1. **Be Production-Ready:** Include proper error handling, security measures, and gas optimization
2. **Handle the Specific Event:** Interpret the event description and create appropriate trigger mechanisms
3. **Use Appropriate Oracles:** If the event requires external data (like weather, sports scores, market data), integrate with Chainlink oracles
4. **Include Access Controls:** Ensure only authorized parties can trigger minting when appropriate
5. **Be Well-Documented:** Include comprehensive comments explaining the logic

**Output Format:**
First, provide a detailed explanation in Markdown format about:
- How the event will be detected/triggered
- What oracle services (if any) will be used
- The minting mechanism and security considerations
- Deployment and setup instructions

Then provide the complete Solidity code with all necessary imports and functions.

Make the solution creative, technically sound, and ready for deployment.`;

    try {
      const response = await InvokeLLM({ prompt });
      
      // Split the response into explanation and code parts
      const parts = response.split('```solidity');
      if (parts.length > 1) {
        setAIExplanation(parts[0].trim());
        const codePart = parts[1].split('```')[0];
        setAIGeneratedCode(codePart.trim());
      } else {
        // If no code block found, treat entire response as explanation
        setAIExplanation(response);
        setAIGeneratedCode("// AI couldn't generate specific code for this event. Please try with a more specific description.");
      }
    } catch (error) {
      console.error("Error generating AI event:", error);
      setAIExplanation("Sorry, there was an error generating the custom event. Please try again with a different description.");
      setAIGeneratedCode("");
    }

    setIsAILoading(false);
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
          <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-400 via-purple-300 to-indigo-300 bg-clip-text text-transparent mb-2">
            Event-Driven Minting
          </h1>
          <p className="text-slate-400 text-lg">
            Automate your token distribution based on real-world and on-chain events using Oracles and AI.
          </p>
        </motion.div>

        <Alert className="mb-8 border-purple-500/30 bg-purple-500/10 text-purple-300">
          <Info className="h-4 w-4 text-purple-400" />
          <AlertTitle>How does this work?</AlertTitle>
          <AlertDescription>
            This feature lets you create rules that use a **Blockchain Oracle** (like Chainlink) to mint tokens. Oracles provide a secure bridge between your smart contract and external data, allowing it to react to events that happen off-chain.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="preset" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-slate-800 border-slate-700">
            <TabsTrigger value="preset" className="data-[state=active]:bg-slate-700">
              Preset Events
            </TabsTrigger>
            <TabsTrigger value="ai-custom" className="data-[state=active]:bg-slate-700">
              <Brain className="w-4 h-4 mr-2" />
              AI Custom Events
            </TabsTrigger>
          </TabsList>

          <TabsContent value="preset" className="mt-6">
            <div className="grid lg:grid-cols-2 gap-8 items-start">
              {/* Configuration */}
              <div className="space-y-6">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Settings className="w-5 h-5 text-purple-400" />
                      Create a Preset Minting Rule
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        1. Select Your Token
                      </label>
                      <Select value={selectedContractId} onValueChange={setSelectedContractId}>
                        <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                          <SelectValue placeholder="Choose a token contract..." />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-600">
                          {contracts.map(c => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                       <div>
                          <label className="text-sm font-medium text-slate-300 mb-2 block">
                            2. Trigger Type
                          </label>
                          <Select value={rule.triggerType} onValueChange={(v) => setRule(r => ({...r, triggerType: v}))}>
                            <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-600">
                               <SelectItem value="onChain">On-Chain Data</SelectItem>
                               <SelectItem value="realWorld">Real-World Event</SelectItem>
                            </SelectContent>
                          </Select>
                       </div>
                       <div>
                          <label className="text-sm font-medium text-slate-300 mb-2 block">
                            3. Data Source
                          </label>
                           <Select value={rule.source} onValueChange={(v) => setRule(r => ({...r, source: v}))}>
                            <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                              <SelectValue placeholder="Select source..." />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-600">
                               {rule.triggerType === 'onChain' ? (
                                    <>
                                     <SelectItem value="ETH/USD Price">ETH/USD Price</SelectItem>
                                     <SelectItem value="BTC/USD Price">BTC/USD Price</SelectItem>
                                     <SelectItem value="Ethereum Gas Price">Ethereum Gas Price</SelectItem>
                                    </>
                               ) : (
                                   <>
                                     <SelectItem value="S&P 500 Index">S&P 500 Index</SelectItem>
                                     <SelectItem value="London Temperature">London Temperature (°C)</SelectItem>
                                     <SelectItem value="Super Bowl Score">Super Bowl Score</SelectItem>
                                   </>
                               )}
                            </SelectContent>
                          </Select>
                       </div>
                    </div>

                    <div>
                       <label className="text-sm font-medium text-slate-300 mb-2 block">
                            4. Condition (IF Source is...)
                       </label>
                       <div className="flex gap-2">
                           <Select value={rule.condition} onValueChange={(v) => setRule(r => ({...r, condition: v}))}>
                             <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200 w-2/5">
                               <SelectValue />
                             </SelectTrigger>
                             <SelectContent className="bg-slate-800 border-slate-600">
                               <SelectItem value="greaterThan">Greater Than</SelectItem>
                               <SelectItem value="lessThan">Less Than</SelectItem>
                               <SelectItem value="equalTo">Equal To</SelectItem>
                             </SelectContent>
                           </Select>
                           <Input 
                             placeholder="Value (e.g., 4000)"
                             value={rule.value}
                             onChange={(e) => setRule(r => ({...r, value: e.target.value}))}
                             className="bg-slate-800 border-slate-600 text-slate-200"
                           />
                       </div>
                    </div>

                     <div>
                       <label className="text-sm font-medium text-slate-300 mb-2 block">
                            5. Action (THEN Mint Tokens)
                       </label>
                       <div className="flex gap-2">
                            <Input 
                             placeholder="Amount to Mint"
                             value={rule.mintAmount}
                             onChange={(e) => setRule(r => ({...r, mintAmount: e.target.value}))}
                             className="bg-slate-800 border-slate-600 text-slate-200"
                           />
                            <Input 
                             placeholder="Recipient Address"
                             value={rule.recipient}
                             onChange={(e) => setRule(r => ({...r, recipient: e.target.value}))}
                             className="bg-slate-800 border-slate-600 text-slate-200"
                           />
                       </div>
                    </div>

                    <Button 
                      onClick={handleGenerateRule} 
                      disabled={isLoading || !selectedContractId || !rule.source}
                      className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
                    >
                      {isLoading ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating Rule...</>
                      ) : (
                        <><Wand2 className="w-4 h-4 mr-2" /> Generate Rule & Code</>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Result */}
              <div className="space-y-6">
                <AnimatePresence mode="wait">
                  {isLoading && (
                    <motion.div 
                      key="loader"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center text-slate-400 text-center py-12"
                    >
                      <Loader2 className="w-12 h-12 mb-4 animate-spin text-purple-400" />
                      <h3 className="text-lg font-semibold text-slate-300">Generating your smart contract code...</h3>
                      <p>This includes oracle integration.</p>
                    </motion.div>
                  )}
                  {!isLoading && !generatedCode && (
                    <motion.div 
                      key="placeholder"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center text-slate-400 text-center py-12"
                    >
                      <RadioTower className="w-16 h-16 mb-4 text-slate-600" />
                      <h3 className="text-lg font-semibold text-slate-300">Your implementation plan will appear here</h3>
                      <p>Configure a rule to see the generated code.</p>
                    </motion.div>
                  )}
                  {!isLoading && generatedCode && (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                         <CardHeader>
                           <CardTitle className="text-slate-200 flex items-center gap-2">
                             <FileText className="w-5 h-5 text-purple-400" />
                             Implementation Plan
                           </CardTitle>
                         </CardHeader>
                         <CardContent>
                           <div className="prose prose-invert prose-headings:text-purple-300 prose-a:text-indigo-400 max-w-none">
                             <ReactMarkdown>{explanation}</ReactMarkdown>
                           </div>
                         </CardContent>
                      </Card>
                       <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                         <CardHeader>
                           <CardTitle className="text-slate-200 flex items-center gap-2">
                             <Code className="w-5 h-5 text-green-400" />
                             Example Minter Contract
                           </CardTitle>
                         </CardHeader>
                         <CardContent>
                            <div className="bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
                              <pre className="p-4 text-sm overflow-x-auto max-h-96">
                                <code className="text-green-400 whitespace-pre-wrap">{generatedCode}</code>
                              </pre>
                            </div>
                         </CardContent>
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="ai-custom" className="mt-6">
            <div className="grid lg:grid-cols-2 gap-8 items-start">
              {/* AI Custom Configuration */}
              <div className="space-y-6">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl border-pink-500/20">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Brain className="w-5 h-5 text-pink-400" />
                      AI Custom Event Generator
                    </CardTitle>
                    <p className="text-slate-400 text-sm">
                      Describe any event in natural language and AI will create the smart contract code for you.
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        1. Select Your Token
                      </label>
                      <Select value={selectedContractId} onValueChange={setSelectedContractId}>
                        <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                          <SelectValue placeholder="Choose a token contract..." />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-600">
                          {contracts.map(c => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        2. Describe Your Custom Event
                      </label>
                      <Textarea
                        placeholder="Examples:
• Mint tokens when the Lakers win a game
• Mint tokens when Bitcoin price goes above $100k
• Mint tokens every time someone mentions my project on Twitter
• Mint tokens when it rains in New York
• Mint tokens during a solar eclipse
• Mint tokens when a specific stock reaches a target price"
                        value={customEvent.description}
                        onChange={(e) => setCustomEvent(prev => ({...prev, description: e.target.value}))}
                        className="bg-slate-800 border-slate-600 text-slate-200 h-32"
                      />
                      <p className="text-xs text-slate-400 mt-2">
                        💡 Be as specific as possible. The AI will figure out the technical implementation!
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-slate-300 mb-2 block">
                          3. Mint Amount
                        </label>
                        <Input 
                          placeholder="e.g., 1000"
                          value={customEvent.mintAmount}
                          onChange={(e) => setCustomEvent(prev => ({...prev, mintAmount: e.target.value}))}
                          className="bg-slate-800 border-slate-600 text-slate-200"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-slate-300 mb-2 block">
                          4. Recipient (Optional)
                        </label>
                        <Input 
                          placeholder="0x... or leave empty"
                          value={customEvent.recipient}
                          onChange={(e) => setCustomEvent(prev => ({...prev, recipient: e.target.value}))}
                          className="bg-slate-800 border-slate-600 text-slate-200"
                        />
                      </div>
                    </div>

                    <Alert className="border-yellow-500/30 bg-yellow-500/10">
                      <Sparkles className="h-4 w-4 text-yellow-400" />
                      <AlertDescription className="text-yellow-300">
                        <strong>AI Power:</strong> The more creative and specific your event description, the more sophisticated the generated smart contract will be!
                      </AlertDescription>
                    </Alert>

                    <Button 
                      onClick={handleGenerateAIEvent} 
                      disabled={isAILoading || !selectedContractId || !customEvent.description.trim()}
                      className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
                    >
                      {isAILoading ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> AI is Creating Your Event...</>
                      ) : (
                        <><Brain className="w-4 h-4 mr-2" /> Generate AI Event Contract</>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* AI Result */}
              <div className="space-y-6">
                <AnimatePresence mode="wait">
                  {isAILoading && (
                    <motion.div 
                      key="ai-loader"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center text-slate-400 text-center py-12"
                    >
                      <div className="relative">
                        <Brain className="w-12 h-12 mb-4 text-pink-400" />
                        <Sparkles className="w-6 h-6 absolute -top-1 -right-1 text-purple-400 animate-pulse" />
                      </div>
                      <h3 className="text-lg font-semibold text-slate-300">AI is analyzing your event...</h3>
                      <p>Creating custom smart contract implementation</p>
                    </motion.div>
                  )}
                  {!isAILoading && !aiGeneratedCode && !aiExplanation && (
                    <motion.div 
                      key="ai-placeholder"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center text-slate-400 text-center py-12"
                    >
                      <Brain className="w-16 h-16 mb-4 text-slate-600" />
                      <h3 className="text-lg font-semibold text-slate-300">AI-generated contract will appear here</h3>
                      <p>Describe your custom event to get started.</p>
                    </motion.div>
                  )}
                  {!isAILoading && (aiGeneratedCode || aiExplanation) && (
                    <motion.div
                      key="ai-result"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      {aiExplanation && (
                        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl border-pink-500/20">
                           <CardHeader>
                             <CardTitle className="text-slate-200 flex items-center gap-2">
                               <Brain className="w-5 h-5 text-pink-400" />
                               AI Analysis & Implementation Plan
                             </CardTitle>
                           </CardHeader>
                           <CardContent>
                             <div className="prose prose-invert prose-headings:text-pink-300 prose-a:text-purple-400 max-w-none">
                               <ReactMarkdown>{aiExplanation}</ReactMarkdown>
                             </div>
                           </CardContent>
                        </Card>
                      )}
                      {aiGeneratedCode && (
                         <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl border-green-500/20">
                           <CardHeader>
                             <CardTitle className="text-slate-200 flex items-center gap-2">
                               <Code className="w-5 h-5 text-green-400" />
                               AI-Generated Smart Contract
                             </CardTitle>
                           </CardHeader>
                           <CardContent>
                              <div className="bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
                                <pre className="p-4 text-sm overflow-x-auto max-h-96">
                                  <code className="text-green-400 whitespace-pre-wrap">{aiGeneratedCode}</code>
                                </pre>
                              </div>
                           </CardContent>
                        </Card>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
