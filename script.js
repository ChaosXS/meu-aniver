'use strict';

const config = window.RSVP_FIREBASE_CONFIG;
const demo = config == null;
let database = null;
const form = document.getElementById('form-rsvp');
const formWrap = document.getElementById('form-container');
const thanksWrap = document.getElementById('already-responded');
const nameInput = document.getElementById('guest-name');
const submitButton = form.querySelector('button[type="submit"]');
const feedback = document.getElementById('rsvp-feedback');
const mode = document.getElementById('rsvp-mode');
const storageKey = demo ? 'rsvp-demo-confirmed' : 'rsvp-confirmed-real-' + config.projectId;

if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('active'); });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
} else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('active'));
}

if (demo) {
    mode.textContent = 'Modo demonstração: nenhuma confirmação real é enviada. Use um nome fictício.';
} else {
    try {
        if (!config.databaseURL || !config.projectId) throw new Error('Configuração incompleta');
        firebase.initializeApp(config);
        database = firebase.database();
        mode.textContent = 'Seu nome será enviado somente para registrar sua presença.';
    } catch {
        mode.textContent = 'A confirmação está temporariamente indisponível.';
        submitButton.disabled = true;
    }
}

function showThanks() {
    formWrap.style.display = 'none';
    thanksWrap.style.display = 'block';
    document.getElementById('thanks-title').textContent = demo
        ? 'DEMONSTRAÇÃO CONCLUÍDA!' : 'PRESENÇA CONFIRMADA!';
    document.getElementById('thanks-message').textContent = demo
        ? 'Nenhum dado foi enviado ao Firebase.' : 'Obrigado por confirmar!';
}

// O marcador contém apenas o estado do formulário, nunca o nome.
try { if (sessionStorage.getItem(storageKey) === 'true' && (demo || database)) showThanks(); } catch {}

form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submitButton.disabled) return;
    const name = nameInput.value.trim();
    if (name.length < 2 || name.length > 100 || !/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(name)) {
        feedback.textContent = 'Informe um nome válido (2 a 100 caracteres).';
        return;
    }
    submitButton.disabled = true;
    feedback.textContent = 'Enviando...';
    try {
        if (!demo) {
            if (!database) throw new Error('Firebase indisponível');
            await database.ref('convidados').push(name);
        }
        try { sessionStorage.setItem(storageKey, 'true'); } catch {}
        nameInput.value = '';
        feedback.textContent = '';
        showThanks();
    } catch {
        feedback.textContent = 'Não foi possível confirmar. Tente novamente.';
    } finally {
        submitButton.disabled = !demo && !database;
    }
});
