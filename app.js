'use strict';
/* Minimal multi-provider chat. Everything stays on this device (localStorage).
   Keys are only ever sent to the provider's own API. */
const VERSION = '1.9.4';
const BUILD_DATE = '2026-12-07';

// ---------- Providers ----------
const PROVIDERS = {
  tokenharbor:{ name: 'Token Harbor', base: 'https://tokenharbor.ai/v1', models: ['deepseek-v4.1-flash:free'], usageOpt: true, keyHint: 'thk_live_…', site: 'tokenharbor.ai' },
  manageit:   { name: 'ManageIt AI', base: 'https://ai.manageit.dev/api/v1', models: ['manageit/deepseek-v4-flash'], usageOpt: true, site: 'manageit.dev' },
  runcrate:   { name: 'Runcrate', base: 'https://api.runcrate.ai/v1', models: ['deepseek-ai/DeepSeek-V4.1-Flash'], balance: 'runcrate', usageOpt: true, keyHint: 'rc_live_…', site: 'runcrate.ai' },
  deepseek:   { name: 'DeepSeek', base: 'https://api.deepseek.com', models: ['deepseek-flash', 'deepseek-v4-pro'], balance: 'deepseek', usageOpt: true, thinking: true },
  openai:     { name: 'OpenAI', base: 'https://api.openai.com/v1', models: ['gpt-4o-mini', 'gpt-4o'], usageOpt: true },
  gemini:     { name: 'Google Gemini', base: 'https://generativelanguage.googleapis.com/v1beta/openai', models: ['gemini-2.5-flash', 'gemini-2.5-pro'], usageOpt: true },
  openrouter: { name: 'OpenRouter', base: 'https://openrouter.ai/api/v1', models: ['openrouter/auto'], balance: 'openrouter', usageOpt: true },
  custom:     { name: 'Custom (OpenAI-compatible)', base: '', models: [], usageOpt: false },
};

// ---------- i18n ----------
const I18N = {
  fa: {
    attach: 'پیوست فایل', noVision: 'این مدل تصویر نمی‌بیند؛ یک مدل «تصویرخوان» انتخاب کن.', noAttachMedia: 'برای مدل‌های ساخت تصویر/ویدیو/صدا فایل پیوست نمی‌شود.', fileTooBig: n => `فایل «${n}» بزرگ است یا پشتیبانی نمی‌شود.`, readingFile: 'در حال خواندن فایل…', truncated: '✂ پاسخ به سقف «حداکثر طول پاسخ» رسید و ناقص ماند. از تنظیمات بیشترش کن یا بنویس «ادامه بده».', pdfFail: 'خواندن PDF نشد (اینترنت لازم است).',
    cat_fav: 'ستاره‌دار', cat_top: 'پیشنهادی', cat_all: 'همه', cat_chat: 'چت', cat_reasoning: 'استدلال', cat_code: 'کدنویسی', cat_vision: 'تصویر‌خوان', cat_image: 'ساخت تصویر', cat_video: 'ساخت ویدیو', cat_tts: 'متن به صدا',
    top_best: 'قوی‌ترین', top_value: 'بهترین نسبت قیمت', top_strong: 'قوی', top_fast: 'سریع و ارزان', top_code: 'کد', top_image: 'تصویر باکیفیت', top_imgtext: 'متن داخل تصویر', top_cheap: 'ارزان', top_video: 'ویدیو', top_tts: 'صدا',
    noFavs: 'هنوز مدلی ستاره نزدی؛ کنار هر مدل ☆ را بزن.', noneInCat: 'مدلی در این دسته نیست.', thinkingNow: 'مدل در حال فکر کردن…', writing: 'در حال نوشتن…',
    makingImage: 'در حال ساخت تصویر…', makingVideo: 'در حال ساخت ویدیو (چند دقیقه)…', makingAudio: 'در حال ساخت صدا…', download: 'دانلود',
    phImage: 'تصویر را توصیف کن…', phVideo: 'ویدیو را توصیف کن…', phTts: 'متنی که خوانده شود…', videoConfirm: 'ساخت ویدیو گران‌تر از چت است (معمولاً چند سنت تا چند دلار برای هر ویدیو). ادامه بدهم؟',
    about: 'درباره‌ی ما', history: 'تاریخچه گفتگوها', help: 'راهنما', checkUpdate: 'بروزرسانی', upToDate: v => `نسخه‌ی ${v} آخرین نسخه است.`, updating: v => `نسخه‌ی ${v} پیدا شد؛ در حال بروزرسانی…`, updFail: 'بررسی بروزرسانی نشد (اینترنت؟)', verLine: v => `نسخه ${v}`, tempOn: 'چت موقت', tempNote: 'چت موقت: این گفتگو ذخیره نمی‌شود و در تاریخچه نمی‌آید. با بستن برنامه یا گفتگوی جدید پاک می‌شود.', tempOff: 'چت موقت خاموش شد', yes: 'بله', no: 'انصراف', testStopped: 'تست متوقف شد.', diagRun: 'خطا گرفتم؛ در حال بررسی خودکار کلید و مدل‌ها…', diagKeyBad: e => `بررسی خودکار: اتصال کلید برقرار نشد (${e}). کلید را از منو ← کلیدها بررسی کن.`, diagNone: 'بررسی خودکار: کلید سالم است ولی الان هیچ مدلی جواب نداد. چند دقیقه‌ی دیگر امتحان کن.', diagOk: (n, m) => `بررسی خودکار: کلید سالم است و ${n} مدل کار می‌کنند${m ? ' (مثلاً ' + m + ')' : ''}. از فهرست «فعال» یکی را انتخاب کن.`, diagModelOk: 'بررسی خودکار: کلید و این مدل سالم‌اند؛ احتمالاً مشکل موقتی بود، دوباره بفرست.', cancel: 'انصراف', search: 'جستجوی مدل…', useModel: m => `استفاده از «${m}»`, aboutDesc: 'چت‌بات مینیمال با چند سرویس‌دهنده و چند مدل. همه‌چیز روی همین دستگاه می‌ماند.', version: 'نسخه', build: 'تاریخ ساخت', providers: 'سرویس‌دهنده‌ها', keysCount: 'تعداد کلیدها', chatsCount: 'تعداد گفتگوها', storage: 'حافظه‌ی مصرفی', platform: 'اجرا روی', source: 'کد منبع',
    newChat: 'گفتگوی جدید', settings: 'تنظیمات', model: 'مدل', key: 'کلید', thinking: 'حالت تفکر (DeepSeek)', done: 'تایید',
    language: 'زبان', theme: 'پوسته', themeSystem: 'سیستم', themeLight: 'روشن', themeDark: 'تاریک', systemPrompt: 'پیام سیستمی (اختیاری)', maxTokens: 'حداکثر طول پاسخ (توکن)', maxTokensHint: 'سرویس‌دهنده هزینه‌ی حداکثر طول پاسخ را از موجودی رزرو می‌کند؛ عدد کمتر یعنی با موجودی کم هم مدل‌های گران کار کنند.', lowBalance: (p, site) => `موجودی یا سهمیه‌ی رایگان حساب ${p} برای این مدل کافی نیست. یک مدل رایگان/ارزان‌تر انتخاب کن، «حداکثر طول پاسخ» را در تنظیمات کم کن، یا حسابت را${site ? ' در ' + site : ''} شارژ کن.`, busy: p => `سرور ${p} الان شلوغ است (ظرفیت رایگان پر). چند دقیقه‌ی دیگر دوباره بفرست یا کلید/مدل دیگری انتخاب کن.`, badKey: p => `کلید ${p} پذیرفته نشد؛ از منو ← کلیدها آن را بررسی کن.`, retrying: n => `سرور شلوغ است؛ تلاش دوباره (${n})…`, free: 'رایگان', activeOnly: 'فعال', allModels: 'همه', favsTab: 'علاقه‌مندی', noFavs: 'هنوز مدلی ستاره نخورده؛ از «همه» روی ستاره بزن.', checking: 'در حال بررسی مدل‌ها…', thinkShort: 'فکر', chatBg: 'پس‌زمینه‌ی گفتگو', noKeyCloud: 'اول یک کلید اضافه کن', testModels: 'تست مدل‌ها', stopTest: 'توقف تست', testing: (d, n, o) => `در حال بررسی مدل‌ها… ${d}/${n} · ${o} فعال`, testDone: (o, d) => `${o} از ${d} مدل جواب دادند؛ سبزها بالای فهرست‌اند.`, netFail: 'اتصال به سرور برقرار نشد (اینترنت/آدرس را بررسی کن).', noActive: 'مدل فعالی پیدا نشد؛ «همه» را ببین یا دوباره بررسی کن.', h_ok: 'کار می‌کند', h_bad: 'خطا داد', h_busy: 'شلوغ', testConn: 'تست اتصال', connOk: n => `متصل است · ${n} مدل`, connBad: e => `وصل نشد: ${e}`, addNewKey: 'افزودن کلید جدید', noKeysYet: 'هنوز کلیدی اضافه نکرده‌ای.', noChatModels: 'مدل چتی برای این کلید پیدا نشد؛ نام مدل را در جستجو بنویس.',
    apiKeys: 'کلیدهای API', addKey: 'افزودن کلید', editKey: 'ویرایش کلید', provider: 'سرویس‌دهنده', label: 'نام کلید', baseUrl: 'آدرس پایه (Base URL)',
    apiKey: 'کلید API', save: 'ذخیره', exportChats: 'خروجی گرفتن از گفتگوها (JSON)', wipe: 'پاک کردن همه‌ی داده‌ها',
    privacy: 'کلیدها و گفتگوها فقط روی همین دستگاه ذخیره می‌شوند و کلید فقط به سرور همان سرویس‌دهنده فرستاده می‌شود.',
    placeholder: 'پیام…', emptyNoKey: 'برای شروع، از منو ☰ ← کلیدها یک کلید API اضافه کن.', emptyReady: 'چی تو ذهنته؟',
    del: 'حذف', edit: 'ویرایش', check: 'بررسی موجودی', confirmDel: 'این گفتگو حذف شود؟', confirmDelKey: 'این کلید حذف شود؟',
    confirmWipe: 'همه‌ی کلیدها و گفتگوها پاک شوند؟', needKey: 'اول از منو ← کلیدها یک کلید اضافه کن.', needModel: 'یک مدل انتخاب کن.',
    needFields: 'کلید و (برای Custom) آدرس پایه لازم است.', saved: 'ذخیره شد', copied: 'کپی شد', copy: 'کپی', retry: 'دوباره', sourcesN: n => `منابع (${n})`, limitTok: 'محدود کردن طول پاسخ', memory: 'حافظه', memoryHint: 'چیزهایی که می‌گویی به خاطر بسپارد (یا خود مدل مهم بداند) فقط روی همین دستگاه ذخیره می‌شود و در همه‌ی گفتگوها استفاده می‌شود. گفتگوی موقت چیزی ذخیره نمی‌کند.', memEmpty: 'هنوز چیزی در حافظه نیست.', memSavedNote: f => `در حافظه ذخیره شد: ${f}`, add: 'افزودن', updAvail: v => `نسخه‌ی جدید ${v} در دسترس است. الان به‌روزرسانی شود؟`, updNow: 'به‌روزرسانی', searchFail: 'جستجوی وب انجام نشد (اینترنت یا سرویس جستجو در دسترس نبود). این جواب از دانسته‌های خود مدل است و ممکن است قدیمی باشد.', searching: () => 'در حال جستجوی وب…', webSearch: 'جستجوی خودکار وب', webSearchHint: 'مدل هر وقت لازم بداند خودش در اینترنت جستجو می‌کند. رایگان و بدون نیاز به کلید.', searchKey: 'کلید Tavily (اختیاری)', prepFile: p => `در حال آماده‌سازی فایل… ${p}٪`, sendingFile: p => `در حال ارسال فایل… ${p}٪`, sideToggle: 'نوار کناری', fontSize: 'اندازه‌ی متن', fontPreview: 'نمونه‌ی متن گفتگو با این اندازه. Sample text.', cut: 'برش', paste: 'چسباندن', selectAll: 'انتخاب همه', pasteFail: 'اجازه‌ی چسباندن داده نشد؛ از کلیپ‌بورد صفحه‌کلید استفاده کن.', corsHint: 'اگر اینترنت وصل است، احتمالاً این سرویس اتصال از مرورگر را نمی‌پذیرد (CORS). در اپ اندروید یا نسخه‌ی جدید ویندوز کار می‌کند.',
    modelsLoaded: n => `${n} مدل دریافت شد`, modelsFail: 'دریافت فهرست مدل‌ها نشد؛ نام مدل را دستی بنویس.',
    balance: 'موجودی', notAvail: 'موجودی/محدودیت: از طرف این سرویس در دسترس نیست', usage: 'توکن مصرفی (شمارش محلی)',
    reasoning: 'فکر کردن', seeDashboard: 'موجودی: مرورگر اجازه‌ی خواندنش را نداد؛ از داشبورد runcrate.ai ببین (در نسخه‌ی APK کار می‌کند).', untitled: 'گفتگوی بی‌نام', stopped: '(متوقف شد)', loading: 'در حال بررسی…',
  },
  en: {
    attach: 'Attach file', noVision: 'This model can’t see images; pick a Vision model.', noAttachMedia: 'Attachments aren’t supported for image/video/speech models.', fileTooBig: n => `“${n}” is too large or unsupported.`, readingFile: 'Reading file…', truncated: '✂ Reply hit the “Max reply length” limit. Raise it in Settings or say “continue”.', pdfFail: 'Could not read the PDF (needs internet).',
    cat_fav: 'Starred', cat_top: 'Recommended', cat_all: 'All', cat_chat: 'Chat', cat_reasoning: 'Reasoning', cat_code: 'Code', cat_vision: 'Vision', cat_image: 'Image', cat_video: 'Video', cat_tts: 'Speech',
    top_best: 'strongest', top_value: 'best value', top_strong: 'strong', top_fast: 'fast & cheap', top_code: 'code', top_image: 'high quality', top_imgtext: 'text in images', top_cheap: 'cheap', top_video: 'video', top_tts: 'voice',
    noFavs: 'No starred models yet — tap ☆ next to a model.', noneInCat: 'No models in this category.', thinkingNow: 'Model is thinking…', writing: 'Writing…',
    makingImage: 'Generating image…', makingVideo: 'Generating video (a few minutes)…', makingAudio: 'Generating audio…', download: 'Download',
    phImage: 'Describe the image…', phVideo: 'Describe the video…', phTts: 'Text to speak…', videoConfirm: 'Video generation costs more than chat (cents to dollars per clip). Continue?',
    about: 'About', help: 'Help', checkUpdate: 'Check for updates', upToDate: v => `Version ${v} is the latest.`, updating: v => `Version ${v} found; updating…`, updFail: 'Could not check for updates (offline?)', verLine: v => `Version ${v}`, tempOn: 'Temporary chat', tempNote: 'Temporary chat: this conversation is not saved and won’t appear in history.', tempOff: 'Temporary chat off', yes: 'Yes', no: 'Cancel', testStopped: 'Test stopped.', diagRun: 'Got an error; checking the key and models automatically…', diagKeyBad: e => `Auto-check: the key could not connect (${e}). Check it under Menu → API keys.`, diagNone: 'Auto-check: the key works but no model answered right now. Try again in a few minutes.', diagOk: (n, m) => `Auto-check: the key works and ${n} models answer${m ? ' (e.g. ' + m + ')' : ''}. Pick one from “Active”.`, diagModelOk: 'Auto-check: the key and this model work; probably a temporary problem, send again.', history: 'Chat history', cancel: 'Cancel', search: 'Search models…', useModel: m => `Use “${m}”`, aboutDesc: 'Minimal multi-provider, multi-model AI chat. Everything stays on this device.', version: 'Version', build: 'Build date', providers: 'Providers', keysCount: 'Keys', chatsCount: 'Chats', storage: 'Storage used', platform: 'Running as', source: 'Source code',
    newChat: 'New chat', settings: 'Settings', model: 'Model', key: 'Key', thinking: 'Thinking mode (DeepSeek)', done: 'Done',
    language: 'Language', theme: 'Theme', themeSystem: 'System', themeLight: 'Light', themeDark: 'Dark', systemPrompt: 'System prompt (optional)', maxTokens: 'Max reply length (tokens)', maxTokensHint: 'Providers reserve the cost of the max reply from your balance; a lower number lets pricey models work on a small balance. 0 = no limit.', lowBalance: (p, site) => `Your ${p} balance or free allowance is too low for this model. Pick a free/cheaper model, lower “Max reply length” in Settings, or top up${site ? ' at ' + site : ''}.`, busy: p => `${p} is busy right now (free capacity full). Try again in a few minutes or pick another key/model.`, badKey: p => `${p} rejected the key; check it under Menu → API keys.`, retrying: n => `Server busy; retrying (${n})…`, free: 'free', activeOnly: 'Active', allModels: 'All', favsTab: 'Favourites', noFavs: 'No starred models yet; star some in “All”.', checking: 'Checking models…', thinkShort: 'Think', chatBg: 'Chat background', noKeyCloud: 'Add a key first', testModels: 'Test models', stopTest: 'Stop test', testing: (d, n, o) => `Checking models… ${d}/${n} · ${o} working`, testDone: (o, d) => `${o} of ${d} models answered; green ones are on top.`, netFail: 'Could not reach the server (check internet/URL).', noActive: 'No working model found; see “All” or check again.', h_ok: 'works', h_bad: 'error', h_busy: 'busy', testConn: 'Test connection', connOk: n => `Connected · ${n} models`, connBad: e => `Failed: ${e}`, addNewKey: 'Add new key', noKeysYet: 'No keys yet.', noChatModels: 'No chat models for this key; type a model name in search.',
    apiKeys: 'API keys', addKey: 'Add key', editKey: 'Edit key', provider: 'Provider', label: 'Label', baseUrl: 'Base URL',
    apiKey: 'API key', save: 'Save', exportChats: 'Export chats (JSON)', wipe: 'Delete all data',
    privacy: 'Keys and chats are stored only on this device; a key is only sent to its own provider.',
    placeholder: 'Message…', emptyNoKey: 'Add an API key from ☰ → API keys to start.', emptyReady: 'What’s on your mind?',
    del: 'Delete', edit: 'Edit', check: 'Check balance', confirmDel: 'Delete this chat?', confirmDelKey: 'Delete this key?',
    confirmWipe: 'Delete all keys and chats?', needKey: 'Add a key first (Menu → API keys).', needModel: 'Pick a model.',
    needFields: 'Key (and base URL for Custom) required.', saved: 'Saved', copied: 'Copied', copy: 'Copy', retry: 'Retry', sourcesN: n => `Sources (${n})`, limitTok: 'Limit reply length', memory: 'Memory', memoryHint: 'Things you ask it to remember (or the model finds important) are saved only on this device and used in every chat. Temporary chats save nothing.', memEmpty: 'Nothing in memory yet.', memSavedNote: f => `Saved to memory: ${f}`, add: 'Add', updAvail: v => `Version ${v} is available. Update now?`, updNow: 'Update', searchFail: 'Web search failed (no connection or the search service was unreachable). This answer is from the model\'s own knowledge and may be outdated.', searching: () => 'Searching the web…', webSearch: 'Automatic web search', webSearchHint: 'The model searches the internet by itself when it needs to. Free, no key needed.', searchKey: 'Tavily key (optional)', prepFile: p => `Preparing file… ${p}%`, sendingFile: p => `Sending file… ${p}%`, sideToggle: 'Sidebar', fontSize: 'Text size', fontPreview: 'Sample chat text at this size.', cut: 'Cut', paste: 'Paste', selectAll: 'Select all', pasteFail: 'Paste was not allowed; use the keyboard clipboard.', corsHint: 'If you are online, this service probably refuses browser connections (CORS). It works in the Android app or the new Windows app.',
    modelsLoaded: n => `${n} models loaded`, modelsFail: 'Could not load models; type the model name.',
    balance: 'Balance', notAvail: 'Balance/limit: not available from this provider', usage: 'Tokens used (counted locally)',
    reasoning: 'Thinking', seeDashboard: 'Balance: blocked by the browser (CORS); see the runcrate.ai dashboard (works in the APK).', untitled: 'Untitled chat', stopped: '(stopped)', loading: 'Checking…',
  },
};

// ---------- State ----------
const LS = { settings: 'mc.settings', chats: 'mc.chats', models: 'mc.models', usage: 'mc.usage', memory: 'mc.memory' };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

let settings = Object.assign({ lang: 'fa', theme: 'dark', system: '', keys: [], lastKeyId: null, lastModel: '', thinking: false, currentChatId: null, favs: [], maxTokens: 2048, limitTok: false, memory: true, chatBg: 'pattern', fontScale: 1, tested: {} }, load(LS.settings, {}));
if ((settings.uiV || 0) < 19) { settings.chatBg = 'pattern'; settings.limitTok = false; settings.uiV = 19; localStorage.setItem(LS.settings, JSON.stringify(settings)); } // v1.9: pattern bg + unlimited replies by default
let memory = load(LS.memory, []);
const saveMemory = () => localStorage.setItem(LS.memory, JSON.stringify(memory));
// clean, short model name for display: "deepseek-ai/DeepSeek-V4.1-Flash" / "deepseek-v4.1-flash:free" -> "DeepSeek V4.1 Flash"
const WORDS = { deepseek: 'DeepSeek', gpt: 'GPT', glm: 'GLM', qwen: 'Qwen', llama: 'Llama', oss: 'OSS', gemini: 'Gemini', claude: 'Claude', mistral: 'Mistral', mixtral: 'Mixtral', kimi: 'Kimi', grok: 'Grok', phi: 'Phi', gemma: 'Gemma', flux: 'FLUX', sdxl: 'SDXL', tts: 'TTS', vl: 'VL', it: 'IT', minimax: 'MiniMax', openai: 'OpenAI', r1: 'R1' };
function prettyModel(id) {
  if (!id) return '';
  const n = String(id).split('/').pop().replace(/:(free|beta|online|nitro|extended)$/i, '').replace(/(^|[-_ ])([vV]?\d+)[-_ ](\d)(?=$|[-_ :])/g, '$1$2.$3').replace(/[-_]+/g, ' ').trim();
  return n.split(/\s+/).map(w => {
    const l = w.toLowerCase();
    if (WORDS[l]) return WORDS[l];
    if (/^v\d/.test(l)) return 'V' + w.slice(1);
    if (/^\d+(\.\d+)?[bkm]$/i.test(w)) return w.toUpperCase();
    if (/^\d/.test(w) || /^o\d/.test(l)) return w;
    if (w === w.toUpperCase() && w.length <= 4) return w;
    return w[0].toUpperCase() + w.slice(1);
  }).join(' ');
}
if (settings.themeV !== 2) { settings.theme = 'dark'; settings.themeV = 2; } // v1.2: dark is the default
let chats = load(LS.chats, []);
let modelCache = load(LS.models, {});   // keyId -> [{id, in, out, feats, ctx, pi, po}]
let usage = load(LS.usage, {});         // keyId -> {prompt, completion, requests}
let editingKeyId = null;
let controller = null;

const $ = s => document.querySelector(s);
const t = (k, ...a) => { const v = (I18N[settings.lang] || I18N.en)[k]; return typeof v === 'function' ? v(...a) : (v ?? k); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const persistSettings = () => save(LS.settings, settings);
const persistChats = () => save(LS.chats, chats.filter(c => !c.temp));
const keyById = id => settings.keys.find(k => k.id === id);
const baseOf = k => (k.provider === 'custom' ? k.base : PROVIDERS[k.provider].base).replace(/\/+$/, '');
const curChat = () => chats.find(c => c.id === settings.currentChatId);

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.remove('hidden');
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.add('hidden'), 2200);
}

// themed confirm dialog (replaces window.confirm)
function ask(msg, { danger = false, ok } = {}) {
  return new Promise(res => {
    const d = $('#dlg'); $('#dlgMsg').textContent = msg;
    const y = $('#dlgYes'), n = $('#dlgNo');
    y.textContent = ok || (danger ? t('del') : t('yes')); n.textContent = t('no');
    y.classList.toggle('danger-solid', danger);
    const done = v => { d.classList.add('hidden'); y.onclick = n.onclick = d.onclick = null; res(v); };
    y.onclick = () => done(true); n.onclick = () => done(false);
    d.onclick = e => { if (e.target === d) done(false); };
    d.classList.remove('hidden'); setTimeout(() => y.focus(), 30);
  });
}

// full-screen image viewer: fits the screen, pinch / double-tap to zoom, drag to pan, X or back to close
const viewer = (() => {
  let sc = 1, tx = 0, ty = 0, pts = new Map(), start = null, lastTap = 0, open = false;
  const img = () => $('#viewerImg');
  const apply = () => { img().style.transform = `translate(${tx}px,${ty}px) scale(${sc})`; };
  const reset = () => { sc = 1; tx = ty = 0; apply(); };
  const show = src => { if (!src) return; img().src = src; reset(); $('#viewer').classList.remove('hidden'); if (!open) { open = true; history.pushState({ v: 'viewer' }, ''); } };
  const hide = fromPop => { if (!open) return; open = false; $('#viewer').classList.add('hidden'); img().removeAttribute('src'); if (!fromPop) history.back(); };
  const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  function wire() {
    const v = $('#viewer'), im = img();
    $('#viewerClose').onclick = e => { e.stopPropagation(); hide(); };
    v.addEventListener('pointerdown', e => {
      if (e.target.closest('#viewerClose')) return;
      v.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      start = { sc, tx, ty, d: pts.size === 2 ? dist() : 0, x: e.clientX, y: e.clientY, moved: false };
    });
    v.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId) || !start) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && start.d) { sc = Math.min(6, Math.max(1, start.sc * dist() / start.d)); start.moved = true; }
      else if (pts.size === 1 && sc > 1) { tx = start.tx + e.clientX - start.x; ty = start.ty + e.clientY - start.y; start.moved = true; }
      else if (Math.abs(e.clientX - start.x) + Math.abs(e.clientY - start.y) > 8) start.moved = true;
      apply();
    });
    const up = e => {
      pts.delete(e.pointerId);
      if (pts.size === 1) { const p = [...pts.values()][0]; start = { sc, tx, ty, d: 0, x: p.x, y: p.y, moved: true }; return; }
      if (pts.size) return;
      if (sc <= 1.02) { sc = 1; tx = ty = 0; apply(); }
      if (start && !start.moved) {
        const now = Date.now();
        if (now - lastTap < 300) { if (sc > 1) reset(); else { sc = 2.5; apply(); } lastTap = 0; }
        else { lastTap = now; if (e.target !== im && sc === 1) setTimeout(() => { if (lastTap === now) hide(); }, 300); }
      }
      start = null;
    };
    v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
    v.addEventListener('wheel', e => { e.preventDefault(); sc = Math.min(6, Math.max(1, sc * (e.deltaY < 0 ? 1.15 : 0.87))); if (sc === 1) tx = ty = 0; apply(); }, { passive: false });
    document.addEventListener('keydown', e => { if (open && e.key === 'Escape') hide(); });
  }
  return { show, hide, wire, get open() { return open; } };
})();

// ---------- Theme / language ----------
const mq = window.matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const dark = settings.theme === 'dark' || (settings.theme === 'system' && mq.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const qb = document.getElementById('btnThemeQuick'); if (qb) qb.innerHTML = ic(dark ? 'sun' : 'moon');
  document.querySelector('meta[name=theme-color]').content = dark ? '#0f0f0f' : '#ffffff';
}
mq.addEventListener?.('change', applyTheme);

function applyLang() {
  const fa = settings.lang === 'fa';
  document.documentElement.lang = settings.lang;
  document.documentElement.dir = fa ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  $('#input').placeholder = t('placeholder');
  if (currentView === 'about') renderAbout();
  renderAll();
}

// ---------- Chats ----------
function newChat(quiet, temp) {
  if (quiet && quiet.type) quiet = false;   // called as a click handler
  const cur = curChat();
  if (cur && cur.temp && !temp) { chats = chats.filter(c => c !== cur); settings.currentChatId = null; }
  else if (cur && !cur.messages.length && !!cur.temp === !!temp) { if (quiet !== true) { closeDrawer(); $('#input').focus(); } return; } // reuse empty chat
  const k = keyById(settings.lastKeyId) || settings.keys[0];
  const c = { id: uid(), title: '', keyId: k?.id || null, model: settings.lastModel || (k ? PROVIDERS[k.provider].models[0] || '' : ''), messages: [], created: Date.now(), updated: Date.now() };
  if (temp) c.temp = true;
  chats = chats.filter(x => x.messages.length && !x.temp);   // drop leftover empty / temporary chats
  chats.unshift(c); settings.currentChatId = c.id;
  persistChats(); persistSettings();
  if (quiet === true) return;
  renderAll(); closeDrawer(); $('#input').focus();
}

function ensureChat() {
  if (!curChat()) newChat(true);
  return curChat();
}

function toggleTemp() {
  const cur = curChat();
  if (cur?.temp) { newChat(); toast(t('tempOff')); }
  else { newChat(false, true); }
}

async function deleteChat(id) {
  if (!await ask(t('confirmDel'), { danger: true })) return;
  const dead = chats.find(c => c.id === id);
  (dead?.messages || []).forEach(m => [...(m.media || []), ...(m.att || [])].forEach(md => md.id && idb.del(md.id).catch(() => {})));
  chats = chats.filter(c => c.id !== id);
  if (settings.currentChatId === id) { settings.currentChatId = null; ensureChat(); }
  persistChats(); persistSettings();
  if (!chats.length) newChat(); else renderAll();
}

// ---------- Rendering ----------
function renderAll() { renderChatList(); renderModelLabel(); renderMessages(); renderKeys(); }

function renderChatList() {
  const ul = $('#chatList'); ul.innerHTML = '';
  chats.filter(c => c.messages.length && !c.temp).forEach(c => {
    const li = document.createElement('li');
    if (c.id === settings.currentChatId) li.className = 'active';
    const b = document.createElement('button'); b.className = 't'; b.dir = 'auto';
    b.textContent = c.title || t('untitled');
    b.onclick = () => { settings.currentChatId = c.id; persistSettings(); renderAll(); closeDrawer(); };
    const d = document.createElement('button'); d.className = 'd'; d.innerHTML = ic('close'); d.title = t('del');
    d.onclick = () => deleteChat(c.id);
    li.append(b, d); ul.append(li);
  });
  $('#verLine').textContent = t('verLine', VERSION);
}

function renderModelLabel() { syncThinkBtn();
  const c = curChat(); const k = c && keyById(c.keyId);
  $('#modelLabel').textContent = k ? (prettyModel(c.model) || '?') : t('model');
  $('#input').placeholder = k && c.model ? placeholderFor(findModel(k.id, c.model)) : t('placeholder');
}

function msgEl(m) {
  const wrap = document.createElement('div');
  wrap.className = 'msg ' + m.role + (m.error ? ' error' : '');
  const bubble = document.createElement('div'); bubble.className = 'bubble'; bubble.dir = 'auto';
  if (m.role === 'user') { bubble.textContent = m.content; renderAtt(m, bubble); }
  else fillAssistant(bubble, m);
  wrap.append(bubble);
  if (m.cut) { const n = document.createElement('div'); n.className = 'note'; n.textContent = t('truncated'); wrap.append(n); }
  if (m.role === 'assistant' && (m.model || m.usage)) {
    const meta = document.createElement('div'); meta.className = 'meta';
    meta.textContent = [prettyModel(m.model), m.usage ? `${m.usage.prompt_tokens ?? '?'}→${m.usage.completion_tokens ?? '?'} tok` : ''].filter(Boolean).join(' · ');
    wrap.append(meta);
  }
  if (m.memSaved?.length) { const n = document.createElement('div'); n.className = 'mem-saved'; n.textContent = t('memSavedNote', m.memSaved.join(' · ')); wrap.append(n); }
  if (m.searchFail && !m.sources?.length) { const n = document.createElement('div'); n.className = 'note'; n.textContent = t('searchFail') + (typeof m.searchFail === 'string' ? ' [' + m.searchFail + ']' : ''); wrap.append(n); }
  if (m.sources?.length) {
    const tg = document.createElement('button'); tg.className = 'src-toggle'; tg.innerHTML = `<span>${t('sourcesN', m.sources.length)}</span>` + ic('chevron');
    const sd = document.createElement('div'); sd.className = 'sources hidden';
    tg.onclick = () => { sd.classList.toggle('hidden'); tg.classList.toggle('open'); };
    wrap.append(tg);
    m.sources.forEach((x, i) => { const a = document.createElement('a'); a.href = x.url; a.target = '_blank'; a.rel = 'noopener'; a.dir = 'auto'; a.textContent = `${i + 1}. ${x.title || x.url}`; sd.append(a); });
    wrap.append(sd);
  }
  if (m.role === 'user' || m.content || m.error) wrap.append(actsEl(m, wrap));
  if (m.role === 'user') bubble.addEventListener('click', e => { if (!e.target.closest('img,a') && !getSelection().toString()) wrap.classList.toggle('show-acts'); });
  return wrap;
}
// copy + retry under each message (always under answers, on tap under questions)
function actsEl(m, wrap) {
  const d = document.createElement('div'); d.className = 'acts';
  const mk = (icn, title, fn) => { const b = document.createElement('button'); b.className = 'act'; b.innerHTML = ic(icn); b.title = title; b.setAttribute('aria-label', title); b.onclick = e => { e.stopPropagation(); fn(); }; d.append(b); };
  mk('copy', t('copy'), () => {
    const txt = m.role === 'user' ? (m.content || '') : (wrap.querySelector('.bubble')?.innerText || m.content || '');
    copyText(txt.trim()).then(() => toast(t('copied')));
  });
  mk('refresh', t('retry'), () => retryMsg(m));
  return d;
}
function copyText(s) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(s).catch(() => legacyCopy(s));
  return Promise.resolve(legacyCopy(s));
}
function legacyCopy(s) { const ta = document.createElement('textarea'); ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select(); try { document.execCommand('copy'); } catch {} ta.remove(); }
function retryMsg(m) {
  if (controller) return;
  const c = curChat(); if (!c) return;
  let i = c.messages.indexOf(m); if (i < 0) return;
  while (i >= 0 && c.messages[i].role !== 'user') i--;
  if (i < 0) return;
  const um = c.messages[i];
  c.messages = c.messages.slice(0, i);
  renderMessages(); send(um);
}

// status row under a pending answer: spinner + caption (thinking / making image …)
function statusEl(text) {
  const d = document.createElement('div'); d.className = 'status';
  d.innerHTML = '<span class="spin"></span><span class="cap"></span>';
  d.querySelector('.cap').textContent = text; return d;
}

function fillAssistant(bubble, m, streaming) {
  bubble.innerHTML = window.renderMarkdown(m.content || '');
  if (streaming && m.content) bubble.classList.add('cursor'); else bubble.classList.remove('cursor');
  bubble.querySelectorAll('pre').forEach(pre => {
    const b = document.createElement('button'); b.className = 'copy'; b.innerHTML = ic('copy'); b.title = t('copy');
    b.onclick = () => copyText(pre.querySelector('code').textContent).then(() => toast(t('copied')));
    pre.append(b);
  });
  (m.media || []).forEach(md => {
    const el = document.createElement(md.type === 'image' ? 'img' : md.type);
    el.className = 'media';
    if (md.type !== 'image') el.controls = true;
    if (md.type === 'video') el.playsInline = true;
    const a = document.createElement('a'); a.className = 'dl'; a.innerHTML = ic('download') + '<span></span>'; a.querySelector('span').textContent = t('download');
    a.download = `${md.type}-${Date.now()}.${md.type === 'image' ? 'png' : md.type === 'audio' ? 'mp3' : 'mp4'}`;
    const set = u => { el.src = u; a.href = u; };
    if (md.url) set(md.url); else mediaURL(md.id).then(u => u ? set(u) : (el.alt = '(missing)'));
    if (md.type === 'image') el.onclick = () => viewer.show(el.src);
    const box = document.createElement('div'); box.className = 'media-box'; box.append(el, a);
    bubble.append(box);
  });
}

function renderMessages() {
  const box = $('#messages'); box.innerHTML = '';
  const c = curChat();
  (c?.messages || []).forEach(m => box.append(msgEl(m)));
  const empty = $('#empty');
  if (c?.temp && !c.messages.length) empty.classList.add('hidden');
  else if (!c || !c.messages.length) {
    empty.innerHTML = '<div class="cloud-txt"></div>' + (settings.keys.length ? '' : '<p class="cloud-sub"></p>');
    empty.querySelector('.cloud-txt').textContent = settings.keys.length ? t('emptyReady') : t('noKeyCloud');
    if (!settings.keys.length) empty.querySelector('.cloud-sub').textContent = t('emptyNoKey');
    empty.classList.remove('hidden');
  }
  else empty.classList.add('hidden');
  if (c?.temp) { const n = document.createElement('div'); n.className = 'temp-note'; n.innerHTML = ic('temp') + '<span></span>'; n.lastChild.textContent = t('tempNote'); box.prepend(n); }
  $('#btnTemp').classList.toggle('on', !!c?.temp);
  $('#chatView').classList.toggle('temp', !!c?.temp);
  box.scrollTop = box.scrollHeight;
}

// ---------- Settings: keys ----------
function renderProviderSelect() {
  const sel = $('#selProvider'); sel.innerHTML = '';
  Object.entries(PROVIDERS).forEach(([id, p]) => { const o = document.createElement('option'); o.value = id; o.textContent = p.name; sel.append(o); });
}
function syncBaseRow() { const p = $('#selProvider').value; $('#baseRow').classList.toggle('hidden', p !== 'custom'); $('#inpKey').placeholder = PROVIDERS[p].keyHint || 'sk-…'; }

function renderKeys() {
  const ul = $('#keyList'); ul.innerHTML = '';
  settings.keys.forEach(k => {
    const li = document.createElement('li');
    const u = usage[k.id];
    li.innerHTML = `<div class="top"><div><div class="name" dir="auto"></div><div class="prov"></div></div><div class="acts"></div></div><div class="bal"></div>`;
    li.querySelector('.name').textContent = k.label || PROVIDERS[k.provider].name;
    li.querySelector('.prov').textContent = PROVIDERS[k.provider].name + ' · ••••' + k.key.slice(-4) + (k.provider === 'custom' ? ' · ' + k.base : '');
    const acts = li.querySelector('.acts');
    const mk = (icn, title, fn) => { const b = document.createElement('button'); b.className = 'kbtn'; b.innerHTML = ic(icn); b.title = title; b.setAttribute('aria-label', title); b.onclick = fn; acts.append(b); };
    const bal = li.querySelector('.bal');
    const usageLine = `${t('usage')}: ${u ? (u.prompt + u.completion).toLocaleString() + ` (in ${u.prompt.toLocaleString()} / out ${u.completion.toLocaleString()}, ${u.requests} req)` : '0'}`;
    bal.textContent = (PROVIDERS[k.provider].balance ? '' : t('notAvail') + '\n') + usageLine;
    const conn = document.createElement('div'); conn.className = 'conn'; li.querySelector('.top').after(conn);
    const st = connState[k.id]; if (st) { conn.className = 'conn ' + st.cls; conn.innerHTML = '<span class="dot ' + st.cls + '"></span><span></span>'; conn.lastChild.textContent = st.text; }
    mk('plug', t('testConn'), () => testConn(k));
    if (PROVIDERS[k.provider].balance) mk('wallet', t('check'), () => checkBalance(k, bal, usageLine));
    mk('pencil', t('edit'), () => startEditKey(k));
    mk('trash', t('del'), async () => {
      if (!await ask(t('confirmDelKey'), { danger: true })) return;
      settings.keys = settings.keys.filter(x => x.id !== k.id); delete modelCache[k.id]; save(LS.models, modelCache);
      persistSettings(); renderAll();
    });
    ul.append(li);
  });
  if (!settings.keys.length) { const li = document.createElement('li'); li.className = 'muted small center empty-keys'; li.textContent = t('noKeysYet'); ul.append(li); }
}
const connState = {};
async function testConn(k) {
  connState[k.id] = { cls: 'busy', text: t('loading') }; renderKeys();
  try {
    const r = await apiFetch(baseOf(k) + '/models', { headers: { Authorization: 'Bearer ' + k.key } });
    if (!r.ok) { let d = ''; try { const j = await r.json(); d = j.error?.message || j.message || ''; } catch {} throw new Error('HTTP ' + r.status + (d ? ' · ' + String(d).slice(0, 80) : '')); }
    const j = await r.json(); const n = (j.data || j.models || []).length;
    connState[k.id] = { cls: 'ok', text: t('connOk', n) };
    delete modelCache[k.id]; await fetchModels(k);
    renderKeys(); return { ok: true };
  } catch (e) { const em = e.message === 'Failed to fetch' ? 'network/CORS' : e.message; connState[k.id] = { cls: 'bad', text: t('connBad', em) }; renderKeys(); return { ok: false, err: em }; }
}
function showKeyForm(on) {
  $('#keyForm').classList.toggle('hidden', !on); $('#btnShowAdd').classList.toggle('hidden', on);
  if (on) { syncBaseRow(); $('#keyForm').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
}

function startEditKey(k) {
  editingKeyId = k.id;
  $('#selProvider').value = k.provider; $('#inpLabel').value = k.label; $('#inpBase').value = k.base || ''; $('#inpKey').value = k.key;
  document.querySelector('#keyForm h4').textContent = t('editKey'); showKeyForm(true);
}

function saveKey() {
  const provider = $('#selProvider').value, label = $('#inpLabel').value.trim(), key = $('#inpKey').value.trim(), base = $('#inpBase').value.trim();
  if (!key || (provider === 'custom' && !/^https?:\/\//.test(base))) return toast(t('needFields'));
  if (editingKeyId) {
    const k = keyById(editingKeyId); Object.assign(k, { provider, label, key, base }); delete modelCache[k.id]; save(LS.models, modelCache);
  } else {
    const k = { id: uid(), provider, label, key, base };
    settings.keys.push(k);
    if (!settings.lastKeyId || settings.keys.length === 1) { settings.lastKeyId = k.id; settings.lastModel = PROVIDERS[provider].models[0] || ''; }
    const c = curChat(); if (c && !c.keyId) { c.keyId = k.id; c.model = c.model || PROVIDERS[provider].models[0] || ''; persistChats(); }
  }
  const savedId = editingKeyId || settings.keys[settings.keys.length - 1].id;
  resetKeyForm();
  persistSettings(); renderAll(); toast(t('saved'));
  const sk = keyById(savedId);
  // new or edited key: refresh its model list and test it right away
  delete settings.tested[sk.id]; if (settings.health) delete settings.health[sk.id]; persistSettings();
  testConn(sk).then(r => { if (r.ok) { sheetKeyId = sk.id; testModels(sk); } });
}
function resetKeyForm() {
  editingKeyId = null;
  ['#inpLabel', '#inpKey', '#inpBase'].forEach(s => $(s).value = '');
  document.querySelector('#keyForm h4').textContent = t('addKey');
  showKeyForm(false);
}

async function checkBalance(k, el, usageLine) {
  el.textContent = t('loading');
  try {
    let lines = [];
    if (PROVIDERS[k.provider].balance === 'deepseek') {
      const r = await fetch('https://api.deepseek.com/user/balance', { headers: { Authorization: 'Bearer ' + k.key, Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 200));
      const j = await r.json();
      lines.push(`${t('balance')}: ${j.is_available ? '✓' : '✗'}`);
      (j.balance_infos || []).forEach(b => lines.push(`${b.total_balance} ${b.currency} (granted ${b.granted_balance}, topped-up ${b.topped_up_balance})`));
    } else if (PROVIDERS[k.provider].balance === 'runcrate') {
      let j;
      try {
        const r = await fetch('https://www.runcrate.ai/api/v1/billing/balance', { headers: { Authorization: 'Bearer ' + k.key, Accept: 'application/json' } });
        if (!r.ok) throw new Error(r.status);
        j = await r.json();
      } catch (e) { el.textContent = t('seeDashboard') + '\n' + usageLine; return; }
      const d = j.data || j;
      lines.push(`${t('balance')}: ${d.credits_balance ?? JSON.stringify(d).slice(0, 120)}`);
    } else {
      const r = await fetch('https://openrouter.ai/api/v1/key', { headers: { Authorization: 'Bearer ' + k.key } });
      if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 200));
      const d = (await r.json()).data || {};
      const fmt = v => v == null ? '∞' : '$' + Number(v).toFixed(4);
      lines.push(`limit ${fmt(d.limit)} · used ${fmt(d.usage)}` + (d.limit_remaining != null ? ` · left ${fmt(d.limit_remaining)}` : ''));
      if (d.is_free_tier != null) lines.push('free tier: ' + (d.is_free_tier ? 'yes' : 'no'));
    }
    el.textContent = lines.join('\n') + '\n' + usageLine;
  } catch (e) { el.textContent = '⚠ ' + e.message + '\n' + usageLine; }
}

// ---------- Model catalog: categories, favourites, recommendations ----------
const CATS = ['fav', 'top', 'all', 'chat', 'reasoning', 'code', 'vision', 'image', 'video', 'tts'];
const CAT_ICON = { fav: 'star', top: 'flame', all: 'grid', chat: 'chat', reasoning: 'brain', code: 'code', vision: 'eye', image: 'image', video: 'video', tts: 'audio' };
// Hand-picked strong / good-value models (Dec 2026 benchmarks), shown under 🔥
const TOP = {
  'moonshotai/Kimi-K3': 'best', 'deepseek-ai/DeepSeek-V4.1-Flash-1017': 'value', 'deepseek-ai/DeepSeek-V4.1-Flash': 'value',
  'zai-org/GLM-5.3': 'strong', 'XiaomiMiMo/MiMo-V2.6-Pro': 'value', 'Qwen/Qwen3.8-Flash': 'fast', 'MiniMaxAI/minimax-m3-1-flash': 'fast',
  'Qwen/Qwen3-Coder-480B-A35B-Instruct-Turbo': 'code', 'mistralai/devstral-2-123b': 'code',
  'black-forest-labs/FLUX.2-max': 'image', 'openai/gpt-image-2': 'image', 'ideogram/ideogram-3.0': 'imgtext', 'ByteDance/Seedream-4.5': 'image', 'black-forest-labs/FLUX.1-schnell': 'cheap',
  'google/veo-3.0-audio': 'video', 'kuaishou/kling-v3-video': 'video',
  'hexgrad/Kokoro-82M': 'tts',
};
const asObj = m => typeof m === 'string' ? { id: m } : m;
function modelsFor(k) {
  const seen = new Map();
  [...(PROVIDERS[k.provider].models.map(id => ({ id }))), ...((modelCache[k.id] || []).map(asObj))].forEach(m => seen.set(m.id, Object.assign(seen.get(m.id) || {}, m)));
  return [...seen.values()];
}
function catsOf(m) {
  const out = m.out || [], inp = m.in || [];
  if (out.includes('image')) return ['image'];
  if (out.includes('video')) return ['video'];
  if (out.includes('audio')) return ['tts'];
  if (out.includes('embeddings')) return ['embed'];
  if (inp.includes('audio')) return ['asr'];
  const c = ['chat'];
  if ((m.feats || []).includes('reasoning')) c.push('reasoning');
  if (/coder|devstral|codestral|codex/i.test(m.id)) c.push('code');
  if (inp.includes('image')) c.push('vision');
  return c;
}
const kindOf = m => { const c = catsOf(m)[0]; return ['image', 'video', 'tts'].includes(c) ? c : 'chat'; };
function findModel(keyId, id) { const k = keyById(keyId); return (k && modelsFor(k).find(m => m.id === id)) || { id }; }
const isFav = id => settings.favs.includes(id);
function toggleFav(id) { settings.favs = isFav(id) ? settings.favs.filter(x => x !== id) : [...settings.favs, id]; persistSettings(); renderModelList(); }
const fmtPrice = v => v == null ? '' : '$' + (v < 0.1 ? v.toFixed(3) : v.toFixed(2)).replace(/0+$/, '').replace(/\.$/, '');
const fmtCtx = n => !n ? '' : n >= 1e6 ? Math.round(n / 1e6) + 'M' : Math.round(n / 1e3) + 'K';

// v1.6: picker — key chips, tabs Active (green only) / All / Favourites; first open auto-checks models
let sheetKeyId = null, tab = 'active', testing = null;
const FREE_IDS = { runcrate: ['deepseek-ai/DeepSeek-V4.1-Flash', 'deepseek-ai/DeepSeek-V4.1-Flash-1017', 'zai-org/GLM-5.3', 'zai-org/GLM-5.3-Flash', 'openai/gpt-oss-120b', 'Qwen/Qwen3.8-Flash'] };
const isFree = (k, m) => /:free$/i.test(m.id) || (m.pi === 0 && m.po === 0) || (FREE_IDS[k.provider] || []).includes(m.id);
const isListed = m => !['embed', 'asr'].includes(catsOf(m)[0]);
const health = (settings.health ||= {});
settings.tested ||= {};
const hOf = (k, id) => (health[k.id] || {})[id];
function setHealth(keyId, id, v) { (health[keyId] ||= {})[id] = v; persistSettings(); }
const rank = (k, m) => ({ ok: 0, busy: 1 })[hOf(k, m.id)] ?? (hOf(k, m.id) === 'bad' ? 4 : isFree(k, m) ? 2 : 3);

function openModelSheet() {
  if (!settings.keys.length) { toast(t('needKey')); return; }
  const c = ensureChat();
  sheetKeyId = (keyById(c.keyId) || keyById(settings.lastKeyId) || settings.keys[0]).id;
  $('#modelSearch').value = ''; $('#modelSearch').placeholder = t('search');
  $('#modelMsg').textContent = ''; tab = 'active';
  renderModelList();
  $('#modelSheet').classList.remove('hidden');
  settings.keys.forEach(k => { const mc = modelCache[k.id]; if (!mc || (mc.length && typeof mc[0] === 'string')) fetchModels(k); });
}
// first time a key's list is opened: check its models automatically
async function autoTest() {
  const k = keyById(sheetKeyId); if (!k || testing || settings.tested[k.id]) return;
  for (let i = 0; i < 40 && !modelsFor(k).length; i++) await new Promise(r => setTimeout(r, 250));
  if (modelsFor(k).length && sheetKeyId === k.id && !$('#modelSheet').classList.contains('hidden')) testModels(k);
}

function renderChips() {
  const box = $('#catChips'); box.innerHTML = '';
  if (settings.keys.length > 1) settings.keys.forEach(k => {
    const b = document.createElement('button'); b.className = 'chip-cat' + (k.id === sheetKeyId ? ' on' : ''); b.dir = 'auto';
    b.innerHTML = ic('key') + '<span></span>'; b.querySelector('span').textContent = k.label || PROVIDERS[k.provider].name;
    b.onclick = () => { if (testing) testing.stop = true; sheetKeyId = k.id; $('#modelMsg').textContent = ''; renderModelList(); };
    box.append(b);
  });
  box.classList.toggle('hidden', settings.keys.length < 2);
  const k = keyById(sheetKeyId);
  const tools = $('#modelTools'); tools.innerHTML = '';
  const tb = (id, txt, icn) => { const b = document.createElement('button'); b.className = 'tab' + (tab === id ? ' on' : ''); b.innerHTML = (icn ? ic(icn, id === 'favs' && tab === id ? 'filled' : '') : '') + '<span></span>'; b.lastChild.textContent = txt; b.onclick = () => { tab = id; renderModelList(); }; tools.append(b); };
  tb('active', t('activeOnly'), ''); tb('all', t('allModels'), ''); tb('favs', t('favsTab'), 'star');
  const test = document.createElement('button'); test.className = 'icon test' + (testing ? ' spinning' : ''); test.title = t('testModels');
  test.innerHTML = ic(testing ? 'stop' : 'refresh');
  test.onclick = () => testing ? stopTest() : testModels(k);
  tools.append(test);
}

function renderModelList() {
  renderChips();
  const c = curChat(); const raw = $('#modelSearch').value.trim(); const q = raw.toLowerCase();
  const box = $('#modelList'); box.innerHTML = '';
  const k = keyById(sheetKeyId); if (!k) return;
  const all = modelsFor(k);
  let list = all.filter(isListed);
  if (q) list = list.filter(m => m.id.toLowerCase().includes(q));
  else if (tab === 'active') list = list.filter(m => hOf(k, m.id) === 'ok');
  else if (tab === 'favs') list = list.filter(m => isFav(m.id));
  list.sort((a, b) => (rank(k, a) - rank(k, b)) || (isFav(b.id) - isFav(a.id)) || a.id.localeCompare(b.id));
  list.forEach(m => {
    const h = hOf(k, m.id);
    const row = document.createElement('div'); row.className = 'model-row' + (c && c.keyId === k.id && c.model === m.id ? ' active' : '');
    const star = document.createElement('button'); star.className = 'star' + (isFav(m.id) ? ' on' : ''); star.innerHTML = ic('star', isFav(m.id) ? 'filled' : '');
    star.onclick = e => { e.stopPropagation(); toggleFav(m.id); };
    const main = document.createElement('button'); main.className = 'model-item'; main.dir = 'ltr';
    main.innerHTML = '<div class="mid"><span class="dot"></span><span class="nm"></span></div><div class="msub"></div>';
    main.querySelector('.dot').className = 'dot ' + (h || 'none');
    main.querySelector('.nm').textContent = prettyModel(m.id); main.title = m.id;
    const bits = []; const kind = catsOf(m)[0];
    if (kind !== 'chat') bits.push(t('cat_' + kind));
    if (isFree(k, m)) bits.push(t('free'));
    else if (m.pi != null) bits.push(`${fmtPrice(m.pi)} → ${fmtPrice(m.po)} /1M`);
    if (m.ctx) bits.push(fmtCtx(m.ctx) + ' ctx');
    if (kind === 'chat' && (m.in || []).includes('image')) bits.push(t('cat_vision'));
    if (h) bits.push(t('h_' + h));
    if (prettyModel(m.id).toLowerCase().replace(/ /g, '') !== m.id.toLowerCase().replace(/[-_ ]/g, '')) bits.unshift(m.id);
    main.querySelector('.msub').textContent = bits.join(' · ');
    main.onclick = () => pickModel(k.id, m.id);
    row.append(main, star); box.append(row);
  });
  if (q && !all.some(m => m.id === raw)) {
    const b = document.createElement('button'); b.className = 'model-item custom'; b.dir = 'auto';
    b.textContent = t('useModel', raw); b.onclick = () => pickModel(k.id, raw); box.append(b);
  }
  if (!list.length && !q) {
    const p = document.createElement('div'); p.className = 'list-empty';
    if (tab === 'active' && testing) { p.innerHTML = '<span class="spin"></span><span></span>'; p.lastChild.textContent = t('checking'); }
    else p.textContent = tab === 'favs' ? t('noFavs') : tab === 'active' ? t('noActive') : t('noChatModels');
    box.append(p);
  }
}

function stopTest() {
  if (!testing) return;
  testing.stop = true; testing.ac.abort(); testing = null;
  $('#modelMsg').textContent = t('testStopped'); renderModelList();
}
async function pingModel(k, id, signal) {
  try {
    const r = await apiFetch(baseOf(k) + '/chat/completions', { method: 'POST', signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + k.key }, body: JSON.stringify({ model: id, messages: [{ role: 'user', content: 'hi' }], max_tokens: 1, stream: false }) });
    if (r.ok) return 'ok';
    if ([429, 503, 529].includes(r.status)) return r.status === 429 ? 'rate' : 'busy';
    return 'bad';
  } catch (e) { return signal?.aborted ? 'stop' : 'net'; }
}
async function testModels(k) {
  if (!k) return;
  if (testing) stopTest();
  const list = modelsFor(k).filter(m => catsOf(m)[0] === 'chat').sort((a, b) => (isFree(k, b) - isFree(k, a)) || (isFav(b.id) - isFav(a.id)));
  testing = { stop: false, ac: new AbortController(), keyId: k.id }; const me = testing; let done = 0, ok = 0, net = false;
  const msg = () => { if (!me.stop && sheetKeyId === k.id) $('#modelMsg').innerHTML = '<span class="spin"></span><span></span>', $('#modelMsg').lastChild.textContent = t('testing', done, list.length, ok); };
  msg(); if (sheetKeyId === k.id) renderModelList();
  const queue = [...list]; const busy = [];
  const run = async (m, last) => {
    let res = await pingModel(k, m.id, me.ac.signal);
    if (res === 'rate' && !me.stop) { await new Promise(r => setTimeout(r, 3000)); res = me.stop ? 'stop' : await pingModel(k, m.id, me.ac.signal); if (res === 'rate') res = 'busy'; }
    if (me.stop || res === 'stop') return;
    if (res === 'net') { net = true; me.stop = true; return; }
    if (res === 'busy' && !last) { busy.push(m); return; }
    setHealth(k.id, m.id, res); done++; if (res === 'ok') ok++;
    msg(); if (!me.stop && sheetKeyId === k.id) renderModelList();
  };
  const worker = async (q, last) => { while (!me.stop && q.length) await run(q.shift(), last); };
  await Promise.all([worker(queue), worker(queue), worker(queue)]);
  if (!me.stop && busy.length) { await new Promise(r => setTimeout(r, 2000)); await Promise.all([worker(busy, true), worker(busy, true)]); }
  if (!net && !me.stop) settings.tested[k.id] = Date.now(), persistSettings();
  if (me.stop && !net) return { stopped: true };
  if (testing === me) testing = null;
  if (sheetKeyId === k.id) { $('#modelMsg').textContent = net ? t('netFail') : t('testDone', ok, done); renderModelList(); }
  return { net, ok, done };
}
// first launch: check each key's models once in the background (later only by the button or after an error)
async function bootTest() {
  for (const k of [...settings.keys]) {
    if (settings.tested[k.id]) continue;
    const mc = modelCache[k.id]; if (!mc || !mc.length || typeof mc[0] === 'string') await fetchModels(k);
    if (modelsFor(k).length) { const r = await testModels(k); if (r?.stopped) return; }
  }
}
// after a failed chat: check the key, then the models, and tell the user what works
async function diagnose(k, model, note) {
  note.textContent = t('diagRun'); note.classList.add('busy');
  const c = await testConn(k);
  if (!c.ok) { note.classList.remove('busy'); note.textContent = t('diagKeyBad', c.err); return; }
  const r = await testModels(k);
  note.classList.remove('busy');
  if (!r || r.stopped) { note.textContent = ''; return; }
  if (r.net) { note.textContent = t('netFail'); return; }
  if (hOf(k, model) === 'ok') { note.textContent = t('diagModelOk'); return; }
  const good = modelsFor(k).filter(m => hOf(k, m.id) === 'ok');
  note.textContent = good.length ? t('diagOk', good.length, good[0].id) : t('diagNone');
}

function pickModel(keyId, model) {
  const c = ensureChat();
  c.keyId = keyId; c.model = model; settings.lastKeyId = keyId; settings.lastModel = model;
  persistChats(); persistSettings(); renderModelLabel(); closeModelSheet();
  $('#input').placeholder = placeholderFor(findModel(keyId, model));
}
const placeholderFor = m => { const k = kindOf(m); return k === 'image' ? t('phImage') : k === 'video' ? t('phVideo') : k === 'tts' ? t('phTts') : t('placeholder'); };

async function fetchModels(k, verbose) {
  if (verbose) $('#modelMsg').textContent = t('loading');
  try {
    const r = await apiFetch(baseOf(k) + '/models', { headers: { Authorization: 'Bearer ' + k.key } });
    if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    const list = (j.data || j.models || []).map(m => {
      const id = (m.id || m.name || '').replace(/^models\//, '');
      const o = { id };
      if (m.input_modalities) o.in = m.input_modalities;
      if (m.output_modalities) o.out = m.output_modalities;
      if (m.supported_features) o.feats = m.supported_features;
      if (m.context_length) o.ctx = m.context_length;
      if (m.pricing && m.pricing.input != null) { o.pi = +m.pricing.input; o.po = +m.pricing.output; }
      return o;
    }).filter(m => m.id).sort((a, b) => a.id.localeCompare(b.id));
    if (!list.length) throw new Error('empty');
    modelCache[k.id] = list; save(LS.models, modelCache);
    if (k.id === sheetKeyId) $('#modelMsg').textContent = '';
  } catch (e) {
    if (k.id === sheetKeyId || verbose) $('#modelMsg').textContent = `${k.label || PROVIDERS[k.provider].name}: ${t('modelsFail')} (${e.message === 'Failed to fetch' ? 'network' : e.message})`;
  }
  if (!$('#modelSheet').classList.contains('hidden')) renderModelList();
}

function closeModelSheet() {
  settings.thinking = $('#chkThinking').checked; persistSettings();
  $('#modelSheet').classList.add('hidden');
}

// ---------- Media store (IndexedDB) for generated images / audio / video ----------
const idb = (() => {
  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('mc-media', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('media');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const st = db.transaction('media', mode).objectStore('media'); const q = fn(st); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); };
  return {
    put: (id, blob) => tx('readwrite', s => s.put(blob, id)),
    get: id => tx('readonly', s => s.get(id)),
    del: id => tx('readwrite', s => s.delete(id)),
    clear: () => tx('readwrite', s => s.clear()),
  };
})();
const urlCache = new Map();
async function mediaURL(id) {
  if (urlCache.has(id)) return urlCache.get(id);
  const b = await idb.get(id); if (!b) return null;
  const u = URL.createObjectURL(b); urlCache.set(id, u); return u;
}
function b64ToBlob(b64, type) { const bin = atob(b64); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type }); }

async function storeMedia(blob) { const id = 'm_' + uid(); await idb.put(id, blob); return id; }

// Generate image / video / speech with OpenAI-style endpoints (Runcrate supports all three)
async function generateMedia(kind, k, model, prompt, am, update) {
  const H = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + k.key };
  const base = baseOf(k); const signal = controller.signal;
  const fail = async r => { let d = await r.text(); try { const j = JSON.parse(d); d = j.error?.message || j.message || j.detail || d; } catch {} throw new Error(`HTTP ${r.status}: ${String(d).slice(0, 300)}`); };
  if (kind === 'image') {
    const r = await apiFetch(base + '/images/generations', { method: 'POST', headers: H, signal, body: JSON.stringify({ model, prompt, n: 1 }) });
    if (!r.ok) await fail(r);
    const j = await r.json(); const items = j.data || j.images || [];
    am.media = [];
    for (const it of items) {
      if (it.b64_json) am.media.push({ type: 'image', id: await storeMedia(b64ToBlob(it.b64_json, 'image/png')) });
      else if (it.url) {
        try { const b = await (await fetch(it.url, { signal })).blob(); am.media.push({ type: 'image', id: await storeMedia(b) }); }
        catch { am.media.push({ type: 'image', url: it.url }); }   // keep remote URL if the host blocks CORS
      }
    }
    if (!am.media.length) throw new Error('No image in response');
  } else if (kind === 'tts') {
    const voice = /kokoro/i.test(model) ? 'af_heart' : /qwen/i.test(model) ? 'Vivian' : undefined;
    const r = await apiFetch(base + '/audio/speech', { method: 'POST', headers: H, signal, body: JSON.stringify({ model, input: prompt, voice, response_format: 'mp3' }) });
    if (!r.ok) await fail(r);
    am.media = [{ type: 'audio', id: await storeMedia(await r.blob()) }];
  } else if (kind === 'video') {
    const r = await apiFetch(base + '/videos', { method: 'POST', headers: H, signal, body: JSON.stringify({ model, prompt }) });
    if (!r.ok) await fail(r);
    const job = await r.json(); const id = job.id || job.data?.id; if (!id) throw new Error('No job id');
    const t0 = Date.now();
    for (;;) {
      await new Promise(res => setTimeout(res, 5000));
      if (signal.aborted) throw new DOMException('aborted', 'AbortError');
      const p = await apiFetch(`${base}/videos/${id}`, { headers: H, signal }); if (!p.ok) await fail(p);
      const s = await p.json(); const st = (s.status || s.data?.status || '').toLowerCase();
      update(`${Math.round((Date.now() - t0) / 1000)}s · ${st || '…'}`);
      if (['completed', 'succeeded', 'success', 'done'].includes(st)) break;
      if (['failed', 'error', 'cancelled', 'canceled'].includes(st)) throw new Error(s.error?.message || s.error || 'Video job ' + st);
      if (Date.now() - t0 > 15 * 60 * 1000) throw new Error('Timeout');
    }
    const d = await apiFetch(`${base}/videos/${id}/download`, { headers: H, signal }); if (!d.ok) await fail(d);
    am.media = [{ type: 'video', id: await storeMedia(await d.blob()) }];
  }
}

// ---------- Sending / streaming ----------
// ---------- Attachments ----------
let pending = [];   // [{type:'image', name, blob, url} | {type:'file', name, text}]
const TEXT_EXT = /\.(txt|md|csv|json|xml|html?|css|js|mjs|ts|tsx|jsx|py|java|c|h|cpp|cs|go|rs|php|rb|sh|sql|ya?ml|log|ini|srt|toml|kt|swift)$/i;
const MAX_TEXT = 120000;

async function resizeImage(file) {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s);
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
  return new Promise(r => cv.toBlob(r, 'image/jpeg', 0.85));
}
let pdfjs = null;
async function pdfText(file, onP) {
  if (!pdfjs) {
    pdfjs = await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
  }
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  let out = '';
  for (let i = 1; i <= doc.numPages && out.length < MAX_TEXT; i++) {
    onP?.(i / doc.numPages);
    const tc = await (await doc.getPage(i)).getTextContent();
    out += `\n[page ${i}]\n` + tc.items.map(x => x.str + (x.hasEOL ? '\n' : ' ')).join('');
  }
  return out;
}
async function addFiles(files) {
  for (const f of files) {
    const ph = { type: 'loading', name: f.name, pct: 0 };
    pending.push(ph); renderAttachBar();
    const prog = p => { ph.pct = Math.round(p * 100); const el = ph.el?.querySelector('.pct'); if (el) el.textContent = t('prepFile', ph.pct); };
    let item = null;
    try {
      if (f.type.startsWith('image/')) {
        prog(.3); const blob = await resizeImage(f); prog(1);
        item = { type: 'image', name: f.name, blob, url: URL.createObjectURL(blob) };
      } else if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
        try { const text = await pdfText(f, p => prog(.1 + p * .9)); item = { type: 'file', name: f.name, text: text.slice(0, MAX_TEXT) }; } catch { toast(t('pdfFail')); }
      } else if ((f.type.startsWith('text/') || TEXT_EXT.test(f.name) || f.type === 'application/json') && f.size < 5e6) {
        prog(.5); item = { type: 'file', name: f.name, text: (await f.text()).slice(0, MAX_TEXT) };
      } else toast(t('fileTooBig', f.name));
    } catch { toast(t('fileTooBig', f.name)); }
    const i = pending.indexOf(ph);
    if (i >= 0) { if (item) pending[i] = item; else pending.splice(i, 1); }
    renderAttachBar();
  }
}
function renderAttachBar() {
  const bar = $('#attachBar'); bar.innerHTML = '';
  bar.classList.toggle('hidden', !pending.length);
  pending.forEach((p, i) => {
    const d = document.createElement('div'); d.className = 'att';
    if (p.type === 'loading') { d.classList.add('loading'); d.innerHTML = '<span class="spin"></span><span class="pct"></span>'; d.querySelector('.pct').textContent = t('prepFile', p.pct); p.el = d; }
    else if (p.type === 'image') { const im = document.createElement('img'); im.src = p.url; d.append(im); }
    else { d.innerHTML = ic('file'); const n = document.createElement('span'); n.textContent = p.name; n.dir = 'ltr'; d.append(n); }
    const x = document.createElement('button'); x.className = 'x'; x.innerHTML = ic('close');
    x.onclick = () => { pending.splice(i, 1); renderAttachBar(); };
    d.append(x); bar.append(d);
  });
}
const blobToDataURL = b => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
// user message (+ attachments) -> OpenAI content
async function toApiContent(m) {
  if (m.role !== 'user' || !m.att?.length) return m.content;
  let text = m.content || '';
  m.att.filter(a => a.type === 'file').forEach(a => { text += `\n\n--- ${a.name} ---\n${a.text}\n--- end of ${a.name} ---`; });
  const imgs = m.att.filter(a => a.type === 'image');
  if (!imgs.length) return text;
  const parts = [{ type: 'text', text: text || ' ' }];
  for (const a of imgs) { const b = await idb.get(a.id); if (b) parts.push({ type: 'image_url', image_url: { url: await blobToDataURL(b) } }); }
  return parts;
}
function renderAtt(m, bubble) {
  if (!m.att?.length) return;
  const box = document.createElement('div'); box.className = 'att-list';
  m.att.forEach(a => {
    if (a.type === 'image') { const im = document.createElement('img'); im.className = 'att-img'; mediaURL(a.id).then(u => { if (u) im.src = u; }); im.onclick = () => viewer.show(im.src); box.append(im); }
    else { const d = document.createElement('div'); d.className = 'att-file'; d.innerHTML = ic('file'); const n = document.createElement('span'); n.dir = 'ltr'; n.textContent = a.name; d.append(n); box.append(d); }
  });
  bubble.prepend(box);
}

// XHR-based fetch so uploads can report progress; response is still streamed
// ---------- CORS fallback ----------
// Some gateways (e.g. ManageIt) send no CORS headers, so the browser/WebView blocks them even though the key is fine.
// In the Android app we then send the request natively (Capacitor's built-in HTTP), which has no CORS rules (no live streaming there).
const IS_NATIVE = !!window.Capacitor?.isNativePlatform?.();
const corsHosts = new Set(JSON.parse(localStorage.getItem('mc.corsHosts') || '[]'));
const hostOf = u => { try { return new URL(u).host; } catch { return ''; } };
async function nativeFetch(url, { method = 'GET', headers = {}, body, signal } = {}) {
  const H = window.Capacitor.Plugins.CapacitorHttp;
  const req = { url, method, headers, responseType: 'text' };
  if (body != null) req.data = typeof body === 'string' && /json/i.test(headers['Content-Type'] || '') ? JSON.parse(body) : body;
  const job = H.request(req);
  const res = await (signal ? Promise.race([job, new Promise((_, rej) => { if (signal.aborted) rej(new DOMException('aborted', 'AbortError')); signal.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError'))); })]) : job);
  const txt = typeof res.data === 'string' ? res.data : JSON.stringify(res.data ?? '');
  const hd = new Headers(); for (const [k, v] of Object.entries(res.headers || {})) { try { hd.set(k, String(v)); } catch {} }
  return new Response(res.status === 204 ? null : txt, { status: res.status || 200, headers: hd });
}
async function apiFetch(url, opts = {}) {
  const h = hostOf(url);
  if (IS_NATIVE && corsHosts.has(h)) return nativeFetch(url, opts);
  try { return await fetch(url, opts); }
  catch (e) {
    if (e.name === 'AbortError' || opts.signal?.aborted || !IS_NATIVE || !window.Capacitor?.Plugins?.CapacitorHttp) throw e;
    const r = await nativeFetch(url, opts);       // worked natively → it was CORS; remember the host
    corsHosts.add(h); localStorage.setItem('mc.corsHosts', JSON.stringify([...corsHosts]));
    return r;
  }
}
function xhrFetch(url, { method = 'POST', headers = {}, body, signal }, onUp) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest(); x.open(method, url);
    for (const [k, v] of Object.entries(headers)) x.setRequestHeader(k, v);
    const enc = new TextEncoder(); let ctrl, sent = 0, done = false;
    const stream = new ReadableStream({ start(c) { ctrl = c; } });
    const push = () => { const s = x.responseText.slice(sent); sent = x.responseText.length; if (s) ctrl.enqueue(enc.encode(s)); };
    const fail = err => { if (done) return; done = true; if (x.readyState < 2 || !x.status) reject(err); else try { ctrl.error(err); } catch {} };
    x.upload.onprogress = e => { if (e.lengthComputable) onUp(e.loaded / e.total); };
    x.upload.onload = () => onUp(1);
    x.onreadystatechange = () => {
      if (x.readyState === 2 && x.status) {
        const hs = new Headers();
        x.getAllResponseHeaders().trim().split(/\r?\n/).forEach(l => { const i = l.indexOf(':'); if (i > 0) try { hs.append(l.slice(0, i).trim(), l.slice(i + 1).trim()); } catch {} });
        resolve(new Response(stream, { status: x.status, statusText: x.statusText, headers: hs }));
      }
    };
    x.onprogress = push;
    x.onload = () => { push(); done = true; try { ctrl.close(); } catch {} };
    x.onerror = () => fail(new TypeError('Failed to fetch'));
    x.onabort = () => fail(new DOMException('aborted', 'AbortError'));
    signal?.addEventListener('abort', () => x.abort());
    x.send(body);
  });
}
const sleepAbortable = (ms, signal) => new Promise((res, rej) => { const id = setTimeout(res, ms); signal.addEventListener('abort', () => { clearTimeout(id); rej(new DOMException('aborted', 'AbortError')); }, { once: true }); });

// ---------- Web search (used by the model through tool calling) ----------
const WEB_TOOL = { type: 'function', function: { name: 'web_search', description: 'Search the web for current or factual information (news, prices, dates, recent events, anything you are unsure about). Returns titles, urls and text snippets. Use the same language as the user when useful.', parameters: { type: 'object', properties: { query: { type: 'string', description: 'search query' } }, required: ['query'] } } };
const noTools = new Set();
const MEM_TOOL = { type: 'function', function: { name: 'save_memory', description: 'Save one short lasting fact about the user (name, preferences, job, goals, things they asked you to remember) to long-term memory on their device.', parameters: { type: 'object', properties: { fact: { type: 'string', description: 'the fact, one short sentence' } }, required: ['fact'] } } };
const FORGET_TOOL = { type: 'function', function: { name: 'forget_memory', description: 'Remove saved memories that match the given text, when the user asks you to forget something.', parameters: { type: 'object', properties: { text: { type: 'string' } }, required: ['text'] } } };
function memTool(name, a, am) {
  if (name === 'save_memory') {
    const f = String(a.fact || '').trim().slice(0, 300);
    if (!f) return '{"ok":false}';
    if (!memory.some(x => x.text === f)) { memory.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), text: f, t: Date.now() }); saveMemory(); (am.memSaved ||= []).push(f); }
    return '{"ok":true}';
  }
  const q = String(a.text || '').trim().toLowerCase(); const n = memory.length;
  if (q) memory = memory.filter(x => !x.text.toLowerCase().includes(q) && !q.includes(x.text.toLowerCase()));
  saveMemory();
  return JSON.stringify({ ok: true, removed: n - memory.length });
}
function renderMemory() {
  const box = $('#memList'); if (!box) return; box.innerHTML = '';
  if (!memory.length) { const p = document.createElement('div'); p.className = 'muted small'; p.textContent = t('memEmpty'); box.append(p); }
  memory.forEach(x => {
    const r = document.createElement('div'); r.className = 'mem-item';
    const sp = document.createElement('span'); sp.dir = 'auto'; sp.textContent = x.text;
    const del = document.createElement('button'); del.innerHTML = ic('trash'); del.setAttribute('aria-label', t('del'));
    del.onclick = () => { memory = memory.filter(y => y.id !== x.id); saveMemory(); renderMemory(); };
    r.append(sp, del); box.append(r);
  });
}
// order: Tavily (when a key is set) → Searchia (free, no key) → Wikipedia; each with its own timeout
function withTimeout(signal, ms) {
  const c = new AbortController(); const tm = setTimeout(() => c.abort(), ms);
  signal?.addEventListener('abort', () => c.abort(), { once: true });
  return { signal: c.signal, done: () => clearTimeout(tm) };
}
const SEARCHERS = {
  tavily: async (q, signal) => {
    const r = await fetch('https://api.tavily.com/search', { method: 'POST', signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + settings.searchKey }, body: JSON.stringify({ query: q, max_results: 5, search_depth: 'basic', include_answer: false }) });
    if (!r.ok) throw new Error('Tavily HTTP ' + r.status);
    const j = await r.json();
    return (j.results || []).map(x => ({ title: x.title, url: x.url, content: String(x.content || '').slice(0, 1500) }));
  },
  searchia: async (q, signal) => {
    const go = () => fetch('https://api.searchia.com/', { method: 'POST', signal, headers: { 'Content-Type': 'text/plain;charset=UTF-8' } /* simple request: no CORS preflight */, body: JSON.stringify({ query: q, type: 'web', page: 0 }) });
    let r = await go();
    if (r.status === 429 || r.status >= 500) { await sleepAbortable(1500, signal); r = await go(); }
    if (!r.ok) throw new Error('Searchia HTTP ' + r.status);
    const j = await r.json();
    const res = j.results?.web?.results || (Array.isArray(j.results) ? j.results : []);
    return res.slice(0, 6).map(x => ({ title: x.title, url: x.url, content: String(x.snippet || x.description || '').replace(/<[^>]+>/g, '').slice(0, 1200) }));
  },
  // Windows app only: DuckDuckGo through the app itself (no browser CORS limits)
  desktop: async (q) => {
    const res = await window.mcDesktop.search(q);
    if (res && res.error) throw new Error('DDG ' + res.error);
    return (res || []).slice(0, 6);
  },
  wikipedia: async (q, signal) => {
    const lang = /[\u0600-\u06FF]/.test(q) ? 'fa' : 'en';
    const u = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=5&format=json&origin=*`;
    const r = await fetch(u, { signal }); if (!r.ok) throw new Error('Wikipedia HTTP ' + r.status);
    const j = await r.json();
    return (j.query?.search || []).map(x => ({ title: x.title, url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(x.title.replace(/ /g, '_'))}`, content: x.snippet.replace(/<[^>]+>/g, '') }));
  },
};
async function webSearch(q, signal) {
  const order = (settings.searchKey ? ['tavily'] : []).concat(['searchia'], window.mcDesktop?.search ? ['desktop'] : [], ['wikipedia']);
  const errs = [];
  for (const name of order) {
    const to = withTimeout(signal, 10000);
    try {
      const res = await SEARCHERS[name](q, to.signal);
      if (res.length) return res;
      errs.push(name + ': 0');
    } catch (e) {
      if (signal?.aborted) throw e;
      errs.push(name + ': ' + (e.name === 'AbortError' ? 'timeout' : (e.message || 'network')));
    } finally { to.done(); }
  }
  const e = new Error(errs.join(' · ')); e.searchFail = true; throw e;
}

async function send(retry) {
  if (controller) { controller.abort(); return; }
  if (pending.some(p => p.type === 'loading')) { toast(t('readingFile')); return; }
  const text = retry ? (retry.content || '') : $('#input').value.trim();
  if (!retry && !text && !pending.length) return;
  const c = ensureChat();
  const k = keyById(c.keyId) || settings.keys[0];
  if (!k) { toast(t('needKey')); return go('keys'); }
  if (!c.model) { toast(t('needModel')); return openModelSheet(); }
  c.keyId = k.id;
  const mInfo = findModel(k.id, c.model);
  const kind = kindOf(mInfo);
  if (!retry && pending.length && kind !== 'chat') { toast(t('noAttachMedia')); return; }
  if (!retry && pending.some(p => p.type === 'image') && mInfo.in && !mInfo.in.includes('image')) { toast(t('noVision')); return; }
  if (kind === 'video' && !await ask(t('videoConfirm'), { ok: t('yes') })) return;

  controller = new AbortController(); setSending(true);   // stop button from the very first moment
  let um = retry;
  if (!um) um = kind === 'chat' ? { role: 'user', content: text } : { role: 'user', content: text, kind };
  if (!retry && pending.length) {
    um.att = [];
    for (const p of pending) um.att.push(p.type === 'image' ? { type: 'image', name: p.name, id: await storeMedia(p.blob) } : { type: 'file', name: p.name, text: p.text });
    pending.forEach(p => p.url && URL.revokeObjectURL(p.url)); pending = []; renderAttachBar();
  }
  c.messages.push(um);
  if (!c.title) c.title = (text || um.att?.[0]?.name || '').slice(0, 40);
  c.updated = Date.now();
  chats = [c, ...chats.filter(x => x.id !== c.id)];   // move chat to top
  if (!retry) { $('#input').value = ''; autosize(); }
  persistChats(); renderChatList(); renderMessages();

  const am = { role: 'assistant', content: '', model: c.model };
  if (kind !== 'chat') am.kind = kind;
  c.messages.push(am);
  const node = msgEl(am); $('#messages').append(node); $('#empty').classList.add('hidden');
  const bubble = node.querySelector('.bubble');
  const firstCap = kind === 'image' ? t('makingImage') : kind === 'video' ? t('makingVideo') : kind === 'tts' ? t('makingAudio') : t('thinkingNow');
  const status = statusEl(firstCap); node.insertBefore(status, bubble.nextSibling);
  const setCap = s => { status.querySelector('.cap').textContent = s; };
  const box = $('#messages');
  // like ChatGPT: the new question goes to the top of the screen and the answer grows under it; no auto-scroll
  const qEl = node.previousElementSibling;
  const room = () => Math.max(0, box.clientHeight - (qEl ? qEl.offsetHeight : 0) - 32);
  node.style.minHeight = room() + 'px';
  box.scrollTop = Math.max(0, (qEl ? qEl.offsetTop : node.offsetTop) - box.offsetTop - 12);

  let raf = 0;
  const paint = () => {
    raf = 0;
    fillAssistant(bubble, am, true);
    status.classList.toggle('hidden', !!am.content);        // answer started → hide spinner
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };

  try {
    if (kind !== 'chat') {
      await generateMedia(kind, k, c.model, text, am, s => setCap(firstCap + ' ' + s));
    } else {
      const prov = PROVIDERS[k.provider];
      // media turns are not sent back to chat models
      const history = [];
      for (const m of c.messages.slice(0, -1).filter(m => !m.error && !m.kind && (m.content || m.att?.length))) history.push({ role: m.role, content: await toApiContent(m) });
      if (controller.signal.aborted) throw new DOMException('aborted', 'AbortError');
      if (settings.system.trim()) history.unshift({ role: 'system', content: settings.system.trim() });
      const body = { model: c.model, messages: history, stream: true };
      if (settings.limitTok && settings.maxTokens > 0) body.max_tokens = settings.maxTokens;
      if (prov.usageOpt) body.stream_options = { include_usage: true };
      if (prov.thinking) body.thinking = { type: settings.thinking ? 'enabled' : 'disabled' }; // DeepSeek thinks by default; send explicit choice

      const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + k.key };
      if (k.provider === 'openrouter') headers['X-Title'] = 'Minimal Chat';
      const url = baseOf(k) + '/chat/completions';
      const post = () => {
        const payload = JSON.stringify(body);
        if (payload.length < 150000 || (IS_NATIVE && corsHosts.has(hostOf(url)))) return apiFetch(url, { method: 'POST', headers, body: payload, signal: controller.signal });
        setCap(t('sendingFile', 0));     // big body (files/images): show real upload progress
        return xhrFetch(url, { headers, body: payload, signal: controller.signal }, p => setCap(p >= 1 ? firstCap : t('sendingFile', Math.round(p * 100)))).catch(e => IS_NATIVE && !controller.signal.aborted ? apiFetch(url, { method: 'POST', headers, body: payload, signal: controller.signal }) : Promise.reject(e));
      };
      // one model call; returns tool calls if the model asked for any
      const callOnce = async () => {
        let r = await post();
        if ((r.status === 400 || r.status === 422) && body.stream_options) {
          delete body.stream_options;   // some OpenAI-compatible servers reject stream_options; retry once without it
          r = await post();
        }
        if ((r.status === 400 || r.status === 422 || r.status === 404) && body.tools) {
          delete body.tools; delete body.tool_choice; noTools.add(k.id + '|' + c.model); // model has no tool support → plain answer
          r = await post();
        }
        // busy / overloaded (e.g. Runcrate free pool 529): wait Retry-After and try again, up to 3 times
        for (let n = 1; n <= 3 && [503, 529].includes(r.status); n++) {
          const ra = parseFloat(r.headers.get('retry-after')) || 0;
          setCap(t('retrying', n));
          await sleepAbortable(Math.min(Math.max(ra * 1000, 2000 * n), 10000), controller.signal);
          r = await post();
        }
        if (!r.ok) {
          let detail = await r.text();
          try { const j = JSON.parse(detail); detail = j.error?.message || j.message || detail; } catch {}
          throw new Error(`HTTP ${r.status}: ${String(detail).slice(0, 400)}`);
        }
        const calls = [];
        const addTC = arr => (arr || []).forEach(tc => {
          const i = tc.index ?? calls.length; const cur = calls[i] || (calls[i] = { id: '', type: 'function', function: { name: '', arguments: '' } });
          if (tc.id) cur.id = tc.id; if (tc.function?.name) cur.function.name += tc.function.name; if (tc.function?.arguments) cur.function.arguments += tc.function.arguments;
        });
        const ct = r.headers.get('content-type') || '';
        if (!r.body || ct.includes('application/json')) {
          const j = await r.json(); // non-streaming fallback
          const msg = j.choices?.[0]?.message || {};
          am.content += msg.content || '';
          addTC(msg.tool_calls?.map((x, i) => ({ ...x, index: i })));
          if (j.choices?.[0]?.finish_reason === 'length') am.cut = true;
          if (j.usage) am.usage = j.usage;
        } else {
          const reader = r.body.getReader(); const dec = new TextDecoder(); let buf = '';
          for (;;) {
            const { value, done } = await reader.read(); if (done) break;
            buf += dec.decode(value, { stream: true });
            let idx;
            while ((idx = buf.indexOf('\n')) >= 0) {
              const line = buf.slice(0, idx).trim(); buf = buf.slice(idx + 1);
              if (!line.startsWith('data:')) continue;
              const data = line.slice(5).trim();
              if (data === '[DONE]') continue;
              let j; try { j = JSON.parse(data); } catch { continue; }
              if (j.error) throw new Error(j.error.message || JSON.stringify(j.error));
              const d = j.choices?.[0]?.delta || {};
              // reasoning tokens (reasoning_content / reasoning) are intentionally not shown or stored
              if (d.content) am.content += d.content;
              if (d.tool_calls) addTC(d.tool_calls);
              if (j.choices?.[0]?.finish_reason === 'length') am.cut = true;
              if (j.usage) am.usage = j.usage;
              schedule();
            }
          }
        }
        return calls.filter(x => x && x.function.name);
      };
      // the model decides by itself when it needs the web (tool calling); we run the search and hand back results
      const canMem = settings.memory !== false && !c.temp;
      if (settings.memory !== false && memory.length) {
        const mem = 'Things the user asked you to remember (long-term memory; use when relevant, do not recite unprompted):\n' + memory.map(x => '- ' + x.text).join('\n');
        if (history[0]?.role === 'system') history[0].content += '\n\n' + mem; else history.unshift({ role: 'system', content: mem });
      }
      if (!noTools.has(k.id + '|' + c.model) && (settings.webSearch !== false || canMem)) {
        body.tools = []; if (settings.webSearch !== false) body.tools.push(WEB_TOOL); if (canMem) body.tools.push(MEM_TOOL, FORGET_TOOL);
        body.tool_choice = 'auto';
        const hint = `Current date: ${new Date().toISOString().slice(0, 10)}.` + (settings.webSearch !== false ? ' You can call web_search when the question needs fresh or uncertain facts; cite sources briefly.' : '') + (canMem ? " When the user shares a lasting personal fact or preference, or asks you to remember something, call save_memory with one short sentence in the user's language. Call forget_memory when they ask you to forget something." : '');
        if (history[0]?.role === 'system') history[0].content += '\n\n' + hint; else history.unshift({ role: 'system', content: hint });
      }
      for (let round = 0; ; round++) {
        const calls = await callOnce();
        if (!calls.length) break;
        if (round >= 3) { delete body.tools; delete body.tool_choice; }
        const before = am.content; am.content = '';
        history.push({ role: 'assistant', content: before || null, tool_calls: calls });
        for (const tc of calls) {
          let args = {}; try { args = JSON.parse(tc.function.arguments || '{}'); } catch {}
          if (tc.function.name === 'save_memory' || tc.function.name === 'forget_memory') {
            history.push({ role: 'tool', tool_call_id: tc.id || 'call_' + round, content: memTool(tc.function.name, args, am) });
            continue;
          }
          const q = args.query || '';
          setCap(t('searching', q)); status.classList.remove('hidden');
          let out;
          try { const res = await webSearch(q, controller.signal); (am.sources ||= []).push(...res.map(x => ({ title: x.title, url: x.url }))); out = JSON.stringify(res); }
          catch (e) { if (e.name === 'AbortError' && controller.signal.aborted) throw e; am.searchFail = String(e.message || e); out = JSON.stringify({ error: 'web search unavailable: ' + am.searchFail + '. Tell the user the web search failed and answer from your own knowledge, saying it may be outdated.' }); }
          history.push({ role: 'tool', tool_call_id: tc.id || 'call_' + round, content: out });
        }
        setCap(t('thinkingNow'));
      }
      // provider hit its own output cap (finish_reason=length): keep going automatically, invisibly, so the reply is never cut
      for (let n = 0; am.cut && n < 12; n++) {
        if (controller.signal.aborted) throw new DOMException('aborted', 'AbortError');
        am.cut = false; delete body.tools; delete body.tool_choice;
        history.push({ role: 'assistant', content: am.content });
        history.push({ role: 'user', content: 'Your previous reply was cut off by the output length limit. Continue exactly from the last character, without repeating anything, without any preface, in the same language and format (if you were inside a code block, continue inside it).' });
        await callOnce();
        history.splice(-2, 2);
      }
      if (am.sources) { const seen = new Set(); am.sources = am.sources.filter(x => x.url && !seen.has(x.url) && seen.add(x.url)).slice(0, 8); }
    }
  } catch (e) {
    if (e.name === 'AbortError') am.content += (am.content ? '\n\n' : '') + t('stopped');
    else {
      am.error = true;
      let msg = '⚠ ' + (e.message === 'Failed to fetch' ? 'Network/CORS error (Failed to fetch)' : e.message);
      if (/Failed to fetch|NetworkError|Load failed/i.test(e.message) && !IS_NATIVE) msg += '\n\n' + t('corsHint');
      const pn = k.label || PROVIDERS[k.provider].name, site = k.provider === 'custom' ? '' : PROVIDERS[k.provider].site || '';
      if (/HTTP (529|503)|overload|capacity/i.test(e.message)) msg = '⚠ ' + t('busy', pn);
      else if (/HTTP (401|403)/.test(e.message)) msg += '\n\n' + t('badKey', pn);
      else if (/HTTP 402|insufficient|balance|credit|quota|allowance/i.test(e.message)) msg += '\n\n' + t('lowBalance', pn, site);
      am.content = (am.content ? am.content + '\n\n' : '') + msg;
    }
  } finally {
    if (raf) cancelAnimationFrame(raf);
    controller = null; setSending(false);
    if (am.error) { if (/HTTP (400|402|403|404|422)/.test(am.content)) setHealth(k.id, c.model, 'bad'); else if (/HTTP (529|503)|شلوغ|busy/.test(am.content)) setHealth(k.id, c.model, 'busy'); }
    else if (am.content || am.media?.length) setHealth(k.id, c.model, 'ok');
    if (am.usage) {
      const u = usage[k.id] || (usage[k.id] = { prompt: 0, completion: 0, requests: 0 });
      u.prompt += am.usage.prompt_tokens || 0; u.completion += am.usage.completion_tokens || 0; u.requests++;
      save(LS.usage, usage);
    }
    c.updated = Date.now(); persistChats();
    const keep = box.scrollTop, fresh = msgEl(am); fresh.style.minHeight = node.style.minHeight;
    node.replaceWith(fresh); box.scrollTop = keep;
    if (am.error && !/HTTP (529|503)|شلوغ|busy/i.test(am.content)) {
      const n = document.createElement('div'); n.className = 'diag'; fresh.append(n); diagnose(k, c.model, n);
    }
  }
}

function syncThinkBtn() {
  const c = curChat(), k = c && keyById(c.keyId);
  const b = $('#btnThink'); b.classList.toggle('hidden', !(k && PROVIDERS[k.provider].thinking));
  b.classList.toggle('on', !!settings.thinking);
}
function setSending(on) {
  $('#btnSend').classList.toggle('busy', on);
  const b = $('#btnSend'); b.innerHTML = ic(on ? 'stop' : 'send'); b.classList.toggle('stop', on);
}

// ---------- Views ----------
const VIEWS = ['chat', 'settings', 'keys', 'about', 'help'];
let currentView = 'chat';
function setView(name) {
  currentView = name;
  VIEWS.forEach(v => $('#' + v + 'View').classList.toggle('hidden', v !== name));
  if (name === 'settings') { $('#selLang').value = settings.lang; $('#selTheme').value = settings.theme; $('#inpSystem').value = settings.system; $('#inpMaxTok').value = settings.maxTokens; $('#chkWeb').checked = settings.webSearch !== false; $('#chkMaxTok').checked = !!settings.limitTok; $('#maxTokWrap').classList.toggle('hidden', !settings.limitTok); $('#chkMem').checked = settings.memory !== false; renderMemory(); }
  if (name === 'keys') { renderKeys(); resetKeyForm(); }
  if (name === 'about') renderAbout();
  if (name === 'help') renderHelp();
  if (name === 'chat') renderAll();
}
function go(name) { closeDrawer(); if (name !== 'chat') { history.pushState({ v: name }, ''); } setView(name); }
const isWide = () => matchMedia('(min-width: 900px)').matches;
function toggleMenu() {
  if (isWide()) { settings.sideClosed = !settings.sideClosed; persistSettings(); document.body.classList.toggle('side-closed', !!settings.sideClosed); }
  else openDrawer();
}
function openDrawer() { $('#drawer').classList.add('open'); $('#scrim').classList.remove('hidden'); }
function closeDrawer() {
  if (isWide()) return; $('#drawer').classList.remove('open'); $('#scrim').classList.add('hidden'); }

const HELP = {
  fa: [
    ['شروع', 'از منو ← «کلیدهای API» یک کلید اضافه کن (مثلاً Token Harbor یا Runcrate). کلید فقط روی همین گوشی می‌ماند.'],
    ['انتخاب مدل', 'روی نام مدل بالای صفحه بزن. «فعال» مدل‌هایی است که واقعاً جواب می‌دهند، «همه» کل فهرست و «علاقه‌مندی» مدل‌های ستاره‌دار. دکمه‌ی چرخشی دوباره همه را تست می‌کند.'],
    ['گفتگو', 'بنویس و دکمه‌ی آبی را بزن؛ موقع جواب‌دادن همان دکمه «توقف» است. با + عکس، PDF یا فایل متنی پیوست کن. روی عکس بزن تا بزرگ شود؛ با دو انگشت زوم کن.'],
    ['چت موقت', 'دکمه‌ی حباب نقطه‌چین بالای صفحه: گفتگو ذخیره نمی‌شود و در تاریخچه نمی‌آید.'],
    ['تاریخچه', 'از منوی سه‌خط گفتگوهای قبلی را باز یا پاک کن. «گفتگوی جدید» صفحه‌ی خالی باز می‌کند.'],
    ['تنظیمات', 'زبان، پوسته، پس‌زمینه‌ی گفتگو، حداکثر طول پاسخ و پیام سیستمی.'],
    ['خطا', 'اگر خطا بیاید، برنامه خودش کلید و مدل‌ها را بررسی می‌کند و می‌گوید کدام کار می‌کنند.'],
    ['بروزرسانی', 'از منو ← «بروزرسانی». برنامه خودش هم نسخه‌ی تازه را می‌گیرد.'],
  ],
  en: [
    ['Start', 'Menu → API keys → add a key (e.g. Token Harbor or Runcrate). Keys stay on this device.'],
    ['Models', 'Tap the model name at the top. “Active” = models that really answer, “All” = full list, “Favourites” = starred. The circular button re-tests them.'],
    ['Chat', 'Type and tap the blue button; while answering it becomes Stop. Use + to attach images, PDFs or text files. Tap an image to view it; pinch to zoom.'],
    ['Temporary chat', 'The dashed bubble at the top: the chat is not saved and not shown in history.'],
    ['History', 'Open or delete earlier chats from the menu. “New chat” starts fresh.'],
    ['Settings', 'Language, theme, chat background, max reply length and system prompt.'],
    ['Errors', 'On an error the app checks the key and models by itself and tells you what works.'],
    ['Updates', 'Menu → Check for updates. The app also updates itself.'],
  ],
};
function renderHelp() {
  const b = $('#helpBody'); b.innerHTML = '';
  (HELP[settings.lang] || HELP.en).forEach(([h, p]) => { const d = document.createElement('div'); d.className = 'help-item'; d.innerHTML = '<h4></h4><p></p>'; d.firstChild.textContent = h; d.lastChild.textContent = p; b.append(d); });
  const v = document.createElement('p'); v.className = 'muted small center'; v.textContent = t('verLine', VERSION); b.append(v);
}

const UPDATE_URL = 'https://arkateb.github.io/minimal-chat/version.json';
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
// a new version was installed in the background: ask before reloading
let updAsked = false;
async function offerUpdate() {
  if (updAsked) return; updAsked = true;
  let v = '';
  try { v = (await (await fetch(UPDATE_URL + '?t=' + Date.now(), { cache: 'no-store' })).json()).version; } catch {}
  if (v && !newer(v, VERSION)) { updAsked = false; return; }
  if (/Electron/.test(navigator.userAgent)) { toast(t('updating', v || '')); setTimeout(() => location.reload(), 1500); return; }
  if (await ask(t('updAvail', v || '?'), { ok: t('updNow') })) location.reload();
}
async function checkUpdate() {
  closeDrawer();
  try {
    const j = await (await fetch(UPDATE_URL + '?t=' + Date.now(), { cache: 'no-store' })).json();
    if (!newer(j.version, VERSION)) return toast(t('upToDate', VERSION));
    toast(t('updating', j.version));
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) { await reg.update().catch(() => {}); }
    if (location.hostname === 'arkateb.github.io') {
      // drop the cached shell so the next load fetches every file fresh
      const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k)));
      setTimeout(() => location.reload(), 600);
    } else toast(t('updating', j.version) + ' github.com/arkateb/minimal-chat/releases');
  } catch { toast(t('updFail')); }
}

function renderAbout() {
  const bytes = Object.values(LS).reduce((n, k) => n + (localStorage.getItem(k) || '').length * 2, 0);
  const rows = [
    [t('version'), VERSION],
    [t('build'), BUILD_DATE],
    [t('providers'), Object.values(PROVIDERS).map(p => p.name.replace(/ \(.*\)/, '')).join(settings.lang === 'fa' ? '، ' : ', ')],
    [t('keysCount'), settings.keys.length],
    [t('chatsCount'), chats.length],
    [t('storage'), (bytes / 1024).toFixed(1) + ' KB'],
    [t('platform'), window.Capacitor ? 'Android (APK)' : (matchMedia('(display-mode: standalone)').matches ? 'PWA (installed)' : 'Browser')],
    [t('source'), '<a href="https://github.com/arkateb/minimal-chat" target="_blank" rel="noopener">github.com/arkateb/minimal-chat</a>'],
  ];
  $('#aboutTable').innerHTML = rows.map(([a, b]) => `<tr><td class="muted">${a}</td><td dir="auto">${b}</td></tr>`).join('');
}

// Keep the whole UI inside the visible area when the phone keyboard opens (no page scroll / pan)
function fitKeyboard() {
  // The app box always matches the visible area: keyboard open → composer sits right above it, header stays on top.
  const root = document.documentElement, vv = window.visualViewport;
  let raf = 0;
  const fit = () => {
    raf = 0;
    const h = vv ? vv.height : window.innerHeight, top = vv ? vv.offsetTop : 0;
    root.style.setProperty('--app-h', Math.round(h) + 'px');
    root.style.setProperty('--app-top', Math.round(top) + 'px');
    if (document.activeElement === $('#input')) { const m = $('#messages'); m.scrollTop = m.scrollHeight; }
  };
  const later = () => { if (!raf) raf = requestAnimationFrame(fit); };
  vv?.addEventListener('resize', later); vv?.addEventListener('scroll', later);
  window.addEventListener('resize', later);
  window.addEventListener('orientationchange', () => setTimeout(fit, 300));
  window.addEventListener('scroll', () => { if (window.scrollY) window.scrollTo(0, 0); });
  $('#input').addEventListener('focus', () => { setTimeout(fit, 60); setTimeout(fit, 350); });
  fit();
}

function autosize() { const el = $('#input'); el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, window.innerHeight * 0.4) + 'px'; sendIdle(); }
function sendIdle() { const b = $('#btnSend'); if (b) b.classList.toggle('idle', !controller && !$('#input').value.trim() && !pending.length); }
setInterval(() => { try { sendIdle(); } catch {} }, 400);

function applyBg() {
  const v = $('#chatView'); ['plain', 'white', 'gray', 'pattern', 'stars'].forEach(x => v.classList.toggle('bg-' + x, settings.chatBg === x));
  document.querySelectorAll('#bgPick .sw').forEach(b => b.classList.toggle('on', b.dataset.bg === settings.chatBg));
}

// ---------- Text size ----------
const FS_STEPS = [0.85, 0.92, 1, 1.1, 1.2, 1.32, 1.45];
function applyFont() {
  const v = FS_STEPS.includes(settings.fontScale) ? settings.fontScale : 1;
  document.documentElement.style.setProperty('--fs', v);
  const el = $('#fsVal'); if (el) el.textContent = Math.round(v * 100) + '%';
  const d = $('#fsDown'), u = $('#fsUp'); if (d) d.disabled = v === FS_STEPS[0]; if (u) u.disabled = v === FS_STEPS[FS_STEPS.length - 1];
}
function stepFont(dir) {
  let i = FS_STEPS.indexOf(settings.fontScale); if (i < 0) i = 2;
  i = Math.min(FS_STEPS.length - 1, Math.max(0, i + dir)); settings.fontScale = FS_STEPS[i]; persistSettings(); applyFont();
}

// ---------- Cut / copy / paste menu (right-click in the Windows app, long-press on phones) ----------
const IS_ELECTRON = /Electron/.test(navigator.userAgent);
const FIELD_SEL = 'textarea,input:not([type]),input[type=text],input[type=search],input[type=url],input[type=email],input[type=number],input[type=password]';
function hideCtx() { $('#ctxMenu')?.remove(); }
function showCtx(x, y, field, bub) {
  hideCtx();
  const m = document.createElement('div'); m.id = 'ctxMenu'; m.className = 'ctx-menu';
  const add = (label, fn, on = true) => { const b = document.createElement('button'); b.textContent = label; b.disabled = !on; b.addEventListener('pointerdown', e => e.preventDefault()); b.onclick = () => { hideCtx(); fn(); }; m.append(b); };
  const fire = f => f.dispatchEvent(new Event('input', { bubbles: true }));
  if (field) {
    const s = field.selectionStart ?? 0, e = field.selectionEnd ?? 0, has = e > s && field.type !== 'password';
    const sel = has ? field.value.slice(s, e) : '';
    add(t('cut'), () => { copyText(sel); field.focus(); field.setRangeText('', s, e, 'end'); fire(field); }, has && !field.readOnly);
    add(t('copy'), () => copyText(sel).then(() => toast(t('copied'))), has);
    add(t('paste'), async () => {
      field.focus();
      let txt = null; try { txt = await navigator.clipboard.readText(); } catch {}
      if (txt == null) { try { if (document.execCommand('paste')) return; } catch {} return toast(t('pasteFail')); }
      field.setRangeText(txt, s, e, 'end'); fire(field);
    }, !field.readOnly);
    add(t('selectAll'), () => { field.focus(); field.select(); }, !!field.value);
  } else {
    const selTxt = getSelection().toString();
    add(t('copy'), () => copyText((selTxt || bub?.innerText || '').trim()).then(() => toast(t('copied'))));
    if (bub) add(t('selectAll'), () => { const r = document.createRange(); r.selectNodeContents(bub); const g = getSelection(); g.removeAllRanges(); g.addRange(r); });
  }
  document.body.append(m);
  const w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.max(8, Math.min(x, innerWidth - w - 8)) + 'px';
  m.style.top = Math.max(8, Math.min(y - (matchMedia('(pointer:coarse)').matches ? h + 12 : 0), innerHeight - h - 8)) + 'px';
}
function wireCtxMenu() {
  const touch = matchMedia('(pointer:coarse)').matches;
  if (IS_ELECTRON && window.mcDesktop) return;      // newer Windows app shows its own native menu
  if (!IS_ELECTRON && !touch) return;               // normal desktop browsers already have one
  document.addEventListener('contextmenu', e => {
    if (e.target.closest('a,img,video,audio,.ctx-menu')) return;
    const field = e.target.closest(FIELD_SEL), bub = e.target.closest('.bubble');
    if (!field && !bub && !getSelection().toString()) return;
    e.preventDefault(); showCtx(e.clientX, e.clientY, field, bub);
  });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.ctx-menu')) hideCtx(); }, true);
  window.addEventListener('resize', hideCtx); document.addEventListener('scroll', hideCtx, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hideCtx(); });
}

// ---------- Wire up ----------
function init() {
  renderProviderSelect();
  document.body.classList.toggle('side-closed', !!settings.sideClosed);
  $('#btnMenu').onclick = toggleMenu; $('#scrim').onclick = closeDrawer;
  $('#btnNew2').onclick = newChat;
  $('#btnThemeQuick').onclick = () => { settings.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; persistSettings(); applyTheme(); const st = $('#selTheme'); if (st) st.value = settings.theme; };
  $('#btnTemp').onclick = toggleTemp; $('#btnUpdate').onclick = checkUpdate;
  viewer.wire();
  document.querySelectorAll('.menu-item[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  document.querySelectorAll('.back').forEach(b => b.onclick = () => history.back());
  window.addEventListener('popstate', () => { if (viewer.open) return viewer.hide(true); if (!$('#dlg').classList.contains('hidden')) return $('#dlgNo').click(); if (currentView !== 'chat') setView('chat'); });
  $('#btnModel').onclick = openModelSheet;
  $('#modelSheet').onclick = e => { if (e.target.id === 'modelSheet') closeModelSheet(); };
  $('#modelSearch').addEventListener('input', renderModelList);
  $('#btnCloseSheet').onclick = closeModelSheet;
  $('#btnRefreshModels').onclick = () => { const k = keyById(sheetKeyId); if (k) fetchModels(k, true); };
  $('#chkThinking').onchange = e => { settings.thinking = e.target.checked; persistSettings(); syncThinkBtn(); };
  $('#btnThink').onclick = () => { settings.thinking = !settings.thinking; persistSettings(); syncThinkBtn(); toast(t('thinking') + ': ' + (settings.thinking ? '✓' : '✕')); };
  document.querySelectorAll('#bgPick .sw').forEach(b => b.onclick = () => { settings.chatBg = b.dataset.bg; persistSettings(); applyBg(); });
  $('#btnSend').onclick = () => send();
  $('#input').addEventListener('input', autosize);
  $('#input').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && !matchMedia('(pointer:coarse)').matches) { e.preventDefault(); if (!controller) send(); }
  });
  $('#selLang').onchange = e => { settings.lang = e.target.value; persistSettings(); applyLang(); };
  $('#selTheme').onchange = e => { settings.theme = e.target.value; persistSettings(); applyTheme(); };
  $('#inpSystem').onchange = e => { settings.system = e.target.value; persistSettings(); };
  $('#chkWeb').onchange = e => { settings.webSearch = e.target.checked; persistSettings(); };
  $('#chkMaxTok').onchange = e => { settings.limitTok = e.target.checked; $('#maxTokWrap').classList.toggle('hidden', !settings.limitTok); persistSettings(); };
  $('#chkMem').onchange = e => { settings.memory = e.target.checked; persistSettings(); };
  const addMem = () => { const v = $('#inpMem').value.trim(); if (!v) return; memory.push({ id: Date.now().toString(36), text: v.slice(0, 300), t: Date.now() }); saveMemory(); $('#inpMem').value = ''; renderMemory(); };
  $('#btnMemAdd').onclick = addMem; $('#inpMem').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addMem(); } };
  $('#inpMaxTok').onchange = e => { settings.maxTokens = Math.max(1, parseInt(e.target.value) || 2048); persistSettings(); };
  $('#selProvider').onchange = syncBaseRow;
  $('#btnAddKey').onclick = saveKey;
  $('#btnCancelEdit').onclick = resetKeyForm;
  $('#btnShowAdd').onclick = () => { resetKeyForm(); showKeyForm(true); $('#selProvider').value = 'tokenharbor'; syncBaseRow(); };
  $('#btnExport').onclick = () => {
    const blob = new Blob([JSON.stringify(chats, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'chats-' + new Date().toISOString().slice(0, 10) + '.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $('#btnWipe').onclick = async () => {
    if (!await ask(t('confirmWipe'), { danger: true })) return;
    Object.values(LS).forEach(k => localStorage.removeItem(k)); idb.clear().catch(() => {}).finally(() => location.reload());
  };

  document.querySelectorAll('[data-ic]').forEach(e => { e.innerHTML = ic(e.dataset.ic); });
  setSending(false);
  // every launch starts on a fresh chat; earlier chats stay in history
  chats = chats.filter(c => c.messages.length && !c.temp); persistChats();
  settings.currentChatId = null; ensureChat();
  $('#btnAttach').onclick = () => $('#fileInput').click();
  $('#fileInput').onchange = e => { addFiles([...e.target.files]); e.target.value = ''; };
  applyTheme(); applyLang(); applyBg(); applyFont(); wireCtxMenu();
  $('#fsDown').onclick = () => stepFont(-1); $('#fsUp').onclick = () => stepFont(1);
  fitKeyboard();
  setTimeout(bootTest, 1500);

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) offerUpdate(); });
    navigator.serviceWorker.register('sw.js').then(reg => {
      const poll = () => reg.update().catch(() => {});
      setInterval(poll, 30 * 60 * 1000);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') poll(); });
    }).catch(() => {});
  }
}
document.addEventListener('DOMContentLoaded', init);
