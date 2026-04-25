export type BoardType = 'brainstorm' | 'retro' | 'qna' | 'prioritization';

export interface Board {
  id: string;
  slug: string;
  title: string;
  type: BoardType;
  created_by: string | null;
  settings: BoardSettings;
  created_at: string;
  updated_at: string;
}

export interface BoardSettings {
  voteLimit: number;
  isAnonymous: boolean;
  isLocked: boolean;
  maxItems: number;
}

export interface Column {
  id: string;
  board_id: string;
  title: string;
  color: string;
  position: number;
  created_at: string;
}

export interface Item {
  id: string;
  column_id: string;
  user_id: string | null;
  user_name: string;
  content: string;
  votes: number;
  position: number;
  position_x: number;
  position_y: number;
  created_at: string;
  updated_at: string;
}

export interface Vote {
  id: string;
  item_id: string;
  user_id: string;
  created_at: string;
}

export interface Participant {
  id: string;
  board_id: string;
  user_id: string;
  user_name: string;
  cursor_x: number | null;
  cursor_y: number | null;
  last_seen_at: string;
}

export interface BoardWithColumns extends Board {
  columns: Column[];
}

export interface BoardWithItems extends Board {
  columns: (Column & { items: Item[] })[];
  participant_count: number;
}

export const BOARD_TYPE_CONFIG: Record<BoardType, { label: string; description: string; defaultColumns: { title: string; color: string }[] }> = {
  brainstorm: {
    label: 'Brainstorm',
    description: 'Generate ideas collaboratively',
    defaultColumns: [
      { title: 'Ideas', color: '#3B82F6' },
      { title: 'Keep', color: '#10B981' },
      { title: 'Discard', color: '#EF4444' },
    ],
  },
  retro: {
    label: 'Retrospective',
    description: 'Reflect on what went well and what can improve',
    defaultColumns: [
      { title: 'Start', color: '#10B981' },
      { title: 'Stop', color: '#EF4444' },
      { title: 'Continue', color: '#3B82F6' },
    ],
  },
  qna: {
    label: 'Q&A',
    description: 'Collect and vote on questions',
    defaultColumns: [
      { title: 'Questions', color: '#8B5CF6' },
      { title: 'Answered', color: '#10B981' },
    ],
  },
  prioritization: {
    label: 'Prioritization',
    description: 'Rank items by importance',
    defaultColumns: [
      { title: 'High Priority', color: '#EF4444' },
      { title: 'Medium Priority', color: '#F59E0B' },
      { title: 'Low Priority', color: '#6B7280' },
    ],
  },
};

export const CANVAS_CONFIG = {
  minZoom: 0.25,
  maxZoom: 2,
  defaultZoom: 1,
  gridSize: 20,
  snapToGrid: false,
  canvasPadding: 1000,
} as const;
