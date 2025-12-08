import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Upload, FileText, Sparkles, Wand2 } from 'lucide-react';
import mammoth from 'mammoth';
import { refineFeatureRequest } from '@/services/ai';

interface InputFormProps {
  onGenerate: (data: { title: string; details: string; context?: string; targetDir?: string }) => void;
  isGenerating: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onGenerate, isGenerating }) => {
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [targetDir, setTargetDir] = useState('');
  const [contextFile, setContextFile] = useState<File | null>(null);
  const [isRefining, setIsRefining] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setContextFile(e.target.files[0]);
    }
  };

  const handleRefine = async () => {
    if (!details.trim()) return;
    
    setIsRefining(true);
    try {
      const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
      if (!apiKey) {
        alert("Please set your API Key in Settings or .env first.");
        return;
      }
      const refinedText = await refineFeatureRequest(apiKey, details);
      setDetails(refinedText);
    } catch (error) {
      console.error("Failed to refine prompt:", error);
      alert(`Failed to refine prompt. Error: ${(error as Error).message}\nPlease check your API key and connection.`);
    } finally {
      setIsRefining(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let contextContent = '';

    if (contextFile) {
      if (contextFile.name.endsWith('.docx')) {
        const arrayBuffer = await contextFile.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        contextContent = result.value;
      } else {
        contextContent = await contextFile.text();
      }
    }

    onGenerate({ title, details, context: contextContent, targetDir });
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg border-slate-200/60 bg-white/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
          Project Details
        </CardTitle>
        <CardDescription>
          Provide the core information for your feature request.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="title">Document Title</Label>
          <Input
            id="title"
            placeholder="e.g., Feature_101_UserAuthentication"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="bg-white/80"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="context">
            Context (Optional)
            <span className="text-xs text-muted-foreground ml-2 font-normal">
              Upload a past design doc or excel mapping to train the style.
            </span>
          </Label>
          <div className="flex items-center gap-4">
            <Input
              id="context"
              type="file"
              onChange={handleFileChange}
              className="hidden"
              accept=".md,.txt,.json,.csv,.docx"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => document.getElementById('context')?.click()}
              className="w-full border-dashed border-2 h-24 flex flex-col gap-2 hover:bg-slate-50/80 hover:border-slate-300 transition-all"
            >
              {contextFile ? (
                <>
                  <FileText className="h-6 w-6 text-blue-500" />
                  <span className="text-sm font-medium text-slate-700">{contextFile.name}</span>
                </>
              ) : (
                <>
                  <Upload className="h-6 w-6 text-slate-400" />
                  <span className="text-sm text-slate-500">Click to upload context file</span>
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="details">Feature Request Details</Label>
            <Button 
              type="button" 
              variant="ghost" 
              size="sm" 
              onClick={handleRefine}
              disabled={isRefining || !details.trim()}
              className="text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 h-6 px-2"
            >
              {isRefining ? (
                <Sparkles className="mr-1 h-3 w-3 animate-spin" />
              ) : (
                <Wand2 className="mr-1 h-3 w-3" />
              )}
              {isRefining ? 'Refining...' : 'Refine Prompt'}
            </Button>
          </div>
          <Textarea
            id="details"
            placeholder="Describe the feature in detail. What is the business goal? Who are the users? What are the key flows?"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            required
            className="min-h-[200px] bg-white/80 resize-none"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="targetDir">
            Target Directory / Location (Optional)
          </Label>
          <Input
            id="targetDir"
            placeholder="e.g., src/components/features/ or @/modules/auth"
            className="bg-white/80"
            value={targetDir}
            onChange={(e) => setTargetDir(e.target.value)}
          />
          <p className="text-[11px] text-slate-500">
            Specify where this feature should be implemented to help the Coding Agent know exactly where to work.
          </p>
        </div>
      </CardContent>
      <CardFooter>
        <Button 
          onClick={handleSubmit} 
          disabled={isGenerating || !title || !details} 
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md transition-all duration-300 transform hover:scale-[1.02]"
        >
          {isGenerating ? (
            <>
              <Sparkles className="mr-2 h-4 w-4 animate-spin" />
              Generating Design Doc...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Generate Design Document
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default InputForm;
