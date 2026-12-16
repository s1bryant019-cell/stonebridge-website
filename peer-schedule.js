// Remove one-time notices after the meeting day in Central time.
for (const notice of document.querySelectorAll('[data-peer-until]')) {
  if (Date.now() >= Date.parse(notice.dataset.peerUntil)) notice.remove();
}
