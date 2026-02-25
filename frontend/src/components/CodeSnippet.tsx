import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Copy, Check } from 'lucide-react';
import { cn } from '../lib/utils';

interface CodeSnippetProps {
  code: string;
  language?: string;
  title?: string;
  className?: string;
}

// Very lightweight token colorizer for C++/Arduino
function tokenize(code: string): React.ReactNode[] {
  const keywords = ['void', 'int', 'String', 'bool', 'if', 'else', 'return', 'const', 'char', 'float', 'long', 'unsigned', 'while', 'for', 'true', 'false', 'null', 'nullptr', 'include', 'define', 'setup', 'loop'];
  const lines = code.split('\n');

  return lines.map((line, lineIdx) => {
    // Comments
    if (line.trim().startsWith('//')) {
      return (
        <div key={lineIdx} className="flex">
          <span className="select-none text-right pr-4 w-10 text-slate-600 text-xs leading-6">{lineIdx + 1}</span>
          <span style={{ color: '#6a9955' }}>{line}</span>
        </div>
      );
    }

    // Strings
    const parts: React.ReactNode[] = [];
    let remaining = line;
    let partIdx = 0;

    // Simple tokenization: highlight strings, keywords, numbers
    const tokenRegex = /"[^"]*"|'[^']*'|\b(\d+)\b|\b(void|int|String|bool|if|else|return|const|char|float|long|unsigned|while|for|true|false|nullptr|include|define|setup|loop|WiFi|HTTPClient|http|Serial|delay|begin|POST|addHeader|GET|POST|PUT|DELETE)\b/g;
    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(remaining)) !== null) {
      if (match.index > lastIndex) {
        parts.push(<span key={partIdx++}>{remaining.slice(lastIndex, match.index)}</span>);
      }
      const token = match[0];
      if (token.startsWith('"') || token.startsWith("'")) {
        parts.push(<span key={partIdx++} style={{ color: '#ce9178' }}>{token}</span>);
      } else if (/^\d+$/.test(token)) {
        parts.push(<span key={partIdx++} style={{ color: '#b5cea8' }}>{token}</span>);
      } else {
        parts.push(<span key={partIdx++} style={{ color: '#569cd6' }}>{token}</span>);
      }
      lastIndex = match.index + token.length;
    }

    if (lastIndex < remaining.length) {
      parts.push(<span key={partIdx++}>{remaining.slice(lastIndex)}</span>);
    }

    return (
      <div key={lineIdx} className="flex">
        <span className="select-none text-right pr-4 w-10 text-slate-600 text-xs leading-6">{lineIdx + 1}</span>
        <span>{parts}</span>
      </div>
    );
  });
}

export default function CodeSnippet({ code, language = 'cpp', title, className }: CodeSnippetProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn('rounded-xl overflow-hidden border border-border', className)}>
      {title && (
        <div className="flex items-center justify-between px-4 py-2.5 bg-muted/80 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-destructive/60" />
              <div className="w-3 h-3 rounded-full bg-warning/60" />
              <div className="w-3 h-3 rounded-full bg-success/60" />
            </div>
            <span className="text-xs font-mono text-muted-foreground ml-2">{title}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 mr-1 text-success" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 mr-1" /> Copy
              </>
            )}
          </Button>
        </div>
      )}
      <div
        className="overflow-x-auto p-4 text-sm leading-6 font-mono"
        style={{ background: '#1e1e2e', color: '#cdd6f4' }}
      >
        {tokenize(code)}
      </div>
    </div>
  );
}
