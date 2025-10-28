# Plataforma Dual: Formulários Premium + WhatsApp Dashboard

## Project Overview
Integrated system combining a premium forms platform with lead qualification and a real-time WhatsApp dashboard with automatically synchronized labels. This is a dual platform with separate frontend/backend for forms and WhatsApp functionality.

## Last Updated
October 28, 2025 - Fresh GitHub import configured for Replit environment

## Tech Stack
- **Frontend**: React 18.3.1 + TypeScript 5.8.3, Vite 5.4.19, shadcn/ui components, Tailwind CSS
- **Backend**: Node.js 20.x, Express 5.1.0, tsx for TypeScript execution
- **Database**: PostgreSQL (Replit Database) via Drizzle ORM 0.44.6
- **Integrations**: Supabase (forms storage), Evolution API (WhatsApp - optional)

## Project Structure
```
.
├── client_form/          # Forms frontend (React/Vite)
├── client_whatsapp/      # WhatsApp dashboard frontend
├── server_form/          # Express backend server
│   └── index.ts         # Main server entry point
├── server_whatsapp/      # WhatsApp backend logic
├── shared_form/          # Shared schema and types (Drizzle)
│   └── schema.ts        # Database schema (9 tables)
├── shared_whatsapp/      # WhatsApp shared types
└── vite.config.ts       # Vite configuration (configured for Replit proxy)
```

## Replit Configuration

### Workflow
- **Name**: Server
- **Command**: `npm run dev` (runs `tsx server_form/index.ts`)
- **Port**: 5000 (frontend and backend)
- **Host**: 0.0.0.0 (required for Replit)
- **Proxy**: Configured with `allowedHosts: true` in vite.config.ts

### Database
- **Type**: PostgreSQL (Replit managed)
- **Environment Variable**: `DATABASE_URL` (automatically provided by Replit)
- **Schema Management**: Drizzle Kit (`npm run db:push`)
- **Tables**: 9 tables including forms, submissions, leads, WhatsApp labels, sessions, and history

### Deployment
- **Type**: Autoscale (stateless website)
- **Build Command**: `npm run build`
- **Run Command**: `npm start` (production mode)

## Environment Variables / Secrets

### Required (Auto-provided by Replit)
- `DATABASE_URL` - PostgreSQL connection string

### Optional (User Configured)
Configure in Tools → Secrets:
- `SUPABASE_URL` - Supabase project URL (for forms storage)
- `SUPABASE_ANON_KEY` - Supabase anonymous key (for forms storage)

Evolution API credentials can be configured via the WhatsApp settings UI (`/whatsapp/settings`).

## Setup Instructions

### After Fresh Import
1. Database is already created via Replit Database tool
2. Dependencies installed with `npm install --legacy-peer-deps`
3. Schema pushed with `npm run db:push`
4. Server configured to run on port 5000
5. WhatsApp labels auto-initialized on first server start

### Optional Supabase Integration
If you want to use Supabase for forms storage:
1. Add `SUPABASE_URL` to Secrets
2. Add `SUPABASE_ANON_KEY` to Secrets
3. Restart the server
4. System will automatically sync data from Supabase on startup

### Optional WhatsApp Integration
If you want real WhatsApp messaging via Evolution API:
1. Navigate to `/whatsapp/settings`
2. Enter Evolution API credentials
3. Test connection
4. Start sending messages

### WhatsApp Contact Capture (N8N Integration)
To automatically capture contact data when users access forms via WhatsApp:
1. Configure Evolution API credentials at `/whatsapp/settings`
2. Create form link with phone parameter: `/form/FORM_ID?ref=PHONE_NUMBER`
3. Send this link via N8N automation or WhatsApp
4. Form will automatically:
   - Fetch contact name and profile from Evolution API
   - Pre-fill phone and name fields
   - Lock phone field to prevent editing
   - Display verification badge
   - Track form access for analytics

## Key Features

### Forms Platform
- Drag-and-drop form creation
- Lead scoring and qualification system
- Custom completion pages
- Design templates
- Real-time analytics
- **Automatic WhatsApp Contact Capture** - Forms accessed via `?ref=PHONE` automatically capture and pre-fill contact information

### WhatsApp Dashboard
- Conversation management
- Multi-media support (text, images, audio, video)
- Real-time label system showing customer stage
- Demo mode (works without Evolution API)
- Auto-polling every 10 seconds

### Label Synchronization System
Labels automatically update based on form status:
- ✅ Aprovado (Approved) - Completed and approved
- ❌ Não Aprovado (Rejected) - Completed but not approved
- 📊 Em Análise (Pending) - Complete awaiting approval
- ⏳ Incompleto (Incomplete) - Started but not finished
- 👀 Visualizou (Opened) - Opened but not started
- 📧 Aguardando (Sent) - Link sent but not viewed
- ❓ Não fez (Not Sent) - No form record

## Common Commands

```bash
# Development
npm run dev              # Start dev server with Vite HMR

# Production
npm run build           # Build frontend for production
npm start               # Start production server

# Database
npm run db:push         # Sync database schema

# Maintenance
npm install --legacy-peer-deps  # Reinstall dependencies
```

## Troubleshooting

### Server won't start
- Check if DATABASE_URL is set: `env | grep DATABASE_URL`
- Reinstall dependencies: `npm install --legacy-peer-deps`
- Push schema again: `npm run db:push`

### Frontend not loading
- Verify Vite config has `allowedHosts: true` ✅ (already configured)
- Check server is running on 0.0.0.0:5000 ✅ (already configured)
- Clear browser cache and hard reload

### Forms not working
- Configure Supabase secrets in Tools → Secrets
- Restart server after adding secrets
- Check logs for sync errors

### WhatsApp not working
- System works in demo mode without Evolution API
- For real WhatsApp: configure Evolution API at `/whatsapp/settings`
- Check Evolution API credentials and connection

## Important Notes

1. **Port 5000 is mandatory** - Replit only allows port 5000 for frontend
2. **Host must be 0.0.0.0** - Required for Replit proxy to work
3. **allowedHosts: true** - Required in Vite config for iframe proxy
4. **Database is auto-managed** - No manual PostgreSQL setup needed
5. **Auto-initialization** - WhatsApp labels created automatically on first start
6. **Dual platform** - Forms and WhatsApp are separate but integrated
7. **Legacy peer deps** - Required for npm install due to dependency conflicts

## Architecture Decisions

### Why Dual Database?
- **Supabase**: Secure, scalable forms storage with built-in auth
- **PostgreSQL**: Low-latency WhatsApp real-time management
- **Sync endpoint**: `/api/leads/sync-from-supabase` bridges the two

### Why Express + Vite?
- Express serves both API and static files
- Vite provides HMR in development
- Single server simplifies Replit deployment
- Production mode serves pre-built static files

### Why Port 5000?
- Only port not firewalled in Replit
- Simplifies proxy configuration
- No port conflicts

## Recent Changes
- October 28, 2025: Fresh import configured for Replit environment
- Database schema pushed successfully
- Workflow configured and running
- Frontend verified and accessible
- Deployment configuration set to autoscale
- Documentation created
- **Automatic WhatsApp Contact Capture implemented:**
  - Forms can now auto-capture WhatsApp contact data via URL parameter `?ref=PHONE_NUMBER`
  - New endpoint: GET `/api/whatsapp/contact/:phoneNumber` - Fetches contact info from Evolution API
    - Searches both Evolution API contacts (2020+) AND chats (654+) for maximum data retrieval
    - Uses `remoteJid` field to extract phone numbers (e.g., "553192752093@s.whatsapp.net")
    - Implements fallback logic: if contact found but has no name, searches in chats
    - Returns merged data: profile picture from contacts + name from chats
    - Handles phone number normalization for flexible matching
  - New endpoint: POST `/api/whatsapp/track-form-start` - Tracks form access from WhatsApp links
  - Frontend features:
    - Phone field is auto-filled and locked when accessed via WhatsApp link
    - Profile picture displayed when available from Evolution API
    - Visual feedback with "Verified via WhatsApp" badge
    - Success toast notification with personalized greeting
    - React Strict Mode compatible with useRef guard to prevent double-fetch

## User Preferences
None specified yet.
