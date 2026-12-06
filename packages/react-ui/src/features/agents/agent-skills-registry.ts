// src/features/agents/agent-skills-registry.ts
// Compile-time registry of available piece skills.
// This mirrors the Activepieces piece catalog — not a network call.

import {
  Mail, MessageSquare, Calendar, FileText, Database,
  Globe, Slack, Github, Webhook, Clock, ShoppingCart,
  BarChart2, Users, CreditCard, Star, Zap, Code, Bot
} from 'lucide-react';

export type AgentSkill = {
  slug: string;           // key stored in agent.skills[]
  displayName: string;
  description: string;
  icon: React.ElementType;
  category: 'communication' | 'productivity' | 'data' | 'automation' | 'crm' | 'payments' | 'ai';
};

export const AGENT_SKILLS: AgentSkill[] = [
  // Communication
  { slug: 'gmail', displayName: 'Gmail', description: 'Send/receive emails', icon: Mail, category: 'communication' },
  { slug: 'slack', displayName: 'Slack', description: 'Send messages to channels', icon: Slack, category: 'communication' },
  { slug: 'telegram-bot', displayName: 'Telegram', description: 'Send Telegram messages', icon: MessageSquare, category: 'communication' },
  { slug: 'microsoft-outlook', displayName: 'Outlook', description: 'Send/receive Outlook emails', icon: Mail, category: 'communication' },
  // Productivity
  { slug: 'google-calendar', displayName: 'Google Calendar', description: 'Create and manage events', icon: Calendar, category: 'productivity' },
  { slug: 'notion', displayName: 'Notion', description: 'Read and write Notion pages', icon: FileText, category: 'productivity' },
  { slug: 'clickup', displayName: 'ClickUp', description: 'Manage tasks and projects', icon: BarChart2, category: 'productivity' },
  { slug: 'google-sheets', displayName: 'Google Sheets', description: 'Read and write spreadsheets', icon: FileText, category: 'productivity' },
  { slug: 'google-docs', displayName: 'Google Docs', description: 'Create and edit documents', icon: FileText, category: 'productivity' },
  { slug: 'github', displayName: 'GitHub', description: 'Manage repos and issues', icon: Github, category: 'productivity' },
  // CRM
  { slug: 'hubspot', displayName: 'HubSpot', description: 'Manage contacts and deals', icon: Users, category: 'crm' },
  { slug: 'salesforce', displayName: 'Salesforce', description: 'CRM interactions', icon: Users, category: 'crm' },
  { slug: 'pipedrive', displayName: 'Pipedrive', description: 'Sales pipeline management', icon: Users, category: 'crm' },
  // Data
  { slug: 'postgres', displayName: 'PostgreSQL', description: 'Query databases directly', icon: Database, category: 'data' },
  { slug: 'mongodb', displayName: 'MongoDB', description: 'Document database operations', icon: Database, category: 'data' },
  { slug: 'airtable', displayName: 'Airtable', description: 'Read and write Airtable bases', icon: Database, category: 'data' },
  // Automation
  { slug: 'http', displayName: 'HTTP Request', description: 'Call any external API', icon: Globe, category: 'automation' },
  { slug: 'webhook', displayName: 'Webhook', description: 'Receive inbound webhooks', icon: Webhook, category: 'automation' },
  { slug: 'schedule', displayName: 'Schedule', description: 'Time-based triggers', icon: Clock, category: 'automation' },
  // Payments
  { slug: 'stripe', displayName: 'Stripe', description: 'Payment and subscription data', icon: CreditCard, category: 'payments' },
  // AI
  { slug: 'openai', displayName: 'OpenAI', description: 'Call OpenAI models directly', icon: Bot, category: 'ai' },
  { slug: 'open-router', displayName: 'OpenRouter', description: 'Route to any LLM', icon: Zap, category: 'ai' },
];

export const SKILL_CATEGORIES = ['communication', 'productivity', 'crm', 'data', 'automation', 'payments', 'ai'] as const;

export function getSkillBySlug(slug: string): AgentSkill | undefined {
  return AGENT_SKILLS.find(s => s.slug === slug);
}
