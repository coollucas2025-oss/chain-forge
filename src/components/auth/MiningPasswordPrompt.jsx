import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Lock, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function MiningPasswordPrompt({ onSuccess }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password === 'rangers88') {
      window.miningAccessGranted = true;
      onSuccess();
    } else {
      setError('Incorrect password. Access denied.');
      setPassword('');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="w-full max-w-md bg-slate-900 border-slate-700 shadow-2xl shadow-cyan-500/10">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <Lock className="w-6 h-6 text-cyan-400" />
              <CardTitle className="text-slate-200">Authorization Required</CardTitle>
            </div>
            <CardDescription className="text-slate-400">
              Please enter the password to access these mining features.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <Input
                type="password"
                placeholder="Enter password..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-slate-800 border-slate-600 text-slate-200 focus:ring-cyan-500 focus:border-cyan-500"
              />
              <Button type="submit" className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg hover:shadow-cyan-500/20 transition-shadow">
                Unlock Features
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}