import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, Upload, X } from 'lucide-react';
import { Message, ApiConfig, ContentPart } from '../types';
import { streamCompletion } from '../openai';
import { cn, fileToBase64 } from '../utils';

interface ChatInterfaceProps {
  config: ApiConfig;
}

export function ChatInterface({ config }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [images, setImages] = useState<{ url: string; file: File }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    const files = Array.from(e.target.files);
    
    for (const file of files) {
      if (file.type.startsWith('image/')) {
        const url = await fileToBase64(file);
        setImages(prev => [...prev, { url, file }]);
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if ((!input.trim() && images.length === 0) || isLoading) return;

    let content: string | ContentPart[] = input;
    
    // Construct rich content if there are images
    if (images.length > 0) {
      content = [];
      if (input.trim()) (content as ContentPart[]).push({ type: 'text', text: input });
      for (const img of images) {
        (content as ContentPart[]).push({ type: 'image_url', image_url: { url: img.url } });
      }
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setImages([]);
    setIsLoading(true);

    const assistantId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: assistantId, role: 'assistant', content: '' }]);

    try {
      const stream = streamCompletion([...messages, userMessage], config);
      for await (const chunk of stream) {
        setMessages(prev => prev.map(msg => {
          if (msg.id === assistantId) {
            return { ...msg, content: (msg.content as string) + chunk };
          }
          return msg;
        }));
      }
    } catch (err: any) {
      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        role: 'system', 
        content: `Error: ${err.message}` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderContent = (content: string | ContentPart[]) => {
    if (typeof content === 'string') {
      return (
        <div className="prose prose-invert prose-zinc max-w-none prose-p:leading-relaxed prose-pre:bg-zinc-900 prose-pre:border prose-pre:border-zinc-800">
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
      );
    }
    
    return (
      <div className="space-y-4">
        {content.map((part, idx) => {
          if (part.type === 'text') {
             return (
               <div key={idx} className="prose prose-invert prose-zinc max-w-none">
                 <ReactMarkdown>{part.text}</ReactMarkdown>
               </div>
             );
          } else if (part.type === 'image_url') {
             return <img key={idx} src={part.image_url.url} alt="Uploaded attachment" className="max-w-sm rounded border border-zinc-800 opacity-80" />;
          }
          return null;
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full w-full bg-transparent text-zinc-300 font-sans relative overflow-hidden">
      <div className="flex-1 overflow-y-auto w-full max-w-4xl mx-auto p-4 md:p-8 space-y-12 pb-32 scrollbar-thin">
        {messages.map((msg) => (
          <div key={msg.id} className={cn(
            "flex w-full animate-in fade-in slide-in-from-bottom-4 duration-500",
            msg.role === 'user' ? "justify-end" : "justify-start"
          )}>
            <div className={cn(
              "max-w-[85%] md:max-w-[75%] rounded-md p-4 relative group",
               msg.role === 'user' 
                ? "bg-zinc-900/50 backdrop-blur-md border border-zinc-800/50 text-zinc-100" 
                : msg.role === 'system'
                ? "bg-transparent text-red-500 border-l border-red-900/30 font-mono text-sm"
                : "bg-transparent text-zinc-300"
            )}>
              {msg.role === 'assistant' && (
                <div className="text-[10px] uppercase font-serif tracking-[0.2em] text-zinc-600 mb-3 select-none flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-red-900 rounded-full" />
                  Terminal.Response
                </div>
              )}
              {renderContent(msg.content)}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-zinc-950 via-zinc-950/90 to-transparent pt-12 pb-6 px-4">
        <div className="max-w-3xl mx-auto w-full relative">
          
          {images.length > 0 && (
            <div className="flex gap-2 mb-2 px-2 overflow-x-auto">
              {images.map((img, idx) => (
                <div key={idx} className="relative w-16 h-16 shrink-0 group">
                  <img src={img.url} className="w-full h-full object-cover rounded border border-zinc-800" alt="preview" />
                  <button 
                    onClick={() => removeImage(idx)}
                    className="absolute -top-2 -right-2 bg-black border border-zinc-800 rounded-full p-1 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="relative flex items-end gap-2 bg-zinc-900/80 backdrop-blur-md border border-zinc-800 p-2 rounded focus-within:border-zinc-600 transition-colors">
            <input 
              type="file" 
              accept="image/*" 
              multiple 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleImageUpload} 
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-3 text-zinc-500 hover:text-zinc-300 transition-colors"
              title="Sacrifice Artifact (Upload Image)"
            >
              <Upload className="w-5 h-5" />
            </button>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder="在此刻印你的意志... (Shift+Enter for newline)"
              className="flex-1 bg-transparent resize-none outline-none py-3 text-zinc-300 placeholder:text-zinc-700 min-h-[50px] max-h-[200px] font-sans scrollbar-none"
              rows={1}
            />
            <button 
              onClick={handleSubmit}
              disabled={isLoading || (!input.trim() && images.length === 0)}
              className="p-3 text-red-900 hover:text-red-500 disabled:opacity-30 disabled:hover:text-red-900 transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
