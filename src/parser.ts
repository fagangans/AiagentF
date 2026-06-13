export interface ParsedMessage {
  from: string;
  body: string;
  messageId: string;
  timestamp: number;
}

// Parses Meta WhatsApp Cloud API webhook payload
export function parseWhatsAppPayload(payload: unknown): ParsedMessage | null {
  try {
    const p = payload as Record<string, unknown>;
    const entries = p['entry'] as Array<Record<string, unknown>>;
    if (!Array.isArray(entries) || entries.length === 0) return null;

    const changes = entries[0]?.['changes'] as Array<Record<string, unknown>>;
    if (!Array.isArray(changes) || changes.length === 0) return null;

    const value = changes[0]?.['value'] as Record<string, unknown>;
    const messages = value?.['messages'] as Array<Record<string, unknown>>;
    if (!Array.isArray(messages) || messages.length === 0) return null;

    const msg = messages[0];
    if (!msg) return null;

    const text = msg['text'] as Record<string, unknown> | undefined;
    const body = (text?.['body'] as string) ?? '';
    const from = (msg['from'] as string) ?? '';
    const messageId = (msg['id'] as string) ?? '';
    const timestamp = parseInt((msg['timestamp'] as string) ?? '0', 10);

    if (!from || !body) return null;

    return { from, body, messageId, timestamp };
  } catch {
    return null;
  }
}
