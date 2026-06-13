import express, { Request, Response } from 'express';
import { parseWhatsAppPayload } from './parser';
import { addMessage } from './store';
import { sendMessage } from './mock-provider';

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(express.json());

// WhatsApp webhook verification (GET)
app.get('/webhooks/whatsapp', (req: Request, res: Response) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  console.log('[WEBHOOK] Verification request:', { mode, token, challenge });

  if (mode === 'subscribe' && token === 'wabot_verify_token') {
    console.log('[WEBHOOK] Verified successfully');
    res.status(200).send(challenge);
  } else {
    res.status(403).send('Forbidden');
  }
});

// WhatsApp webhook incoming message (POST)
app.post('/webhooks/whatsapp', (req: Request, res: Response) => {
  console.log('[WEBHOOK] Request received');
  const payload = req.body as unknown;

  const parsed = parseWhatsAppPayload(payload);
  if (!parsed) {
    console.log('[WEBHOOK] Payload unparseable — ignored');
    res.status(200).json({ status: 'ok' });
    return;
  }

  console.log(`[WEBHOOK] Parsed | from=${parsed.from} | body="${parsed.body}"`);

  // Store inbound message
  addMessage(parsed.from, {
    from: parsed.from,
    body: parsed.body,
    timestamp: parsed.timestamp || Date.now(),
    direction: 'inbound',
  });

  // Mock reply
  const replyBody = `Halo! Pesan kamu sudah kami terima: "${parsed.body}"`;
  sendMessage(parsed.from, replyBody);

  // Store outbound message
  addMessage(parsed.from, {
    from: 'bot',
    body: replyBody,
    timestamp: Date.now(),
    direction: 'outbound',
  });

  console.log('[WEBHOOK] Result returned: 200 OK');
  res.status(200).json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`[SERVER] WabotUMKM running on port ${PORT}`);
});
