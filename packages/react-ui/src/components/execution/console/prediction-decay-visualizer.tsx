import React, { useEffect, useState } from 'react';

export function PredictionDecayVisualizer({ prediction }: { prediction: any }) {
  const [decayPercent, setDecayPercent] = useState(100);

  useEffect(() => {
    if (prediction.validity.isStale) {
      setDecayPercent(0);
      return;
    }

    const totalTime = prediction.validity.validUntil - prediction.validity.issuedAt;
    
    const interval = setInterval(() => {
      const remaining = prediction.validity.validUntil - Date.now();
      if (remaining <= 0) {
        setDecayPercent(0);
        clearInterval(interval);
      } else {
        setDecayPercent((remaining / totalTime) * 100);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [prediction]);

  if (decayPercent === 0) return null; // Stale predictions disappear

  return (
    <div className="mt-2">
      <div className="flex justify-between text-[10px] font-mono text-text-faint mb-1">
        <span>Confidence Decay</span>
        <span>{Math.round(decayPercent)}% TTL</span>
      </div>
      <div className="h-1 bg-bg-elevated rounded overflow-hidden">
        <div 
          className="h-full bg-blue-500 transition-all duration-1000 ease-linear"
          style={{ width: `${decayPercent}%` }}
        />
      </div>
    </div>
  );
}
