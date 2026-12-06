import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding Neotrix database...')

  // ── PLANS ────────────────────────────────────────────────────────────
  console.log('Seeding plans...')

  const free = await prisma.plan.upsert({
    where: { name: 'free' },
    update: {},
    create: {
      name: 'free',
      displayName: 'Starter',
      priceMonthly: 0,
      priceYearly: 0,
      sortOrder: 1,
      limits: {
        maxAgents: 2,
        maxConversationsPerMonth: 100,
        maxTokensPerMonth: 50000,
        maxIntegrations: 1,
        maxWorkflowRuns: 0,
        workflowsEnabled: false,
        memoryEnabled: false,
        analyticsEnabled: false,
        apiAccessEnabled: false,
        dailyCostLimitUsd: 0,
      },
      features: [
        '2 AI agents',
        '100 conversations/month',
        '1 integration',
        'Basic chat only',
        'Community support',
      ],
    },
  })

  const pro = await prisma.plan.upsert({
    where: { name: 'pro' },
    update: {},
    create: {
      name: 'pro',
      displayName: 'Pro',
      priceMonthly: 29,
      priceYearly: 290,
      sortOrder: 2,
      limits: {
        maxAgents: 10,
        maxConversationsPerMonth: 5000,
        maxTokensPerMonth: 1000000,
        maxIntegrations: 10,
        maxWorkflowRuns: 500,
        workflowsEnabled: true,
        memoryEnabled: true,
        analyticsEnabled: true,
        apiAccessEnabled: false,
        dailyCostLimitUsd: 10,
      },
      features: [
        '10 AI agents',
        '5,000 conversations/month',
        '10 integrations',
        'Workflows & Automation',
        'Long-term Memory',
        'Analytics Dashboard',
        'Email support',
      ],
    },
  })

  const business = await prisma.plan.upsert({
    where: { name: 'business' },
    update: {},
    create: {
      name: 'business',
      displayName: 'Business',
      priceMonthly: 99,
      priceYearly: 990,
      sortOrder: 3,
      limits: {
        maxAgents: 9999,
        maxConversationsPerMonth: 50000,
        maxTokensPerMonth: 10000000,
        maxIntegrations: 100,
        maxWorkflowRuns: 5000,
        workflowsEnabled: true,
        memoryEnabled: true,
        analyticsEnabled: true,
        apiAccessEnabled: true,
        dailyCostLimitUsd: 100,
      },
      features: [
        'Unlimited AI agents',
        '50,000 conversations/month',
        '100 integrations',
        'API Access',
        'Custom AI models',
        'Priority support',
        'Team management',
      ],
    },
  })

  const enterprise = await prisma.plan.upsert({
    where: { name: 'enterprise' },
    update: {},
    create: {
      name: 'enterprise',
      displayName: 'Enterprise',
      priceMonthly: 0,
      priceYearly: 0,
      sortOrder: 4,
      limits: {
        maxAgents: 9999,
        maxConversationsPerMonth: 999999,
        maxTokensPerMonth: 999999999,
        maxIntegrations: 9999,
        maxWorkflowRuns: 99999,
        workflowsEnabled: true,
        memoryEnabled: true,
        analyticsEnabled: true,
        apiAccessEnabled: true,
        dailyCostLimitUsd: 9999,
      },
      features: [
        'Everything in Business',
        'Custom SLA',
        'Dedicated success manager',
        'SSO / SAML',
        'On-premise option',
        'Custom model deployment',
        'Compliance (SOC2, HIPAA)',
      ],
    },
  })

  console.log('✓ Plans seeded:', [free, pro, business, enterprise].map(p => p.name).join(', '))

  // ── INTEGRATIONS ─────────────────────────────────────────────────────
  console.log('Seeding integrations...')

  const GOOGLE_OAUTH = {
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    clientIdEnvKey: 'GOOGLE_CLIENT_ID',
    clientSecretEnvKey: 'GOOGLE_CLIENT_SECRET',
    additionalParams: { access_type: 'offline', prompt: 'consent' },
  }

  const integrations: Array<{
    name: string
    displayName: string
    iconUrl: string
    category: string
    authType: string
    description: string
    oauthConfig?: any
    scopes?: string[]
    capabilities: string[]
  }> = [
    // AI Models
    { name: 'openai', displayName: 'OpenAI', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg', category: 'ai_models', authType: 'API_KEY', description: 'Access GPT-4o, DALL-E 3, Whisper, and embeddings via OpenRouter.', capabilities: ['text_generation', 'image_generation', 'audio_transcription', 'embeddings', 'image_analysis', 'tts'] },
    { name: 'anthropic', displayName: 'Anthropic', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/78/Anthropic_logo.svg', category: 'ai_models', authType: 'API_KEY', description: 'Access Claude 3.5 Sonnet, Haiku, and Opus via OpenRouter.', capabilities: ['text_generation', 'image_analysis'] },
    { name: 'google_ai', displayName: 'Google AI', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg', category: 'ai_models', authType: 'API_KEY', description: 'Access Gemini 1.5 Pro, Flash, and embeddings via OpenRouter.', capabilities: ['text_generation', 'image_analysis', 'embeddings', 'video_understanding'] },
    { name: 'mistral', displayName: 'Mistral AI', iconUrl: 'https://mistral.ai/favicon.ico', category: 'ai_models', authType: 'API_KEY', description: 'Access Mistral Large, Medium, and Nemo via OpenRouter.', capabilities: ['text_generation', 'embeddings', 'function_calling'] },
    { name: 'cohere', displayName: 'Cohere', iconUrl: 'https://cohere.com/favicon.ico', category: 'ai_models', authType: 'API_KEY', description: 'Access Command R+ and embeddings via OpenRouter.', capabilities: ['text_generation', 'embeddings', 'reranking'] },
    { name: 'replicate', displayName: 'Replicate', iconUrl: 'https://replicate.com/favicon.ico', category: 'ai_models', authType: 'API_KEY', description: 'Run open-source ML models including image, audio, and video.', capabilities: ['image_generation', 'text_generation', 'audio', 'video'] },
    { name: 'huggingface', displayName: 'Hugging Face', iconUrl: 'https://huggingface.co/favicon.ico', category: 'ai_models', authType: 'API_KEY', description: 'Access thousands of ML models via the Inference API.', capabilities: ['text_generation', 'embeddings', 'classification', 'text_to_image'] },
    // Productivity
    { name: 'gmail', displayName: 'Gmail', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg', category: 'productivity', authType: 'OAUTH2', description: 'Send emails, create drafts, search inbox, manage labels.', oauthConfig: GOOGLE_OAUTH, scopes: ['https://www.googleapis.com/auth/gmail.send', 'https://www.googleapis.com/auth/gmail.readonly', 'https://www.googleapis.com/auth/gmail.modify'], capabilities: ['send_email', 'create_draft', 'reply_to_email', 'list_emails', 'search_emails', 'get_email', 'mark_as_read', 'add_label', 'forward_email'] },
    { name: 'google_calendar', displayName: 'Google Calendar', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg', category: 'productivity', authType: 'OAUTH2', description: 'Create events, check availability, manage your calendar.', oauthConfig: GOOGLE_OAUTH, scopes: ['https://www.googleapis.com/auth/calendar', 'https://www.googleapis.com/auth/calendar.events'], capabilities: ['create_event', 'list_events', 'update_event', 'delete_event', 'get_free_slots', 'check_availability'] },
    { name: 'google_sheets', displayName: 'Google Sheets', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg', category: 'productivity', authType: 'OAUTH2', description: 'Read, write, and update spreadsheet data.', oauthConfig: GOOGLE_OAUTH, scopes: ['https://www.googleapis.com/auth/spreadsheets'], capabilities: ['read_rows', 'append_row', 'update_cell', 'delete_row', 'create_spreadsheet', 'batch_update', 'sheets_formula'] },
    { name: 'google_drive', displayName: 'Google Drive', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg', category: 'productivity', authType: 'OAUTH2', description: 'Upload, download, organize files in Google Drive.', oauthConfig: GOOGLE_OAUTH, scopes: ['https://www.googleapis.com/auth/drive'], capabilities: ['upload_file', 'download_file', 'list_files', 'search_files', 'create_folder', 'share_file'] },
    { name: 'notion', displayName: 'Notion', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png', category: 'productivity', authType: 'OAUTH2', description: 'Create pages, query databases, search your workspace.', oauthConfig: { authUrl: 'https://api.notion.com/v1/oauth/authorize', tokenUrl: 'https://api.notion.com/v1/oauth/token', clientIdEnvKey: 'NOTION_CLIENT_ID', clientSecretEnvKey: 'NOTION_CLIENT_SECRET', additionalParams: { response_type: 'code', owner: 'user' } }, capabilities: ['create_page', 'get_page', 'update_page', 'query_database', 'append_blocks', 'search_pages'] },
    { name: 'airtable', displayName: 'Airtable', iconUrl: 'https://airtable.com/favicon.ico', category: 'productivity', authType: 'OAUTH2', description: 'Create, read, update, and search Airtable records.', oauthConfig: { authUrl: 'https://airtable.com/oauth2/v1/authorize', tokenUrl: 'https://airtable.com/oauth2/v1/token', clientIdEnvKey: 'AIRTABLE_CLIENT_ID', clientSecretEnvKey: 'AIRTABLE_CLIENT_SECRET', additionalParams: {} }, scopes: ['data.records:read', 'data.records:write', 'schema.bases:read'], capabilities: ['list_records', 'create_record', 'update_record', 'delete_record', 'search_records', 'bulk_upsert'] },
    { name: 'outlook', displayName: 'Microsoft Outlook', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/df/Microsoft_Office_Outlook_%282018%E2%80%93present%29.svg', category: 'productivity', authType: 'OAUTH2', description: 'Send and manage Outlook emails.', oauthConfig: { authUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize', tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token', clientIdEnvKey: 'MICROSOFT_CLIENT_ID', clientSecretEnvKey: 'MICROSOFT_CLIENT_SECRET', additionalParams: {} }, scopes: ['Mail.Send', 'Mail.Read', 'offline_access'], capabilities: ['send_email', 'list_emails', 'create_draft', 'reply_to_email', 'search_emails'] },
    // Communication
    { name: 'slack', displayName: 'Slack', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b9/Slack_Technologies_Logo.svg', category: 'communication', authType: 'OAUTH2', description: 'Post messages, upload files, manage channels and DMs.', oauthConfig: { authUrl: 'https://slack.com/oauth/v2/authorize', tokenUrl: 'https://slack.com/api/oauth.v2.access', clientIdEnvKey: 'SLACK_CLIENT_ID', clientSecretEnvKey: 'SLACK_CLIENT_SECRET', additionalParams: {} }, scopes: ['chat:write', 'files:write', 'channels:read', 'users:read', 'im:write'], capabilities: ['post_message', 'post_to_channel', 'upload_file', 'create_thread_reply', 'list_channels', 'get_user', 'add_reaction', 'send_dm'] },
    { name: 'discord', displayName: 'Discord', iconUrl: 'https://assets-global.website-files.com/6257adef93867e50d84d30e2/636e0a6ca814282eca7172c6_icon_clyde_white_RGB.svg', category: 'communication', authType: 'OAUTH2', description: 'Send messages, create threads, manage Discord channels.', oauthConfig: { authUrl: 'https://discord.com/api/oauth2/authorize', tokenUrl: 'https://discord.com/api/oauth2/token', clientIdEnvKey: 'DISCORD_CLIENT_ID', clientSecretEnvKey: 'DISCORD_CLIENT_SECRET', additionalParams: { permissions: '2048' } }, scopes: ['bot', 'applications.commands'], capabilities: ['send_message', 'send_embed', 'create_thread', 'list_channels', 'get_member', 'pin_message'] },
    { name: 'telegram', displayName: 'Telegram', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/82/Telegram_logo.svg', category: 'communication', authType: 'API_KEY', description: 'Send messages, photos, and documents via Telegram Bot API.', capabilities: ['send_message', 'send_photo', 'send_document', 'send_audio', 'send_video'] },
    { name: 'whatsapp', displayName: 'WhatsApp Business', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg', category: 'communication', authType: 'API_KEY', description: 'Send messages via the WhatsApp Business Cloud API.', capabilities: ['send_text', 'send_media', 'send_template', 'reply_message', 'send_interactive'] },
    { name: 'twilio', displayName: 'Twilio', iconUrl: 'https://www.twilio.com/favicon.ico', category: 'communication', authType: 'API_KEY', description: 'Send SMS, WhatsApp messages, and make voice calls.', capabilities: ['send_sms', 'send_whatsapp', 'make_call', 'send_voice_message', 'check_delivery'] },
    { name: 'sendgrid', displayName: 'SendGrid', iconUrl: 'https://sendgrid.com/favicon.ico', category: 'communication', authType: 'API_KEY', description: 'Send transactional and marketing emails at scale.', capabilities: ['send_email', 'send_template_email', 'send_bulk', 'track_opens', 'track_clicks'] },
    { name: 'postmark', displayName: 'Postmark', iconUrl: 'https://postmarkapp.com/favicon.ico', category: 'communication', authType: 'API_KEY', description: 'High-deliverability transactional email.', capabilities: ['send_email', 'send_with_template', 'get_message_details', 'list_sent'] },
    { name: 'mailchimp', displayName: 'Mailchimp', iconUrl: 'https://mailchimp.com/favicon.ico', category: 'communication', authType: 'OAUTH2', description: 'Manage subscribers and send email campaigns.', oauthConfig: { authUrl: 'https://login.mailchimp.com/oauth2/authorize', tokenUrl: 'https://login.mailchimp.com/oauth2/token', clientIdEnvKey: 'MAILCHIMP_CLIENT_ID', clientSecretEnvKey: 'MAILCHIMP_CLIENT_SECRET', additionalParams: {} }, capabilities: ['add_subscriber', 'update_subscriber', 'send_campaign', 'list_campaigns', 'create_tag'] },
    // CRM
    { name: 'hubspot', displayName: 'HubSpot', iconUrl: 'https://www.hubspot.com/hubfs/HubSpot_Logos/HubSpot-Inversed-Favicon.png', category: 'crm', authType: 'OAUTH2', description: 'Manage contacts, deals, notes, and tasks in HubSpot CRM.', oauthConfig: { authUrl: 'https://app.hubspot.com/oauth/authorize', tokenUrl: 'https://api.hubapi.com/oauth/v1/token', clientIdEnvKey: 'HUBSPOT_CLIENT_ID', clientSecretEnvKey: 'HUBSPOT_CLIENT_SECRET', additionalParams: {} }, scopes: ['crm.objects.contacts.write', 'crm.objects.contacts.read', 'crm.objects.deals.write', 'crm.objects.deals.read', 'crm.lists.write'], capabilities: ['create_contact', 'update_contact', 'get_contact', 'list_contacts', 'search_contacts', 'create_deal', 'update_deal', 'create_note', 'create_task', 'add_to_list'] },
    { name: 'salesforce', displayName: 'Salesforce', iconUrl: 'https://www.salesforce.com/favicon.ico', category: 'crm', authType: 'OAUTH2', description: 'Manage leads, opportunities, and accounts in Salesforce.', oauthConfig: { authUrl: 'https://login.salesforce.com/services/oauth2/authorize', tokenUrl: 'https://login.salesforce.com/services/oauth2/token', clientIdEnvKey: 'SALESFORCE_CLIENT_ID', clientSecretEnvKey: 'SALESFORCE_CLIENT_SECRET', additionalParams: {} }, scopes: ['api', 'refresh_token'], capabilities: ['create_record', 'update_record', 'get_record', 'query_soql', 'create_lead', 'convert_lead', 'create_opportunity', 'add_activity'] },
    { name: 'pipedrive', displayName: 'Pipedrive', iconUrl: 'https://www.pipedrive.com/favicon.ico', category: 'crm', authType: 'OAUTH2', description: 'Manage persons, deals, and activities in Pipedrive.', oauthConfig: { authUrl: 'https://oauth.pipedrive.com/auth/authorization', tokenUrl: 'https://oauth.pipedrive.com/auth/token', clientIdEnvKey: 'PIPEDRIVE_CLIENT_ID', clientSecretEnvKey: 'PIPEDRIVE_CLIENT_SECRET', additionalParams: {} }, capabilities: ['create_person', 'create_deal', 'update_deal', 'move_deal_stage', 'add_activity', 'search', 'get_pipeline'] },
    { name: 'freshdesk', displayName: 'Freshdesk', iconUrl: 'https://freshdesk.com/favicon.ico', category: 'crm', authType: 'API_KEY', description: 'Create and manage support tickets and contacts.', capabilities: ['create_ticket', 'update_ticket', 'list_tickets', 'add_reply', 'create_contact', 'change_priority'] },
    { name: 'zendesk', displayName: 'Zendesk', iconUrl: 'https://www.zendesk.com/favicon.ico', category: 'crm', authType: 'OAUTH2', description: 'Create and manage Zendesk support tickets.', oauthConfig: { authUrl: 'https://{subdomain}.zendesk.com/oauth/authorizations/new', tokenUrl: 'https://{subdomain}.zendesk.com/oauth/tokens', clientIdEnvKey: 'ZENDESK_CLIENT_ID', clientSecretEnvKey: 'ZENDESK_CLIENT_SECRET', additionalParams: {} }, capabilities: ['create_ticket', 'update_ticket', 'list_tickets', 'search_tickets', 'create_user', 'add_comment'] },
    { name: 'intercom', displayName: 'Intercom', iconUrl: 'https://www.intercom.com/favicon.ico', category: 'crm', authType: 'OAUTH2', description: 'Manage contacts and conversations in Intercom.', oauthConfig: { authUrl: 'https://app.intercom.com/oauth', tokenUrl: 'https://api.intercom.io/auth/eagle/token', clientIdEnvKey: 'INTERCOM_CLIENT_ID', clientSecretEnvKey: 'INTERCOM_CLIENT_SECRET', additionalParams: {} }, capabilities: ['create_contact', 'send_message', 'create_conversation', 'search_contacts', 'add_tag'] },
    // Developer
    { name: 'github', displayName: 'GitHub', iconUrl: 'https://github.com/favicon.ico', category: 'developer', authType: 'OAUTH2', description: 'Create issues, PRs, and manage repositories on GitHub.', oauthConfig: { authUrl: 'https://github.com/login/oauth/authorize', tokenUrl: 'https://github.com/login/oauth/access_token', clientIdEnvKey: 'GITHUB_CLIENT_ID', clientSecretEnvKey: 'GITHUB_CLIENT_SECRET', additionalParams: {} }, scopes: ['repo', 'read:user', 'user:email'], capabilities: ['create_issue', 'list_issues', 'update_issue', 'comment_on_issue', 'create_pull_request', 'merge_pull_request', 'get_file', 'create_file', 'list_repos', 'get_repo_info'] },
    { name: 'gitlab', displayName: 'GitLab', iconUrl: 'https://gitlab.com/favicon.ico', category: 'developer', authType: 'OAUTH2', description: 'Create issues, merge requests, and trigger pipelines on GitLab.', oauthConfig: { authUrl: 'https://gitlab.com/oauth/authorize', tokenUrl: 'https://gitlab.com/oauth/token', clientIdEnvKey: 'GITLAB_CLIENT_ID', clientSecretEnvKey: 'GITLAB_CLIENT_SECRET', additionalParams: {} }, scopes: ['api'], capabilities: ['create_issue', 'create_merge_request', 'get_pipeline', 'trigger_pipeline', 'get_file', 'list_repos'] },
    { name: 'jira', displayName: 'Jira', iconUrl: 'https://www.atlassian.com/favicon.ico', category: 'developer', authType: 'OAUTH2', description: 'Create and manage Jira issues, sprints, and projects.', oauthConfig: { authUrl: 'https://auth.atlassian.com/authorize', tokenUrl: 'https://auth.atlassian.com/oauth/token', clientIdEnvKey: 'JIRA_CLIENT_ID', clientSecretEnvKey: 'JIRA_CLIENT_SECRET', additionalParams: { audience: 'api.atlassian.com' } }, scopes: ['read:jira-work', 'write:jira-work', 'offline_access'], capabilities: ['create_issue', 'update_issue', 'get_issue', 'add_comment', 'list_issues', 'search_jql', 'change_status'] },
    { name: 'linear', displayName: 'Linear', iconUrl: 'https://linear.app/favicon.ico', category: 'developer', authType: 'OAUTH2', description: 'Create and manage Linear issues, projects, and roadmaps.', oauthConfig: { authUrl: 'https://linear.app/oauth/authorize', tokenUrl: 'https://api.linear.app/oauth/token', clientIdEnvKey: 'LINEAR_CLIENT_ID', clientSecretEnvKey: 'LINEAR_CLIENT_SECRET', additionalParams: {} }, scopes: ['read', 'write'], capabilities: ['create_issue', 'update_issue', 'add_comment', 'assign_issue', 'list_issues', 'change_status', 'get_roadmap'] },
    { name: 'trello', displayName: 'Trello', iconUrl: 'https://trello.com/favicon.ico', category: 'developer', authType: 'OAUTH2', description: 'Create and move cards across Trello boards.', oauthConfig: { authUrl: 'https://trello.com/1/OAuthAuthorizeToken', tokenUrl: 'https://trello.com/1/OAuthGetAccessToken', clientIdEnvKey: 'TRELLO_CLIENT_ID', clientSecretEnvKey: 'TRELLO_CLIENT_SECRET', additionalParams: { expiration: 'never', scope: 'read,write' } }, capabilities: ['create_card', 'update_card', 'move_card', 'list_boards', 'list_cards', 'add_comment'] },
    { name: 'asana', displayName: 'Asana', iconUrl: 'https://asana.com/favicon.ico', category: 'developer', authType: 'OAUTH2', description: 'Create and manage tasks and projects in Asana.', oauthConfig: { authUrl: 'https://app.asana.com/-/oauth_authorize', tokenUrl: 'https://app.asana.com/-/oauth_token', clientIdEnvKey: 'ASANA_CLIENT_ID', clientSecretEnvKey: 'ASANA_CLIENT_SECRET', additionalParams: {} }, capabilities: ['create_task', 'update_task', 'list_tasks', 'add_comment', 'assign_task', 'create_project'] },
    { name: 'monday', displayName: 'Monday.com', iconUrl: 'https://monday.com/favicon.ico', category: 'developer', authType: 'OAUTH2', description: 'Create and update items across Monday.com boards.', oauthConfig: { authUrl: 'https://auth.monday.com/oauth2/authorize', tokenUrl: 'https://auth.monday.com/oauth2/token', clientIdEnvKey: 'MONDAY_CLIENT_ID', clientSecretEnvKey: 'MONDAY_CLIENT_SECRET', additionalParams: {} }, capabilities: ['create_item', 'update_item', 'list_boards', 'move_item_column', 'create_group'] },
    { name: 'clickup', displayName: 'ClickUp', iconUrl: 'https://clickup.com/favicon.ico', category: 'developer', authType: 'OAUTH2', description: 'Create and manage ClickUp tasks and spaces.', oauthConfig: { authUrl: 'https://app.clickup.com/api', tokenUrl: 'https://api.clickup.com/api/v2/oauth/token', clientIdEnvKey: 'CLICKUP_CLIENT_ID', clientSecretEnvKey: 'CLICKUP_CLIENT_SECRET', additionalParams: {} }, capabilities: ['create_task', 'update_task', 'list_tasks', 'assign_task', 'change_status'] },
    // Finance
    { name: 'stripe', displayName: 'Stripe', iconUrl: 'https://stripe.com/favicon.ico', category: 'finance', authType: 'OAUTH2', description: 'Create charges, subscriptions, invoices, and manage customers.', oauthConfig: { authUrl: 'https://connect.stripe.com/oauth/authorize', tokenUrl: 'https://connect.stripe.com/oauth/token', clientIdEnvKey: 'STRIPE_CLIENT_ID', clientSecretEnvKey: 'STRIPE_CLIENT_SECRET', additionalParams: { response_type: 'code', scope: 'read_write' } }, capabilities: ['create_customer', 'create_charge', 'create_subscription', 'create_invoice', 'list_payments', 'create_refund', 'create_payment_link', 'get_subscription', 'cancel_subscription', 'create_coupon'] },
    { name: 'paypal', displayName: 'PayPal', iconUrl: 'https://www.paypal.com/favicon.ico', category: 'finance', authType: 'OAUTH2', description: 'Create orders, capture payments, manage subscriptions.', oauthConfig: { authUrl: 'https://www.paypal.com/signin/authorize', tokenUrl: 'https://api.paypal.com/v1/oauth2/token', clientIdEnvKey: 'PAYPAL_CLIENT_ID', clientSecretEnvKey: 'PAYPAL_CLIENT_SECRET', additionalParams: {} }, capabilities: ['create_order', 'capture_payment', 'create_refund', 'create_subscription', 'list_transactions', 'get_order'] },
    { name: 'quickbooks', displayName: 'QuickBooks', iconUrl: 'https://quickbooks.intuit.com/favicon.ico', category: 'finance', authType: 'OAUTH2', description: 'Create invoices, customers, and expenses in QuickBooks.', oauthConfig: { authUrl: 'https://appcenter.intuit.com/connect/oauth2', tokenUrl: 'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer', clientIdEnvKey: 'QBO_CLIENT_ID', clientSecretEnvKey: 'QBO_CLIENT_SECRET', additionalParams: {} }, capabilities: ['create_invoice', 'create_customer', 'create_expense', 'list_transactions', 'get_balance'] },
    { name: 'xero', displayName: 'Xero', iconUrl: 'https://www.xero.com/favicon.ico', category: 'finance', authType: 'OAUTH2', description: 'Create invoices, bills, and manage accounts in Xero.', oauthConfig: { authUrl: 'https://login.xero.com/identity/connect/authorize', tokenUrl: 'https://identity.xero.com/connect/token', clientIdEnvKey: 'XERO_CLIENT_ID', clientSecretEnvKey: 'XERO_CLIENT_SECRET', additionalParams: {} }, capabilities: ['create_invoice', 'get_contacts', 'create_bill', 'list_accounts', 'get_bank_summary'] },
    // Database
    { name: 'postgresql_ext', displayName: 'PostgreSQL', iconUrl: 'https://www.postgresql.org/favicon.ico', category: 'database', authType: 'BASIC', description: 'Execute SQL queries on any PostgreSQL database.', capabilities: ['execute_query', 'insert_rows', 'update_rows', 'delete_rows', 'upsert_rows', 'bulk_insert'] },
    { name: 'mysql', displayName: 'MySQL', iconUrl: 'https://www.mysql.com/favicon.ico', category: 'database', authType: 'BASIC', description: 'Execute SQL queries on any MySQL database.', capabilities: ['execute_query', 'insert_rows', 'update_rows', 'delete_rows', 'upsert_rows'] },
    { name: 'mongodb', displayName: 'MongoDB', iconUrl: 'https://www.mongodb.com/favicon.ico', category: 'database', authType: 'BASIC', description: 'Find, insert, update, and aggregate MongoDB documents.', capabilities: ['find', 'find_one', 'insert_one', 'insert_many', 'update_one', 'update_many', 'delete_one', 'aggregate'] },
    { name: 'redis_ext', displayName: 'Redis', iconUrl: 'https://redis.io/favicon.ico', category: 'database', authType: 'BASIC', description: 'Get, set, and manage Redis data structures.', capabilities: ['get', 'set', 'delete', 'publish', 'list_push', 'list_pop', 'hash_get', 'hash_set', 'expire'] },
    { name: 'supabase', displayName: 'Supabase', iconUrl: 'https://supabase.com/favicon.ico', category: 'database', authType: 'API_KEY', description: 'Read and write Supabase tables and call RPC functions.', capabilities: ['select', 'insert', 'update', 'delete', 'rpc_call', 'storage_upload', 'realtime_subscribe'] },
    // Storage
    { name: 'aws_s3', displayName: 'AWS S3', iconUrl: 'https://aws.amazon.com/favicon.ico', category: 'storage', authType: 'API_KEY', description: 'Upload, download, and manage files in AWS S3.', capabilities: ['upload_file', 'download_file', 'list_files', 'delete_file', 'create_presigned_url', 'copy_file'] },
    { name: 'cloudflare_r2', displayName: 'Cloudflare R2', iconUrl: 'https://www.cloudflare.com/favicon.ico', category: 'storage', authType: 'API_KEY', description: 'Upload, download, and manage files in Cloudflare R2.', capabilities: ['upload_file', 'download_file', 'list_files', 'delete_file'] },
    { name: 'dropbox', displayName: 'Dropbox', iconUrl: 'https://www.dropbox.com/favicon.ico', category: 'storage', authType: 'OAUTH2', description: 'Upload, download, and share files in Dropbox.', oauthConfig: { authUrl: 'https://www.dropbox.com/oauth2/authorize', tokenUrl: 'https://api.dropboxapi.com/oauth2/token', clientIdEnvKey: 'DROPBOX_CLIENT_ID', clientSecretEnvKey: 'DROPBOX_CLIENT_SECRET', additionalParams: { token_access_type: 'offline' } }, capabilities: ['upload_file', 'download_file', 'list_folder', 'create_folder', 'share_file', 'search_files'] },
    { name: 'box', displayName: 'Box', iconUrl: 'https://www.box.com/favicon.ico', category: 'storage', authType: 'OAUTH2', description: 'Upload, download, and manage Box files.', oauthConfig: { authUrl: 'https://account.box.com/api/oauth2/authorize', tokenUrl: 'https://api.box.com/oauth2/token', clientIdEnvKey: 'BOX_CLIENT_ID', clientSecretEnvKey: 'BOX_CLIENT_SECRET', additionalParams: {} }, capabilities: ['upload_file', 'download_file', 'list_folder', 'share_file', 'create_folder'] },
    // Analytics
    { name: 'google_analytics', displayName: 'Google Analytics', iconUrl: 'https://analytics.google.com/favicon.ico', category: 'analytics', authType: 'OAUTH2', description: 'Fetch traffic, conversions, and audience analytics.', oauthConfig: GOOGLE_OAUTH, scopes: ['https://www.googleapis.com/auth/analytics.readonly'], capabilities: ['get_report', 'get_realtime_data', 'list_goals', 'list_events'] },
    { name: 'mixpanel', displayName: 'Mixpanel', iconUrl: 'https://mixpanel.com/favicon.ico', category: 'analytics', authType: 'API_KEY', description: 'Track events and fetch funnel and retention analytics.', capabilities: ['track_event', 'get_funnel', 'get_retention', 'get_user_properties'] },
    { name: 'segment', displayName: 'Segment', iconUrl: 'https://segment.com/favicon.ico', category: 'analytics', authType: 'API_KEY', description: 'Track and identify users across your product.', capabilities: ['track', 'identify', 'page', 'group', 'alias'] },
    { name: 'amplitude', displayName: 'Amplitude', iconUrl: 'https://amplitude.com/favicon.ico', category: 'analytics', authType: 'API_KEY', description: 'Track events and fetch cohort and funnel analysis.', capabilities: ['track_event', 'get_cohort', 'get_funnel_analysis', 'get_chart'] },
    { name: 'posthog', displayName: 'PostHog', iconUrl: 'https://posthog.com/favicon.ico', category: 'analytics', authType: 'API_KEY', description: 'Capture events and manage feature flags in PostHog.', capabilities: ['capture_event', 'create_feature_flag', 'get_insights', 'list_persons'] },
    // E-commerce
    { name: 'shopify', displayName: 'Shopify', iconUrl: 'https://www.shopify.com/favicon.ico', category: 'ecommerce', authType: 'OAUTH2', description: 'Manage products, orders, and customers in Shopify.', oauthConfig: { authUrl: 'https://{shop}.myshopify.com/admin/oauth/authorize', tokenUrl: 'https://{shop}.myshopify.com/admin/oauth/access_token', clientIdEnvKey: 'SHOPIFY_CLIENT_ID', clientSecretEnvKey: 'SHOPIFY_CLIENT_SECRET', additionalParams: {} }, scopes: ['read_products', 'write_products', 'read_orders', 'write_orders', 'read_customers'], capabilities: ['list_products', 'create_product', 'list_orders', 'get_order', 'update_order', 'list_customers', 'get_customer'] },
    { name: 'woocommerce', displayName: 'WooCommerce', iconUrl: 'https://woocommerce.com/favicon.ico', category: 'ecommerce', authType: 'API_KEY', description: 'Manage products and orders in WooCommerce.', capabilities: ['list_products', 'create_order', 'list_orders', 'get_order', 'update_order_status'] },
    { name: 'square', displayName: 'Square', iconUrl: 'https://squareup.com/favicon.ico', category: 'ecommerce', authType: 'OAUTH2', description: 'Process payments and manage customers in Square.', oauthConfig: { authUrl: 'https://connect.squareup.com/oauth2/authorize', tokenUrl: 'https://connect.squareup.com/oauth2/token', clientIdEnvKey: 'SQUARE_CLIENT_ID', clientSecretEnvKey: 'SQUARE_CLIENT_SECRET', additionalParams: {} }, capabilities: ['create_payment', 'list_orders', 'create_customer', 'get_catalog', 'get_inventory'] },
    // Utility
    { name: 'http_request', displayName: 'HTTP Request', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/10/HTTP_logo.svg', category: 'utility', authType: 'NONE', description: 'Make any HTTP request to any REST API or URL.', capabilities: ['get', 'post', 'put', 'patch', 'delete', 'head'] },
    { name: 'webhook_generic', displayName: 'Webhook', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/ce/Cloud-API-Logo.svg', category: 'utility', authType: 'NONE', description: 'Receive and send webhook events with HMAC verification.', capabilities: ['receive_webhook', 'send_webhook', 'verify_signature'] },
    { name: 'rss_feed', displayName: 'RSS Feed', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/43/Feed-icon.svg', category: 'utility', authType: 'NONE', description: 'Parse RSS and Atom feeds, check for new items.', capabilities: ['get_feed', 'parse_items', 'check_for_new'] },
  ]

  for (const integration of integrations) {
    await prisma.integration.upsert({
      where: { name: integration.name },
      update: {
        displayName: integration.displayName,
        iconUrl: integration.iconUrl,
        category: integration.category,
        description: integration.description,
        authType: integration.authType as any,
        oauthConfig: integration.oauthConfig ?? {},
        scopes: integration.scopes ?? [],
        capabilities: integration.capabilities ?? [],
        isActive: true,
      },
      create: {
        name: integration.name,
        displayName: integration.displayName,
        iconUrl: integration.iconUrl,
        category: integration.category,
        description: integration.description,
        authType: integration.authType as any,
        oauthConfig: integration.oauthConfig ?? {},
        scopes: integration.scopes ?? [],
        capabilities: integration.capabilities ?? [],
        isActive: true,
        source: 'builtin',
      },
    })
  }

  console.log(`✓ ${integrations.length} integrations seeded`)

  // ── DEV ADMIN USER + WORKSPACE ─────────────────────────────────────
  console.log('Seeding dev user...')

  const passwordHash = await bcrypt.hash('Admin1234!', 12)

  const devUser = await prisma.user.upsert({
    where: { email: 'admin@neotrix.dev' },
    update: {},
    create: {
      email: 'admin@neotrix.dev',
      emailNormalized: 'admin@neotrix.dev',
      passwordHash,
      name: 'Admin User',
      timezone: 'UTC',
      emailVerified: true,
      onboardingCompleted: true,
      planId: free.id,
    },
  })

  const devWorkspace = await prisma.workspace.upsert({
    where: { slug: 'dev-workspace' },
    update: {},
    create: {
      name: 'Dev Workspace',
      slug: 'dev-workspace',
      ownerId: devUser.id,
      planId: free.id,
      settings: {
        defaultModel: null,
        timezone: 'UTC',
        brandColor: '#7B2FBE',
        slackNotifications: false,
        emailNotifications: false,
        allowedDomains: [],
        maxAgentTokensPerDay: null,
      },
    },
  })

  await prisma.workspaceMember.upsert({
    where: { workspaceId_userId: { workspaceId: devWorkspace.id, userId: devUser.id } },
    update: {},
    create: {
      workspaceId: devWorkspace.id,
      userId: devUser.id,
      role: 'OWNER',
      permissions: {
        canCreateAgents: true,
        canDeleteAgents: true,
        canManageIntegrations: true,
        canViewBilling: true,
        canInviteMembers: true,
        canManageWorkflows: true,
        canViewAuditLog: true,
      },
    },
  })

  // ── DEV SUBSCRIPTION ──────────────────────────────────────────────
  await prisma.subscription.upsert({
    where: { workspaceId: devWorkspace.id },
    update: {},
    create: {
      workspaceId: devWorkspace.id,
      planId: free.id,
      status: 'active',
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  })

  // ── DEFAULT SALES PIPELINE ─────────────────────────────────────────
  const existingPipeline = await prisma.pipeline.findFirst({
    where: { workspaceId: devWorkspace.id, recordType: 'deal' },
  })

  if (!existingPipeline) {
    await prisma.pipeline.create({
      data: {
        workspaceId: devWorkspace.id,
        name: 'Sales Pipeline',
        recordType: 'deal',
        stages: [
          { id: 's1', name: 'Lead',        color: '#7B2FBE', probability: 10,  position: 0, automationRules: [] },
          { id: 's2', name: 'Qualified',   color: '#00E5CC', probability: 30,  position: 1, automationRules: [] },
          { id: 's3', name: 'Proposal',    color: '#FF6B00', probability: 60,  position: 2, automationRules: [] },
          { id: 's4', name: 'Negotiation', color: '#3B82F6', probability: 80,  position: 3, automationRules: [] },
          { id: 's5', name: 'Won',         color: '#10B981', probability: 100, position: 4, automationRules: [] },
          { id: 's6', name: 'Lost',        color: '#EF4444', probability: 0,   position: 5, automationRules: [] },
        ],
      },
    })
  }

  console.log(`✓ Dev user: admin@neotrix.dev / Admin1234!`)
  console.log(`✓ Dev workspace: dev-workspace (${devWorkspace.id})`)
  console.log(`✓ Subscription: free plan, active`)
  console.log(`✓ Sales pipeline: 6 stages`)
  console.log('\n🎉 Seed complete!')
}

main()
  .catch(e => {
    console.error('Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
