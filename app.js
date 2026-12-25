function codeToFlagEmoji(isoCode) {
    if (!isoCode) return '🏳️';
    const clean = isoCode.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
    if (clean.length !== 2) return '🏳️';
    return String.fromCodePoint(...Array.from(clean).map(c => 127397 + c.charCodeAt(0)));
}

const TAX_RATES = {
    RU: { name: 'Россия', rate: 0.15 }, RS: { name: 'Сербия', rate: 0.10 },
    DE: { name: 'Германия', rate: 0.30 }, US: { name: 'США', rate: 0.25 },
    UA: { name: 'Украина', rate: 0.195 }, KZ: { name: 'Казахстан', rate: 0.10 },
    FR: { name: 'Франция', rate: 0.30 }, SA: { name: 'Саудовская Аравия', rate: 0.00 }
};

const STORAGE_KEY = 'cs2_alive_messenger_v4';
const GEMINI_DEFAULT_KEY = 'AQ.Ab8RN6Iz24Jv1r-JskpkE8fpcCNMQuDk5yh1zDhk3beuenPwPg';
const GEMINI_HOST = new Array('https://generativelanguage', '.googleapis.com').join('');
let pendingAttachment = null;

const WORLD_DIRECTORY = new Array(
    { id: 'ceo_spirit', name: 'Никита (CEO Spirit)', club: 'Spirit', country: 'RU', category: 'external', roleLabel: 'СЕО Team Spirit', marketValue: 0, salary: 0, traits: 'Расчетливый, бережет академию, не продает лидеров дешево', loyalty: 50, ego: 75, tilt: 10, description: 'Генеральный директор Team Spirit. Жесткий переговорщик.' },
    { id: 'pl_donk', name: 'donk', club: 'Spirit', country: 'RU', category: 'external', roleLabel: 'Entry • Spirit (OVR 94)', marketValue: 2200000, salary: 45000, traits: 'Уверенный, агрессивный, простой в общении, гриндит FACEIT', loyalty: 85, ego: 70, tilt: 25, description: 'Главная звезда тир-1 сцены.' },
    { id: 'ceo_navi', name: 'Евгений (CEO NAVI)', club: 'NAVI', country: 'UA', category: 'external', roleLabel: 'СЕО Natus Vincere', marketValue: 0, salary: 0, traits: 'Бизнес-ориентированный, следит за дисциплиной', loyalty: 50, ego: 80, tilt: 15, description: 'Руководитель NAVI.' },
    { id: 'pl_m0nesy', name: 'm0NESY', club: 'Falcons', country: 'RU', category: 'external', roleLabel: 'AWP • Falcons (OVR 93)', marketValue: 1900000, salary: 50000, traits: 'Амбициозный, помешан на мейджорах, уважает сильных тренеров', loyalty: 65, ego: 72, tilt: 20, description: 'Топ-снайпер мира.' },
    { id: 'ceo_falcons', name: 'Grant (CEO Falcons)', club: 'Falcons', country: 'SA', category: 'external', roleLabel: 'СЕО Team Falcons', marketValue: 0, salary: 0, traits: 'Готов переплачивать за звезд, требует мгновенных трофеев', loyalty: 40, ego: 90, tilt: 30, description: 'Агрессивный покупатель на рынке CS2.' },
    { id: 'insider_overdrive', name: 'OverDrive (Инсайдер)', club: 'Insider', country: 'RU', category: 'media', roleLabel: 'Скаут и инсайдер', marketValue: 0, salary: 0, traits: 'Саркастичный, знает все слухи о тестах и байаутах раньше всех', loyalty: 45, ego: 82, tilt: 10, description: 'Главный инсайдер СНГ-сцены.' },
    { id: 'agent_pro', name: 'Артем (Топ-агент CS2)', club: 'Agency', country: 'RS', category: 'media', roleLabel: 'Киберспортивный агент', marketValue: 0, salary: 0, traits: 'Хитрый, выбивает бонусы, знает свободных агентов', loyalty: 50, ego: 68, tilt: 10, description: 'Представляет интересы игроков тир-1 и тир-2.' }
);

const DEFAULT_STATE = {
    coach: { nick: 'fr13ndlyq', fullName: 'Илья', country: 'RU', wallet: 18000 },
    club: { name: 'ConRiX Esports', tag: 'CRX', country: 'RU', budget: 120000, geminiApiKey: '' },
    worldTime: '2026-12-25T21:00',
    lastOnlineTime: '2026-12-25T21:00',
    activeFilter: 'all',
    activeChatId: 'chat_group_crx',
    emdbPlayers: new Array(),
    chats: new Array(
        {
            id: 'chat_group_crx',
            isGroup: true,
            name: '🔥 ConRiX Main Roster & Staff',
            club: 'ConRiX Esports',
            country: 'RU',
            category: 'group',
            roleLabel: 'Группа • 3 участника',
            members: new Array('youka (AWP)', 'СЕО ConRiX', 'Менеджер штаба'),
            description: 'Общий закрытый чат клуба ConRiX Esports.',
            salary: 0, marketValue: 0,
            traits: 'Рабочая атмосфера, обсуждение пракков, трансферов и расписания',
            loyalty: 75, ego: 65, tilt: 15,
            memories: new Array('Создан командный чат на сезон 2027.'),
            unread: 0,
            messages: new Array(
                { from: 'in', sender: 'Менеджер штаба', text: 'Всем ку! Буткемп в Москве оплачен до конца месяца.', time: '2026-12-25 19:00' },
                { from: 'in', sender: 'youka (AWP)', text: 'Инет летает, пинг 3. Ждем инфу от тренера по новым игрокам в ростер.', time: '2026-12-25 20:30' }
            )
        },
        {
            id: 'chat_youka',
            name: 'youka',
            club: 'ConRiX Esports',
            country: 'RU',
            category: 'club',
            roleLabel: 'AWP • ConRiX (OVR 82)',
            description: '22 года • ЗП $10,000/мес • Цена: $145,000',
            salary: 10000, marketValue: 145000,
            traits: 'Хладнокровный снайпер, тяжело переживает лузстрики, ценит доверие тренера',
            loyalty: 74, ego: 62, tilt: 22,
            memories: new Array('Подписан в основу ConRiX за $10,000/мес.'),
            unread: 0,
            messages: new Array({ from: 'in', text: 'Тренер, демки с Mirage загрузил. Завтра во сколько разбор?', time: '2026-12-25 20:45' })
        },
        {
            id: 'chat_ceo_crx',
            name: 'СЕО ConRiX Esports',
            club: 'ConRiX Esports',
            country: 'RU',
            category: 'club',
            roleLabel: 'Владелец клуба',
            description: 'Контролирует бюджет ($120,000) и одобряет трансферы.',
            salary: 0, marketValue: 0,
            traits: 'Прагматичный, требует окупаемости вложений',
            loyalty: 80, ego: 70, tilt: 15,
            memories: new Array('Выделил $120,000 на комплектацию состава.'),
            unread: 0,
            messages: new Array({ from: 'in', text: 'Илья, бюджет $120k на счетах. Нужны еще 4 игрока в основу.', time: '2026-12-25 19:30' })
        }
    )
};

let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || DEFAULT_STATE;
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function formatWorldTime(isoStr) { return isoStr.replace('T', ' ').slice(0, 16); }
function getMinutesDiff(fromIso, toIso) { return Math.max(0, Math.round((new Date(toIso) - new Date(fromIso)) / 60000)); }
function getApiKey() { return (state.club.geminiApiKey || '').trim() || GEMINI_DEFAULT_KEY; }
async function resolveGeminiModels(apiKey) {
    const cached = sessionStorage.getItem('cs2_gemini_models');
    if (cached) {
        try { const arr = JSON.parse(cached); if (arr.length) return arr; } catch (_) { }
    }
    const fallback = new Array('gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash');
    try {
        const res = await fetch(GEMINI_HOST + '/v1beta/models', { headers: { 'x-goog-api-key': apiKey } });
        if (!res.ok) return fallback;
        const data = await res.json();
        const valid = (data.models || new Array())
            .filter(m => (m.supportedGenerationMethods || new Array()).includes('generateContent'))
            .map(m => m.name.replace('models/', ''))
            .filter(n => /gemini-.*(flash|pro)/i.test(n) && !/(image|audio|tts|veo|embedding|vision|live)/i.test(n));
        const result = valid.length ? valid : fallback;
        sessionStorage.setItem('cs2_gemini_models', JSON.stringify(result));
        return result;
    } catch (_) { return fallback; }
}

function buildMasterPrompt(contact, mode, elapsedMinutes = 0) {
    const taxInfo = TAX_RATES[state.club.country] || TAX_RATES.RU;
    const rosterList = state.chats.filter(c => !c.isGroup && c.category === 'club' && c.salary > 0)
        .map(c => c.name + ' (' + c.roleLabel + ', ЗП $' + c.salary + ', цена $' + c.marketValue + ')').join('; ') || 'youka (AWP, $10k)';
    const memBlock = (contact.memories || new Array()).slice(-8).map(m => '- ' + m).join('\n') || '- Нет записей';
    const histBlock = (contact.messages || new Array()).slice(-16).map(m => {
        if (m.from === 'system') return '[СИСТЕМА]: ' + m.text;
        const who = m.from === 'out' ? ('Тренер ' + state.coach.nick) : (m.sender || contact.name);
        const att = m.media ? (' [Вложение: ' + m.media.name + ']') : '';
        return '[' + m.time + '] ' + who + ': ' + m.text + att;
    }).join('\n');

    const sChat = '{"reply":"Текст","newTraits":"","memoryNote":"Факт в память","loyaltyDelta":0,"egoDelta":0,"tiltDelta":0,"budgetDelta":0,"budgetReason":"","newSalary":0,"newMarketValue":0}';
    const sGroup = '{"messages":[{"sender":"Ник участника группы","text":"Реплика"}],"memoryNote":"Итог обсуждения","budgetDelta":0,"budgetReason":""}';
    const sCatch = '{"events":[{"senderName":"Ник","club":"Клуб","country":"RU","category":"club|external|media","roleLabel":"Роль","traits":"Характер","time":"YYYY-MM-DD HH:MM","message":"Текст","memoryNote":"Факт","loyaltyDelta":0,"tiltDelta":0,"budgetDelta":0,"budgetReason":""}]}';

    const base = new Array(
        'Ты — движок живого мессенджера CS2 (Pax Historia). Время: ' + formatWorldTime(state.worldTime) + '.',
        'Клуб тренера: ' + state.club.name + ' [' + state.club.tag + '] (' + taxInfo.name + ', налог ' + Math.round(taxInfo.rate * 100) + '%). Бюджет: $' + state.club.budget.toLocaleString() + '. Состав: ' + rosterList + '.',
        'Рынок CS2: тир-3 выкуп $15k-$60k (ЗП $1.5k-$4k); тир-2 $80k-$250k (ЗП $6k-$14k); тир-1 $450k-$2.5M+ (ЗП $25k-$55k).',
        'Правила: живой сленг CS2, короткие естественные фразы, строгий учет характеров, эго, тильта и памяти. Если в истории есть [СИСТЕМА: Тренер удалил сообщение...] — обязательно заметь это в диалоге (спроси зачем удалил, подколи или напрягись)!',
        'Контакт/Чат: ' + contact.name + ' | ' + contact.roleLabel + ' | Характер: ' + contact.traits + ' | Лояльность: ' + contact.loyalty + '/100, Эго: ' + contact.ego + '/100, Тильт: ' + contact.tilt + '/100',
        'Память:\n' + memBlock,
        'История чата:\n' + histBlock
    );

    if (mode === 'group') {
        base.push('РЕЖИМ ГРУППЫ: Участники: ' + (contact.members || new Array()).join(', ') + '. Сгенерируй 3-6 живых сообщений друг другу в этой группе. Верни JSON: ' + sGroup);
    } else if (mode === 'catchup') {
        base.push('РЕЖИМ ОФФЛАЙН (' + elapsedMinutes + ' мин прошло): Сгенерируй 1-4 сообщения от разных людей за это время. Верни JSON: ' + sCatch);
    } else {
        base.push('РЕЖИМ ЛИЧКИ: Ответь от лица собеседника (учитывая фото/файл, если он прикреплен). Верни JSON: ' + sChat);
    }
    return base.join('\n');
}

async function callGeminiJSON(systemPrompt, userPrompt, mediaObj = null) {
    const apiKey = getApiKey();
    const statusEl = document.getElementById('hudGeminiStatus');
    if (statusEl) { statusEl.textContent = 'FAST SYNC...'; statusEl.style.color = 'var(--accent-gold)'; }

    const models = await resolveGeminiModels(apiKey);
    const userParts = new Array({ text: userPrompt });
    if (mediaObj && mediaObj.isImage && mediaObj.base64Data) {
        userParts.push({ inlineData: { mimeType: mediaObj.mimeType, data: mediaObj.base64Data } });
    }

    const payload = {
        systemInstruction: { parts: new Array({ text: systemPrompt }) },
        generationConfig: { temperature: 0.9, responseMimeType: 'application/json' },
        contents: new Array({ role: 'user', parts: userParts })
    };

    let lastErr = 'ERR';
    for (const model of models) {
        try {
            const res = await fetch(GEMINI_HOST + '/v1beta/models/' + model + ':generateContent', {
                method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
                body: JSON.stringify(payload)
            });
            if (!res.ok) { lastErr = 'HTTP ' + res.status; continue; }
            const data = await res.json();
            const rawText = (data.candidates && data.candidates.at(0) && data.candidates.at(0).content.parts.at(0).text) || '';
            const match = rawText.match(/\{[\s\S]*\}/);
            if (!match) continue;
            const parsed = JSON.parse(match.at(0));
            if (statusEl) { statusEl.textContent = model.replace('gemini-', ''); statusEl.style.color = 'var(--accent-lime)'; }
            return parsed;
        } catch (e) { lastErr = e.message; }
    }
    if (statusEl) { statusEl.textContent = lastErr.slice(0, 15); statusEl.style.color = 'var(--accent-red)'; }
    return null;
}

function handleMediaSelect(ev) {
    const file = ev.target.files && ev.target.files.item(0);
    if (!file) return;
    const isImage = file.type.startsWith('image/');
    const reader = new FileReader();
    reader.onload = () => {
        if (isImage) {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const scale = Math.min(1, 720 / Math.max(img.width, img.height));
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
                pendingAttachment = { isImage: true, name: file.name, mimeType: 'image/jpeg', dataUrl, base64Data: dataUrl.split(',').at(1) };
                renderMediaPreview();
            };
            img.src = reader.result;
        } else {
            pendingAttachment = { isImage: false, name: file.name, mimeType: file.type || 'text/plain', textSnippet: String(reader.result).slice(0, 600) };
            renderMediaPreview();
        }
    };
    if (isImage) reader.readAsDataURL(file); else reader.readAsText(file);
    ev.target.value = '';
}

function renderMediaPreview() {
    const bar = document.getElementById('mediaPreviewBar');
    if (!bar) return;
    if (!pendingAttachment) { bar.style.display = 'none'; bar.innerHTML = ''; return; }
    bar.style.display = 'flex'; bar.innerHTML = '';
    const sp = document.createElement('span'); sp.textContent = '📎 Прикреплено: ' + pendingAttachment.name;
    const btn = document.createElement('button'); btn.className = 'btn btn-danger'; btn.style.padding = '2px 7px'; btn.textContent = '✕';
    btn.onclick = () => { pendingAttachment = null; renderMediaPreview(); };
    bar.append(sp, btn);
}

function deleteMessage(msgIndex) {
    const chat = state.chats.find(c => c.id === state.activeChatId);
    if (!chat || !chat.messages.at(msgIndex)) return;
    const target = chat.messages.at(msgIndex);
    if (target.from === 'system') { chat.messages.splice(msgIndex, 1); saveState(); renderAll(); return; }
    const who = target.from === 'out' ? 'своё сообщение' : ('сообщение от ' + (target.sender || chat.name));
    const snippet = (target.text || '[Медиафайл]').slice(0, 50);
    chat.messages.splice(msgIndex, 1, {
        from: 'system',
        text: '🗑 Тренер удалил ' + who + ' («' + snippet + '») — собеседники в чате это заметили!'
    });
    saveState(); renderAll();
}
async function sendChatMessage() {
    const inp = document.getElementById('chatInputText');
    const text = inp.value.trim();
    if (!text && !pendingAttachment) return;
    const chat = state.chats.find(c => c.id === state.activeChatId);
    if (!chat) return;

    const nowFormatted = formatWorldTime(state.worldTime);
    const attached = pendingAttachment;
    pendingAttachment = null;
    renderMediaPreview();

    chat.messages.push({ from: 'out', text, time: nowFormatted, media: attached });
    state.lastOnlineTime = state.worldTime;
    inp.value = '';
    renderAll();

    if (chat.isGroup) {
        await triggerGroupDialogue();
        return;
    }

    const typingEl = document.getElementById('aiTypingStatus');
    const sendBtn = document.getElementById('btnSendMsg');
    if (typingEl) typingEl.textContent = chat.name + ' печатает...';
    if (sendBtn) sendBtn.disabled = true;

    const fileNote = attached && !attached.isImage ? (' [Файл ' + attached.name + ': ' + attached.textSnippet + ']') : '';
    const parsed = await callGeminiJSON(buildMasterPrompt(chat, 'chat'), 'Сообщение тренера (' + nowFormatted + '): ' + text + fileNote, attached);

    if (typingEl) typingEl.textContent = '';
    if (sendBtn) sendBtn.disabled = false;

    if (parsed && parsed.reply) {
        chat.messages.push({ from: 'in', text: parsed.reply, time: nowFormatted });
        if (parsed.newTraits && parsed.newTraits.trim()) chat.traits = parsed.newTraits.trim();
        if (parsed.memoryNote && parsed.memoryNote.trim()) {
            chat.memories = chat.memories || new Array();
            chat.memories.push('[' + nowFormatted + '] ' + parsed.memoryNote.trim());
        }
        chat.loyalty = Math.max(0, Math.min(100, (chat.loyalty || 50) + Number(parsed.loyaltyDelta || 0)));
        chat.ego = Math.max(0, Math.min(100, (chat.ego || 50) + Number(parsed.egoDelta || 0)));
        chat.tilt = Math.max(0, Math.min(100, (chat.tilt || 15) + Number(parsed.tiltDelta || 0)));
        if (Number(parsed.newSalary) > 0) chat.salary = Number(parsed.newSalary);
        if (Number(parsed.newMarketValue) > 0) chat.marketValue = Number(parsed.newMarketValue);
        if (Number(parsed.budgetDelta) !== 0) {
            state.club.budget += Number(parsed.budgetDelta);
            chat.messages.push({ from: 'system', text: '💰 Бюджет клуба: ' + (parsed.budgetDelta > 0 ? '+' : '') + '$' + Number(parsed.budgetDelta).toLocaleString() + ' (' + (parsed.budgetReason || 'Сделка') + ')' });
        }
    }
    saveState();
    renderAll();
}

async function triggerGroupDialogue() {
    const chat = state.chats.find(c => c.id === state.activeChatId && c.isGroup);
    if (!chat) return;
    const typingEl = document.getElementById('aiTypingStatus');
    const btnG = document.getElementById('btnGroupAutoChat');
    if (typingEl) typingEl.textContent = 'обсуждают...';
    if (btnG) btnG.disabled = true;

    const nowFormatted = formatWorldTime(state.worldTime);
    const parsed = await callGeminiJSON(buildMasterPrompt(chat, 'group'), 'Сгенерируй живую переписку между участниками группы (' + nowFormatted + ')');

    if (typingEl) typingEl.textContent = '';
    if (btnG) btnG.disabled = false;

    if (parsed && Array.isArray(parsed.messages)) {
        parsed.messages.forEach(m => {
            if (m.sender && m.text) chat.messages.push({ from: 'in', sender: m.sender, text: m.text, time: nowFormatted });
        });
        if (parsed.memoryNote) {
            chat.memories = chat.memories || new Array();
            chat.memories.push('[' + nowFormatted + '] ' + parsed.memoryNote);
        }
        if (Number(parsed.budgetDelta) !== 0) {
            state.club.budget += Number(parsed.budgetDelta);
            chat.messages.push({ from: 'system', text: '💰 Бюджет: ' + (parsed.budgetDelta > 0 ? '+' : '') + '$' + Number(parsed.budgetDelta).toLocaleString() });
        }
    }
    saveState();
    renderAll();
}
async function triggerWorldCatchUp(forceEvenIfZero = false) {
    const diffMins = getMinutesDiff(state.lastOnlineTime, state.worldTime);
    if (diffMins < 5 && !forceEvenIfZero) return;
    const effectiveMins = Math.max(diffMins, 30);
    const sample = state.chats.find(c => !c.isGroup) || WORLD_DIRECTORY.at(0);
    const parsed = await callGeminiJSON(buildMasterPrompt(sample, 'catchup', effectiveMins), 'События с ' + formatWorldTime(state.lastOnlineTime) + ' по ' + formatWorldTime(state.worldTime));
    if (parsed && Array.isArray(parsed.events)) {
        parsed.events.forEach(ev => {
            if (!ev.senderName || !ev.message) return;
            let target = state.chats.find(c => !c.isGroup && c.name.toLowerCase() === ev.senderName.toLowerCase());
            if (!target) {
                target = {
                    id: 'chat_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
                    name: ev.senderName, club: ev.club || 'CS2', country: ev.country || 'EU',
                    category: ev.category || 'external', roleLabel: ev.roleLabel || 'Участник CS2',
                    description: (ev.roleLabel || 'Контакт') + ' • ' + (ev.club || 'CS2'),
                    salary: 0, marketValue: 0, traits: ev.traits || 'Игрок/менеджер про-сцены',
                    loyalty: 50, ego: 65, tilt: 15, memories: new Array(), unread: 0, messages: new Array()
                };
                state.chats.unshift(target);
            }
            const tStr = ev.time || formatWorldTime(state.worldTime);
            target.messages.push({ from: 'in', text: ev.message, time: tStr });
            if (target.id !== state.activeChatId) target.unread = (target.unread || 0) + 1;
            if (ev.memoryNote) {
                target.memories = target.memories || new Array();
                target.memories.push('[' + tStr + '] ' + ev.memoryNote);
            }
            if (Number(ev.budgetDelta) !== 0) state.club.budget += Number(ev.budgetDelta);
        });
    }
    state.lastOnlineTime = state.worldTime;
    saveState();
    renderAll();
}

function advanceWorldTime(mins) {
    const dt = new Date(state.worldTime);
    dt.setMinutes(dt.getMinutes() + mins);
    const p = n => String(n).padStart(2, '0');
    state.worldTime = dt.getFullYear() + '-' + p(dt.getMonth() + 1) + '-' + p(dt.getDate()) + 'T' + p(dt.getHours()) + ':' + p(dt.getMinutes());
    saveState();
    renderAll();
    triggerWorldCatchUp(false);
}

function openCustomTimeModal() {
    openModal(box => {
        const h = document.createElement('h3'); h.textContent = '⏱ Точное время мира';
        const inp = document.createElement('input'); inp.type = 'datetime-local'; inp.value = state.worldTime;
        const b = document.createElement('button'); b.className = 'btn btn-primary'; b.style.marginTop = '10px'; b.textContent = 'Применить';
        b.onclick = () => { if (inp.value) { state.worldTime = inp.value; closeModal(); saveState(); renderAll(); triggerWorldCatchUp(true); } };
        box.append(h, inp, b);
    });
}

function openCreateGroupModal() {
    openModal(box => {
        const h = document.createElement('h3'); h.textContent = '👥 Создать групповой чат';
        const inName = document.createElement('input'); inName.placeholder = 'Название группы (напр. Состав на Major 2027)';
        const inMem = document.createElement('textarea'); inMem.rows = 3; inMem.style.marginTop = '8px';
        inMem.placeholder = 'Участники через запятую (напр. youka (AWP), СЕО ConRiX, donk)';
        const inDesc = document.createElement('input'); inDesc.style.marginTop = '8px'; inDesc.placeholder = 'Тема / характер группы';
        const b = document.createElement('button'); b.className = 'btn btn-primary'; b.style.marginTop = '10px'; b.textContent = 'Создать группу';
        b.onclick = () => {
            const name = inName.value.trim();
            const members = inMem.value.split(',').map(x => x.trim()).filter(Boolean);
            if (!name || members.length < 2) { alert('Введите название и минимум 2 участников!'); return; }
            const g = {
                id: 'grp_' + Date.now(), isGroup: true, name, club: state.club.name, country: state.club.country,
                category: 'group', roleLabel: 'Группа • ' + members.length + ' уч.', members,
                description: inDesc.value.trim() || ('Участники: ' + members.join(', ')),
                salary: 0, marketValue: 0, traits: inDesc.value.trim() || 'Активное обсуждение участников',
                loyalty: 70, ego: 65, tilt: 15, memories: new Array('Группа создана ' + formatWorldTime(state.worldTime)),
                unread: 0, messages: new Array({ from: 'system', text: 'Группа создана. Нажмите «💬 Группа», чтобы участники начали общаться.' })
            };
            state.chats.unshift(g);
            selectChat(g.id);
            closeModal();
        };
        box.append(h, inName, inMem, inDesc, b);
    });
}

function openDirectoryModal() {
    openModal(box => {
        const allC = new Array(...WORLD_DIRECTORY, ...state.emdbPlayers);
        const h = document.createElement('h3'); h.textContent = '📇 Контакты CS2';
        const list = document.createElement('div'); list.style.cssText = 'max-height:190px;overflow-y:auto;border:1px solid var(--border);border-radius:8px;margin-bottom:10px;';
        allC.forEach(c => {
            const r = document.createElement('div'); r.className = 'dir-row';
            const sp = document.createElement('span'); sp.textContent = codeToFlagEmoji(c.country) + ' ' + c.name + ' (' + c.roleLabel + ')';
            const btn = document.createElement('button'); btn.className = 'btn btn-cyan'; btn.textContent = 'Чат';
            btn.onclick = () => {
                let ex = state.chats.find(x => !x.isGroup && x.name.toLowerCase() === c.name.toLowerCase());
                if (!ex) {
                    ex = Object.assign({ id: 'chat_' + Date.now(), memories: new Array(), unread: 0, messages: new Array({ from: 'system', text: 'Чат с ' + c.name }) }, c);
                    state.chats.unshift(ex);
                }
                selectChat(ex.id);
                closeModal();
            };
            r.append(sp, btn);
            list.appendChild(r);
        });
        const inN = document.createElement('input'); inN.placeholder = 'Или свой контакт: Имя / Ник';
        const inR = document.createElement('input'); inR.placeholder = 'Клуб и роль (напр. NAVI • B1ad3)'; inR.style.marginTop = '6px';
        const inT = document.createElement('input'); inT.placeholder = 'Характер'; inT.style.marginTop = '6px';
        const b = document.createElement('button'); b.className = 'btn btn-primary'; b.style.marginTop = '8px'; b.textContent = 'Добавить';
        b.onclick = () => {
            if (!inN.value.trim()) return;
            const nc = { id: 'chat_' + Date.now(), name: inN.value.trim(), club: 'CS2', country: 'EU', category: 'external', roleLabel: inR.value.trim() || 'CS2', description: inR.value.trim(), salary: 0, marketValue: 0, traits: inT.value.trim() || 'Профи CS2', loyalty: 50, ego: 65, tilt: 15, memories: new Array(), unread: 0, messages: new Array() };
            state.chats.unshift(nc);
            selectChat(nc.id);
            closeModal();
        };
        box.append(h, list, inN, inR, inT, b);
    });
}
function openSettingsModal() {
    openModal(box => {
        const h = document.createElement('h3'); h.textContent = '⚙ Редактор сохранения, деталей клуба и API';
        const grid = document.createElement('div'); grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;';
        const inClub = document.createElement('input'); inClub.value = state.club.name; inClub.placeholder = 'Название клуба';
        const inCountry = document.createElement('input'); inCountry.value = state.club.country; inCountry.maxLength = 2; inCountry.placeholder = 'Страна ISO (RU)';
        const inBudget = document.createElement('input'); inBudget.type = 'number'; inBudget.value = state.club.budget; inBudget.placeholder = 'Бюджет клуба ($)';
        const inWallet = document.createElement('input'); inWallet.type = 'number'; inWallet.value = state.coach.wallet; inWallet.placeholder = 'Кошелек тренера ($)';
        const inCoach = document.createElement('input'); inCoach.value = state.coach.nick; inCoach.placeholder = 'Ник тренера';
        const inKey = document.createElement('input'); inKey.value = state.club.geminiApiKey || ''; inKey.placeholder = 'Gemini API Key';
        grid.append(inClub, inCountry, inBudget, inWallet, inCoach, inKey);

        const inJson = document.createElement('textarea'); inJson.rows = 8; inJson.style.cssText = 'font-family:monospace;font-size:11px;margin-top:8px;';
        inJson.value = JSON.stringify(state, null, 2);

        const btnQuick = document.createElement('button'); btnQuick.className = 'btn btn-primary'; btnQuick.textContent = '✓ Применить детали клуба и тренера';
        btnQuick.onclick = () => {
            state.club.name = inClub.value.trim() || state.club.name;
            state.club.tag = state.club.name.replace(/[^A-Za-zА-Яа-я0-9]/g, '').slice(0, 3).toUpperCase() || 'CRX';
            state.club.country = (inCountry.value.trim() || 'RU').toUpperCase();
            state.club.budget = Number(inBudget.value) || 0;
            state.coach.wallet = Number(inWallet.value) || 0;
            state.coach.nick = inCoach.value.trim() || state.coach.nick;
            state.club.geminiApiKey = inKey.value.trim();
            sessionStorage.removeItem('cs2_gemini_models');
            saveState();
            renderAll();
            inJson.value = JSON.stringify(state, null, 2);
            alert('Детали обновлены!');
        };

        const rowActions = document.createElement('div'); rowActions.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;';
        const btnApplyJson = document.createElement('button'); btnApplyJson.className = 'btn btn-gold'; btnApplyJson.textContent = '💾 Сохранить из JSON';
        btnApplyJson.onclick = () => {
            try {
                const parsed = JSON.parse(inJson.value.trim());
                if (!parsed.club || !Array.isArray(parsed.chats)) throw new Error('Неверная структура');
                state = parsed;
                saveState();
                closeModal();
                renderAll();
                alert('Сохранение применено!');
            } catch (e) { alert('Ошибка в JSON: ' + e.message); }
        };
        const btnCp = document.createElement('button'); btnCp.className = 'btn btn-cyan'; btnCp.textContent = '📋 Копировать';
        btnCp.onclick = () => { navigator.clipboard.writeText(JSON.stringify(state)); alert('Скопировано!'); };
        const btnDl = document.createElement('button'); btnDl.className = 'btn btn-dark'; btnDl.textContent = '⬇ .json';
        btnDl.onclick = () => {
            const blob = new Blob(new Array(JSON.stringify(state, null, 2)), { type: 'application/json' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'cs2_save_' + state.club.tag + '.json'; a.click();
        };
        const btnReset = document.createElement('button'); btnReset.className = 'btn btn-danger'; btnReset.textContent = '🗑 Сброс';
        btnReset.onclick = () => { if (confirm('Сбросить весь мир?')) { localStorage.removeItem(STORAGE_KEY); location.reload(); } };
        const inFile = document.createElement('input'); inFile.type = 'file'; inFile.accept = '.json'; inFile.style.marginTop = '8px';
        inFile.onchange = async ev => { const f = ev.target.files && ev.target.files.item(0); if (f) { state = JSON.parse(await f.text()); saveState(); closeModal(); renderAll(); } };

        rowActions.append(btnApplyJson, btnCp, btnDl, btnReset);
        box.append(h, grid, btnQuick, inJson, rowActions, inFile);
    });
}

function openContactDetailsEditor(chatId) {
    const c = state.chats.find(x => x.id === chatId);
    if (!c) return;
    openModal(box => {
        const h = document.createElement('h3'); h.textContent = '✏️ Редактор деталей: ' + c.name;
        const inRole = document.createElement('input'); inRole.value = c.roleLabel || ''; inRole.placeholder = 'Роль / Должность';
        const inDesc = document.createElement('input'); inDesc.value = c.description || ''; inDesc.placeholder = 'Описание'; inDesc.style.marginTop = '6px';
        const inTraits = document.createElement('textarea'); inTraits.rows = 2; inTraits.value = c.traits || ''; inTraits.placeholder = 'Характер'; inTraits.style.marginTop = '6px';

        const metrics = document.createElement('div'); metrics.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px;';
        const inLoy = document.createElement('input'); inLoy.type = 'number'; inLoy.value = c.loyalty ?? 50; inLoy.title = 'Лояльность';
        const inEgo = document.createElement('input'); inEgo.type = 'number'; inEgo.value = c.ego ?? 65; inEgo.title = 'Эго';
        const inTilt = document.createElement('input'); inTilt.type = 'number'; inTilt.value = c.tilt ?? 15; inTilt.title = 'Тильт';
        metrics.append(inLoy, inEgo, inTilt);

        const finGrid = document.createElement('div'); finGrid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px;';
        const inVal = document.createElement('input'); inVal.type = 'number'; inVal.value = c.marketValue || 0; inVal.placeholder = 'Цена ($)';
        const inSal = document.createElement('input'); inSal.type = 'number'; inSal.value = c.salary || 0; inSal.placeholder = 'Зарплата ($)';
        finGrid.append(inVal, inSal);

        const inMem = document.createElement('textarea'); inMem.rows = 4; inMem.style.marginTop = '6px'; inMem.placeholder = 'Память ИИ (каждый факт с новой строки)';
        inMem.value = (c.memories || new Array()).join('\n');

        const btnSave = document.createElement('button'); btnSave.className = 'btn btn-primary'; btnSave.style.marginTop = '10px'; btnSave.textContent = 'Сохранить детали';
        btnSave.onclick = () => {
            c.roleLabel = inRole.value.trim() || c.roleLabel;
            c.description = inDesc.value.trim();
            c.traits = inTraits.value.trim();
            c.loyalty = Math.max(0, Math.min(100, Number(inLoy.value) || 0));
            c.ego = Math.max(0, Math.min(100, Number(inEgo.value) || 0));
            c.tilt = Math.max(0, Math.min(100, Number(inTilt.value) || 0));
            c.marketValue = Number(inVal.value) || 0;
            c.salary = Number(inSal.value) || 0;
            c.memories = inMem.value.split('\n').map(x => x.trim()).filter(Boolean);
            saveState();
            closeModal();
            renderAll();
        };
        box.append(h, inRole, inDesc, inTraits, metrics, finGrid, inMem, btnSave);
    });
}
function setChatFilter(f, btn) {
    state.activeFilter = f;
    document.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderMessenger();
}

function selectChat(id) {
    state.activeChatId = id;
    const c = state.chats.find(x => x.id === id);
    if (c) c.unread = 0;
    document.body.classList.add('mobile-chat-open');
    saveState();
    renderAll();
}

function closeMobileChat() {
    document.body.classList.remove('mobile-chat-open');
}

function insertQuickAction(p) {
    const i = document.getElementById('chatInputText');
    i.value = p + ': ';
    i.focus();
}

function handleChatKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendChatMessage();
    }
}

function toggleDossierPanel() {
    const p = document.getElementById('dossierPanel');
    p.classList.toggle('hidden');
    p.classList.toggle('mobile-open');
}

function openModal(fn) {
    const b = document.getElementById('universalModalBody');
    b.innerHTML = '';
    fn(b);
    document.getElementById('universalModal').classList.add('open');
}

function closeModal() {
    document.getElementById('universalModal').classList.remove('open');
}

function renderMessenger() {
    const listEl = document.getElementById('chatListContainer');
    const q = (document.getElementById('chatSearchInput')?.value || '').toLowerCase();
    listEl.innerHTML = '';
    const filtered = state.chats.filter(c => (state.activeFilter === 'all' || c.category === state.activeFilter) && c.name.toLowerCase().includes(q));

    filtered.forEach(c => {
        const last = c.messages && c.messages.at(-1);
        const div = document.createElement('div');
        div.className = 'chat-item' + (c.id === state.activeChatId ? ' active' : '');
        div.onclick = () => selectChat(c.id);
        const top = document.createElement('div');
        top.className = 'chat-item-top';
        const nm = document.createElement('span');
        nm.className = 'chat-item-name';
        nm.textContent = (c.isGroup ? '👥 ' : codeToFlagEmoji(c.country) + ' ') + c.name + (c.unread ? ' (' + c.unread + ')' : '');
        top.append(nm);
        const pr = document.createElement('div');
        pr.className = 'chat-item-preview';
        pr.textContent = last ? ((last.sender ? last.sender + ': ' : '') + (last.text || '📎 Вложение')) : 'Пусто';
        div.append(top, pr);
        listEl.appendChild(div);
    });

    const active = state.chats.find(c => c.id === state.activeChatId) || filtered.at(0);
    const msgsEl = document.getElementById('chatMessagesContainer');
    msgsEl.innerHTML = '';
    const btnGroup = document.getElementById('btnGroupAutoChat');
    if (btnGroup) btnGroup.style.display = (active && active.isGroup) ? 'inline-block' : 'none';

    if (active) {
        document.getElementById('activeChatTitle').textContent = (active.isGroup ? '👥 ' : codeToFlagEmoji(active.country) + ' ') + active.name;
        document.getElementById('activeChatBadge').textContent = active.isGroup ? 'ГРУППА' : (active.club || 'CS2');
        document.getElementById('activeChatSub').textContent = active.description;

        (active.messages || new Array()).forEach((m, idx) => {
            const b = document.createElement('div');
            b.className = m.from === 'system' ? 'msg-system-event' : ('msg-bubble ' + (m.from === 'out' ? 'msg-out' : 'msg-in'));
            if (m.from !== 'system' && m.sender) {
                const sLbl = document.createElement('span');
                sLbl.className = 'msg-sender-label';
                sLbl.textContent = m.sender;
                b.appendChild(sLbl);
            }
            const txtSpan = document.createElement('span');
            txtSpan.textContent = m.from === 'system' ? m.text : (m.text + (m.time ? ' [' + m.time.slice(11) + ']' : ''));
            b.appendChild(txtSpan);
            if (m.media) {
                if (m.media.isImage && m.media.dataUrl) {
                    const img = document.createElement('img');
                    img.className = 'msg-media-img';
                    img.src = m.media.dataUrl;
                    b.appendChild(img);
                } else {
                    const fDiv = document.createElement('div');
                    fDiv.className = 'msg-media-file';
                    fDiv.textContent = '📄 ' + m.media.name;
                    b.appendChild(fDiv);
                }
            }
            const del = document.createElement('button');
            del.className = 'msg-del-btn';
            del.textContent = '✕';
            del.onclick = ev => { ev.stopPropagation(); deleteMessage(idx); };
            b.appendChild(del);
            msgsEl.appendChild(b);
        });
        msgsEl.scrollTop = msgsEl.scrollHeight;

        const pBox = document.getElementById('dossierPersonaBox');
        pBox.innerHTML = '';
        const infoLines = active.isGroup
            ? new Array('Участники: ' + (active.members || new Array()).join(', '), 'Атмосфера: ' + active.traits)
            : new Array('Характер: ' + active.traits, '🤝 Лояльность: ' + active.loyalty + '/100 | 👑 Эго: ' + active.ego + '/100 | 🔥 Тильт: ' + active.tilt + '/100', active.marketValue ? '💎 Цена: $' + active.marketValue.toLocaleString() : '', active.salary ? '💵 ЗП: $' + active.salary.toLocaleString() + '/мес' : '');
        infoLines.filter(Boolean).forEach(t => { const d = document.createElement('div'); d.textContent = t; pBox.appendChild(d); });

        const editBtn = document.createElement('button');
        editBtn.className = 'btn btn-cyan';
        editBtn.style.cssText = 'width:100%;margin-top:8px;';
        editBtn.textContent = '✏️ Править характер, память и детали';
        editBtn.onclick = () => openContactDetailsEditor(active.id);
        pBox.appendChild(editBtn);

        const mBox = document.getElementById('dossierMemoryList');
        mBox.innerHTML = '';
        (active.memories || new Array()).slice().reverse().forEach(mem => {
            const d = document.createElement('div');
            d.className = 'memory-item';
            d.textContent = mem;
            mBox.appendChild(d);
        });
    }
}

function renderAll() {
    const taxInfo = TAX_RATES[state.club.country] || TAX_RATES.RU;
    document.getElementById('hudClubBadge').textContent = state.club.tag;
    document.getElementById('hudClubName').textContent = state.club.name;
    document.getElementById('hudClubSub').textContent = codeToFlagEmoji(state.club.country) + ' Налог ' + Math.round(taxInfo.rate * 100) + '% • Бюджет: $' + state.club.budget.toLocaleString();
    document.getElementById('hudWorldTime').textContent = formatWorldTime(state.worldTime);
    document.getElementById('hudLastOnline').textContent = 'Онлайн: ' + formatWorldTime(state.lastOnlineTime);
    const mBox = document.getElementById('dossierMarketBox');
    mBox.innerHTML = '';
    new Array('Казна: $' + state.club.budget.toLocaleString(), 'Кошелек: $' + state.coach.wallet.toLocaleString()).forEach(t => {
        const d = document.createElement('div');
        d.textContent = t;
        mBox.appendChild(d);
    });
    renderMessenger();
}

window.addEventListener('DOMContentLoaded', renderAll);
