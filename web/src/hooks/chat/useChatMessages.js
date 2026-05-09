import { useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { chatService } from '../../services/chatService.js';
import { supabase } from '../../lib/supabase.js';
import { useSession } from '../../context/SessionContext.jsx';
import { logger } from '../../utils/logger.js';

export function useChatMessages(friendId) {
  const { session } = useSession();
  const qc = useQueryClient();
  const debounceRef = useRef(null);

  const query = useQuery({
    queryKey: ['chatMessages', friendId, session?.user?.id],
    queryFn:  () => chatService.getChatroomMessages(friendId, session),
    enabled:  !!friendId && !!session?.user?.id,
    staleTime: 1000 * 60 * 2,
    gcTime:    1000 * 60 * 5,
  });

  useEffect(() => {
    if (!friendId || !session?.user?.id) return;
    const ids = [session.user.id, friendId].sort();
    const channelName = `chat_messages_${ids[0]}_${ids[1]}`;

    const ch = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const m = payload.new;
          const isMine = m.remitente === session.user.id && m.destinatario === friendId;
          const isTheirs = m.remitente === friendId && m.destinatario === session.user.id;
          if (!isMine && !isTheirs) return;

          if (debounceRef.current) clearTimeout(debounceRef.current);
          debounceRef.current = setTimeout(() => {
            qc.invalidateQueries({ queryKey: ['chatMessages', friendId, session.user.id] });
            qc.invalidateQueries({ queryKey: ['chatrooms', session.user.id] });
          }, 300);
        }
      )
      .subscribe((status) => logger.info('realtime.subscribe', { channelName, status }));

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      supabase.removeChannel(ch);
    };
  }, [friendId, session?.user?.id, qc]);

  return query;
}
