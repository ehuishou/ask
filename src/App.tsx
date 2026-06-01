import { useState, useRef } from 'react';
import { useConfig } from './hooks';
import { AdminPanel } from './components/AdminPanel';
import { ChatInterface } from './components/ChatInterface';

export default function App() {
  const { config, setConfig } = useConfig();
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const clickCount = useRef(0);
  const clickTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleLogoClick = () => {
    clickCount.current += 1;
    
    if (clickTimeout.current) {
      clearTimeout(clickTimeout.current);
    }

    if (clickCount.current >= 5) {
      setIsAdminOpen(true);
      clickCount.current = 0; // reset
    } else {
      clickTimeout.current = setTimeout(() => {
        clickCount.current = 0;
      }, 2000); // must click 5 times within 2 seconds
    }
  };

  return (
    <div className="h-screen w-full bg-zinc-950 font-sans flex flex-col items-center relative overflow-hidden">
      <header className="w-full flex items-center justify-between p-6 absolute top-0 z-20 pointer-events-none">
        <div 
          onClick={handleLogoClick}
          className="font-serif tracking-[0.3em] font-bold text-zinc-500 uppercase text-xs md:text-sm cursor-pointer pointer-events-auto select-none hover:text-red-900/80 transition-colors flex items-center gap-2"
        >
          <div className="w-2 h-2 bg-red-900 rotate-45" />
          Gesellschaft
        </div>
        <div className="text-[10px] text-zinc-700 font-mono hidden md:block">
          STATUS: ONLINE_
        </div>
      </header>

      <main className="flex-1 w-full h-full relative z-10">
        <ChatInterface config={config} />
      </main>

      {isAdminOpen && (
        <AdminPanel 
          config={config} 
          setConfig={setConfig} 
          onClose={() => setIsAdminOpen(false)} 
        />
      )}
    </div>
  );
}

