// 1. Observer para Revelação no Scroll
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// 2. Sistema de RSVP com Trava de Dispositivo
const form = document.getElementById('form-rsvp');
const listContainer = document.getElementById('list-container');
const formContainer = document.getElementById('rsvp-status-container');
const alreadyRespondedMsg = document.getElementById('already-responded');

document.addEventListener('DOMContentLoaded', () => {
    exibirConvidados();
    verificarRespostaAnterior();
});

function verificarRespostaAnterior() {
    // Verifica se este dispositivo já tem o marcador de resposta
    if (localStorage.getItem('user_has_responded_2704')) {
        formContainer.style.display = 'none';
        alreadyRespondedMsg.style.display = 'block';
    }
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('guest-name').value;
    
    if(name) {
        // Salva o nome na lista local
        let convidados = JSON.parse(localStorage.getItem('convidados_2704')) || [];
        convidados.push(name);
        localStorage.setItem('convidados_2704', JSON.stringify(convidados));
        
        // Marca que este dispositivo já respondeu
        localStorage.setItem('user_has_responded_2704', 'true');
        
        document.getElementById('guest-name').value = '';
        exibirConvidados();
        verificarRespostaAnterior();
        alert("PRESENÇA CONFIRMADA NO KYOTO SUSHI!");
    }
});

function exibirConvidados() {
    let convidados = JSON.parse(localStorage.getItem('convidados_2704')) || [];
    listContainer.innerHTML = convidados.map(c => `<div class="guest-card">${c}</div>`).join('');
}

function limparLista() {
    const SENHA_MESTRE = "3004admin"; 
    const tentativa = prompt("DIGITE A CHAVE DE SEGURANÇA PARA RESETAR O DISPOSITIVO E A LISTA:");

    if (tentativa === SENHA_MESTRE) {
        if(confirm("APAGAR TUDO?")) {
            localStorage.removeItem('convidados_2704');
            localStorage.removeItem('user_has_responded_2704');
            location.reload(); // Recarrega para liberar o formulário
        }
    }
}

// 3. Efeito Parallax
document.addEventListener('mousemove', (e) => {
    const moveX = (e.clientX - window.innerWidth / 2) * 0.01;
    const moveY = (e.clientY - window.innerHeight / 2) * 0.01;
    const title = document.querySelector('.main-title');
    if(title) title.style.transform = `translate(${moveX}px, ${moveY}px)`;
});