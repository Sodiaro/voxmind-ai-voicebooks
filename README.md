# VoxMind

VoxMind turns static PDFs into interactive, voice-driven conversations. Upload a book, then talk to it — ask questions, get answers grounded in the actual text, and explore the content naturally through a real-time AI voice agent.

## Features

- **Voice conversations with your books** — a real-time voice agent (Vapi) that listens, answers, and reads content aloud.
- **Grounded answers** — uploaded PDFs are split into searchable segments, and the assistant retrieves relevant passages before responding, so answers stay tied to the source.
- **PDF upload & library** — upload a PDF with an optional cover; books are stored per user and shown in a personal library. Delete books (and their segments, sessions, and stored files) from the card or detail view.
- **Selectable voices** — choose from several narrator voices.
- **Authentication** — user accounts and sign-in via Clerk; every book is scoped to its owner.
- **Subscription tiers** — Free, Standard, and Pro plans enforce limits on book count, monthly sessions, session length, and history.

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4, Radix UI, sonner |
| Auth & billing | [Clerk](https://clerk.com) |
| Database | MongoDB via [Mongoose](https://mongoosejs.com) |
| Voice AI | [Vapi](https://vapi.ai) |
| File storage | [Vercel Blob](https://vercel.com/storage/blob) |
| PDF parsing | [pdf.js](https://mozilla.github.io/pdf.js/) (`pdfjs-dist`) |
| Forms & validation | react-hook-form, Zod |

## How It Works

1. **Sign in** with Clerk.
2. **Upload a PDF** (plus an optional cover image). Files are stored in Vercel Blob.
3. **Text extraction** runs client-side with pdf.js, splitting the book into segments that are saved to MongoDB.
4. **Start a voice session.** The Vapi agent uses a search tool (`/api/vapi/search-book`) to pull the most relevant segments from the book, then answers out loud.
5. **Usage is tracked** per voice session and enforced against your subscription plan's limits.

## Getting Started

### Prerequisites

- Node.js 18+
- A MongoDB database
- Accounts for [Clerk](https://clerk.com), [Vapi](https://vapi.ai), and a Vercel project with [Blob storage](https://vercel.com/storage/blob) enabled

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# MongoDB
MONGODB_URI=

# Vercel Blob
BLOB_READ_WRITE_TOKEN=

# Vapi (voice agent)
NEXT_PUBLIC_VAPI_API_KEY=
NEXT_PUBLIC_ASSISTANT_ID=
```

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production server |
| `npm run lint` | Run ESLint |

## Project Structure

```
app/                  App Router routes, layouts, and API endpoints
  (root)/             Home library, book upload, subscriptions
  books/[slug]/       Book detail & voice session page
  api/                Upload and Vapi search endpoints
components/           UI components (BookCard, DeleteBookButton, VapiControls, …)
database/             Mongoose connection and models (Book, BookSegment, VoiceSession)
hooks/                Client hooks (useVapi, useSubscription)
lib/                  Server actions, constants, subscription logic, utils
```

## Subscription Plans

| Plan | Max books | Sessions / month | Max session length | Session history |
| --- | --- | --- | --- | --- |
| Free | 1 | 5 | 5 min | No |
| Standard | 10 | 100 | 15 min | Yes |
| Pro | 100 | Unlimited | 60 min | Yes |
