import Pusher from 'pusher-js';
import { PUSHER_EVENTS } from './pusher-server';

declare global {
  interface Window {
    pusherClient: Pusher | undefined;
  }
}

let pusherClient: Pusher | undefined;

export function getPusherClient(): Pusher {
  if (typeof window === 'undefined') {
    throw new Error('Pusher client can only be used on the client side');
  }

  if (!window.pusherClient) {
    window.pusherClient = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
    });
  }

  return window.pusherClient;
}

export function subscribeToBoard(boardSlug: string) {
  const client = getPusherClient();
  return client.subscribe(`board-${boardSlug}`);
}

export function unsubscribeFromBoard(boardSlug: string) {
  const client = getPusherClient();
  client.unsubscribe(`board-${boardSlug}`);
}

export { PUSHER_EVENTS };
