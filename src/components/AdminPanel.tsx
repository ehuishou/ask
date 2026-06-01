import { ApiConfig } from '../types';
import { X } from 'lucide-react';
import { cn } from '../utils';

interface AdminPanelProps {
  config: ApiConfig;
  setConfig: (c: Partial<ApiConfig>) => void;
  onClose: () => void;
}

export function AdminPanel({ config, setConfig, onClose }: AdminPanelProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-zinc-950 border border-red-900/40 p-6 md:p-8 relative shadow-2xl shadow-red-900/10">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-500 hover:text-red-500 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-8">
          <h2 className="text-xl font-serif text-red-500 tracking-[0.2em] uppercase">Forbidden Config</h2>
          <p className="text-zinc-500 text-xs mt-1 font-mono tracking-widest">/ SERVER DOMAIN AUTHORITY /</p>
        </div>

        <div className="space-y-6 form-group">
          <div>
            <label className="block text-xs font-mono text-zinc-400 mb-2">Endpoint [Base URL]</label>
            <input 
              type="text" 
              value={config.baseUrl}
              onChange={e => setConfig({ baseUrl: e.target.value })}
              className={cn(
                "w-full bg-zinc-900 border border-zinc-800 p-3 text-zinc-300 text-sm font-mono",
                "focus:outline-none focus:border-red-900/50 transition-colors"
              )}
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-zinc-400 mb-2">Secret Key [Bearer Token]</label>
            <input 
              type="password" 
              value={config.apiKey}
              onChange={e => setConfig({ apiKey: e.target.value })}
              placeholder="sk-..."
              className={cn(
                "w-full bg-zinc-900 border border-zinc-800 p-3 text-zinc-300 text-sm font-mono",
                "focus:outline-none focus:border-red-900/50 transition-colors"
              )}
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-zinc-400 mb-2">Soul Vessel [Model Name]</label>
            <input 
              type="text" 
              value={config.model}
              onChange={e => setConfig({ model: e.target.value })}
              className={cn(
                "w-full bg-zinc-900 border border-zinc-800 p-3 text-zinc-300 text-sm",
                "focus:outline-none focus:border-red-900/50 transition-colors"
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
