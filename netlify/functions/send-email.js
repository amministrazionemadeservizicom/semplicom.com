const sgMail = require('@sendgrid/mail');
const https = require('https');
const admin = require('firebase-admin');
const jwt = require('jsonwebtoken');

// Inizializza Firebase Admin (una sola volta)
if (!admin.apps.length) {
    try {
        const raw = process.env.FIREBASE_ADMIN_CREDENTIALS || process.env.FIREBASE_SERVICE_ACCOUNT;
        if (raw) {
            const svc = JSON.parse(raw);
            admin.initializeApp({
                credential: admin.credential.cert(svc),
                projectId: svc.project_id,
            });
        } else {
            const projectId = process.env.FIREBASE_PROJECT_ID;
            const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
            const privateKey = (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n');
            admin.initializeApp({
                credential: admin.credential.cert({ project_id: projectId, client_email: clientEmail, private_key: privateKey }),
                projectId,
            });
        }
    } catch (e) {
        console.error('❌ Firebase Admin init error:', e.message);
    }
}

function getFirestore() {
    try { return admin.firestore(); } catch (e) { return null; }
}

// Normalizza telefono in formato 0039XXXXXXXXXX richiesto da Supermoney
function normalizePhone(raw) {
    if (!raw) return null;
    const cleaned = raw.replace(/[\s\-\(\)\+]/g, '');
    const digits = cleaned.startsWith('39') && cleaned.length >= 12
        ? cleaned
        : cleaned.startsWith('0039')
        ? cleaned.slice(2)
        : '39' + cleaned.replace(/^0+/, '');
    return '00' + digits;
}

// Invia lead MMconsulting via API Supermoney (6MADE3) — ritorna { status, body }
function sendMMLead({ name, phone, email, ip, urlPrivacy }) {
    return new Promise((resolve) => {
        const username = process.env.MM_SM_USERNAME || '6MADE3';
        const secret = process.env.MM_SM_SECRET || 'TkVnw4glef9T6ZEMVvWqhyJhkjfFDA6u';

        const telefono = normalizePhone(phone);
        if (!telefono) { resolve(); return; }

        const parts = (name || '').trim().split(/\s+/);
        const payload = {
            telefono,
            ip: ip || '0.0.0.0',
            urlPrivacy: urlPrivacy || 'https://semplicom.com/offerte-luce-gas-mm/',
            tipoCliente: '6made3_lead',
            skipDeduplica: true,
            consensi: {
                informativaPrivacy: { consenso: true },
                condizioniGenerali: { consenso: true },
                comunicazioniPreventivi: { consenso: true },
            },
        };
        if (parts.length >= 2) { payload.nome = parts[0]; payload.cognome = parts.slice(1).join(' '); }
        else if (parts[0]) { payload.nome = parts[0]; }
        if (email) payload.email = email;

        const body = JSON.stringify(payload);
        const options = {
            hostname: 'api.supermoney.it',
            path: '/service/leads/contatti/energia',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(body),
                'username': username,
                'secret': secret,
            },
        };

        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', chunk => { data += chunk; });
            res.on('end', () => {
                console.log(`📤 MM lead: ${res.statusCode}`, data);
                resolve({ status: res.statusCode, body: data });
            });
        });
        req.on('error', (err) => {
            console.error('❌ MM lead error:', err.message);
            resolve({ status: 0, body: err.message });
        });
        req.write(body);
        req.end();
    });
}

// Invia lead Energia Automatica via API Supermoney (6MADE4) — ritorna { status, body }
function sendEnergiaAutomaticaLead({ name, phone, email, ip, urlPrivacy }) {
    return new Promise((resolve) => {
        const username = process.env.EA_SM_USERNAME || '6MADE4';
        const secret = process.env.EA_SM_SECRET || 'CiJ4b5WfGa86izx77XnVqWT7brnoC7L2';

        const telefono = normalizePhone(phone);
        if (!telefono) { resolve(); return; }

        const parts = (name || '').trim().split(/\s+/);
        const payload = {
            telefono,
            ip: ip || '0.0.0.0',
            urlPrivacy: urlPrivacy || 'https://semplicom.com/energia-automatica/',
            tipoCliente: '6made4_lead',
            skipDeduplica: true,
            consensi: {
                informativaPrivacy: { consenso: true },
                condizioniGenerali: { consenso: true },
                comunicazioniPreventivi: { consenso: true },
            },
        };
        if (parts.length >= 2) { payload.nome = parts[0]; payload.cognome = parts.slice(1).join(' '); }
        else if (parts[0]) { payload.nome = parts[0]; }
        if (email) payload.email = email;

        const body = JSON.stringify(payload);
        const options = {
            hostname: 'api.supermoney.it',
            path: '/service/leads/contatti/energia',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(body),
                'username': username,
                'secret': secret,
            },
        };

        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', chunk => { data += chunk; });
            res.on('end', () => {
                console.log(`📤 Energia Automatica lead: ${res.statusCode}`, data);
                resolve({ status: res.statusCode, body: data });
            });
        });
        req.on('error', (err) => {
            console.error('❌ Energia Automatica lead error:', err.message);
            resolve({ status: 0, body: err.message });
        });
        req.write(body);
        req.end();
    });
}

// Invia lead a Edison via API Supermoney — ritorna { status, body }
function sendEdisonLead({ name, phone, email, ip, urlPrivacy }) {
    return new Promise((resolve) => {
        const username = process.env.EDISON_USERNAME || '6MADE';
        const secret = process.env.EDISON_SECRET || 'yZAKIQmJOPAL86FHxWltJK3D6fJUXWgt';

        const telefono = normalizePhone(phone);
        if (!telefono) { resolve(); return; }

        const parts = (name || '').trim().split(/\s+/);
        const payload = {
            telefono,
            ip: ip || '0.0.0.0',
            urlPrivacy: urlPrivacy || 'https://semplicom.com/migliori-offerte-luce-gas/',
            tipoCliente: '6made_lead',
            skipDeduplica: true,
            consensi: {
                informativaPrivacy: { consenso: true },
                condizioniGenerali: { consenso: true },
                comunicazioniPreventivi: { consenso: true },
            },
        };
        if (parts.length >= 2) { payload.nome = parts[0]; payload.cognome = parts.slice(1).join(' '); }
        else if (parts[0]) { payload.nome = parts[0]; }
        if (email) payload.email = email;

        const body = JSON.stringify(payload);
        const options = {
            hostname: 'api.supermoney.it',
            path: '/service/leads/contatti/energia',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(body),
                'username': username,
                'secret': secret,
            },
        };

        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', chunk => { data += chunk; });
            res.on('end', () => {
                console.log(`📤 Edison lead: ${res.statusCode}`, data);
                resolve({ status: res.statusCode, body: data });
            });
        });
        req.on('error', (err) => {
            console.error('❌ Edison lead error:', err.message);
            resolve({ status: 0, body: err.message });
        });
        req.write(body);
        req.end();
    });
}

// Piani che identificano richieste da clienti finali — esclusi dal flusso questionario
const CLIENT_PLANS = new Set(['Offerte Luce e Gas', 'Offerte Energia Automatica', 'Offerte MM', 'Offerte Luce e Gas Casa']);

// Invia la mail "Completa la registrazione" e salva la richiesta su Firestore.
// Non reinvia se la stessa email ha già ricevuto il questionario negli ultimi 30 giorni.
async function sendRegistrationEmail({ name, email, phone, company, plan, source }) {
    const secret = process.env.QUESTIONNAIRE_SECRET;
    if (!secret || !email) return;

    const db = getFirestore();

    // Controllo 30 giorni
    if (db) {
        try {
            const cutoff = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
            const snap = await db.collection('demo_requests')
                .where('email', '==', email)
                .where('questionnaire_sent_at', '>', cutoff)
                .limit(1)
                .get();
            if (!snap.empty) {
                console.log(`Questionario già inviato a ${email} negli ultimi 30gg — skip`);
                return;
            }
        } catch (e) {
            console.error('Firestore 30d check error:', e.message);
        }
    }

    const now = new Date();
    const requestId = `REQ-${now.toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).toUpperCase().slice(2, 8)}`;

    const tokenPayload = { requestId, name, email, phone: phone || '', company: company || '', plan: plan || '', source: source || '' };
    const token = jwt.sign(tokenPayload, secret, { expiresIn: '7d' });

    if (db) {
        try {
            await db.collection('demo_requests').doc(requestId).set({
                requestId, name, email,
                phone: phone || '',
                company: company || '',
                plan: plan || '',
                source: source || '',
                created_at: now.toISOString(),
                questionnaire_sent_at: now.toISOString(),
                questionnaire_submitted_at: null,
            });
        } catch (e) {
            console.error('Firestore demo_requests save error:', e.message);
        }
    }

    const url = `https://semplicom.com/questionario-registrazione/?t=${token}`;
    const sourceLabel = source === 'diventa-partner'
        ? 'per la collaborazione con SempliCom'
        : 'per la demo di SempliCom';

    const html = `<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <style>
    body{margin:0;padding:0;background:#f4f4f7;font-family:system-ui,-apple-system,sans-serif;}
    .wrap{max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;}
    .hd{background:#F2C927;padding:28px 32px;text-align:center;border-bottom:4px solid #D81B60;}
    .bd{padding:32px;}
    .btn{display:inline-block;background:#D81B60;color:#fff!important;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:700;font-size:16px;margin:24px 0;}
    .ft{background:#f8f9fa;padding:20px 32px;font-size:13px;color:#888;text-align:center;}
    p{margin:0 0 12px;color:#495057;line-height:1.6;}
  </style>
</head>
<body>
<div style="padding:24px 16px;background:#f4f4f7;">
  <div class="wrap">
    <div class="hd">
      <img src="https://semplicom.com/assets/img/logo.svg" alt="SempliCom" style="height:44px;margin:0 auto;">
    </div>
    <div class="bd">
      <p style="font-size:18px;font-weight:700;color:#1A1A2E;">Ciao ${name},</p>
      <p>grazie per aver richiesto ${sourceLabel}!</p>
      <p>Per completare la tua registrazione ti chiediamo di compilare un breve questionario — bastano <strong>pochi minuti</strong>. Ci aiuterà a configurare al meglio il tuo account e a supportarti fin dal primo giorno.</p>
      <div style="text-align:center;">
        <a href="${url}" class="btn">Compila il questionario &rarr;</a>
      </div>
      <p style="font-size:13px;color:#aaa;text-align:center;margin:0;">Il link è valido per 7 giorni.</p>
    </div>
    <div class="ft">
      <p><strong>SempliCom</strong> &middot; semplicom.com</p>
      <p style="margin:0;">Hai ricevuto questa email perché hai compilato un modulo su semplicom.com.<br>Per assistenza scrivi a <a href="mailto:info@semplicom.com" style="color:#D81B60;">info@semplicom.com</a></p>
    </div>
  </div>
</div>
</body>
</html>`;

    const text = `Ciao ${name},\n\ngrazie per aver richiesto ${sourceLabel}!\n\nPer completare la tua registrazione compila il questionario al link qui sotto (bastano pochi minuti):\n${url}\n\nIl link è valido per 7 giorni.\n\nA presto,\nIl team SempliCom\nsemplicom.com`;

    await sgMail.send({
        to: email,
        from: 'noreply@semplicom.com',
        subject: 'SempliCom \u2013 Completa la tua registrazione',
        html,
        text,
        tracking_settings: {
            click_tracking: { enable: false },
            open_tracking: { enable: false },
        },
    });

    console.log(`Registration email inviata a ${email} (${requestId})`);
}

const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

exports.handler = async (event) => {
    // Preflight CORS
    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 204, headers: CORS_HEADERS, body: '' };
    }

    // Solo POST
    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            headers: CORS_HEADERS,
            body: JSON.stringify({ error: 'Method not allowed' })
        };
    }

    // Configura SendGrid
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);

    try {
        const data = JSON.parse(event.body);
        const { name, nome: nomeRaw, cognome: cognomeRaw, email, company, phone, plan, employees, message, privacy, subject: customSubject, formSource, mandato, allegati } = data;

        // Validazione base (email facoltativa per il piano "Offerte Luce e Gas Casa")
        const emailOptional = plan === 'Offerte Luce e Gas Casa';
        if (!name || (!emailOptional && !email) || !privacy) {
            return {
                statusCode: 400,
                body: JSON.stringify({ error: 'Campi obbligatori mancanti' })
            };
        }

        // Email a voi (notifica nuovo contatto)
        const msgToAdmin = {
            to: 'amministrazione@madeservizi.com',
            from: 'noreply@semplicom.com', // Deve essere verificato su SendGrid
            replyTo: email,
            subject: customSubject ? `${customSubject} - ${name}${company ? ` (${company})` : ''}` : `Nuova richiesta demo - ${name}${company ? ` (${company})` : ''}`,
            html: `
                <h2>${customSubject ? `${customSubject} da semplicom.com` : 'Nuova richiesta demo da semplicom.com'}</h2>
                <table style="border-collapse: collapse; width: 100%; max-width: 600px;">
                    <tr>
                        <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Nome:</strong></td>
                        <td style="padding: 10px; border-bottom: 1px solid #eee;">${name}</td>
                    </tr>
                    <tr>
                        <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Email:</strong></td>
                        <td style="padding: 10px; border-bottom: 1px solid #eee;"><a href="mailto:${email}">${email}</a></td>
                    </tr>
                    ${company ? `
                    <tr>
                        <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Azienda:</strong></td>
                        <td style="padding: 10px; border-bottom: 1px solid #eee;">${company}</td>
                    </tr>
                    ` : ''}
                    ${phone ? `
                    <tr>
                        <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Telefono:</strong></td>
                        <td style="padding: 10px; border-bottom: 1px solid #eee;"><a href="tel:${phone}">${phone}</a></td>
                    </tr>
                    ` : ''}
                    ${plan ? `
                    <tr>
                        <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Piano interessato:</strong></td>
                        <td style="padding: 10px; border-bottom: 1px solid #eee;">${plan}</td>
                    </tr>
                    ` : ''}
                    ${employees ? `
                    <tr>
                        <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>N. dipendenti:</strong></td>
                        <td style="padding: 10px; border-bottom: 1px solid #eee;">${employees}</td>
                    </tr>
                    ` : ''}
                    ${message ? `
                    <tr>
                        <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Messaggio:</strong></td>
                        <td style="padding: 10px; border-bottom: 1px solid #eee;">${message}</td>
                    </tr>
                    ` : ''}
                    ${mandato ? `
                    <tr><td colspan="2" style="padding:12px 10px 4px;background:#fff9e6;border-top:2px solid #F2C927;font-weight:700;color:#1A1A2E;">Dati per il mandato</td></tr>
                    <tr><td style="padding:10px;border-bottom:1px solid #eee;width:160px"><strong>CF / P.IVA:</strong></td><td style="padding:10px;border-bottom:1px solid #eee">${mandato.cfPiva || ''}</td></tr>
                    ${mandato.ragioneSociale ? `<tr><td style="padding:10px;border-bottom:1px solid #eee"><strong>Ragione Sociale:</strong></td><td style="padding:10px;border-bottom:1px solid #eee">${mandato.ragioneSociale}</td></tr>` : ''}
                    <tr><td style="padding:10px;border-bottom:1px solid #eee"><strong>Sede Legale:</strong></td><td style="padding:10px;border-bottom:1px solid #eee">${mandato.sedeLegale || ''}</td></tr>
                    ${mandato.sedeOperativa ? `<tr><td style="padding:10px;border-bottom:1px solid #eee"><strong>Sede Operativa:</strong></td><td style="padding:10px;border-bottom:1px solid #eee">${mandato.sedeOperativa}</td></tr>` : ''}
                    ` : ''}
                </table>
                <p style="margin-top: 20px; color: #666; font-size: 12px;">
                    Richiesta inviata da semplicom.com il ${new Date().toLocaleString('it-IT')}
                </p>
            `
        };

        if (allegati && allegati.length) {
            msgToAdmin.attachments = allegati.map(a => ({ content: a.content, filename: a.filename, type: a.type || 'application/octet-stream', disposition: 'attachment' }));
        }

        await sgMail.send(msgToAdmin);

        // Se è il form offerte luce/gas → invia lead a Edison (Supermoney)
        let edisonResult = null;
        if (plan === 'Offerte Luce e Gas' && phone) {
            const clientIp = event.headers['x-forwarded-for']?.split(',')[0]?.trim()
                || event.headers['x-nf-client-connection-ip']
                || '0.0.0.0';
            edisonResult = await sendEdisonLead({
                name, phone, email,
                ip: clientIp,
                urlPrivacy: 'https://semplicom.com/migliori-offerte-luce-gas/',
            });
        }

        // Se è il form Energia Automatica (6MADE4) → invia lead a Supermoney
        if (plan === 'Offerte Energia Automatica' && phone) {
            const clientIp = event.headers['x-forwarded-for']?.split(',')[0]?.trim()
                || event.headers['x-nf-client-connection-ip']
                || '0.0.0.0';
            await sendEnergiaAutomaticaLead({
                name, phone, email,
                ip: clientIp,
                urlPrivacy: 'https://semplicom.com/energia-automatica/',
            });
        }

        // Se è il form offerte MM (6MADE3) → invia lead MMconsulting (Supermoney)
        if (plan === 'Offerte MM' && phone) {
            const clientIp = event.headers['x-forwarded-for']?.split(',')[0]?.trim()
                || event.headers['x-nf-client-connection-ip']
                || '0.0.0.0';
            await sendMMLead({
                name, phone, email,
                ip: clientIp,
                urlPrivacy: 'https://semplicom.com/offerte-luce-gas-mm/',
            });
        }

        // Email di conferma al cliente
        let msgToClient;

        if (plan === 'Offerte Luce e Gas') {
            // Landing migliori-offerte-luce-gas — email consenso privacy + salvataggio Firestore
            const now = new Date();
            const refCode = `PRIV-${now.toISOString().slice(0,10).replace(/-/g,'')}-${Math.random().toString(36).toUpperCase().slice(2,8)}`;
            const dataFormattata = now.toLocaleString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
            const clientIpConsent = event.headers['x-forwarded-for']?.split(',')[0]?.trim()
                || event.headers['x-nf-client-connection-ip']
                || '0.0.0.0';

            // Salva consenso direttamente in Firestore
            const nomeSalvato = nomeRaw || name.split(' ')[0] || '';
            const cognomeSalvato = cognomeRaw || name.split(' ').slice(1).join(' ') || '';
            const telefonoNorm = (phone || '').replace(/[\s\-\.]/g, '');
            const db = getFirestore();
            if (db) {
                try {
                    await db.collection('privacy_consents').doc(refCode).set({
                        privacy_id: refCode,
                        nome: nomeSalvato.trim(),
                        cognome: cognomeSalvato.trim(),
                        nome_completo: `${nomeSalvato} ${cognomeSalvato}`.trim(),
                        email: email || '',
                        telefono: telefonoNorm,
                        data_consenso: now.toISOString(),
                        created_at: now.toISOString(),
                        fonte: 'semplicom.com/migliori-offerte-luce-gas',
                        client_ip: clientIpConsent,
                        usato_in_contratto: false,
                    });
                    console.log(`✅ Privacy consent salvato direttamente: ${refCode} - ${telefonoNorm}`);
                } catch (err) {
                    console.error('❌ Firestore save error:', err.message);
                }
            } else {
                console.error('❌ Firebase non inizializzato — privacy consent non salvato');
            }

            msgToClient = {
                to: email,
                from: 'noreply@semplicom.com',
                subject: 'Grazie per la fiducia! ecco la conferma del tuo consenso',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                        <div style="text-align: center; padding: 24px 0 16px;">
                            <div style="display:inline-block; background:#f5f5f5; border-radius:8px; padding:12px 24px;">
                                <img src="https://semplicom.com/assets/img/logo.svg" alt="SempliCom" style="max-height: 60px; max-width: 220px;" />
                            </div>
                        </div>
                        <hr style="border:none; border-top:1px solid #e0e0e0; margin: 0 0 24px;" />
                        <div style="padding: 0 24px 24px;">
                            <p style="font-size:16px; font-weight:bold; margin-bottom:16px;">👋 Ciao ${name},</p>
                            <p style="margin-bottom:12px;">
                                ti scriviamo per confermarti che il tuo consenso al trattamento dei dati è stato correttamente
                                registrato tramite <span style="color:#D1009C; font-weight:600;">Semplicom</span>.
                            </p>
                            <p style="margin-bottom:24px;">
                                Questa conferma ci permette di assisterti nella gestione della tua richiesta e di fornirti supporto in modo chiaro e trasparente.
                            </p>
                            <p style="font-weight:600; margin-bottom:8px;">Riepilogo</p>
                            <p style="margin:0 0 4px;">• Codice di riferimento: <strong>${refCode}</strong></p>
                            <p style="margin:0 0 4px;">• IP: <strong>${clientIpConsent}</strong></p>
                            <p style="margin:0 0 24px;">• Data: <strong>${dataFormattata}</strong></p>
                            <p style="margin-bottom:8px;">Puoi consultare in qualsiasi momento:</p>
                            <p style="margin:0 0 4px;">• <a href="https://www.iubenda.com/privacy-policy/38620659" style="color:#D1009C;">Privacy Policy</a></p>
                            <p style="margin:0 0 24px;">• <a href="https://www.iubenda.com/termini-e-condizioni/38620659" style="color:#D1009C;">Termini e Condizioni</a></p>
                            <p style="margin-bottom:24px;">Se hai domande o desideri chiarimenti, puoi rispondere direttamente a questa email.</p>
                            <p style="margin-bottom:4px;">Grazie ancora per la fiducia,</p>
                            <p style="margin:0;">Il team <span style="color:#D1009C; font-weight:600;">Semplicom</span></p>
                        </div>
                        <div style="background:#f9f9f9; border-radius:8px; margin:0 24px 16px; padding:16px;">
                            <p style="font-weight:700; margin:0 0 8px;">Diritto di revoca</p>
                            <p style="margin:0 0 10px; font-size:14px; color:#555;">Ai sensi dell'art. 7 GDPR puoi revocare il tuo consenso in qualsiasi momento.</p>
                            <div style="background:#fffbe6; border:1px solid #f0c040; border-radius:6px; padding:10px; margin-bottom:10px;">
                                <p style="margin:0; font-size:13px; color:#7a5800;">⚠️ <strong>Attenzione:</strong> la revoca del consenso comporta l'impossibilità di procedere con la lavorazione del contratto. I trattamenti effettuati prima della revoca rimangono leciti.</p>
                            </div>
                            <p style="margin:0; font-size:13px; color:#555;">Se desideri revocare il consenso puoi farlo scrivendo a <a href="mailto:amministrazione@madeservizi.com" style="color:#D1009C;">amministrazione@madeservizi.com</a>.</p>
                        </div>
                        <div style="background:#fff3f0; border:1px solid #f5c0b0; border-radius:8px; margin:0 24px 24px; padding:16px;">
                            <p style="font-weight:700; color:#D1009C; margin:0 0 8px;">Consenso SuperMoney</p>
                            <p style="margin:0; font-size:13px; color:#555;">Hai anche prestato consenso a SuperMoney. Per revocarlo consulta la <a href="https://www.supermoney.it/privacy-policy/" style="color:#D1009C;">Privacy Policy SuperMoney</a>.</p>
                        </div>
                    </div>
                `
            };
        } else if (plan === 'Offerte Luce e Gas Casa') {
            // Landing Google Ads — Luce e Gas Privati
            // Salva consenso in Firestore; email di conferma inviata solo se fornita
            const now = new Date();
            const refCode = `PRIV-${now.toISOString().slice(0,10).replace(/-/g,'')}-${Math.random().toString(36).toUpperCase().slice(2,8)}`;
            const clientIpCasa = event.headers['x-forwarded-for']?.split(',')[0]?.trim()
                || event.headers['x-nf-client-connection-ip']
                || '0.0.0.0';
            const nomeSalvatoCasa   = nomeRaw    || name.split(' ')[0]            || '';
            const cognomeSalvatoCasa= cognomeRaw || name.split(' ').slice(1).join(' ') || '';
            const telefonoNormCasa  = (phone || '').replace(/[\s\-\.]/g, '');
            const dbCasa = getFirestore();
            if (dbCasa) {
                try {
                    await dbCasa.collection('privacy_consents').doc(refCode).set({
                        privacy_id:      refCode,
                        nome:            nomeSalvatoCasa.trim(),
                        cognome:         cognomeSalvatoCasa.trim(),
                        nome_completo:   `${nomeSalvatoCasa} ${cognomeSalvatoCasa}`.trim(),
                        email:           email || '',
                        telefono:        telefonoNormCasa,
                        data_consenso:   now.toISOString(),
                        created_at:      now.toISOString(),
                        fonte:           'semplicom.com/offerte-luce-gas-casa',
                        fonte_campagna:  'Landing Google Ads \u2013 Luce e Gas Privati',
                        client_ip:       clientIpCasa,
                        usato_in_contratto: false,
                    });
                    console.log(`\u2705 Privacy consent (casa) salvato: ${refCode} - ${telefonoNormCasa}`);
                } catch (err) {
                    console.error('\u274C Firestore save error (casa):', err.message);
                }
            }
            if (email) {
                const dataFormattata = now.toLocaleString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
                msgToClient = {
                    to: email,
                    from: 'noreply@semplicom.com',
                    subject: 'Abbiamo ricevuto la tua richiesta \u2013 SempliCom',
                    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#333;">
                        <div style="text-align:center;padding:24px 0 16px;">
                            <div style="display:inline-block;background:#f5f5f5;border-radius:8px;padding:12px 24px;">
                                <img src="https://semplicom.com/assets/img/logo.svg" alt="SempliCom" style="max-height:60px;max-width:220px;">
                            </div>
                        </div>
                        <hr style="border:none;border-top:1px solid #e0e0e0;margin:0 0 24px;">
                        <div style="padding:0 24px 24px;">
                            <p style="font-size:16px;font-weight:bold;margin-bottom:16px;">Ciao ${name.split(' ')[0]},</p>
                            <p style="margin-bottom:12px;">abbiamo ricevuto la tua richiesta di consulenza per le offerte luce e gas per la casa.</p>
                            <p style="margin-bottom:24px;">Un nostro consulente ti ricontatterà al numero che hai indicato per analizzare i tuoi consumi e proporti le tariffe più adatte.</p>
                            <p style="margin-bottom:8px;">Riepilogo:</p>
                            <p style="margin:0 0 4px;">&#x2022; Codice riferimento: <strong>${refCode}</strong></p>
                            <p style="margin:0 0 24px;">&#x2022; Data richiesta: <strong>${dataFormattata}</strong></p>
                            <p style="margin-bottom:4px;">Grazie per la fiducia,</p>
                            <p style="margin:0;">Il team <span style="color:#D81B60;font-weight:600;">SempliCom</span></p>
                        </div>
                        <div style="background:#f9f9f9;padding:16px 24px;font-size:12px;color:#888;text-align:center;">
                            <p style="margin:0 0 4px;">SempliCom &middot; MADE SRL &middot; Via Martiri della Resistenza 10, 73020 Cavallino (LE)</p>
                            <p style="margin:0;">Puoi consultare la nostra <a href="https://www.iubenda.com/privacy-policy/59258474" style="color:#D81B60;">Privacy Policy</a> in qualsiasi momento.</p>
                        </div>
                    </div>`
                };
            }
        } else {
            // Tutti gli altri form — email generica invariata
            msgToClient = {
                to: email,
                from: 'noreply@semplicom.com',
                subject: 'Richiesta informazioni ricevuta – SempliCom',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                        <div style="text-align: center; padding: 20px 0;">
                            <img src="https://semplicom.com/assets/img/logo.svg" alt="SempliCom" style="max-height: 80px;" />
                        </div>
                        <div style="padding: 20px;">
                            <p>Ciao ${name},</p>
                            <p>grazie per averci scritto.<br>
                            La tua richiesta è stata presa in carico: ti ricontatteremo entro 48 ore con tutti i dettagli.</p>
                            <p>A presto,<br><strong>Il team SempliCom</strong></p>
                        </div>
                    </div>
                `
            };
        }

        if (msgToClient) await sgMail.send(msgToClient);

        return {
            statusCode: 200,
            headers: CORS_HEADERS,
            body: JSON.stringify({ success: true, message: 'Email inviata con successo', edison: edisonResult })
        };

    } catch (error) {
        console.error('SendGrid Error:', error);
        return {
            statusCode: 500,
            headers: CORS_HEADERS,
            body: JSON.stringify({ error: 'Errore nell\'invio dell\'email' })
        };
    }
};
