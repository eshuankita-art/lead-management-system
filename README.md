# Lead Management & Email Tracking System

Full-stack app for capturing leads, AI-powered classification, automated email follow-up, and open/click tracking.

## Tech Stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React + Tailwind CSS (Vite)         |
| Backend  | Node.js + Express                   |
| Database | Supabase (PostgreSQL)               |
| Email    | Nodemailer + Gmail SMTP             |
| AI       | Anthropic Claude (claude-haiku-4-5) |

## Project Structure

```
lead-management-system/
├── client/                 # React frontend
│   └── src/
│       ├── pages/          # LeadForm, Dashboard
│       └── api.js          # API helpers
├── server/                 # Express backend
│   ├── routes/             # Route definitions
│   ├── controllers/        # Request handlers
│   └── services/           # supabase, email, ai
├── supabase/
│   └── schema.sql          # Database setup script
├── .env.example
└── README.md
```

## Setup

### 1. Clone and install dependencies

```bash
cd lead-management-system
npm run install:all
```

### 2. Configure Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the contents of `supabase/schema.sql`.
3. Copy your **Project URL** and **anon public key** from Settings → API.

### 3. Configure environment variables

```bash
cp .env.example .env
```

Fill in all values in `.env`:

| Variable            | Description                                      |
| ------------------- | ------------------------------------------------ |
| `SUPABASE_URL`      | Supabase project URL                             |
| `SUPABASE_ANON_KEY` | Supabase anon/public key                         |
| `EMAIL_USER`        | Gmail address for sending                        |
| `EMAIL_PASS`        | Gmail [App Password](https://myaccount.google.com/apppasswords) |
| `ANTHROPIC_API_KEY` | Anthropic API key                                |
| `BASE_URL`          | Express server URL (default: `http://localhost:3001`) |
| `CLIENT_URL`        | React dev server URL (default: `http://localhost:5173`) |

### 4. Gmail SMTP setup

1. Enable 2-Factor Authentication on your Google account.
2. Generate an App Password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
3. Use that 16-character password as `EMAIL_PASS`.

### 5. Run the app

Open two terminals:

```bash
# Terminal 1 — Backend (port 3001)
npm run dev:server

# Terminal 2 — Frontend (port 5173)
npm run dev:client
```

- **Lead form:** [http://localhost:5173](http://localhost:5173)
- **Dashboard:** [http://localhost:5173/dashboard](http://localhost:5173/dashboard)
- **API health:** [http://localhost:3001/api/health](http://localhost:3001/api/health)

## API Endpoints

| Method | Path                          | Description                    |
| ------ | ----------------------------- | ------------------------------ |
| POST   | `/api/leads`                  | Submit lead, classify, email   |
| GET    | `/api/track/open/:token`      | Tracking pixel (1×1 GIF)       |
| GET    | `/api/track/click/:token`     | Track click + redirect         |
| GET    | `/api/dashboard`              | Aggregated stats + recent leads|

### POST /api/leads

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+1 555-0100",
  "company": "Acme Inc.",
  "requirement": "We need an AI chatbot for customer support"
}
```

## How Email Tracking Works

1. On lead submission, a unique `tracking_token` (UUID) is generated.
2. The confirmation email includes:
   - A **trackable link**: `GET /api/track/click/:token?redirect=...`
   - An **invisible pixel**: `<img src="/api/track/open/:token" />`
3. When the recipient opens the email, the pixel loads and marks `email_opened = true`.
4. When they click "Learn More", the click is recorded and they are redirected.

## Dashboard

The dashboard at `/dashboard` shows:

- Stat cards: Total Leads, Emails Sent/Opened, Open Rate, Links Clicked, Click Rate
- Table of the 10 most recent leads with email tracking status
- Auto-refreshes every 30 seconds

## Production Notes

- Replace permissive RLS policies in `schema.sql` with proper auth-based policies.
- Use a service role key on the server instead of the anon key for writes.
- Set `BASE_URL` to your production domain so tracking links work in emails.
- Consider [Resend](https://resend.com) instead of Gmail SMTP for production email delivery.
