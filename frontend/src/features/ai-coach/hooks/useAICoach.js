import { useState } from 'react';

export function useAICoach() {
  const [loading, setLoading] = useState(false);
  return { loading };
}
