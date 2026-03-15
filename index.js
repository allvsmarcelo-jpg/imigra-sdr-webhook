const http = require('http');
const https = require('https');

const PORT = process.env.PORT || 3000;
const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY || '';
const EVOLUTION_URL = process.env.EVOLUTION_URL || '';
const EVOLUTION_KEY = process.env.EVOLUTION_API_KEY || '';
const EVOLUTION_INSTANCE = process.env.EVOLUTION_INSTANCE || 'imigra-sdr';

const conversations = {};
const lastResponse = {};
const COOLDOWN_MS = 5000;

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

function callClaude(phone, userMessage) {
    return new Promise((resolve, reject) => {
          if (!conversations[phone]) conversations[phone] = [];
          conversations[phone].push({ role: 'user', content: userMessage });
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
                                        const reply = parsed.content?.[0]?.text || '';
                                        if (reply) conversations[phone].push({ role: 'assistant', content: reply });
                                        resolve(reply);
                            } catch(e) { reject(e); }
                  });
          });
          req.on('error', reject);
          req.write(body);
          req.end();
    });
}

function sendWhatsApp(phone, text) {
    return new Promise((resolve, reject) => {
          const cleanPhone = phone.replace(/\D/g, '');
          const body = JSON.stringify({ number: cleanPhone, text });
          const url = new URL(`${EVOLUTION_URL}/message/sendText/${EVOLUTION_INSTANCE}`);
          const options = {
                  hostname: url.hostname,
                  path: url.pathname,
                  method: 'POST',
                  headers: {
                            'Content-Type': 'application/json',
                            'apikey': EVOLUTION_KEY,
                            'Content-Length': Buffer.byteLength(body)
                  }
          };
          const protocol = url.protocol === 'https:' ? https : http;
          const req = protocol.request(options, (res) => {
                  let data = '';
                  res.on('data', chunk => data += chunk);
                  res.on('end', () => resolve(data));
          });
          req.on('error', reject);
          rceoqn.swtr ihttet(pb o=d yr)e;q
      u i r e (r'ehqt.tepn'd)(;)
      ;c
      o n s}t) ;h
  t}t
p
sc o=n srte qsueirrvee(r' h=t thptst'p).;c
r
ecaotnesSte rPvOeRrT( a=s ypnrco c(ersesq.,e nrve.sP)O R=T>  |{|
    3 0r0e0s;.
sceotnHseta dAeNrT(H'RAOcPcIeCs_sK-ECYo n=t rporlo-cAelslso.we-nOvr.iAgNiTnH'R,O P'I*C'_)A;P
I _ KrEeYs .|s|e t'H'e;a
dceorn(s'tA cEcVeOsLsU-TCIoOnNt_rUoRlL- A=l lporwo-cMeestsh.oednsv'.,E V'OGLEUTT,I OPNO_SUTR,L  O|P|T I'O'N;S
  'c)o;n
  s t  rEeVsO.LsUeTtIHOeNa_dKeErY( '=A cpcreoscse-sCso.netnrvo.lE-VAOlLlUoTwI-OHNe_aAdPeIr_sK'E,Y  '|C|o n't'e;n
  tc-oTnyspte 'E)V;O
  L U TiIfO N(_rIeNqS.TmAeNtChEo d=  =p=r=o c'eOsPsT.IeOnNvS.'E)V O{L UrTeIsO.Nw_rIiNtSeTHAeNaCdE( 2|0|0 )';i mriegsr.ae-nsdd(r)';; 
r
                                                                    ectounrsnt;  c}o
n v eirfs a(trieoqn.sm e=t h{o}d; 
=c=o=n s'tG ElTa's)t R{e
                       s p o n sree s=. w{r}i;t
                       ecHoenasdt( 2C0O0O,L D{O W'NC_oMnSt e=n t5-0T0y0p;e
                         '
                         :c o'nasptp lSiDcRa_tPiRoOnM/PjTs o=n '` V}o)c;e
                           e   u mr eSsD.Re nvdi(rJtSuOaNl. sdter ianlgtiaf yp(e{r fsotramtaunsc:e  'eImM IiGmRiAg rSaDçãRo  Oinnltienren'a,c iionnsatla.n
                           c
                           eE:M PERVEOSLAU:T IAOsNs_eIsNsSoTrAiNaC Ep,r elmeiaudms :—  EOUbAj e(cEtB.-k2e yNsI(Wc,o nEvBe-r3s,a tHi-o1nBs,) .Hl-e2nAg/tBh,  }a)j)u;s
                           t e   d er esttuartnu;s
                           ) ,  }C
                           a n aidfa  ((rLeMqI.Am,e tWhoordk  =P=e=r m'iPtO,S TE'x)p r{e
                           s s   E nlterty ,b oSdtya r=t -'U'p; 
                           V i s a )r,e qE.uorno(p'ad a(tEas'p,a nchhau,n kP o=r>t ubgoadly,  +I=t aclhiuan)k.)
                           ;

                           P U B L IrCeOq:. oBnr(a'seinlde'i,r oass yen cl a(t)i n=o>s  {q
                           u e   q u e rtermy  t{r
                           a b a l h a r ,  cmoonrsatr ,d aetsat u=d aJrS,O Nl.epgaarlsiez(abro dsyt)a;t
                           u s   o u   l e vcaorn sfta meivleinat. 
                           =
                            OdBaJtEaT.IeVvOe:n tQ u|a|l i'f'i;c
                            a r   o   l e a dc,o ngsetr amre scsoangfeiDaantcaa ,=  iddaetnat.idfaitcaa r| |r odtaat am;i
                            g r a t o r i a  ceo nAsGtE NiDsAIRn cRoEmUiNnIgA O=  E(SeTvReAnTtE G=I=C=A .'
                            m
                            eTsOsMa:g ePsr.oufpissesrito'n a|l|,  ehvuemnatn o=,= =c o'nMsEuSlStAiGvEoS,_ UcPaSlEiRdTo'.)  M&e&n s!amgeesnssa gceuDrattaas..k eMya?x.ifmroo m2M ep e&r&g u!ndtaatsa .pkoery ?v.efzr.o
                            m
                            MReE;G
                            R A S : 
                             -   N UiNfC A( !pirsoImnectoam ianpgr)o v{a craeos .owur igtaerHaenatdi(a2 0d0e) ;v irsetso.
                             e-n dN(UJNSCOAN .dset rdiinagginfoys(t{i csot ajtuursi:d i'ciog ndoerfeidn'i t}i)v)o;
                              -r eRteusrpno;n d}a
                                S E M P R E   ecmo npsotr truegmuoetse J(iodu  =e smpeasnshaogle Dsaet ao. kleeya?d. ruesmaort eeJsipda n|h|o ld)a
                                t-a .Ukseey ?e.mroejmiost ecJoimd  m|o|d e'r'a;c
                                a o 
                                 -   M e n scaognesnts  pchuorntea s=  e' +n'a t+u rraeimso tceoJmiod .WrheaptlsaAcpep(
                                 '
                                 @Rse.swphoantdsaa pdpe. nfeotr'm,a  'n'a)t.urreapll aec eh(u/m\aDn/ag.,  N'A'O) ;u
                                 s e   J S O N .  cAopnesnta st eexstc r=e vmae sas argeesDpaotsat.am edsisraegtea?m.ecnotnev.e`r;s
                                              a
                                              tfiuonnc t|i|o nm ecsaslalgCelDaautdae.(mpehsosnaeg,e ?u.seexrtMeensdseadgTee)x t{M
                                                                                                                                e s sraegteu?r.nt enxetw  |P|r o'm'i;s
                                                                                                                                e ( ( r e s o l vief,  (r!epjheocnte)  |=|>  !{t
                                                                                                                                                                               e x t )  i{f  r(e!sc.ownrvietresHaetaido(n2s0[0p)h;o nree]s). ecnodn(vJeSrOsNa.tsitornisn[gpihfoyn(e{]  s=t a[t]u;s
                                                                                                                                                                                                                                                                                    :   ' n oc_otnevxetr's a}t)i)o;n sr[epthuornne;] .}p
                                                                                                                                                                                                                                                                                    u s h ( {   r o lceo:n s'oulsee.rl'o,g (c`o[nMtSeGn]t :$ {upsheornMee}s:s a$g{et e}x)t;}
                                                                                                                                                                                                                                                                                                                            ` ) ; 
                                                                                                                                                                                                                                                                                               i f   ( c o n vceornssatt inoonws [=p hDoantee]..nloewn(g)t;h
                                                                                                                                                                                                                                                                                        >   2 0 )   { 
                                                                                                                                                                                                                                                                                      i f   ( l a sctoRnevseprosnastei[opnhso[npeh]o n&e&]  (=n ocwo n-v elrassattRieosnpso[npsheo[npeh]o.nsel]i)c e<( -C2O0O)L;D
                                                                                                                                                                                                                                                                                                 O W N _ M}S
                                                                                                                                                                                                                                                                                      )   {   rceosn.swtr ibtoedHye a=d (J2S0O0N).;s trreisn.geinfdy((J{S
                                                                                                                                                                                                                                                                                                                                                        O N . s t r imnogdiefly:( {' csltaautdues-:s o'ncnoeotl-d4o-w2n0'2 5}0)5)1;4 'r,e
                                                                                                                                                                                                                                                                                                                                                          t u r n ;   }m
                                                                                                                                                                                                                                                                                           a x _ t o k e n sr:e s5.0w0r,i
                                                                                                                                                                                                                                                                                           t e H e a d (s2y0s0t)e;m :r eSsD.Re_nPdR(OJMSPOTN,.
                                                                                                                                                                                                                                                                                             s t r i n g imfeys(s{a gsetsa:t ucso:n v'eprrsoacteisosnisn[gp'h o}n)e)];
                                                                                                                                                                                                                                                                                           
                                                                                                                                                                                                                                                                                              } ) ; 
                                                                                                                                                                                                                                                                                               l a s tcRoensspto nospet[ipohnosn e=]  {=
                                                                                                                                                                                                                                                                                                   n o w ; 
                                                                                                                                                                                                                                                                                                   h o s t n a m ec:o n'satp ir.eapnltyh r=o paiwca.icto mc'a,l
                                                                                                                                                                                                                                                                                      l C l a u d ep(apthho:n e',/ vt1e/xmte)s;s
                                                                                                                                                                                                                                                                                        a g e s ' , 
                                                                                                                                                                                                                                                                                            i f   ( rmeeptlhyo d&:&  'EPVOOSLTU'T,I
                                                                                                                                                                                                                                                                                                   O N _ U R L  h&e&a dEeVrOsL:U T{I
                                                                                                                                                                                                                                                                                                                                   O N _ K E Y )   {'
                                                                                                                                                                                                                                                                                                                                     C o n t e n t - T y paew'a:i t' aspepnldiWchaattisoAnp/pj(spohno'n,e
                                                                                                                                                                                                                                                                                                                                     ,   r e p l y ) ;'
                                                                                                                                                                                                                                                                                                                                     x - a p i - k e y ' :c oAnNsToHlReO.PlIoCg_(K`E[YS,E
                                                                                                                                                                                                                                                                                                                                     N T ]   $ { p h o'naen}t:h r$o{priecp-lvye.rssuibosnt'r:i n'g2(002,3 -8006)-}0`1)';,
                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                    }'
                                                                                                                                                                                                                                                                                                                                     C o n t e n t}- Lceantgcthh('e:)  B{u
                                                                                                                                                                                                                                                                                                                                                                 f f e r . b y t ecLoennsgotlhe(.beordryo)r
                                                                                                                                                                                                                                                                                                                                   ( ' [ E R R O}R
                                                                                                                                                                                                                                                                                                                                    ] ' ,   e}.;m
                                                                                                                                                                                                                                                                                      e s s a gceo)n;s
                                                                                                                                                                                                                                                                                      t   r e q   =   hitft p(s!.rreesq.uheesatd(eorpstSieonnts),  {( rreess). w=r>i t{e
                                                                                                                                                                                                                                                                                                                                                                       H e a d ( 5 0l0e)t;  draetsa. e=n d'('J;S
                                                                                                                                                                                                                                                                                                                                                                                                            O N . s t r irnegsi.foyn(({' deartrao'r,:  ceh.umneks s=a>g ed a}t)a) ;+ =} 
                                                                                                                                                                                                                                                                                             c h u n k ) ;}
                                                                                                                                                                                                                                                                                             
                                                                                                                                                                                                                                                                                                      } )r;e
                                                                                                                                                                                                                                                                                    s . o n (r'eetnudr'n,; 
                                                                                                                                                                                                                                                                                    ( )  }=
                                                                                                                                                                                                                                                                                  >   {r
                                                                                                                                                                                                                                                                                       e s . w r i t e Hterayd ({4
                                                                                                                                                                                                                                                                                                                 0 4 ) ;   r e s . e ncdo(nJsStO Np.asrtsreidn g=i fJyS(O{N .eprarrosre:( d'aNtoat) ;f
                                                                                                                                  o u n d '   } ) ) ; 
                                                                                                                                  c}o)n;s
                                                                                                                                                                                          t
                                                                                                                                                                                           sreerpvleyr .=l ipsatresne(dP.OcRoTn,t e(n)t ?=.>[ 0{]
                                                                                                                                                                                          ? . tceoxnts o|l|e .'l'o;g
                                                                                                                                                                                             ( ` I M I G R A   S DiRf  W(erbehpoloyk)  rcoodnavnedros antai opnosr[tpah o$n{eP]O.RpTu}s`h)(;{
                                                                                                                                                                                               r ocloen:s o'laes.sliosgt(a`nEtv'o,l uctoinotne:n t$:{ ErVeOpLlUyT I}O)N;_
                                                                                                                                                                                             U R L } ` ) ; 
                                                                                                                                                                                                  croenssoollvee.(lroegp(l`yA)n;t
                                                                                                                                                                                          h r o p i c :   $}{ AcNaTtHcRhO(PeI)C _{K ErYe j?e c'tO(Ke') ;:  }'
                                                                                                                                  F A L T A N D}O)';}
                                                                                                                                  ` ) ; 
                                                                                                                                   }}));;
                                                                                                                                       req.on('error', reject);
                                                                                                                                           req.write(body);
                                                                                                                                               req.end();
                                                                                                                                                 });
                                                                                                                                                 }
                                                                                                                                                 
                                                                                                                                                 function sendWhatsApp(phone, text) {
                                                                                                                                                   return new Promise((resolve, reject) => {
                                                                                                                                                       const cleanPhone = phone.replace(/\D/g, '');
                                                                                                                                                           const body = JSON.stringify({ number: cleanPhone, text });
                                                                                                                                                               const url = new URL(`${EVOLUTION_URL}/message/sendText/${EVOLUTION_INSTANCE}`);
                                                                                                                                                                   const options = {
                                                                                                                                                                         hostname: url.hostname,
                                                                                                                                                                               path: url.pathname,
                                                                                                                                                                                     method: 'POST',
                                                                                                                                                                                           headers: {
                                                                                                                                                                                                   'Content-Type': 'application/json',
                                                                                                                                                                                                           'apikey': EVOLUTION_KEY,
                                                                                                                                                                                                                   'Content-Length': Buffer.byteLength(body)
                                                                                                                                                                                                                         }
                                                                                                                                                                                                                             };
                                                                                                                                                                                                                                 const protocol = url.protocol === 'https:' ? https : http;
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
                                                                                                                                                                                                                                                                         
                                                                                                                                                                                                                                                                         const server = http.createServer(async (req, res) => {
                                                                                                                                                                                                                                                                           res.setHeader('Access-Control-Allow-Origin', '*');
                                                                                                                                                                                                                                                                             res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
                                                                                                                                                                                                                                                                               res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
                                                                                                                                                                                                                                                                                 if (req.method === 'OPTIONS') { res.writeHead(200); res.end(); return; }
                                                                                                                                                                                                                                                                                   if (req.method === 'GET') {
                                                                                                                                                                                                                                                                                       res.writeHead(200, { 'Content-Type': 'application/json' });
                                                                                                                                                                                                                                                                                           res.end(JSON.stringify({ status: 'IMIGRA SDR Online', instance: EVOLUTION_INSTANCE, leads: Object.keys(conversations).length }));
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
                                                                                                                                                                                                                                                                                                                                                     const isIncoming = (event === 'messages.upsert' || event === 'MESSAGES_UPSERT') && !messageData.key?.fromMe && !data.key?.fromMe;
                                                                                                                                                                                                                                                                                                                                                             if (!isIncoming) { res.writeHead(200); res.end(JSON.stringify({ status: 'ignored' })); return; }
                                                                                                                                                                                                                                                                                                                                                                     const remoteJid = messageData.key?.remoteJid || data.key?.remoteJid || '';
                                                                                                                                                                                                                                                                                                                                                                             const phone = '+' + remoteJid.replace('@s.whatsapp.net', '').replace(/\D/g, '');
                                                                                                                                                                                                                                                                                                                                                                                     const text = messageData.message?.conversation || messageData.message?.extendedTextMessage?.text || '';
                                                                                                                                                                                                                                                                                                                                                                                             if (!phone || !text) { res.writeHead(200); res.end(JSON.stringify({ status: 'no_text' })); return; }
                                                                                                                                                                                                                                                                                                                                                                                                     console.log(`[MSG] ${phone}: ${text}`);
                                                                                                                                                                                                                                                                                                                                                                                                             const now = Date.now();
                                                                                                                                                                                                                                                                                                                                                                                                                     if (lastResponse[phone] && (now - lastResponse[phone]) < COOLDOWN_MS) { res.writeHead(200); res.end(JSON.stringify({ status: 'cooldown' })); return; }
                                                                                                                                                                                                                                                                                                                                                                                                                             res.writeHead(200); res.end(JSON.stringify({ status: 'processing' }));
                                                                                                                                                                                                                                                                                                                                                                                                                                     lastResponse[phone] = now;
                                                                                                                                                                                                                                                                                                                                                                                                                                             const reply = await callClaude(phone, text);
                                                                                                                                                                                                                                                                                                                                                                                                                                                     if (reply && EVOLUTION_URL && EVOLUTION_KEY) {
                                                                                                                                                                                                                                                                                                                                                                                                                                                               await sendWhatsApp(phone, reply);
                                                                                                                                                                                                                                                                                                                                                                                                                                                                         console.log(`[SENT] ${phone}: ${reply.substring(0, 80)}`);
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 }
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       } catch(e) {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               console.error('[ERROR]', e.message);
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       if (!res.headersSent) { res.writeHead(500); res.end(JSON.stringify({ error: e.message })); }
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             }
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 });
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     return;
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       }
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         res.writeHead(404); res.end(JSON.stringify({ error: 'Not found' }));
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         });
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         server.listen(PORT, () => {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           console.log(`IMIGRA SDR Webhook rodando na porta ${PORT}`);
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             console.log(`Evolution: ${EVOLUTION_URL}`);
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               console.log(`Anthropic: ${ANTHROPIC_KEY ? 'OK' : 'FALTANDO'}`);
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               });
