// Proteção simples
const token = localStorage.getItem("token");
if (!token) {
    window.location.href = "index.html";
}

// Navegação
function irParaPressao() {
    window.location.href = "pressao.html";
}

function irParaGlicemia() {
    window.location.href = "glicemia.html";
}

function irParaHistorico() {
    window.location.href = "historico.html";
}
