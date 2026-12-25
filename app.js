'use strict';

const byId = id => document.getElementById(id);
const releases = 'https://github.com/Hoangbui000/gspend-updates/releases/download/';

async function loadRelease() {
  const response = await fetch('./versions.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Catalog unavailable');
  const catalog = await response.json();
  const latest = [catalog].flat()
    .filter(item => item && ['android', 'both'].includes(item.releaseTarget ?? 'android')
      && Number.isInteger(item.buildNumber) && item.buildNumber > 0)
    .sort((a, b) => b.buildNumber - a.buildNumber)[0];

  if (!latest || !/^\d+\.\d+\.\d+$/.test(latest.version)
    || latest.downloadUrl !== releases + 'v' + latest.version + '/GSpend-v' + latest.version + '.apk') {
    throw new Error('Invalid Android release');
  }

  byId('version').textContent = 'v' + latest.version;
  byId('build').textContent = 'Bản dựng ' + latest.buildNumber;
  byId('build').hidden = false;
  if (latest.apkSizeBytes > 0) {
    byId('size').textContent = (latest.apkSizeBytes / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' MB';
    byId('size').hidden = false;
  }

  byId('download').href = latest.downloadUrl;
  byId('download').querySelector('span').textContent = 'Tải APK Android';
  const date = latest.releaseDate?.split('-').reverse().join('/');
  byId('date').textContent = 'Phiên bản ' + latest.version + (date ? ' · ' + date : '');
  for (const note of [latest.releaseNotes].flat().filter(Boolean)) {
    const li = document.createElement('li');
    li.textContent = note;
    byId('notes').append(li);
  }
}

loadRelease().catch(() => {
  byId('date').textContent = 'Chưa đọc được thông tin bản mới. Bạn vẫn có thể tải APK trên GitHub.';
});

const copy = byId('copy');
copy.hidden = false;
copy.setAttribute('aria-live', 'polite');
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
