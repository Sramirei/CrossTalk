import { useMutation, useQueryClient } from '@tanstack/react-query';
import { chatService } from '../../services/chatService.js';
import { useSession } from '../../context/SessionContext.jsx';

export function useSendMessage() {
  const { session } = useSession();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: chatService.sendMessage,
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ['chatrooms', session?.user?.id] });
      qc.invalidateQueries({ queryKey: ['chatMessages', variables.destinatario, session?.user?.id] });
    },
  });
}
