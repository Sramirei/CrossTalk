import { useQuery } from '@tanstack/react-query';
import { chatService } from '../../services/chatService.js';
import { useSession } from '../../context/SessionContext.jsx';

export function useChatRooms() {
  const { session } = useSession();
  return useQuery({
    queryKey: ['chatrooms', session?.user?.id],
    queryFn:  () => chatService.getMyChatrooms(),
    enabled:  !!session?.user?.id,
    staleTime: 0,
    retry: 1,
  });
}
