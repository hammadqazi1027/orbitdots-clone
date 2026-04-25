# OrbitDots Clone - Backend Architecture Documentation

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT (Browser)                                    │
│  ┌─────────────────────────────────────────────────────────────────────────┐    │
│  │  Next.js App (React + TypeScript + Tailwind)                            │    │
│  │  ├── Landing Page (/)                                                   │    │
│  │  ├── Board Page (/board/[slug])                                         │    │
│  │  │   ├── CanvasBoard Component                                          │    │
│  │  │   ├── BoardToolbar Component                                         │    │
│  │  │   └── DraggableItem Components                                       │    │
│  │  └── Auth Context (Guest Users)                                         │    │
│  └─────────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────────┘
                                        │
                    ┌───────────────────┼───────────────────┐
                    │                   │                   │
                    ▼                   ▼                   ▼
           ┌────────────────┐  ┌────────────────┐  ┌────────────────┐
           │  REST API      │  │  WebSocket     │  │  Static Assets │
           │  (HTTP/HTTPS)  │  │  (Real-time)   │  │  (CDN/Cache)   │
           └────────────────┘  └────────────────┘  └────────────────┘
```

---

## Detailed Architecture

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                                    INTERNET                                           │
└──────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                              VERCEL (Frontend Hosting)                                │
│  ┌────────────────────────────────────────────────────────────────────────────────┐  │
│  │                           Next.js Application                                   │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │  │
│  │  │   Pages      │  │  Components  │  │   Hooks      │  │   Utils      │       │  │
│  │  │  /           │  │  CanvasBoard │  │  useAuth     │  │  canvas-utils│       │  │
│  │  │  /board/[id] │  │  Draggable   │  │  useBoard    │  │  types.ts    │       │  │
│  │  │  /api/*      │  │  BoardToolbar│  │              │  │  utils.ts    │       │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘       │  │
│  └────────────────────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                    ┌───────────────────┼───────────────────┐
                    │                   │                   │
                    ▼                   ▼                   ▼
┌─────────────────────────┐  ┌─────────────────────┐  ┌─────────────────────────┐
│    API Routes (Vercel)  │  │   Pusher Cloud      │  │    Supabase Cloud       │
│    /api/boards          │  │   (WebSocket)       │  │    (PostgreSQL)         │
│    /api/items           │  │                     │  │                         │
│    /api/votes           │  │  Real-time Events:  │  │  Tables:                │
│                         │  │  • item-created     │  │  • boards               │
│  Server-side Logic:     │  │  • item-updated     │  │  • columns              │
│  • Validation (Zod)     │  │  • item-deleted     │  │  • items                │
│  • Auth Check           │  │  • item-moved       │  │  • votes                │
│  • Database Ops         │  │  • vote-updated     │  │                         │
│  • Pusher Triggers      │  │  • participant-*    │  │  Features:              │
│                         │  │                     │  │  • Row Level Security   │
└─────────────────────────┘  └─────────────────────┘  │  • Real-time Subs       │
                                                      │  • REST API             │
                                                      └─────────────────────────┘
```

---

## Data Flow Diagrams

### 1. Board Creation Flow

```
┌──────────┐     POST /api/boards      ┌──────────────┐     INSERT      ┌──────────┐
│  Client  │ ───────────────────────▶  │  API Route   │ ─────────────▶  │ Supabase │
│          │     {title, type}         │              │                 │ (boards) │
└──────────┘                           └──────────────┘                 └──────────┘
                                              │                              │
                                              │ SELECT (get columns)         │
                                              │◀─────────────────────────────┤
                                              │                              │
                                              │ INSERT (create columns)      │
                                              ├─────────────────────────────▶│
                                              │                              │
                                              │ RETURN board + columns       │
└──────────┐ ◀───────────────────────────────┤                              │
│  Client  │     {board, columns, slug}      │                              │
└──────────┘                                  └──────────────┘              
```

### 2. Item Creation Flow (Real-time)

```
┌──────────┐                               ┌──────────────┐                 ┌──────────┐
│  Client  │  POST /api/items              │  API Route   │                 │ Supabase │
│   (A)    │ ────────────────────────────▶ │              │                 │          │
└──────────┘  {content, position_x, y}     └──────────────┘                 └──────────┘
                                                    │                              │
                                                    │ INSERT item                  │
                                                    ├─────────────────────────────▶│
                                                    │                              │
                                                    │ RETURN item                  │
                                                    │◀─────────────────────────────┤
                                                    │                              │
                                                    │ TRIGGER EVENT                │
                                                    ▼                              │
                                             ┌──────────────┐                    │
                                             │    Pusher    │                    │
                                             │   Cloud      │                    │
                                             └──────────────┘                    │
                                                    │                              │
                              ┌────────────────────┼────────────────────┐        │
                              │                    │                    │        │
                              ▼                    ▼                    ▼        │
                        ┌──────────┐         ┌──────────┐         ┌──────────┐   │
                        │  Client  │         │  Client  │         │  Client  │   │
                        │   (A)    │         │   (B)    │         │   (C)    │   │
                        │ receives │         │ receives │         │ receives │   │
                        │  item    │         │  item    │         │  item    │   │
                        └──────────┘         └──────────┘         └──────────┘   │
```

### 3. Drag & Drop Flow

```
┌──────────┐                                 ┌──────────────┐              ┌──────────┐
│  Client  │  PATCH /api/items               │  API Route   │              │ Supabase │
│   (A)    │ ──────────────────────────────▶ │              │              │          │
└──────────┘  {itemId, position_x, y}        └──────────────┘              └──────────┘
       │                                              │                           │
       │ LOCAL UPDATE (optimistic)                    │ UPDATE position           │
       │ (item moves immediately)                     ├──────────────────────────▶│
       │                                              │                           │
       │                                              │ TRIGGER item-moved        │
       │                                              ▼                           │
       │                                       ┌──────────────┐                 │
       │                                       │    Pusher    │                 │
       │                                       └──────────────┘                 │
       │                                              │                           │
       │                              ┌───────────────┼───────────────┐         │
       │                              │               │               │         │
       │                              ▼               ▼               ▼         │
       │                        ┌──────────┐   ┌──────────┐   ┌──────────┐      │
       │                        │  Client  │   │  Client  │   │  Client  │      │
       │                        │   (B)    │   │   (C)    │   │   (D)    │      │
       │                        │ updates  │   │ updates  │   │ updates  │      │
       │                        │ position │   │ position │   │ position │      │
       │                        └──────────┘   └──────────┘   └──────────┘      │
       │                                                                       │
       └───────────────────────────────────────────────────────────────────────┘
```

### 4. Vote Flow

```
┌──────────┐                                ┌──────────────┐               ┌──────────┐
│  Client  │  POST /api/votes               │  API Route   │               │ Supabase │
│          │ ─────────────────────────────▶ │              │               │          │
└──────────┘  {itemId, action: "add"}       └──────────────┘               └──────────┘
                                                     │                            │
                                                     │ CHECK existing vote        │
                                                     │◀───────────────────────────┤
                                                     │                            │
                                                     │ INSERT vote                │
                                                     ├───────────────────────────▶│
                                                     │                            │
                                                     │ UPDATE item.votes += 1     │
                                                     ├───────────────────────────▶│
                                                     │                            │
                                                     │ RETURN new vote count      │
                                                     │◀───────────────────────────┤
                                                     │                            │
                                                     │ TRIGGER vote-updated       │
                                                     ▼                            │
                                              ┌──────────────┐                   │
                                              │    Pusher    │                   │
                                              │ Broadcast to │                   │
                                              │ all clients  │                   │
                                              └──────────────┘                   │
```

---

## Component Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              src/ Directory Structure                                │
├─────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                      │
│  app/                                                                                │
│  ├── layout.tsx              # Root layout with AuthProvider                        │
│  ├── page.tsx                # Landing page                                         │
│  ├── globals.css             # Global styles + Tailwind                             │
│  │                                                                                   │
│  ├── board/[slug]/                                                                   │
│  │   └── page.tsx            # Board page (dynamic route)                           │
│  │                                                                                   │
│  └── api/                                                                            │
│      ├── boards/route.ts     # Board CRUD endpoints                                 │
│      ├── items/route.ts      # Item CRUD + position update                          │
│      └── votes/route.ts      # Vote add/remove                                      │
│                                                                                      │
│  components/                                                                         │
│  ├── ui/                                                                             │
│  │   ├── Button.tsx          # Reusable button component                            │
│  │   ├── Input.tsx           # Reusable input component                             │
│  │   ├── Card.tsx            # Reusable card component                              │
│  │   └── Modal.tsx           # Reusable modal component                             │
│  │                                                                                   │
│  ├── CanvasBoard.tsx         # Canvas with pan/zoom/drop zones                      │
│  ├── DraggableItem.tsx       # Individual draggable item cards                      │
│  ├── AddItemModal.tsx        # Modal for adding new items                           │
│  ├── BoardToolbar.tsx        # Header with actions                                  │
│  ├── BoardView.tsx           # Main board container                                 │
│  ├── ColumnBoard.tsx         # Column component (legacy)                            │
│  └── ItemCard.tsx            # Item card (legacy)                                   │
│                                                                                      │
│  lib/                                                                                │
│  ├── types.ts                # TypeScript interfaces                                │
│  ├── utils.ts                # Utility functions                                    │
│  ├── canvas-utils.ts         # Canvas coordinate helpers                            │
│  ├── auth.tsx                # Auth context & provider                              │
│  ├── supabase.ts             # Supabase client                                      │
│  ├── pusher-server.ts        # Pusher server-side SDK                               │
│  └── pusher-client.ts        # Pusher client-side SDK                               │
│                                                                                      │
│  hooks/                                                                              │
│  └── (empty - useBoard moved to component)                                          │
│                                                                                      │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              PostgreSQL (Supabase)                                   │
├─────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                      │
│  ┌─────────────────────────────────────────────────────────────────────────────┐    │
│  │                               boards                                         │    │
│  ├─────────────────────────────────────────────────────────────────────────────┤    │
│  │ id          │ UUID        │ PK, auto-generated                              │    │
│  │ slug        │ TEXT        │ UNIQUE, URL-friendly identifier                │    │
│  │ title       │ TEXT        │ Board name                                      │    │
│  │ type        │ TEXT        │ brainstorm|retro|qna|prioritization            │    │
│  │ created_by  │ UUID        │ NULL (guest users)                              │    │
│  │ settings    │ JSONB       │ {voteLimit, isAnonymous, isLocked, maxItems}   │    │
│  │ created_at  │ TIMESTAMP   │ Auto                                            │    │
│  │ updated_at  │ TIMESTAMP   │ Auto (trigger)                                  │    │
│  └─────────────────────────────────────────────────────────────────────────────┘    │
│                                      │                                               │
│                                      │ 1:N                                           │
│                                      ▼                                               │
│  ┌─────────────────────────────────────────────────────────────────────────────┐    │
│  │                               columns                                        │    │
│  ├─────────────────────────────────────────────────────────────────────────────┤    │
│  │ id          │ UUID        │ PK                                              │    │
│  │ board_id    │ UUID        │ FK → boards.id (CASCADE DELETE)                │    │
│  │ title       │ TEXT        │ Column name                                     │    │
│  │ color       │ TEXT        │ Hex color (#3B82F6)                            │    │
│  │ position    │ INTEGER     │ Order in board                                  │    │
│  │ created_at  │ TIMESTAMP   │ Auto                                            │    │
│  └─────────────────────────────────────────────────────────────────────────────┘    │
│                                      │                                               │
│                                      │ 1:N                                           │
│                                      ▼                                               │
│  ┌─────────────────────────────────────────────────────────────────────────────┐    │
│  │                                items                                         │    │
│  ├─────────────────────────────────────────────────────────────────────────────┤    │
│  │ id          │ UUID        │ PK                                              │    │
│  │ column_id   │ UUID        │ FK → columns.id (CASCADE DELETE)               │    │
│  │ user_id     │ TEXT        │ Guest user ID (nanoid)                          │    │
│  │ user_name   │ TEXT        │ Display name                                    │    │
│  │ content     │ TEXT        │ Item text (max 500 chars)                      │    │
│  │ votes       │ INTEGER     │ Vote count (default 0)                          │    │
│  │ position    │ INTEGER     │ Legacy ordering                                 │    │
│  │ position_x  │ FLOAT       │ Canvas X coordinate                             │    │
│  │ position_y  │ FLOAT       │ Canvas Y coordinate                             │    │
│  │ created_at  │ TIMESTAMP   │ Auto                                            │    │
│  │ updated_at  │ TIMESTAMP   │ Auto (trigger)                                  │    │
│  └─────────────────────────────────────────────────────────────────────────────┘    │
│                                      │                                               │
│                                      │ 1:N                                           │
│                                      ▼                                               │
│  ┌─────────────────────────────────────────────────────────────────────────────┐    │
│  │                                votes                                         │    │
│  ├─────────────────────────────────────────────────────────────────────────────┤    │
│  │ id          │ UUID        │ PK                                              │    │
│  │ item_id     │ UUID        │ FK → items.id (CASCADE DELETE)                 │    │
│  │ user_id     │ TEXT        │ Who voted                                       │    │
│  │ created_at  │ TIMESTAMP   │ Auto                                            │    │
│  │ UNIQUE(item_id, user_id)  │ One vote per user per item                      │    │
│  └─────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                      │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

---

## ER Diagram

```
                                    ┌──────────────┐
                                    │    boards    │
                                    ├──────────────┤
                                    │ id (PK)      │
                                    │ slug (UQ)    │
                                    │ title        │
                                    │ type         │
                                    │ settings     │
                                    │ created_at   │
                                    └──────┬───────┘
                                           │
                                           │ 1:N
                                           │
                                           ▼
                                    ┌──────────────┐
                                    │   columns    │
                                    ├──────────────┤
                                    │ id (PK)      │
                                    │ board_id(FK) │
                                    │ title        │
                                    │ color        │
                                    │ position     │
                                    └──────┬───────┘
                                           │
                                           │ 1:N
                                           │
                                           ▼
    ┌──────────────┐                ┌──────────────┐
    │    votes     │                │    items     │
    ├──────────────┤                ├──────────────┤
    │ id (PK)      │                │ id (PK)      │
    │ item_id (FK) │───────────────▶│ column_id(FK)│
    │ user_id      │      N:1       │ user_id      │
    │ created_at   │                │ user_name    │
    └──────────────┘                │ content      │
           │                        │ votes        │
           │                        │ position_x   │
           │ N:1                    │ position_y   │
           │                        │ created_at   │
           └───────────────────────▶│ updated_at   │
                                    └──────────────┘
```

---

## Real-Time Event System

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              Pusher Channel Architecture                             │
├─────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                      │
│  Channel Name: board-{slug}                                                         │
│  Example: board-j4lkS3yv                                                            │
│                                                                                      │
│  ┌───────────────────────────────────────────────────────────────────────────────┐  │
│  │                            Events                                               │  │
│  ├───────────────────────────────────────────────────────────────────────────────┤  │
│  │                                                                                │  │
│  │  item-created                                                                  │  │
│  │  ├── Triggered: POST /api/items                                               │  │
│  │  ├── Payload: { id, column_id, user_id, content, votes, position_x, y, ... } │  │
│  │  └── Action: Add item to canvas                                               │  │
│  │                                                                                │  │
│  │  item-updated                                                                  │  │
│  │  ├── Triggered: PATCH /api/items (content change)                             │  │
│  │  ├── Payload: { id, content, ... }                                            │  │
│  │  └── Action: Update item content                                              │  │
│  │                                                                                │  │
│  │  item-moved                                                                    │  │
│  │  ├── Triggered: PATCH /api/items (position change)                            │  │
│  │  ├── Payload: { id, position_x, position_y, ... }                             │  │
│  │  └── Action: Update item position on canvas                                   │  │
│  │                                                                                │  │
│  │  item-deleted                                                                  │  │
│  │  ├── Triggered: DELETE /api/items                                             │  │
│  │  ├── Payload: { itemId }                                                      │  │
│  │  └── Action: Remove item from canvas                                          │  │
│  │                                                                                │  │
│  │  vote-updated                                                                  │  │
│  │  ├── Triggered: POST /api/votes                                               │  │
│  │  ├── Payload: { itemId, votes }                                               │  │
│  │  └── Action: Update vote count                                                │  │
│  │                                                                                │  │
│  │  participant-joined                                                            │  │
│  │  ├── Triggered: Client connects                                               │  │
│  │  └── Action: Increment participant count                                      │  │
│  │                                                                                │  │
│  │  participant-left                                                              │  │
│  │  ├── Triggered: Client disconnects                                            │  │
│  │  └── Action: Decrement participant count                                      │  │
│  │                                                                                │  │
│  └───────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                      │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Security Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              Security Layers                                          │
├─────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                      │
│  Layer 1: Input Validation (API Routes)                                             │
│  ┌───────────────────────────────────────────────────────────────────────────────┐  │
│  │  • Zod schemas for all inputs                                                  │  │
│  │  • Content max length: 500 chars                                               │  │
│  │  • Title max length: 100 chars                                                 │  │
│  │  • Position bounds validation                                                  │  │
│  └───────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                      │
│  Layer 2: Database (Supabase RLS)                                                   │
│  ┌───────────────────────────────────────────────────────────────────────────────┐  │
│  │  • Row Level Security enabled on all tables                                    │  │
│  │  • Public read/write policies (no auth required)                               │  │
│  │  • Cascade delete on foreign keys                                              │  │
│  │  • Unique constraint on (item_id, user_id) in votes                            │  │
│  └───────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                      │
│  Layer 3: Environment Variables                                                     │
│  ┌───────────────────────────────────────────────────────────────────────────────┐  │
│  │  • NEXT_PUBLIC_* → Safe for client                                            │  │
│  │  • PUSHER_SECRET → Server-only                                                │  │
│  │  • SUPABASE_SERVICE_ROLE_KEY → Server-only                                    │  │
│  │  • .env.local excluded from git                                               │  │
│  └───────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                      │
│  Layer 4: CORS & Headers                                                           │
│  ┌───────────────────────────────────────────────────────────────────────────────┐  │
│  │  • Same-origin by default                                                      │  │
│  │  • Pusher validates origin                                                     │  │
│  │  • Supabase validates JWT tokens                                               │  │
│  └───────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                      │
│  Potential Future Enhancements:                                                     │
│  ┌───────────────────────────────────────────────────────────────────────────────┐  │
│  │  • Rate limiting on API routes                                                 │  │
│  │  • Board ownership system                                                      │  │
│  │  • Password-protected boards                                                   │  │
│  │  • User authentication (OAuth)                                                 │  │
│  │  • Board expiration policy                                                     │  │
│  └───────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                      │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              Production Deployment                                   │
├─────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐   │
│  │                           VERCEL (Edge Network)                                │   │
│  │                                                                                │   │
│  │   ┌──────────────┐    ┌──────────────┐    ┌──────────────┐                   │   │
│  │   │  Edge Cache  │    │  API Routes  │    │  SSR Pages   │                   │   │
│  │   │  (Static)    │    │  (Serverless)│    │  (On-demand) │                   │   │
│  │   └──────────────┘    └──────────────┘    └──────────────┘                   │   │
│  │                                                                                │   │
│  │   Environment Variables:                                                       │   │
│  │   • NEXT_PUBLIC_SUPABASE_URL                                                  │   │
│  │   • NEXT_PUBLIC_SUPABASE_ANON_KEY                                             │   │
│  │   • SUPABASE_SERVICE_ROLE_KEY                                                 │   │
│  │   • NEXT_PUBLIC_PUSHER_KEY                                                    │   │
│  │   • PUSHER_APP_ID                                                             │   │
│  │   • PUSHER_SECRET                                                             │   │
│  │   • NEXT_PUBLIC_PUSHER_CLUSTER                                                │   │
│  │                                                                                │   │
│  └──────────────────────────────────────────────────────────────────────────────┘   │
│                                        │                                             │
│                    ┌───────────────────┼───────────────────┐                        │
│                    │                   │                   │                        │
│                    ▼                   ▼                   ▼                        │
│  ┌─────────────────────────┐ ┌─────────────────────┐ ┌─────────────────────────┐   │
│  │      PUSHER CLOUD       │ │   SUPABASE CLOUD    │ │    CDN (Vercel)         │   │
│  │                         │ │                     │ │                         │   │
│  │  • WebSocket connections│ │  • PostgreSQL DB    │ │  • Static assets        │   │
│  │  • Event broadcasting   │ │  • Auto-backups     │ │  • Images, fonts        │   │
│  │  • 200k msg/day free    │ │  • 500MB free       │ │  • Edge caching         │   │
│  │                         │ │                     │ │                         │   │
│  └─────────────────────────┘ └─────────────────────┘ └─────────────────────────┘   │
│                                                                                      │
│                                                                                      │
│  Cost Breakdown (Free Tier):                                                        │
│  ┌──────────────────────────────────────────────────────────────────────────────┐   │
│  │  Service          │ Free Tier                    │ Estimated Usage           │   │
│  ├───────────────────┼──────────────────────────────┼───────────────────────────┤   │
│  │  Vercel           │ 100GB bandwidth, 100 builds  │ ~1GB/month for small app  │   │
│  │  Supabase         │ 500MB DB, 5GB bandwidth      │ ~50MB for 1000 boards     │   │
│  │  Pusher           │ 200k messages/day            │ ~10k/day for 100 users    │   │
│  └──────────────────────────────────────────────────────────────────────────────┘   │
│                                                                                      │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

---

## API Endpoints Reference

### REST API

| Method | Endpoint | Description | Body |
|--------|----------|-------------|------|
| POST | /api/boards | Create new board | `{ title, type, userName }` |
| GET | /api/boards?slug={slug} | Get board by slug | - |
| POST | /api/items | Create item | `{ boardSlug, content, userId, userName, positionX?, positionY? }` |
| PATCH | /api/items | Update item | `{ itemId, boardSlug, content?, positionX?, positionY? }` |
| DELETE | /api/items | Delete item | `{ itemId, boardSlug }` |
| POST | /api/votes | Add/remove vote | `{ itemId, boardSlug, userId, action: "add"|"remove" }` |

### WebSocket Events (Pusher)

| Event | Direction | Payload |
|-------|-----------|---------|
| item-created | Server → Client | `Item` object |
| item-updated | Server → Client | `Item` object |
| item-deleted | Server → Client | `{ itemId }` |
| item-moved | Server → Client | `Item` object |
| vote-updated | Server → Client | `{ itemId, votes }` |
| participant-joined | Server → Client | - |
| participant-left | Server → Client | - |

---

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | Next.js 14 | React framework with App Router |
| Styling | Tailwind CSS | Utility-first CSS |
| Animations | Framer Motion | Smooth UI transitions |
| Backend | Next.js API Routes | Serverless functions |
| Database | Supabase (PostgreSQL) | Data persistence |
| Real-time | Pusher | WebSocket communication |
| Validation | Zod | Input validation |
| ID Generation | nanoid | Unique identifiers |

---

## Key Features

1. **Free-form Canvas** - Drag items anywhere on the board
2. **Real-time Sync** - Changes appear instantly for all participants
3. **Pan & Zoom** - Navigate large boards with mouse wheel and zoom controls
4. **Dot Voting** - Upvote/downvote items to prioritize
5. **No Authentication** - Guest users, instant collaboration
6. **Multiple Board Types** - Brainstorm, Retrospective, Q&A, Prioritization
7. **Export** - Download board data as JSON
8. **Responsive Design** - Works on desktop and tablet
