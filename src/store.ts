export interface Message {
  id: string;
  from: string;
  body: string;
  timestamp: number;
  direction: 'inbound' | 'outbound';
}

export interface Conversation {
  phone: string;
  messages: Message[];
  lastActivity: number;
}

// In-memory store: phone → Conversation
const store = new Map<string, Conversation>();

export function getOrCreate(phone: string): Conversation {
  if (!store.has(phone)) {
    store.set(phone, { phone, messages: [], lastActivity: Date.now() });
  }
  return store.get(phone)!;
}

export function addMessage(phone: string, msg: Omit<Message, 'id'>): Message {
  const conv = getOrCreate(phone);
  const message: Message = { ...msg, id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}` };
  conv.messages.push(message);
  conv.lastActivity = Date.now();
  console.log(`[STORE] Saved message | phone=${phone} | dir=${msg.direction} | body="${msg.body}"`);
  return message;
}

export function getConversation(phone: string): Conversation | undefined {
  return store.get(phone);
}

export function getAllConversations(): Conversation[] {
  return Array.from(store.values());
}
