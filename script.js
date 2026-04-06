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

// 1. Revelação no Scroll
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('active'); });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// 2. Trava de Dispositivo e Sincronização de Lista
document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('voted_2704')) {
        formWrap.style.display = 'none';
        thanksWrap.style.display = 'block';
    }
    
    // Escuta mudanças no banco de dados em tempo real
    database.ref('convidados').on('value', (snapshot) => {
        const data = snapshot.val();
        listContainer.innerHTML = '';
        if (data) {
            Object.values(data).forEach(nome => {
                const card = `<div class="guest-card">${nome}</div>`;
                listContainer.innerHTML += card;
            });
        }
    });
});

// 3. Enviar para o Banco de Dados
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('guest-name').value;
    
    if(name) {
        database.ref('convidados').push(name).then(() => {
            localStorage.setItem('voted_2704', 'true');
            formWrap.style.display = 'none';
            thanksWrap.style.display = 'block';
            alert("PRESENÇA CONFIRMADA!");
        });
    }
});

// 4. Limpeza com Senha (Admin)
function limparLista() {
    const pass = prompt("SENHA ADMIN:");
    if (pass === "3004admin") {
        database.ref('convidados').remove();
        localStorage.removeItem('voted_2704');
        location.reload();
    }
}