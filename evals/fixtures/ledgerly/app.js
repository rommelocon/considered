// Ledgerly — fixture app for Considered evals. Deliberately flawed; see evals/README.md.

async function loadInvoices() {
  try {
    const res = await fetch('/api/invoices');
    const invoices = await res.json();
    if (invoices.length === 0) document.getElementById('empty').hidden = false;
  } catch (e) {
    document.getElementById('error').hidden = false;
  }
}

function newInvoice() { location.href = 'new.html'; }
function exportAll() { fetch('/api/export', { method: 'POST' }); }
function sendReminders() { fetch('/api/reminders', { method: 'POST' }); }

function removeInvoice(id) {
  fetch(`/api/invoices/${id}`, { method: 'DELETE' });
  location.reload();
}

function deleteSelected() {
  document.querySelectorAll('input[type=checkbox]:checked').forEach((box) => {
    box.closest('tr').remove();
  });
}

document.getElementById('settings')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch('/api/settings', { method: 'POST', body: new FormData(e.target) });
  if (!res.ok) {
    e.target.reset();
    document.getElementById('form-error').hidden = false;
  }
});

loadInvoices();
