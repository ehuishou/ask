import { useState, useEffect } from 'react';
import { ApiConfig } from './types';

const STORAGE_KEY = 'AKASHIC_CONFIG';

const DEFAULT_CONFIG: ApiConfig = {
  baseUrl: 'https://api.openai.com/v1',
  apiKey: '',
  model: 'gpt-4o'
};

export function useConfig() {
  const [config, setConfigState] = useState<ApiConfig>(DEFAULT_CONFIG);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setConfigState(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse config');
      }
    }
  }, []);

  const setConfig = (newConfig: Partial<ApiConfig>) => {
    setConfigState(prev => {
      const updated = { ...prev, ...newConfig };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  return { config, setConfig };
}
