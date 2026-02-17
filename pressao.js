document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("formPressao");
    const tabela = document.getElementById("tabelaPressao");
    const msg = document.getElementById("msg");

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("user_id");

    if (!token || !userId) {
        window.location.href = "index.html";
        return;
    }

    const STORAGE_KEY = `pressao_rascunho_user_${userId}`;

    // =======================
    // Gerar linhas
    // =======================
    function gerarLinhas(dados = []) {
        tabela.innerHTML = "";

        for (let i = 0; i < 30; i++) {
            const r = dados[i] || {};

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><input type="date" value="${r.data_registro || ""}"></td>
                <td><input type="time" value="${r.hora_registro || ""}"></td>
                <td><input type="number" placeholder="Sistólica" value="${r.sistolica || ""}"></td>
                <td><input type="number" placeholder="Diastólica" value="${r.diastolica || ""}"></td>
            `;

            tr.querySelectorAll("input").forEach(input =>
                input.addEventListener("input", salvarRascunho)
            );

            tabela.appendChild(tr);
        }
    }

    // =======================
    // Salvar rascunho
    // =======================
    function salvarRascunho() {
        const dados = [];

        tabela.querySelectorAll("tr").forEach(tr => {
            const i = tr.querySelectorAll("input");

            if (i[0].value || i[1].value || i[2].value || i[3].value) {
                dados.push({
                    data_registro: i[0].value || null,
                    hora_registro: i[1].value || null,
                    sistolica: i[2].value ? Number(i[2].value) : null,
                    diastolica: i[3].value ? Number(i[3].value) : null
                });
            }
        });

        localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
    }

    // Restaurar rascunho
    gerarLinhas(JSON.parse(localStorage.getItem(STORAGE_KEY)) || []);

    // =======================
    // Enviar lote
    // =======================
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        msg.innerText = "";

        const registros = [];

        tabela.querySelectorAll("tr").forEach(tr => {
            const i = tr.querySelectorAll("input");

            if (i[0].value && i[1].value && i[2].value && i[3].value) {
                registros.push({
                    data_registro: i[0].value,
                    hora_registro: i[1].value,
                    sistolica: Number(i[2].value),
                    diastolica: Number(i[3].value)
                });
            }
        });

        if (registros.length === 0) {
            msg.innerText = "❌ Preencha ao menos um registro completo";
            return;
        }

        try {
            const res = await fetch(
                `http://127.0.0.1:8000/users/${userId}/pressao/lote`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({ registros })
                }
            );

            if (res.ok) {
                msg.innerText = "✅ Pressões salvas com sucesso!";
                localStorage.removeItem(STORAGE_KEY);
                gerarLinhas();
            } else {
                const erro = await res.json();
                msg.innerText = "❌ " + (erro.detail || "Erro ao salvar");
            }
        } catch (err) {
            msg.innerText = "❌ Erro de conexão com a API";
            console.error(err);
        }
    });

    window.voltarDashboard = () => {
        window.location.href = "dashboard.html";
    };
});
