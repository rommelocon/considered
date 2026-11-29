function openReminder() {
  document.getElementById('overlay').hidden = false;
}

function closeReminder() {
  document.getElementById('overlay').hidden = true;
}

async function sendReminder() {
  await fetch('/api/invoices/1042/remind', {
    method: 'POST',
    body: JSON.stringify({ message: document.getElementById('message').value }),
  });
  closeReminder();
}
