import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Download, FileText, Eye, Code, Printer, FileType, Sparkles } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import ReactMarkdown from 'react-markdown';
import Mermaid from './Mermaid';
import { useReactToPrint } from 'react-to-print';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';
import { generateAgentPrompt } from '@/services/ai';

interface DocDisplayProps {
  content: string;
  targetDir?: string;
}

const DocDisplay: React.FC<DocDisplayProps> = ({ content, targetDir }) => {
  const [mode, setMode] = useState<'raw' | 'preview' | 'agent'>('preview');
  const printRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when content updates
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [content, mode]);

  const handleCopy = () => {
    if (mode === 'agent') {
      navigator.clipboard.writeText(generateAgentPrompt(content, targetDir));
    } else {
      navigator.clipboard.writeText(content);
    }
  };

  const handleDownloadMd = () => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'design-document.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadDocx = () => {
    // Simple parser to convert markdown lines to docx paragraphs
    // Note: A full markdown-to-docx parser is complex; this is a basic implementation
    const lines = content.split('\n');
    const docChildren = lines.map(line => {
      if (line.startsWith('# ')) {
        return new Paragraph({
          text: line.replace('# ', ''),
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 200, after: 100 }
        });
      } else if (line.startsWith('## ')) {
        return new Paragraph({
          text: line.replace('## ', ''),
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 }
        });
      } else if (line.startsWith('### ')) {
        return new Paragraph({
          text: line.replace('### ', ''),
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 200, after: 100 }
        });
      } else if (line.startsWith('* ') || line.startsWith('- ')) {
        return new Paragraph({
          text: line.replace(/^[\*\-]\s+/, ''),
          bullet: { level: 0 }
        });
      } else {
        return new Paragraph({
          children: [new TextRun(line)],
          spacing: { after: 100 }
        });
      }
    });

    const doc = new Document({
      sections: [{
        properties: {},
        children: docChildren,
      }],
    });

    Packer.toBlob(doc).then((blob) => {
      saveAs(blob, "design-document.docx");
    });
  };

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: 'Design Document',
  });

  if (!content) return null;

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-xl border-slate-200 bg-white mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-4">
          <CardTitle className="flex items-center gap-2 text-xl font-semibold text-slate-800">
            <FileText className="h-5 w-5 text-blue-600" />
            Generated Design Document
          </CardTitle>
          <div className="flex bg-slate-200/50 p-1 rounded-lg">
            <Button
              variant={mode === 'preview' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setMode('preview')}
              className="h-7 text-xs"
            >
              <Eye className="mr-2 h-3 w-3" />
              Preview
            </Button>
            <Button
              variant={mode === 'raw' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setMode('raw')}
              className="h-7 text-xs"
            >
              <Code className="mr-2 h-3 w-3" />
              Raw
            </Button>
            <Button
              variant={mode === 'agent' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setMode('agent')}
              className="h-7 text-xs"
            >
              <Sparkles className="mr-2 h-3 w-3" />
              Agent Prompt
            </Button>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleDownloadDocx} className="hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200">
            <FileType className="mr-2 h-4 w-4" />
            Docx
          </Button>
          <Button variant="outline" size="sm" onClick={() => handlePrint()} className="hover:bg-purple-50 hover:text-purple-600 hover:border-purple-200">
            <Printer className="mr-2 h-4 w-4" />
            PDF
          </Button>
          <Button variant="outline" size="sm" onClick={handleCopy} className="hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200">
            <Copy className="mr-2 h-4 w-4" />
            Copy
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownloadMd} className="hover:bg-green-50 hover:text-green-600 hover:border-green-200">
            <Download className="mr-2 h-4 w-4" />
            .md
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {mode === 'raw' ? (
          <div className="relative">
            <Textarea
              readOnly
              value={content}
              className="min-h-[600px] w-full resize-none border-0 p-6 font-mono text-sm leading-relaxed focus-visible:ring-0 bg-slate-50/30 text-slate-800"
            />
            <div ref={bottomRef} />
          </div>
        ) : mode === 'agent' ? (
          <div className="relative">
             <div className="p-4 bg-blue-50 border-b border-blue-100 text-sm text-blue-800 flex items-center gap-2">
               <Sparkles className="h-4 w-4" />
               <p>Copy this prompt and paste it into your AI Coding Agent (Cursor, Windsurf, Copilot) to implement this feature.</p>
             </div>
             <Textarea
               readOnly
               value={generateAgentPrompt(content, targetDir)}
               className="min-h-[600px] w-full resize-none border-0 p-6 font-mono text-sm leading-relaxed focus-visible:ring-0 bg-slate-50/30 text-slate-800"
             />
             <div ref={bottomRef} />
          </div>
        ) : (
          <div ref={printRef} className="min-h-[600px] w-full p-8 prose prose-slate max-w-none dark:prose-invert print:p-0">
            <ReactMarkdown
              components={{
                code({ node, inline, className, children, ...props }: any) {
                  const match = /language-(\w+)/.exec(className || '');
                  if (!inline && match && match[1] === 'mermaid') {
                    return <Mermaid chart={String(children).replace(/\n$/, '')} />;
                  }
                  return (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                }
              }}
            >
              {content}
            </ReactMarkdown>
            <div ref={bottomRef} />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DocDisplay;
