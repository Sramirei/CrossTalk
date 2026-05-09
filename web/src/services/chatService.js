import { supabase } from '../lib/supabase.js';
import { logger } from '../utils/logger.js';
import { cache } from '../utils/cache.js';

// Backoff exponencial para reintentos
async function withRetry(fn, { tries = 3, baseMs = 250 } = {}) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try { return await fn(); }
    catch (err) {
      lastErr = err;
      if (i < tries - 1) await new Promise(r => setTimeout(r, baseMs * 2 ** i));
    }
  }
  throw lastErr;
}

export const chatService = {
  // ---------------------------------------------------------------- chatrooms
  async getMyChatrooms() {
    return withRetry(async () => {
      const { data, error } = await supabase.rpc('get_my_chatrooms');
      if (error) { logger.error('getMyChatrooms', error); throw error; }
      cache.set('chatrooms', data);
      return data ?? [];
    });
  },

  // ---------------------------------------------------------------- mensajes
  async getChatroomMessages(friendId, _session) {
    if (!friendId) throw new Error('friendId requerido');
    return withRetry(async () => {
      const { data, error } = await supabase.rpc('get_chatroom_messages_v2', {
        friend_id_arg: friendId,
      });
      if (error) { logger.error('getChatroomMessages', error, { friendId }); throw error; }
      cache.set(`messages:${friendId}`, data);
      return data ?? [];
    });
  },

  async getChatroomMessagesPaginated(friendId, page = 0, pageSize = 50, session) {
    // Paginacion simple sobre la tabla messages cuando se necesita scroll infinito.
    if (!friendId || !session?.user?.id) throw new Error('parametros invalidos');
    const roomId = await chatService.getOrCreateChatroomId(session.user.id, friendId);
    const from = page * pageSize;
    const to   = from + pageSize - 1;
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('chatroom_id', roomId)
      .order('created_at', { ascending: false })
      .range(from, to);
    if (error) throw error;
    return (data ?? []).reverse();
  },

  // ---------------------------------------------------------------- agrupacion
  groupMessagesByDate(messages) {
    if (!Array.isArray(messages)) return [];
    const map = new Map();
    for (const m of messages) {
      const d = new Date(m.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(m);
    }
    return Array.from(map, ([date_trunc, mensajes_list]) => ({ date_trunc, mensajes_list }))
      .sort((a, b) => (a.date_trunc < b.date_trunc ? -1 : 1));
  },

  // ---------------------------------------------------------------- envio
  async sendMessage(mensajito) {
    if (!mensajito?.destinatario || !mensajito?.body) throw new Error('payload invalido');
    if (mensajito.body.length > 300) throw new Error('body excede 300 caracteres');
    const { data, error } = await supabase.rpc('despacho_de_mensaje', { mensajito });
    if (error) { logger.error('sendMessage', error); throw error; }
    return data;
  },

  // ---------------------------------------------------------------- leido
  async markMessageAsRead(messageId) {
    const { data, error } = await supabase
      .from('messages')
      .update({ is_leido: true })
      .eq('id', messageId)
      .select()
      .single();
    if (error) { logger.error('markMessageAsRead', error); throw error; }
    return data;
  },

  // ---------------------------------------------------------------- chatroom helpers
  async getOrCreateChatroomId(userId, friendId) {
    const { data, error } = await supabase.rpc('check_chatroom_exist', {
      current_id: userId,
      friend_id:  friendId,
    });
    if (error) throw error;
    return data;
  },

  async deleteChatroom(session, chatroomId) {
    const { data, error } = await supabase.rpc('delete_soft_chatroom', {
      session,
      chatroom_id: chatroomId,
    });
    if (error) throw error;
    return data;
  },

  async deleteMessage(messageId) {
    const { data, error } = await supabase.rpc('delete_message', { p_message_id: messageId });
    if (error) throw error;
    return data;
  },
};
