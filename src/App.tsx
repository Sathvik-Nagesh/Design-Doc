import { useState, useEffect } from 'react';
import InputForm from '@/components/InputForm';
import DocDisplay from '@/components/DocDisplay';
import HistorySidebar, { HistoryItem } from '@/components/HistorySidebar';
import { generateDesignDoc } from '@/services/ai';
import { Button } from '@/components/ui/button';
import { ArrowUp } from 'lucide-react';

function App() {
  const [apiKey] = useState(import.meta.env.VITE_OPENROUTER_API_KEY || '');
  const [generatedContent, setGeneratedContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('doc_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    localStorage.setItem('doc_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerate = async (data: { title: string; details: string; context?: string; targetDir?: string }) => {
    setIsGenerating(true);
    setGeneratedContent('');
    
    // Create new history item
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      title: data.title,
      date: new Date().toLocaleDateString(),
      content: '',
      targetDir: data.targetDir
    };
    
    // Add to history immediately
    setHistory(prev => [newItem, ...prev]);

    await generateDesignDoc(apiKey, data.title, data.details, data.context, data.targetDir, (chunk) => {
      setGeneratedContent(prev => {
        const newContent = prev + chunk;
        // Update history item content in real-time
        setHistory(currentHistory => 
          currentHistory.map(item => 
            item.id === newItem.id ? { ...item, content: newContent } : item
          )
        );
        return newContent;
      });
    });
    
    setIsGenerating(false);
  };

  const handleDeleteHistory = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
    if (history.find(h => h.id === id)?.content === generatedContent) {
      setGeneratedContent('');
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setGeneratedContent(item.content);
    // We don't need to close sidebar anymore as it's persistent
  };

  const handleNewDesign = () => {
    setGeneratedContent('');
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      <HistorySidebar
        history={history}
        onSelect={handleSelectHistory}
        onDelete={handleDeleteHistory}
        onNewDesign={handleNewDesign}
        isCollapsed={isSidebarCollapsed}
        toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
        <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
          <div className="container mx-auto flex h-16 items-center justify-between px-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md">
                DD
              </div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">
                DesignDOC
              </h1>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 max-w-5xl flex-1 relative">
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {!generatedContent && (
              <div className="text-center space-y-2 mb-8">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Design Document Generator
                </h2>
                <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                  Transform your feature requests into comprehensive, technical design documents instantly.
                </p>
              </div>
            )}

            {!generatedContent ? (
              <InputForm onGenerate={handleGenerate} isGenerating={isGenerating} />
            ) : (
              <DocDisplay content={generatedContent} targetDir={history[0]?.targetDir} />
            )}
          </div>

          {/* Scroll to Top Button */}
          {showScrollTop && (
            <Button
              variant="default"
              size="icon"
              onClick={scrollToTop}
              className="fixed bottom-8 right-8 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 z-50 bg-blue-600 hover:bg-blue-700 animate-in fade-in zoom-in"
            >
              <ArrowUp className="h-5 w-5" />
            </Button>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
