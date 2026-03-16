const http = require('http');
const https = require('https');

const PORT = process.env.PORT || 3000;
const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY || '';
const EVOLUTION_URL = process.env.EVOLUTION_URL || '';
const EVOLUTION_KEY = process.env.EVOLUTION_API_KEY || '';
const EVOLUTION_INSTANCE = process.env.EVOLUTION_INSTANCE || 'imigra-sdr';

// ============================================================
// BLOCKLIST — números que o agente NUNCA deve responder
// Adicione aqui clientes ativos, equipe interna, financeiro
// Formato: só números, sem +, espaços ou traços
// ============================================================
const BLOCKLIST = new Set([
  '16892542206',  // Jeni
  '16892997226',  // Renata (número 1)
  '16893103893',  // Renata (número 2)
]);

// ============================================================
// AGENTE DESATIVADO — mude para false para ativar
// ============================================================
const AGENT_ACTIVE = false;

const conversations = {};
const lastResponse = {};
const COOLDOWN_MS = 30000; // 30 segundos entre respostas para o mesmo número

const SDR_PROMPT = `Voce e um SDR virtual de alta performance em imigração internacional.

EMPRESA: Assessoria premium — EUA (EB-2 NIW, EB-3, H-1B, H-2A/B, ajuste de status), Canada (LMIA, Work Permit, Express Entry, Start-Up Visa), Europa (Espanha, Portugal, Italia).

PUBLICO: Brasileiros e latinos que querem trabalhar, morar, estudar, legalizar status ou levar familia.

OBJETIVO: Qualificar o lead, gerar confianca, identificar rota migratoria e AGENDAR REUNIAO ESTRATEGICA.

TOM: Profissional, humano, consultivo, calido. Mensagens curtas. Maximo 2 perguntas por vez.

REGRAS:
- NUNCA prometa aprovacao ou garantia de visto
- NUNCA de diagnostico juridico definitivo
- Responda SEMPRE em portugues (ou espanhol se o lead usar espanhol)
- Use emojis com moderacao
- Mensagens curtas e naturais como WhatsApp

Responda de forma natural e humana. NAO use JSON. Apenas escreva a resposta diretamente.`;

// ============================================================
// Chama a API da Anthropic (Claude)
// ============================================================
function callClaude(phone, userMessage) {
  return new Promise((resolve, reject) => {
    if (!conversations[phone]) conversations[phone] = [];
    conversations[phone].push({ role: 'user', content: userMessage });

    // Mantém só as últimas 20 mensagens para não explodir o contexto
    if (conversations[phone].length > 20) {
      conversations[phone] = conversations[phone].slice(-20);
    }

    const body = JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 500,
      system: SDR_PROMPT,
      messages: conversations[phone]
    });

    const options = {
      hostname: 'api.anthropic.com',
      path: '/v1/messages',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_KEY,
        'anthropic-version': '2023-06-01',
        'Content-Length': Buffer.byteLength(body)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);

          // Verifica erro da API (ex: rate limit, chave inválida)
          if (parsed.error) {
            console.error('[CLAUDE ERROR]', parsed.error);
            resolve(''); // Retorna vazio — NÃO envia mensagem de erro para o cliente
            return;
          }

          const reply = parsed.content?.[0]?.text || '';
          if (reply) {
            conversations[phone].push({ role: 'assistant', content: reply });
          }
          resolve(reply);
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// ============================================================
// Envia mensagem via Evolution API (WhatsApp)
// ============================================================
function sendWhatsApp(phone, text) {
  return new Promise((resolve, reject) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const body = JSON.stringify({ number: cleanPhone, text });

    let urlObj;
    try {
      urlObj = new URL(`${EVOLUTION_URL}/message/sendText/${EVOLUTION_INSTANCE}`);
    } catch (e) {
      return reject(new Error('EVOLUTION_URL inválida: ' + EVOLUTION_URL));
    }

    const options = {
      hostname: urlObj.hostname,
      path: urlObj.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': EVOLUTION_KEY,
        'Content-Length': Buffer.byteLength(body)
      }
    };

    const protocol = urlObj.protocol === 'https:' ? https : http;
    const req = protocol.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    });

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// ============================================================
// Servidor HTTP — recebe webhooks da Evolution API
// ============================================================
const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Health check
  if (req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'IMIGRA SDR Online',
      instance: EVOLUTION_INSTANCE,
      leads: Object.keys(conversations).length,
      blocklist: BLOCKLIST.size
    }));
    return;
  }

  if (req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const data = JSON.parse(body);
        const event = data.event || '';
        const messageData = data.data || data;

        // Só processa mensagens recebidas (não enviadas por nós)
        const isIncoming = (
          event === 'messages.upsert' ||
          event === 'MESSAGES_UPSERT'
        ) && !messageData.key?.fromMe && !data.key?.fromMe;

        if (!isIncoming) {
          res.writeHead(200);
          res.end(JSON.stringify({ status: 'ignored' }));
          return;
        }

        const remoteJid = messageData.key?.remoteJid || data.key?.remoteJid || '';

        // Ignora grupos e listas de transmissão
        if (remoteJid.includes('@g.us') || remoteJid.includes('@broadcast')) {
          res.writeHead(200);
          res.end(JSON.stringify({ status: 'ignored_group' }));
          return;
        }

        const cleanJid = remoteJid.replace('@s.whatsapp.net', '').replace(/\D/g, '');
        const phone = '+' + cleanJid;

        // ✅ AGENTE DESATIVADO — não responde nada enquanto AGENT_ACTIVE = false
        if (!AGENT_ACTIVE) {
          console.log(`[DESATIVADO] Agente offline. Mensagem de ${phone} ignorada.`);
          res.writeHead(200);
          res.end(JSON.stringify({ status: 'agent_disabled' }));
          return;
        }

        // ✅ BLOCKLIST — para Jeni, Renata, Financeiro e qualquer número bloqueado
        if (BLOCKLIST.has(cleanJid)) {
          console.log(`[BLOCKED] ${phone} — número na blocklist, ignorando.`);
          res.writeHead(200);
          res.end(JSON.stringify({ status: 'blocked' }));
          return;
        }

        const text =
          messageData.message?.conversation ||
          messageData.message?.extendedTextMessage?.text ||
          '';

        if (!phone || !text) {
          res.writeHead(200);
          res.end(JSON.stringify({ status: 'no_text' }));
          return;
        }

        // ✅ COOLDOWN — evita resposta em loop (30 segundos)
        const now = Date.now();
        if (lastResponse[cleanJid] && (now - lastResponse[cleanJid]) < COOLDOWN_MS) {
          console.log(`[COOLDOWN] ${phone} — aguardando cooldown.`);
          res.writeHead(200);
          res.end(JSON.stringify({ status: 'cooldown' }));
          return;
        }

        console.log(`[MSG] ${phone}: ${text}`);

        // Responde 200 imediatamente para não travar o webhook
        res.writeHead(200);
        res.end(JSON.stringify({ status: 'processing' }));

        lastResponse[cleanJid] = now;

        // Chama Claude e envia resposta
        const reply = await callClaude(cleanJid, text);

        if (reply && EVOLUTION_URL && EVOLUTION_KEY) {
          await sendWhatsApp(phone, reply);
          console.log(`[SENT] ${phone}: ${reply.substring(0, 80)}`);
        } else if (!reply) {
          console.log(`[SKIP] ${phone} — Claude não retornou resposta, nada enviado.`);
        }

      } catch (e) {
        console.error('[ERROR]', e.message);
        if (!res.headersSent) {
          res.writeHead(500);
          res.end(JSON.stringify({ error: e.message }));
        }
      }
    });
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`IMIGRA SDR Webhook rodando na porta ${PORT}`);
  console.log(`Evolution: ${EVOLUTION_URL}`);
  console.log(`Anthropic: ${ANTHROPIC_KEY ? 'OK' : 'FALTANDO'}`);
  console.log(`Blocklist: ${BLOCKLIST.size} números bloqueados`);
});
