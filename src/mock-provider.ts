// Mock WhatsApp provider — simulates sending messages via console
export function sendMessage(to: string, body: string): void {
  console.log(`[MOCK-WA] → SEND to=${to} | body="${body}"`);
}
