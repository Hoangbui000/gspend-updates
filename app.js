'use strict';

const byId = id => document.getElementById(id);
const releases = 'https://github.com/Hoangbui000/gspend-updates/releases/download/';

function renderNotes(list, release) {
  for (const note of [release.releaseNotes].flat().filter(Boolean)) {
    const li = document.createElement('li');
    li.textContent = note;
    list.append(li);
  }
}

function validApk(item) {
  return /^\d+\.\d+\.\d+$/.test(item.version)
    && item.downloadUrl === releases + 'v' + item.version + '/GSpend-v' + item.version + '.apk';
}

async function loadRelease() {
  const response = await fetch('./versions.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Catalog unavailable');
  const catalog = await response.json();
  const [latest, ...previous] = [catalog].flat()
    .filter(item => item && ['android', 'both'].includes(item.releaseTarget ?? 'android')
      && Number.isInteger(item.buildNumber) && item.buildNumber > 0)
    .sort((a, b) => b.buildNumber - a.buildNumber);

  if (!latest || !validApk(latest)) throw new Error('Invalid Android release');

  byId('version').textContent = 'v' + latest.version;
  byId('build').textContent = ' (Build ' + latest.buildNumber + ')';
  byId('build').hidden = false;
  if (latest.apkSizeBytes > 0) {
    byId('size').textContent = (latest.apkSizeBytes / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' MB';
    byId('size').hidden = false;
  }

  byId('download').href = latest.downloadUrl;
  byId('download').querySelector('span').textContent = 'Tải APK Android v' + latest.version;
  if (latest.releaseDate) {
    byId('date').textContent = latest.releaseDate.split('-').reverse().join('/');
    byId('date').hidden = false;
  }
  renderNotes(byId('notes'), latest);
  for (const release of previous.filter(validApk)) {
    const card = byId('release-card').content.cloneNode(true);
    card.querySelector('h3').textContent = 'GSpend v' + release.version;
    card.querySelector('.pill').textContent = 'Build ' + release.buildNumber;
    card.querySelector('a').href = release.downloadUrl;
    renderNotes(card.querySelector('ul'), release);
    byId('versions').append(card);
  }
  if (byId('versions').childElementCount) {
    byId('archive').href = '#history';
    byId('history').hidden = false;
  }
}

loadRelease().catch(() => {
  byId('hint').textContent = 'Chưa đọc được thông tin bản mới. Bạn vẫn có thể tải APK trên GitHub.';
});

const copy = byId('copy');
copy.hidden = false;
let reset;
copy.addEventListener('click', async () => {
  const url = byId('feed').href;
  const text = copy.querySelector('span');
  clearTimeout(reset);
  try {
    await navigator.clipboard.writeText(url);
    byId('manual').hidden = true;
    text.textContent = 'Đã sao chép!';
    reset = setTimeout(() => { text.textContent = 'Sao chép link OTA'; }, 2400);
  } catch {
    text.textContent = 'Sao chép link OTA';
    const field = byId('url');
    byId('manual').hidden = false;
    field.value = url;
    field.focus();
    field.select();
  }
});
