/* contact.js - contact form -> Formspree
 * Set your endpoint in the <form action="..."> attribute in index.html. */
(() => {
    'use strict';
    const form = document.querySelector('#contact-form');
    if (!form) return;

    // Formspree has its own validation, but checking first gives instant feedback
    function validate(v) {
        const errors = {};
        if (!v.name?.trim()) errors.name = 'Name is required.';
        else if (v.name.length > 100) errors.name = 'Name must be 100 characters or fewer.';
        if (!v.email?.trim()) errors.email = 'Email is required.';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errors.email = 'Enter a valid email address.';
        if ((v.subject || '').length > 150) errors.subject = 'Subject must be 150 characters or fewer.';
        if (!v.message?.trim()) errors.message = 'Message is required.';
        else if (v.message.length > 5000) errors.message = 'Message must be 5000 characters or fewer.';
        return errors;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        showFieldErrors(form);

        const payload = Object.fromEntries(new FormData(form));

        // Honeypot: bots fill the hidden field. Pretend it worked, send nothing.
        if (payload.website) {
            form.reset();
            showToast('Thank you! Your message has been sent.', 'success');
            return;
        }
        delete payload.website;

        const errors = validate(payload);
        if (Object.keys(errors).length) {
            showFieldErrors(form, errors);
            showToast('Please fix the highlighted fields.', 'error');
            return;
        }

        if (form.action.includes('YOUR_FORM_ID')) {
            showToast('Contact form is not set up yet (missing Formspree ID).', 'error');
            return;
        }

        const button = document.querySelector('#contact-submit');
        button.disabled = true;
        button.textContent = 'Sending…';

        try {
            const res = await fetch(form.action, {
                method: 'POST',
                headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const json = await res.json().catch(() => ({}));

            if (!res.ok) {
                // Formspree error shape: { errors: [{ field, message }] }
                const fieldErrors = {};
                (json.errors || []).forEach((er) => { if (er.field) fieldErrors[er.field] = er.message; });
                if (Object.keys(fieldErrors).length) showFieldErrors(form, fieldErrors);
                throw new Error((json.errors && json.errors[0]?.message) || `Request failed (${res.status})`);
            }

            form.reset();
            showToast('Thank you! Your message has been sent.', 'success');
        } catch (err) {
            showToast(err instanceof TypeError ? 'Network error. Please try again.' : err.message, 'error');
        } finally {
            button.disabled = false;
            button.textContent = 'Send message';
        }
    });
})();
