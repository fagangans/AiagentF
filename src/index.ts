import express, { Request, Response } from 'express';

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
  const payload = req.body as unknown;
  console.log('[WEBHOOK] Incoming payload:', JSON.stringify(payload, null, 2));
  res.status(200).json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`[SERVER] WabotUMKM running on port ${PORT}`);
});
