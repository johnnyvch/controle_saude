document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("formGlicemia");
    const tabela = document.getElementById("tabelaGlicemia");
    const msg = document.getElementById("msg");

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("user_id");

    if (!token || !userId) {
        window.location.href = "index.html";
        return;
    }

    const STORAGE_KEY = `glicemia_rascunho_user_${userId}`;

    // =======================
    // Gerar linhas
    // =======================
    function gerarLinhas(dados = []) {
        tabela.innerHTML = "";

        for (let i = 0; i < 30; i++) {
            const r = dados[i] || {};

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><input type="date" value="${r.data || ""}"></td>
                <td><input type="number" value="${r.jejum ?? ""}"></td>
                <td><input type="number" value="${r.cafe_2h ?? ""}"></td>
                <td><input type="number" value="${r.antes_almoco ?? ""}"></td>
                <td><input type="number" value="${r.almoco_2h ?? ""}"></td>
                <td><input type="number" value="${r.antes_jantar ?? ""}"></td>
                <td><input type="number" value="${r.jantar_2h ?? ""}"></td>
                <td><input type="number" value="${r.ao_deitar ?? ""}"></td>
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

            if (i[0].value) {
                dados.push({
                    data: i[0].value,
                    jejum: i[1].value ? Number(i[1].value) : null,
                    cafe_2h: i[2].value ? Number(i[2].value) : null,
                    antes_almoco: i[3].value ? Number(i[3].value) : null,
                    almoco_2h: i[4].value ? Number(i[4].value) : null,
                    antes_jantar: i[5].value ? Number(i[5].value) : null,
                    jantar_2h: i[6].value ? Number(i[6].value) : null,
                    ao_deitar: i[7].value ? Number(i[7].value) : null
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

        const registros = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

        if (registros.length === 0) {
            msg.innerText = "❌ Preencha ao menos uma data";
            return;
        }

        try {
            const res = await fetch(
                `http://127.0.0.1:8000/users/${userId}/glicemia/lote`,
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
                msg.innerText = "✅ Glicemias salvas com sucesso!";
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
