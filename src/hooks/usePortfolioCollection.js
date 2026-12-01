import { useEffect, useState } from 'react';
import { API_URL, getApiError } from '../lib/api';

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
        const response = await fetch(`${API_URL}/api/${collection}`, { signal: controller.signal });
        if (!response.ok) throw new Error(await getApiError(response, fallback));

        const items = await response.json();
        if (!Array.isArray(items)) throw new Error(fallback);
        if (!controller.signal.aborted) setResult({ items, loading: false, error: '' });
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({ items: [], loading: false, error: error.message || fallback });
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
