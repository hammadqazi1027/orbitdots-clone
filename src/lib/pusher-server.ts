import Pusher from 'pusher';

declare global {
  var pusherServer: Pusher | undefined;
}

function createPusherInstance() {
  return new Pusher({
    appId: process.env.PUSHER_APP_ID || 'placeholder',
    key: process.env.NEXT_PUBLIC_PUSHER_KEY || 'placeholder',
    secret: process.env.PUSHER_SECRET || 'placeholder',
    cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'us3',
    useTLS: true,
  });
}

export const getPusherServer = (): Pusher => {
  if (process.env.NODE_ENV === 'development' || !global.pusherServer) {
    global.pusherServer = createPusherInstance();
  }
  return global.pusherServer;
};

export const PUSHER_EVENTS = {
  ITEM_CREATED: 'item-created',
  ITEM_UPDATED: 'item-updated',
  ITEM_DELETED: 'item-deleted',
  ITEM_MOVED: 'item-moved',
  VOTE_UPDATED: 'vote-updated',
  PARTICIPANT_JOINED: 'participant-joined',
  PARTICIPANT_LEFT: 'participant-left',
  BOARD_LOCKED: 'board-locked',
  BOARD_UPDATED: 'board-updated',
} as const;

export function getBoardChannel(boardSlug: string) {
  return `board-${boardSlug}`;
}
