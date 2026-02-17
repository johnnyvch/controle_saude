const API_URL = "http://127.0.0.1:8000";

// =======================
// Alternar telas
// =======================
function mostrarLogin() {
    document.getElementById("cadastro").classList.add("hidden");
    document.getElementById("login").classList.remove("hidden");
}

function mostrarCadastro() {
    document.getElementById("login").classList.add("hidden");
    document.getElementById("cadastro").classList.remove("hidden");
}

// =======================
// Cadastro
// =======================
async function cadastrar() {
    const nome = document.getElementById("cad-nome").value.trim();
    const email = document.getElementById("cad-email").value.trim();
    const senha = document.getElementById("cad-senha").value.trim();
    const msg = document.getElementById("cad-msg");

    msg.textContent = "";
    msg.className = "msg";

    if (!nome || !email || !senha) {
        msg.textContent = "❌ Preencha todos os campos";
        msg.classList.add("error");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/users`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nome, email, senha })
        });

        if (response.ok) {
            msg.textContent = "✅ Conta criada com sucesso! Faça login.";
            msg.classList.add("success");

            setTimeout(() => {
                mostrarLogin();
            }, 1200);
        } else {
            const data = await response.json();
            msg.textContent = data.detail || "❌ Erro ao cadastrar";
            msg.classList.add("error");
        }
    } catch (err) {
        console.error(err);
        msg.textContent = "❌ Erro de conexão com a API";
        msg.classList.add("error");
    }
}

// =======================
// Login
// =======================
async function login() {
    const email = document.getElementById("log-email").value.trim();
    const senha = document.getElementById("log-senha").value.trim();
    const msg = document.getElementById("login-msg");

    msg.textContent = "";
    msg.className = "msg";

    if (!email || !senha) {
        msg.textContent = "❌ Informe email e senha";
        msg.classList.add("error");
        return;
    }

    // Limpa sessão anterior (boa prática)
    localStorage.removeItem("token");
    localStorage.removeItem("user_id");

    const formData = new URLSearchParams();
    formData.append("username", email); // OAuth2PasswordRequestForm
    formData.append("password", senha);

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: formData
        });

        if (!response.ok) {
            msg.textContent = "❌ Email ou senha inválidos";
            msg.classList.add("error");
            return;
        }

        const data = await response.json();

        // A API retorna exatamente isso
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("user_id", data.user_id);

        window.location.href = "dashboard.html";

    } catch (err) {
        console.error(err);
        msg.textContent = "❌ Erro de conexão com a API";
        msg.classList.add("error");
    }
}
