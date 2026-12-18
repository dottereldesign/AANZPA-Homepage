(() => {
  const form = document.querySelector('#contact form');
  const recipient = document.querySelector('#contact a[href^="mailto:"]').href;
  for (const field of form.querySelectorAll('[required]')) {
    field.addEventListener('input', () => {
      field.setCustomValidity(field.value && !field.value.trim() ? 'Please enter a value.' : '');
    });
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const {first, last, email, question} = form.elements;
    const body = question.value.trim() + '\r\n\r\n' + first.value.trim() + ' ' +
      last.value.trim() + '\r\n' + email.value.trim();
    location.href = recipient + '?subject=AANZPA%20enquiry&body=' + encodeURIComponent(body);
  });
  form.querySelector('[type="submit"]').disabled = false;
})();
