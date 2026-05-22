const crypto = require('crypto');

function dispatchWebhook(db, repoId, event, payload) {
  try {
    const hooks = db.all('SELECT * FROM webhooks WHERE repo_id = ? AND is_active = 1 AND (events LIKE ? OR events = \'*\')', repoId, `%${event}%`);
    for (const hook of hooks) {
      const body = JSON.stringify({ event, payload, delivered_at: new Date().toISOString() });
      const signature = hook.secret ? crypto.createHmac('sha256', hook.secret).update(body).digest('hex') : '';
      fetch(hook.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-PakHub-Event': event, 'X-PakHub-Signature': signature },
        body,
      }).catch(() => {});
    }
  } catch {}
}

module.exports = { dispatchWebhook };
