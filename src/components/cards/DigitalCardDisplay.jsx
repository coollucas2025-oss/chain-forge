import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Radio, Wifi, Bitcoin, DollarSign } from 'lucide-react';

const EthIcon = () => <span className="text-2xl font-bold">Ξ</span>;

const assetIcons = {
  'WBTC': <Bitcoin className="w-8 h-8 text-white" />,
  'WETH': <EthIcon />,
  'USDC': <DollarSign className="w-8 h-8 text-white" />,
  'MTC': <Radio className="w-8 h-8 text-white" />,
};

export default function DigitalCardDisplay({ details }) {
  const [isFlipped, setIsFlipped] = useState(false);

  const {
    cardHolder = 'Digital Miner',
    last4 = '4242',
    expiry = '12/28',
    asset = 'WBTC',
    balance = 0,
    usdValue = 0
  } = details;

  const flipVariants = {
    front: { rotateY: 0 },
    back: { rotateY: 180 },
  };

  return (
    <div className="w-full max-w-md mx-auto h-64 perspective-1000">
      <motion.div
        className="relative w-full h-full cursor-pointer"
        style={{ transformStyle: 'preserve-3d' }}
        animate={isFlipped ? 'back' : 'front'}
        onClick={() => setIsFlipped(!isFlipped)}
      >
        {/* Card Front */}
        <motion.div
          className="absolute w-full h-full p-6 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 flex flex-col justify-between"
          style={{ backfaceVisibility: 'hidden' }}
          variants={flipVariants}
          transition={{ duration: 0.6 }}
        >
          <div className="flex justify-between items-start">
            <div className="flex flex-col">
              <span className="text-slate-400 text-sm">Balance</span>
              <span className="text-white text-3xl font-bold">${usdValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              <span className="text-slate-300 font-mono mt-1">{balance.toFixed(6)} {asset}</span>
            </div>
            <div className="flex items-center gap-2">
               {assetIcons[asset] || <Bitcoin className="w-8 h-8 text-white" />}
               <Wifi className="w-6 h-6 text-slate-300" />
            </div>
          </div>
          <div className="flex justify-between items-end">
            <div className="font-mono text-white text-lg tracking-widest">
              **** **** **** {last4}
            </div>
            <div className="flex flex-col items-end">
              <span className="text-slate-400 text-xs">Expires</span>
              <span className="text-white font-mono">{expiry}</span>
            </div>
          </div>
        </motion.div>

        {/* Card Back */}
        <motion.div
          className="absolute w-full h-full p-6 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 flex flex-col justify-between"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          variants={flipVariants}
          transition={{ duration: 0.6 }}
        >
            <div className="w-full h-12 bg-slate-950 mt-4" />
            <div className="flex justify-end items-center gap-4 p-2 bg-slate-700 rounded-md">
                <span className="text-slate-400 italic font-mono text-lg">CVV</span>
                <span className="text-white font-mono text-lg pr-2">123</span>
            </div>
            <p className="text-xs text-slate-500 text-center">
                This is a simulated card for use within the ChainForge platform. Not valid for real-world transactions.
            </p>
        </motion.div>
      </motion.div>
    </div>
  );
}