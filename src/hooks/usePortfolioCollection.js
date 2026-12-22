import { useEffect, useState } from 'react';
import { API_URL, getApiError } from '../lib/api';

async function fetchCollection(collection, fallback, signal) {
  if (process.env.NODE_ENV === 'development') {
    const state = new URLSearchParams(window.location.search).get('data');
    if (state && state !== 'demo') return (await import('../dev/worstCase')).default(state, collection);
  }

  const response = await fetch(`${API_URL}/api/${collection}`, { signal });
  if (!response.ok) throw new Error(await getApiError(response, fallback));
  return response.json();
}

export default function usePortfolioCollection(collection, fallback) {
  const [result, setResult] = useState({ items: [], loading: true, error: '' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      controller.abort();
      setResult({ items: [], loading: false, error: fallback });
    }, 10000);

    async function load() {
      try {
        const items = await fetchCollection(collection, fallback, controller.signal);
        if (!Array.isArray(items)) throw new Error(fallback);
        if (!controller.signal.aborted) setResult({ items, loading: false, error: '' });
      } catch (error) {
        if (!controller.signal.aborted) {
          // Browsers report a lost connection as a TypeError with a technical message.
          const message = error instanceof TypeError ? 'Check your connection and try again.' : error.message;
          setResult({ items: [], loading: false, error: message || fallback });
        }
      } finally {
        window.clearTimeout(timeout);
      }
    }

    load();
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [collection, fallback, attempt]);

  function retry() {
    setResult({ items: [], loading: true, error: '' });
    setAttempt(value => value + 1);
  }

  return { ...result, retry };
}
