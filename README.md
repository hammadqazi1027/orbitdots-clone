# OrbitDots Clone

A real-time collaborative board for brainstorms, retros, Q&As, and prioritization sessions.

## Features

- Real-time sync across all participants
- Dot voting system for prioritization
- Multiple board types (Brainstorm, Retrospective, Q&A, Prioritization)
- No login required - jump straight in
- Beautiful, modern UI

## Tech Stack

- **Frontend**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Real-time**: Pusher
- **Database**: Supabase (PostgreSQL)
- **Icons**: Lucide React

## Getting Started

### Prerequisites

1. Node.js 18+ installed
2. Supabase account (free tier works)
3. Pusher account (free tier works)

### Setup

1. **Clone and install dependencies:**
   ```bash
   cd orbitdots-clone
   npm install
   ```

2. **Set up Supabase:**
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to SQL Editor and run the contents of `supabase/migrations.sql`
   - Go to Settings > API and copy your URL and anon key

3. **Set up Pusher:**
   - Create a new app at [pusher.com](https://pusher.com)
   - Copy your app ID, key, secret, and cluster

4. **Create `.env.local` file:**
   ```bash
   cp .env.example .env.local
   ```

5. **Fill in your environment variables:**
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

   NEXT_PUBLIC_PUSHER_KEY=your_pusher_key
   PUSHER_APP_ID=your_pusher_app_id
   PUSHER_SECRET=your_pusher_secret
   NEXT_PUBLIC_PUSHER_CLUSTER=your_pusher_cluster
   ```

6. **Run the development server:**
   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── boards/route.ts    # Board CRUD API
│   │   ├── items/route.ts     # Item CRUD API
│   │   └── votes/route.ts     # Voting API
│   ├── board/[slug]/page.tsx  # Board page
│   ├── layout.tsx             # Root layout
│   ├── page.tsx               # Landing page
│   └── globals.css            # Global styles
├── components/
│   ├── ui/                    # Reusable UI components
│   ├── BoardView.tsx          # Main board view
│   ├── ColumnBoard.tsx        # Column component
│   └── ItemCard.tsx           # Item card component
├── hooks/                     # Custom React hooks
└── lib/
    ├── auth.tsx               # Auth context
    ├── pusher-client.ts       # Pusher client
    ├── pusher-server.ts       # Pusher server
    ├── supabase.ts            # Supabase client
    ├── types.ts               # TypeScript types
    └── utils.ts               # Utility functions
```

## Security Features

- Input validation with Zod
- Row Level Security (RLS) in Supabase
- Rate limiting ready
- XSS protection
- CSRF protection via SameSite cookies

## License

MIT
