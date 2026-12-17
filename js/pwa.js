// PWA：註冊 Service Worker、安裝按鈕、離線提示
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const introBtn = document.querySelector('#install');
let prompt = null, ready = false;
const panels = new Set();
const refresh = () => {
  introBtn.hidden = !prompt || installed();
  panels.forEach(p => p.isConnected ? paint(p) : panels.delete(p));
};

if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').catch(err => console.warn('離線功能未啟用：', err));
  navigator.serviceWorker.ready.then(() => { ready = true; refresh(); });
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; refresh(); });
addEventListener('appinstalled', () => { prompt = null; refresh(); });

async function install() {
  const p = prompt; if (!p) return;
  prompt = null; p.prompt(); await p.userChoice; refresh();
}
introBtn.onclick = install;

function paint(p) {
  const how = installed() ? '已安裝在這台裝置。'
    : prompt ? ''
    : iOS ? '用 Safari 開啟本頁，點「分享」，再選「加入主畫面」。'
    : '在瀏覽器選單中選「安裝應用程式」或「加到主畫面」。';
  p.replaceChildren();
  if (prompt && !installed()) { const b = document.createElement('button'); b.className = 'b p'; b.textContent = '安裝到這台裝置'; b.onclick = install; p.append(b); }
  const t = document.createElement('p'); t.className = 'mute';
  t.textContent = how + (ready ? '教材已存到裝置，沒有網路也能開啟。' : '教材尚未存到裝置，離線時無法開啟。');
  p.append(t);
}
/** 「場景與設定」裡的安裝區塊 */
export function installPanel() {
  const p = document.createElement('div'); panels.add(p); paint(p); return p;
}
