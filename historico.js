const API_URL = "http://127.0.0.1:8000";
const token = localStorage.getItem("token");
const userId = localStorage.getItem("user_id");

const tabela = document.getElementById("tabelaHistorico");
const cabecalho = document.getElementById("cabecalho");
const msg = document.getElementById("msg");

let dadosHistorico = [];
let abaAtual = "pressao";

if (!token || !userId) {
    window.location.href = "index.html";
}

// =======================
// Formatação
// =======================
function formatarDataBR(dataISO) {
    if (!dataISO) return "-";
    const [ano, mes, dia] = dataISO.split("-");
    return `${dia}/${mes}/${ano}`;
}

function formatarHoraBR(hora) {
    if (!hora) return "-";
    return hora.substring(0, 5);
}

// =======================
// PDF
// =======================
function baixarPDFPressao(lote) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.text("Relatório de Pressão Arterial", 14, 15);
    doc.text(`Lote iniciado em: ${formatarDataBR(lote.data_criacao)}`, 14, 25);

    let y = 35;

    lote.registros.forEach(r => {
        doc.text(
            `${formatarDataBR(r.data_registro)} ${formatarHoraBR(r.hora_registro)} | ` +
            `Sistólica: ${r.sistolica} | Diastólica: ${r.diastolica}`,
            14, y
        );
        y += 7;
    });

    doc.save(`pressao_${lote.data_criacao}.pdf`);
}

function baixarPDFGlicemia(lote) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.text("Relatório de Glicemia", 14, 15);
    doc.text(`Lote iniciado em: ${formatarDataBR(lote.data_criacao)}`, 14, 25);

    let y = 35;

    lote.registros.forEach(r => {
        const linhas = [
            `Data: ${formatarDataBR(r.data)}`,
            `Jejum: ${r.glicemia_jejum ?? "-"}`,
            `2h Café: ${r.glicemia_cafe_2h ?? "-"}`,
            `Antes Almoço: ${r.glicemia_antes_almoco ?? "-"}`,
            `2h Almoço: ${r.glicemia_almoco_2h ?? "-"}`,
            `Antes Jantar: ${r.glicemia_antes_jantar ?? "-"}`,
            `2h Jantar: ${r.glicemia_jantar_2h ?? "-"}`,
            `Ao Deitar: ${r.glicemia_ao_deitar ?? "-"}`,
            "------------------------------"
        ];

        linhas.forEach(linha => {
            doc.text(linha, 14, y);
            y += 6;
            if (y > 280) {
                doc.addPage();
                y = 20;
            }
        });
    });

    doc.save(`glicemia_${lote.data_criacao}.pdf`);
}


// =======================
// Abas
// =======================
function mostrarAba(tipo) {
    abaAtual = tipo;
    document.getElementById("abaPressao").classList.remove("ativo");
    document.getElementById("abaGlicemia").classList.remove("ativo");

    if (tipo === "pressao") {
        document.getElementById("abaPressao").classList.add("ativo");
        carregarPressao();
    } else {
        document.getElementById("abaGlicemia").classList.add("ativo");
        carregarGlicemia();
    }
}

// =======================
// PRESSÃO
// =======================
async function carregarPressao() {
    const res = await fetch(
        `${API_URL}/users/${userId}/pressao/historico`,
        { headers: { Authorization: `Bearer ${token}` } }
    );

    dadosHistorico = await res.json();
    renderizarTabelaPressao();
}

function renderizarTabelaPressao() {
    cabecalho.innerHTML = `
        <th>Data</th>
        <th>Hora</th>
        <th>Sistólica</th>
        <th>Diastólica</th>
        <th>Ações</th>
    `;
    tabela.innerHTML = "";

    dadosHistorico.forEach(lote => {
        tabela.innerHTML += `
            <tr>
                <td colspan="5" style="background:#f0f0f0;font-weight:bold">
                    📅 Lote iniciado em ${formatarDataBR(lote.data_criacao)}
                    <button class="btn-primary" style="float:right"
                        onclick='baixarPDFPressao(${JSON.stringify(lote)})'>
                        📄 PDF
                    </button>
                </td>
            </tr>
        `;

        lote.registros.forEach(r => {
            tabela.innerHTML += `
                <tr>
                    <td>${formatarDataBR(r.data_registro)}</td>
                    <td>${formatarHoraBR(r.hora_registro)}</td>
                    <td>${r.sistolica}</td>
                    <td>${r.diastolica}</td>
                    <td>
                        <button class="btn-primary"
                            onclick="editarPressao(${r.id}, '${r.hora_registro}', ${r.sistolica}, ${r.diastolica})">
                            Editar
                        </button>
                        <button class="btn-secondary"
                            onclick="excluirPressao(${r.id})">
                            Excluir
                        </button>
                    </td>
                </tr>
            `;
        });
    });
}

async function editarPressao(id, horaAtual, sistolicaAtual, diastolicaAtual) {
    const novaHora = prompt("Nova hora (HH:MM):", horaAtual.substring(0,5));
    const sistolica = prompt("Nova sistólica:", sistolicaAtual);
    const diastolica = prompt("Nova diastólica:", diastolicaAtual);

    if (!novaHora || !sistolica || !diastolica) return;

    await fetch(`${API_URL}/users/${userId}/pressao/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            hora_registro: novaHora,
            sistolica: Number(sistolica),
            diastolica: Number(diastolica)
        })
    });

    carregarPressao();
}

async function excluirPressao(id) {
    if (!confirm("Excluir este registro de pressão?")) return;

    await fetch(`${API_URL}/users/${userId}/pressao/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    });

    carregarPressao();
}

// =======================
// GLICEMIA
// =======================
async function carregarGlicemia() {
    const res = await fetch(
        `${API_URL}/users/${userId}/glicemia/historico`,
        { headers: { Authorization: `Bearer ${token}` } }
    );

    dadosHistorico = await res.json();
    renderizarTabelaGlicemia();
}

function renderizarTabelaGlicemia() {
    cabecalho.innerHTML = `
        <th>Data</th>
        <th>Jejum</th>
        <th>2h Café</th>
        <th>Antes Almoço</th>
        <th>2h Almoço</th>
        <th>Antes Jantar</th>
        <th>2h Jantar</th>
        <th>Ao Deitar</th>
        <th>Ações</th>
    `;
    tabela.innerHTML = "";

    dadosHistorico.forEach(lote => {
        tabela.innerHTML += `
            <tr>
                <td colspan="9" style="background:#f0f0f0;font-weight:bold">
                    📅 Lote iniciado em ${formatarDataBR(lote.data_criacao)}
                    <button class="btn-primary" style="float:right"
                        onclick='baixarPDFGlicemia(${JSON.stringify(lote)})'>
                        📄 PDF
                    </button>
                </td>
            </tr>
        `;

        lote.registros.forEach(r => {
            tabela.innerHTML += `
                <tr>
                    <td>${formatarDataBR(r.data)}</td>
                    <td>${r.glicemia_jejum ?? "-"}</td>
                    <td>${r.glicemia_cafe_2h ?? "-"}</td>
                    <td>${r.glicemia_antes_almoco ?? "-"}</td>
                    <td>${r.glicemia_almoco_2h ?? "-"}</td>
                    <td>${r.glicemia_antes_jantar ?? "-"}</td>
                    <td>${r.glicemia_jantar_2h ?? "-"}</td>
                    <td>${r.glicemia_ao_deitar ?? "-"}</td>
                    <td>
                        <button class="btn-primary"
                            onclick='editarGlicemia(${r.id}, ${JSON.stringify(r)})'>
                            Editar
                        </button>
                        <button class="btn-secondary"
                            onclick="excluirGlicemia(${r.id})">
                            Excluir
                        </button>
                    </td>
                </tr>
            `;
        });
    });
}

async function editarGlicemia(id, r) {

    const jejum = prompt("Jejum:", r.glicemia_jejum ?? "");
    if (jejum === null) return;

    const cafe = prompt("2h após café:", r.glicemia_cafe_2h ?? "");
    if (cafe === null) return;

    const antesAlmoco = prompt("Antes do almoço:", r.glicemia_antes_almoco ?? "");
    if (antesAlmoco === null) return;

    const almoco2h = prompt("2h após almoço:", r.glicemia_almoco_2h ?? "");
    if (almoco2h === null) return;

    const antesJantar = prompt("Antes do jantar:", r.glicemia_antes_jantar ?? "");
    if (antesJantar === null) return;

    const jantar2h = prompt("2h após jantar:", r.glicemia_jantar_2h ?? "");
    if (jantar2h === null) return;

    const aoDeitar = prompt("Ao deitar:", r.glicemia_ao_deitar ?? "");
    if (aoDeitar === null) return;

    await fetch(`${API_URL}/users/${userId}/glicemia/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            glicemia_jejum: jejum ? Number(jejum) : null,
            glicemia_cafe_2h: cafe ? Number(cafe) : null,
            glicemia_antes_almoco: antesAlmoco ? Number(antesAlmoco) : null,
            glicemia_almoco_2h: almoco2h ? Number(almoco2h) : null,
            glicemia_antes_jantar: antesJantar ? Number(antesJantar) : null,
            glicemia_jantar_2h: jantar2h ? Number(jantar2h) : null,
            glicemia_ao_deitar: aoDeitar ? Number(aoDeitar) : null
        })
    });

    carregarGlicemia();
}


async function excluirGlicemia(id) {
    if (!confirm("Excluir este registro de glicemia?")) return;

    await fetch(`${API_URL}/users/${userId}/glicemia/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    });

    carregarGlicemia();
}

// =======================
function voltarDashboard() {
    window.location.href = "dashboard.html";
}

// Inicial
mostrarAba("pressao");
