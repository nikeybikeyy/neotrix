import React, { useState, useEffect } from 'react';
import { PRO_MODELS } from './models.config';

interface ByokModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (apiKey: string) => void;
  initialKey?: string;
}

export const ByokModal: React.FC<ByokModalProps> = ({ isOpen, onClose, onSave, initialKey = '' }) => {
  const [apiKey, setApiKey] = useState(initialKey);
  const [showKey, setShowKey] = useState(false);
  const [keyError, setKeyError] = useState('');
  const [keyValid, setKeyValid] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setApiKey(initialKey);
      setKeyError('');
      setKeyValid(!!initialKey && initialKey.startsWith('sk-or-v1-'));
      setShowKey(false);
    }
  }, [isOpen, initialKey]);

  if (!isOpen) return null;

  const validateKey = (val: string) => {
    setApiKey(val);
    if (!val) {
      setKeyError('');
      setKeyValid(false);
      return;
    }
    if (!val.startsWith('sk-or-v1-')) {
      setKeyError('Invalid format. OpenRouter keys typically start with sk-or-v1-');
      setKeyValid(false);
    } else {
      setKeyError('');
      setKeyValid(true);
    }
  };

  const handleSave = () => {
    if (!apiKey || keyError) return;
    onSave(apiKey);
    onClose();
  };

  return (
    <div className="byok-modal-overlay" onClick={onClose}>
      <div className="byok-modal" onClick={e => e.stopPropagation()}>
        <div className="byok-modal__header">
          <h2>Use Your Own API Key</h2>
          <p>Connect your OpenRouter key to access any model without a subscription</p>
        </div>
        
        <div className="byok-modal__body">
          <div className="byok-info">
            <div className="byok-info__icon"><svg viewBox="0 0 16 16" fill="none" style={{width:16,height:16}}><path d="M11 7V5a3 3 0 00-6 0v2" stroke="currentColor" strokeWidth="1.3" /><rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3" /></svg></div>
            <div>
              <p>Your API key is stored locally and only used for your requests.</p>
              <p>Get a key at <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer">openrouter.ai/keys</a></p>
            </div>
          </div>

          <label className="field-label">OpenRouter API Key</label>
          <div className="key-input-wrapper">
            <input 
              className="key-input"
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => validateKey(e.target.value)}
              placeholder="sk-or-v1-..."
              autoFocus
            />
            <button className="key-toggle" onClick={() => setShowKey(!showKey)}>
              {showKey ? 'Hide' : 'Show'}
            </button>
          </div>
          
          {keyError && <div className="key-error">{keyError}</div>}
          {keyValid && <div className="key-success">Valid API key format</div>}

          <div className="byok-models-note">
            <p>With your own key, you can use:</p>
            <div className="byok-model-list">
              {PRO_MODELS.slice(0, 5).map(m => (
                <span key={m.id} className="byok-model-chip" style={{ borderColor: m.color }}>
                  {m.displayName}
                </span>
              ))}
              <span className="byok-model-chip byok-model-chip--more">+ any model on OpenRouter</span>
            </div>
          </div>
        </div>
        
        <div className="byok-modal__footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave} disabled={!apiKey || !!keyError}>
            Save API Key
          </button>
        </div>
      </div>
    </div>
  );
};
