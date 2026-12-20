const $ = id => document.getElementById(id);
const desktopBridge = window.desktop;
let socket = null, overlay = false, manualClose = false, reconnectTimer, reconnectAttempts = 0;
const channel = $('channel'), messages = $('messages');
channel.value = localStorage.getItem('channel') || '';
$('opacity').value = localStorage.getItem('opacity') || '80';
$('font-size').value = localStorage.getItem('fontSize') || '14';
function updateAppearance() {
  const opacity = $('opacity').value, size = $('font-size').value;
  $('opacity-value').textContent = opacity + '%'; $('font-value').textContent = size + ' px';
  $('chat-card').style.setProperty('--chat-alpha', opacity / 100); $('chat-card').style.setProperty('--chat-font', size + 'px');
  localStorage.setItem('opacity', opacity); localStorage.setItem('fontSize', size);
}
$('opacity').addEventListener('input', updateAppearance); $('font-size').addEventListener('input', updateAppearance); updateAppearance();
function status(text, type = '') { $('connection').className = 'connection ' + type; $('connection').innerHTML = '<span></span> ' + text; $('chat-status').textContent = text.toUpperCase(); }
function addMessage(name, text, color) {
  const welcome = messages.querySelector('.welcome'); if (welcome) welcome.remove();
  const row = document.createElement('div'); row.className = 'message';
  const author = document.createElement('strong'); author.textContent = name + ':'; author.style.color = /^#[0-9a-f]{6}$/i.test(color || '') ? color : '#bba1ff';
  row.append(author, document.createTextNode(' ' + text)); messages.appendChild(row);
  while (messages.children.length > 150) messages.firstChild.remove(); messages.scrollTop = messages.scrollHeight;
}
function connect() {
  const name = channel.value.trim().replace(/^https?:\/\/(www\.)?twitch\.tv\//i, '').replace(/^#/, '').replace(/\/$/, '').toLowerCase();
  if (!/^[a-z0-9_]{1,25}$/.test(name)) { status('Проверь название канала', 'error'); return; }
  clearTimeout(reconnectTimer); manualClose = true; if (socket) socket.close(); manualClose = false;
  channel.value = name; localStorage.setItem('channel', name); $('chat-channel').textContent = 'twitch.tv/' + name; status('Подключение…');
  const ws = new WebSocket('wss://irc-ws.chat.twitch.tv:443'); socket = ws;
  ws.onopen = () => { ws.send('CAP REQ :twitch.tv/tags twitch.tv/commands'); ws.send('PASS SCHMOOPIIE'); ws.send('NICK justinfan' + Math.floor(10000 + Math.random() * 89999)); ws.send('JOIN #' + name); };
  ws.onmessage = event => { for (const line of event.data.split('\r\n')) { if (!line) continue; if (line.startsWith('PING')) { ws.send('PONG' + line.slice(4)); continue; } if (/ 001 /.test(line)) { reconnectAttempts = 0; status('Подключено', 'connected'); $('connect').querySelector('span').textContent = 'Переподключить чат'; } const match = line.match(/^(?:@([^ ]+) )?:([^! ]+)![^ ]+ PRIVMSG #[^ ]+ :(.+)$/); if (match) { const tags = Object.fromEntries((match[1] || '').split(';').map(t => { const i = t.indexOf('='); return [t.slice(0, i), t.slice(i + 1)]; })); addMessage((tags['display-name'] || match[2]).replace(/\\s/g, ' '), match[3], tags.color); } } };
  ws.onerror = () => { if (socket === ws) status('Ошибка подключения', 'error'); };
  ws.onclose = () => { if (socket !== ws || manualClose) return; status('Соединение потеряно. Переподключение…', 'error'); reconnectTimer = setTimeout(connect, Math.min(30000, 2000 * 2 ** reconnectAttempts++)); };
}
$('connect').addEventListener('click', connect); channel.addEventListener('keydown', e => { if (e.key === 'Enter') connect(); });
function setOverlay(value) { overlay = value; document.body.style.background = value ? 'transparent' : '#101014'; $('app').classList.toggle('overlay', value); if (desktopBridge) { desktopBridge.clickThrough(false); desktopBridge.overlay(value); } }
$('launch').addEventListener('click', () => { if (!desktopBridge) { alert('Оверлей доступен в настольном приложении. Запустите Chatlayer через Electron.'); return; } setOverlay(true); });
$('overlay-close').addEventListener('click', () => setOverlay(false)); $('exit-overlay').addEventListener('click', () => setOverlay(false));
$('lock').addEventListener('click', () => desktopBridge?.clickThrough(true));
$('minimize').addEventListener('click', () => desktopBridge?.action('minimize')); $('close').addEventListener('click', () => desktopBridge?.action('close'));
if (desktopBridge) desktopBridge.onUnlock(() => { desktopBridge.clickThrough(false); });
