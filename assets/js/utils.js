/* utils.js - tiny DOM helpers shared by the site and the admin panel */

/**
 * el('a', {href: url, class: 'btn'}, 'Click me')
 * Builds DOM nodes with createElement + text nodes, so text from the
 * database can NEVER be interpreted as HTML (this prevents XSS).
 * Avoid element.innerHTML = userData.
 */
function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
        if (value === null || value === undefined || value === false) continue;
        if (key === 'class') node.className = value;
        else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2), value);
        else node.setAttribute(key, value === true ? '' : value);
    }
    for (const child of children.flat()) {
        if (child === null || child === undefined || child === false) continue;
        node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
}

/** Small message at the bottom of the screen. type: '' | 'success' | 'error' */
let toastTimer;
function showToast(message, type = '') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}

/** Writes validation errors from the API next to each field ({field: 'message'}). */
function showFieldErrors(form, errors = {}) {
    form.querySelectorAll('[data-error-for]').forEach((span) => {
        span.textContent = errors[span.dataset.errorFor] || '';
    });
}
