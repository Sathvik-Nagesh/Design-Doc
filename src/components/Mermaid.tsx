import React, { useEffect, useState } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  securityLevel: 'loose',
  suppressErrorRendering: true,
});

interface MermaidProps {
  chart: string;
}

const Mermaid: React.FC<MermaidProps> = ({ chart }) => {
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    const renderChart = async () => {
      if (!chart) return;

      try {
        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        const { svg } = await mermaid.render(id, chart);
        setSvg(svg);
        setError(false);
      } catch (err) {
        // console.error('Mermaid render error:', err);
        setError(true);
      }
    };

    const timeoutId = setTimeout(renderChart, 500);
    return () => clearTimeout(timeoutId);
  }, [chart]);

  if (error) {
    return (
      <div className="my-6 w-full text-left p-4 bg-slate-50 rounded border border-slate-200">
        <div className="flex items-center gap-2 mb-2 text-amber-600">
          <span className="text-xs font-semibold uppercase tracking-wider">Diagram Syntax Error</span>
        </div>
        <pre className="text-xs font-mono text-slate-700 overflow-x-auto whitespace-pre-wrap p-2 bg-white rounded border border-slate-100">
          {chart}
        </pre>
        <p className="text-[10px] text-slate-400 mt-2">
          The AI generated invalid Mermaid syntax. The raw code is shown above.
        </p>
      </div>
    );
  }

  if (!svg) {
    return (
      <div className="my-6 flex justify-center items-center bg-white p-8 rounded-lg border border-slate-100 min-h-[100px]">
        <span className="text-slate-400 text-sm animate-pulse">Generating diagram...</span>
      </div>
    );
  }

  return (
    <div 
      className="my-6 flex justify-center items-center bg-white p-4 rounded-lg"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};

export default Mermaid;
