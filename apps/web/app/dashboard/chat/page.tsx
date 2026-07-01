import { ChatWindow } from '@/components/chat/ChatWindow'

export const metadata = { title: 'Chat' }

export default function ChatPage() {
  // No conversationId = new conversation
  return <ChatWindow />
}
