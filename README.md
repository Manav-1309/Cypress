# Cypress

A modern collaborative workspace application inspired by Notion, built with **Next.js 14**, **Supabase**, **Drizzle ORM**, and **Razorpay**.

Users can create multiple workspaces, organize folders and files, upload workspace banners, collaborate with other users, and manage premium subscriptions through Razorpay.

---

# Features

### Authentication
- Secure authentication with Supabase
- Protected dashboard routes
- Session management

### Workspaces
- Create multiple workspaces
- Switch between workspaces
- Delete workspaces
- Workspace banner upload
- Premium workspace support

### Folder Management
- Create folders
- Rename folders
- Delete folders
- Nested organization

### Files
- Rich text editor (Quill)
- Auto save
- Create/Delete files
- File organization

### Rich Text Editing
- Quill Editor
- Formatting toolbar
- Auto-saving content
- Persistent storage

### Collaboration
- Invite collaborators
- Shared workspaces
- Real-time synchronization using Supabase

### Storage
- Workspace banner upload
- Folder banner upload
- Supabase Storage integration

### Payments
- Razorpay integration
- Subscription plans
- Webhook verification
- Premium access

---

# Tech Stack

## Frontend

- Next.js 14
- React
- TypeScript
- Tailwind CSS
- Radix UI
- React Hook Form
- Quill Editor

## Backend

- Next.js Server Actions
- API Routes

## Database

- PostgreSQL
- Supabase

## ORM

- Drizzle ORM

## Authentication

- Supabase Auth

## Storage

- Supabase Storage

## Payments

- Razorpay

---

# Project Structure

```
src
│
├── app
│   ├── api
│   ├── auth
│   ├── dashboard
│   └── login
│
├── components
│   ├── banner-upload
│   ├── dashboard-setup
│   ├── global
│   ├── landing-page
│   ├── quill-editor
│   ├── settings
│   └── sidebar
│
├── lib
│   ├── hooks
│   ├── providers
│   ├── razorpay
│   ├── server-actions
│   └── supabase
│
└── pages
```

---

# Environment Variables

Create a `.env` file.

```env
DATABASE_URL=

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SERVICE_ROLE_KEY=

NEXT_PUBLIC_SITE_URL=http://localhost:3000

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
RAZORPAY_PLAN_ID=
RAZORPAY_WEBHOOK_SECRET=
```

---

# Installation

Clone the repository

```bash
git clone https://github.com/yourusername/cypress.git
```

Move into project

```bash
cd cypress
```

Install dependencies

```bash
npm install
```

Run development server

```bash
npm run dev
```

---

# Production Build

```bash
npm run build
```

Start production server

```bash
npm start
```

---

# Database Setup

1. Create a Supabase project.
2. Copy the project URL and API keys.
3. Configure environment variables.
4. Create all required tables.
5. Create Storage buckets.
6. Configure Row Level Security (RLS) policies.

---

# Razorpay Setup

1. Create a Razorpay account.
2. Generate Test API Keys.
3. Create a Subscription Plan.
4. Copy the Plan ID.
5. Configure webhook endpoint.
6. Add webhook secret to `.env`.

---

# Storage Buckets

Required buckets:

- workspace-banners
- file-banners

Both buckets should have proper Storage Policies configured.

---

# Available Scripts

```bash
npm run dev
```

Runs development server.

```bash
npm run build
```

Creates production build.

```bash
npm run start
```

Runs production server.

```bash
npm run lint
```

Runs ESLint.

---

# Deployment

The application can be deployed directly on **Vercel**.

Deployment requirements:

- Configure all environment variables.
- Configure Supabase Authentication URLs.
- Configure Storage Policies.
- Configure Razorpay Webhook URL.
- Update `NEXT_PUBLIC_SITE_URL`.

---

# Current Features

- Authentication
- Multiple Workspaces
- Folder Management
- File Management
- Rich Text Editor
- Banner Upload
- Premium Subscription
- Collaboration
- Responsive UI

---

# Future Improvements

- Comments
- Presence indicators
- Live cursors
- Notifications
- Version history
- File search
- Activity logs

---

# License

This project is built for educational and portfolio purposes.

---

# Author

**Manav & Mohit**

GitHub: https://github.com/Manav-1309
GitHub: https://github.com/mohity1801
