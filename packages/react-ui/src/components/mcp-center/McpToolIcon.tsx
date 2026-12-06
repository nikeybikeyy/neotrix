import { Plug } from 'lucide-react';
import { BrandLogos } from '@/app/builder/brand-logos';

const KNOWN_TOOL_IDS = [
  'facebook', 'higgsfield', 'hubspot', 'stripe', 'slack',
  'gmail', 'notion', 'github', 'postgres', 'openai', 'clickup',
];

export function McpToolIcon({
  toolId,
  size = 18,
  className = '',
}: {
  toolId: string;
  size?: number;
  className?: string;
}) {
  const id = toolId.toLowerCase().replace(/[^a-z0-9]/g, '');
  const brandKey = id === 'postgres' ? 'postgresql' : id;

  if (BrandLogos[brandKey]) {
    return (
      <div
        className={`shrink-0 ${className}`}
        style={{ width: size, height: size }}
      >
        {BrandLogos[brandKey]()}
      </div>
    );
  }

  return <Plug size={size} className={`text-white/30 shrink-0 ${className}`} />;
}

export function isKnownTool(toolId: string): boolean {
  return KNOWN_TOOL_IDS.includes(toolId.toLowerCase().replace(/[^a-z0-9]/g, ''));
}
