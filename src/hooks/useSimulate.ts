import { useState } from 'react';
import { postSimulate } from '../api/workflowApi';
import type { SimulateResponse, SimulateRequest } from '../types/workflow';

export function useSimulate() {
  const [result, setResult] = useState<SimulateResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function simulate(req: SimulateRequest) {
    setLoading(true);
    setError(null);
    try {
      const res = await postSimulate(req);
      setResult(res);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  return { result, loading, error, simulate, reset: () => setResult(null) };
}
