/* main.js - public portfolio page (static: data comes from /data/*.json) */
(() => {
    'use strict';
    const $ = (sel) => document.querySelector(sel);

    const year = $('#year');
    if (year) year.textContent = new Date().getFullYear();

    /* ---------- Theme + mobile menu ---------- */
    $('#theme-toggle').addEventListener('click', () => {
        const root = document.documentElement;
        const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
        root.dataset.theme = next;
        try { localStorage.setItem('theme', next); } catch { /* private mode */ }
    });

    const nav = $('#nav');
    const navToggle = $('#nav-toggle');
    navToggle.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', (e) => { if (e.target.tagName === 'A') nav.classList.remove('open'); });

    async function loadJson(path) {
        const res = await fetch(path, { headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return res.json();
    }

    /* ---------- Skills (data/skills.json) ---------- */
    async function loadSkills() {
        const box = $('#skills-list');
        try {
            const data = await loadJson('data/skills.json');
            if (!data.length) { box.replaceChildren(el('p', { class: 'muted' }, 'No skills added yet.')); return; }

            // same order the PHP API used: category A-Z, then level high-to-low
            data.sort((a, b) => a.category.localeCompare(b.category) || b.level - a.level);

            const groups = {};
            data.forEach((s) => (groups[s.category || 'General'] ||= []).push(s));

            const fills = [];
            const groupNodes = Object.entries(groups).map(([category, items]) =>
                el('div', { class: 'skill-group' },
                    el('h3', {}, category),
                    items.map((s) => {
                        const fill = el('span', { class: 'bar-fill' });
                        fills.push([fill, Number(s.level)]);
                        return el('div', { class: 'skill' },
                            el('div', { class: 'skill-top' }, el('span', {}, s.name), el('span', {}, `${Number(s.level)}%`)),
                            el('div', { class: 'bar' }, fill));
                    })));
            box.replaceChildren(...groupNodes);
            requestAnimationFrame(() => fills.forEach(([f, level]) => (f.style.width = `${level}%`)));
        } catch (err) {
            box.replaceChildren(el('p', { class: 'error' }, `Could not load skills: ${err.message}`));
        }
    }

    /* ---------- Projects (data/projects.json) ---------- */
    // Only allow http(s) links (blocks javascript: URLs)
    const safeUrl = (u) => (/^https?:\/\//i.test(u || '') ? u : '');

    function projectCard(p) {
        const tags = (p.tech_stack || '').split(',').map((t) => t.trim()).filter(Boolean);
        const link = (href, text) => safeUrl(href) && el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, text);
        const img = safeUrl(p.image_url) || (p.image_url && !/^[a-z]+:/i.test(p.image_url) ? p.image_url : '');

        return el('article', { class: 'card project' },
            img && el('img', { class: 'project-img', src: img, alt: `${p.title} screenshot`, loading: 'lazy' }),
            el('div', { class: 'project-body' },
                p.is_featured && el('span', { class: 'badge' }, 'Featured'),
                el('h3', {}, p.title),
                el('p', {}, p.description),
                tags.length > 0 && el('div', { class: 'tags' }, tags.map((t) => el('span', { class: 'tag' }, t))),
                el('div', { class: 'links' }, link(p.project_url, 'Live ↗'), link(p.github_url, 'Code ↗'))));
    }

    async function loadProjects() {
        const box = $('#projects-list');
        try {
            const data = await loadJson('data/projects.json'); // array order = display order
            box.replaceChildren(...(data.length ? data.map(projectCard) : [el('p', { class: 'muted' }, 'No projects yet.')]));
        } catch (err) {
            box.replaceChildren(el('p', { class: 'error' }, `Could not load projects: ${err.message}`));
        }
    }

    loadSkills();
    loadProjects();
})();
