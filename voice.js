// Speech to text with the browser's own recogniser (needs internet and microphone permission).
const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
export const supported = !!Speech;
let active = null;
export function listen(heard, status) {
  if (!Speech) return status('Voice is not supported in this browser.');
  active?.abort();
  const r = active = new Speech();
  r.lang = 'en-IN'; r.interimResults = false; r.maxAlternatives = 1;
  let got = false;
  r.onresult = e => { got = true; heard(e.results[0][0].transcript.trim()); };
  r.onerror = e => { got = true; status(e.error === 'not-allowed' ? 'Microphone is blocked. Exit and tap “Allow voice”.' : `Voice error: ${e.error}`); };
  r.onend = () => { if (!got) status('I did not hear anything.'); };
  try { r.start(); status('Listening…'); } catch (err) { status(`Voice could not start: ${err.message}`); }
}

// "search youtube for lofi", "open maps", "big screen" ... → [action, app, words]
const NAMES = { youtube: 'youtube', 'you tube': 'youtube', wikipedia: 'wiki', wiki: 'wiki', maps: 'maps', map: 'maps', weather: 'weather', radio: 'radio', photos: 'photos', paint: 'paint', notes: 'notes', calculator: 'calc', clock: 'clock', 'air draw': 'air', drawing: 'air', draw: 'air' };
const APP = Object.keys(NAMES).join('|');
export function parse(text) {
  const t = text.toLowerCase().replace(/[.!?]+$/, '').trim();
  let m;
  if ((m = t.match(/^search (youtube|you tube|wikipedia|wiki|maps?|weather|radio) (?:for )?(.+)/))) return ['search', NAMES[m[1]], m[2]];
  if ((m = t.match(/^(?:search|find|play) (.+?) (?:on|in) (youtube|you tube|wikipedia|wiki|maps?|weather|radio)$/))) return ['search', NAMES[m[2]], m[1]];
  if (/^(clear|erase)( the| my)? drawing/.test(t)) return ['clear'];
  if (/^undo/.test(t)) return ['undo'];
  if (/^close (all|everything)/.test(t)) return ['closeall'];
  if ((m = t.match(new RegExp(`^close (?:the )?(${APP})$`)))) return ['close', NAMES[m[1]]];
  if ((m = t.match(new RegExp(`^(?:open |show |start )?(?:the )?(${APP})$`)))) return ['open', NAMES[m[1]]];
  if (/big screen|cinema|theat(re|er)/.test(t)) return ['big'];
  if (/bring|come here/.test(t)) return ['bring'];
  if (/bright/.test(t)) return ['brighter'];
  if (/dark|dim/.test(t)) return ['dimmer'];
  if (/^(pause|stop)/.test(t)) return ['pause'];
  if (/^(play|resume)$/.test(t)) return ['play'];
  if ((m = t.match(/^play (.+)/))) return ['search', 'youtube', m[1]];
  return ['unknown', null, t];
}
