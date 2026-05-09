import { useCallback, useRef } from 'react';
import { chatService } from '../../services/chatService';
import { logger } from '../../utils/logger';

export function useBatchMarkAsRead() {
  const queue = useRef(new Set());
  const timer = useRef(null);

  const flush = useCallback(async () => {
    const ids = Array.from(queue.current);
    queue.current.clear();
    timer.current = null;
    if (!ids.length) return;
    try { await Promise.all(ids.map(id => chatService.markMessageAsRead(id))); }
    catch (err) { logger.error('batchMarkAsRead.flush', err); }
  }, []);

  const enqueue = useCallback((id) => {
    if (!id) return;
    queue.current.add(id);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 300);
  }, [flush]);

  return { enqueue };
}
