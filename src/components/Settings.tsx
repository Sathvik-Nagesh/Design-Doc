import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Key, Save, CheckCircle } from 'lucide-react';

interface SettingsProps {
  onSave: (apiKey: string) => void;
  initialApiKey?: string;
}

const Settings: React.FC<SettingsProps> = ({ onSave, initialApiKey = '' }) => {
  const [apiKey, setApiKey] = useState(initialApiKey);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setApiKey(initialApiKey);
  }, [initialApiKey]);

  const handleSave = () => {
    onSave(apiKey);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg border-slate-200/60 bg-white/50 backdrop-blur-sm mt-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl font-semibold text-slate-800">
          <Key className="h-5 w-5 text-blue-600" />
          API Configuration
        </CardTitle>
        <CardDescription>
          Enter your API Key to enable direct content generation. Your key is stored locally in your browser.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <Label htmlFor="apiKey">OpenRouter API Key</Label>
          <Input
            id="apiKey"
            type="password"
            placeholder="sk-..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="bg-white/80 font-mono"
          />
        </div>
      </CardContent>
      <CardFooter>
        <Button 
          onClick={handleSave} 
          className="ml-auto bg-slate-900 hover:bg-slate-800 text-white"
        >
          {isSaved ? (
            <>
              <CheckCircle className="mr-2 h-4 w-4 text-green-400" />
              Saved
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Settings
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default Settings;
