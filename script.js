// CONFIGURAÇÃO FIREBASE (Cole seus dados aqui para o banco funcionar)
const firebaseConfig = {
    apiKey: "SUA_API_KEY",
    authDomain: "SEU_PROJETO.firebaseapp.com",
    databaseURL: "https://SEU_PROJETO.firebaseio.com",
    projectId: "SEU_PROJETO",
    storageBucket: "SEU_PROJETO.appspot.com",
    messagingSenderId: "ID_SENDER",
    appId: "ID_APP"
};

// Inicializa Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// Elementos
const form = document.getElementById('form-rsvp');
const listContainer = document.getElementById('list-container');
const formWrap = document.getElementById('form-container');
const thanksWrap = document.getElementById('already-responded');
const nameInput = document.getElementById('guest-name');
const submitButton = form.querySelector('button[type="submit"]');
const feedback = document.getElementById('rsvp-feedback');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('active'); });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

function showThanks() {
    formWrap.style.display = 'none';
    thanksWrap.style.display = 'block';
}

document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('voted_2704')) showThanks();
    database.ref('convidados').on('value', (snapshot) => {
        listContainer.replaceChildren();
        const data = snapshot.val();
        if (!data) return;
        Object.values(data).forEach(value => {
            if (typeof value !== 'string') return;
            const card = document.createElement('div');
            card.className = 'guest-card';
            card.textContent = value.slice(0, 100);
            listContainer.appendChild(card);
        });
    }, () => {
        feedback.textContent = 'Não foi possível carregar os dados agora.';
    });
});

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    if (name.length < 2 || name.length > 100 || submitButton.disabled) {
        feedback.textContent = 'Informe um nome válido (2 a 100 caracteres).';
        return;
    }
    submitButton.disabled = true;
    feedback.textContent = 'Enviando...';
    try {
        await database.ref('convidados').push(name);
        localStorage.setItem('voted_2704', 'true');
        feedback.textContent = '';
        showThanks();
        alert('PRESENÇA CONFIRMADA!');
    } catch {
        feedback.textContent = 'Não foi possível confirmar. Tente novamente.';
    } finally {
        submitButton.disabled = false;
    }
});
