import React, { useState, useMemo } from 'react';
import { AIModel, FREE_MODELS, PRO_MODELS } from './models.config';

interface ModelPickerProps {
  currentModel: AIModel;
  userPlan: 'free' | 'pro' | 'enterprise';
  onModelSelected: (model: AIModel) => void;
  onClose: () => void;
  onOpenByok: () => void;
  onUpgradeClick: () => void;
  hasCustomKey: boolean;
}

export const ModelPicker: React.FC<ModelPickerProps> = ({
  currentModel,
  userPlan,
  onModelSelected,
  onClose,
  onOpenByok,
  onUpgradeClick,
  hasCustomKey
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFreeModels = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return FREE_MODELS.filter(m => m.displayName.toLowerCase().includes(q) || m.provider.toLowerCase().includes(q));
  }, [searchQuery]);

  const filteredProModels = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return PRO_MODELS.filter(m => m.displayName.toLowerCase().includes(q) || m.provider.toLowerCase().includes(q));
  }, [searchQuery]);

  const canUseProModels = userPlan !== 'free' || hasCustomKey;

  const handleProModelClick = (model: AIModel) => {
    if (!canUseProModels) return;
    onModelSelected(model);
    onClose();
  };

  const handleFreeModelClick = (model: AIModel) => {
    onModelSelected(model);
    onClose();
  };

  return (
    <>
      <div className="model-picker-backdrop" style={{position:'fixed', inset:0, zIndex:999}} onClick={onClose} />
      <div className="model-picker">
        <div className="picker-search">
          <svg className="search-icon" viewBox="0 0 16 16" fill="none">
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.3" />
            <path d="M11 11l2.5 2.5" stroke="currentColor" strokeWidth="1.3" />
          </svg>
          <input 
            className="picker-search-input" 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search models..." 
            autoFocus 
          />
        </div>

        <div className="byok-banner" onClick={() => { onOpenByok(); onClose(); }}>
          <svg viewBox="0 0 16 16" fill="none">
            <path d="M11 7V5a3 3 0 00-6 0v2" stroke="currentColor" strokeWidth="1.3" />
            <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
          </svg>
          <span>Use your own API key (BYOK)</span>
          <span className="byok-badge">{hasCustomKey ? 'Key Active' : 'Any model'}</span>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div className="picker-section">
            <div className="picker-section__header">
              <span className="section-label">Free Models</span>
              <span className="section-badge free">No subscription</span>
            </div>
            <div className="picker-models" style={{maxHeight:'unset', overflowY:'visible'}}>
              {filteredFreeModels.map(model => (
                <div 
                  key={model.id}
                  className={`picker-model ${currentModel.id === model.id ? 'selected' : ''}`}
                  onClick={() => handleFreeModelClick(model)}
                >
                  <div className="model-color-dot" style={{ background: model.color }}></div>
                  <div className="model-info">
                    <div className="model-info__row">
                      <span className="model-display-name">{model.displayName}</span>
                      <span className="model-provider">{model.provider}</span>
                      {model.isNew && <span className="model-badge new">NEW</span>}
                      {model.isFeatured && <span className="model-badge featured">PRO</span>}
                    </div>
                    <span className="model-description">{model.description}</span>
                    <div className="model-tags">
                      {model.tags.map(tag => <span key={tag} className="model-tag">{tag}</span>)}
                    </div>
                  </div>
                  {currentModel.id === model.id && (
                    <svg className="model-check" viewBox="0 0 16 16" fill="none">
                      <path d="M3 8l4 4 6-6" stroke="#6366f1" strokeWidth="2" />
                    </svg>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="picker-section">
            <div className="picker-section__header">
              <span className="section-label">Premium Models</span>
              <span className="section-badge pro">
                {!canUseProModels ? 'Requires subscription' : 'Included'}
              </span>
            </div>
            <div className="picker-models" style={{maxHeight:'unset', overflowY:'visible'}}>
              {filteredProModels.map(model => (
                <div 
                  key={model.id}
                  className={`picker-model picker-model--pro ${!canUseProModels ? 'locked' : ''} ${currentModel.id === model.id ? 'selected' : ''}`}
                  onClick={() => handleProModelClick(model)}
                >
                  <div className="model-color-dot" style={{ background: model.color }}></div>
                  <div className="model-info">
                    <div className="model-info__row">
                      <span className="model-display-name">{model.displayName}</span>
                      <span className="model-provider">{model.provider}</span>
                      {model.isFeatured && <span className="model-badge featured">PRO</span>}
                    </div>
                    <span className="model-description">{model.description}</span>
                    <span className="model-context">{(model.contextWindow / 1000).toFixed(0)}K context</span>
                  </div>
                  {!canUseProModels && (
                    <div className="model-lock">
                      <svg viewBox="0 0 16 16" fill="none">
                        <path d="M11 7V5a3 3 0 00-6 0v2" stroke="currentColor" strokeWidth="1.5" />
                        <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </div>
                  )}
                  {canUseProModels && currentModel.id === model.id && (
                    <svg className="model-check" viewBox="0 0 16 16" fill="none">
                      <path d="M3 8l4 4 6-6" stroke="#6366f1" strokeWidth="2" />
                    </svg>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {!canUseProModels && (
          <div className="picker-upgrade">
            <div className="upgrade-content">
              <div className="upgrade-icon">PRO</div>
              <div>
                <p className="upgrade-title">Unlock Premium Models</p>
                <p className="upgrade-subtitle">Get Claude, GPT-4o, Gemini Pro and more</p>
              </div>
            </div>
            <button className="upgrade-btn" onClick={() => { onUpgradeClick(); onClose(); }}>Upgrade</button>
          </div>
        )}
      </div>
    </>
  );
};
