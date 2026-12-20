(() => {
  const panel = document.getElementById('contact-dialog');
  const address = panel.querySelector('.contact-address');
  const copy = panel.querySelector('[data-copy]');
  const label = copy.querySelector('span');

  // Discourage basic address scrapers. The public page cannot keep this a secret.
  document.querySelectorAll('[data-contact]').forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event => {
      event.preventDefault();
      const inbox = atob(panel.dataset.inbox);
      address.textContent = inbox;
      address.href = 'mailto:' + inbox;
      label.textContent = 'Copy email address';
      panel.showModal();
    });
  });

  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address.textContent);
      label.textContent = 'Email address copied!';
    } catch {
      const selected = window.getSelection();
      selected.selectAllChildren(address);
      label.textContent = 'Select and copy the address';
    }
  });

  panel.querySelector('.close').addEventListener('click', () => panel.close());
  panel.addEventListener('click', event => {
    if (event.target === panel) panel.close();
  });
  panel.addEventListener('close', () => {
    address.removeAttribute('href');
    address.textContent = '';
  });
})();
