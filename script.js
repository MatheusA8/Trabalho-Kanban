let tarefasKanban = JSON.parse(localStorage.getItem("kanbanEstadoOperacional")) || [];
let situacoes = ["A fazer", "Em andamento", "Concluídas"];
let idEditando = null;
let graficoKanban = null;
let quantitativoSituacoes = {"A fazer": 0, "Em andamento": 0, "Concluídas": 0};

let formulario = document.getElementById("formulario");
let titulo = document.getElementById("titulo");
let descricao = document.getElementById("descricao");
let prioridade = document.getElementById("prioridade");
let prazo = document.getElementById("prazo");

formulario.addEventListener("submit", function(event) {
    event.preventDefault();

    if (idEditando === null) {
        let novoId = new Date().getTime();
        let idExiste = true;

        while (idExiste) {
            idExiste = false;
            for (let i = 0; i < tarefasKanban.length; i++) {
                if (tarefasKanban[i].id === novoId) {
                    novoId++;
                    idExiste = true;
                    break;
                }
            }
        }

        let registroTarefaKanban = {
            id: novoId,
            titulo: titulo.value,
            descricao: descricao.value,
            prioridade: prioridade.value,
            prazo: prazo.value,
            situacao: "A fazer"
        };
        tarefasKanban.push(registroTarefaKanban);
    } else {
        for (let i = 0; i < tarefasKanban.length; i++) {
            if (tarefasKanban[i].id === idEditando) {
                tarefasKanban[i].titulo = titulo.value;
                tarefasKanban[i].descricao = descricao.value;
                tarefasKanban[i].prioridade = prioridade.value;
                tarefasKanban[i].prazo = prazo.value;
            }
        }
    }

    formulario.reset();
    idEditando = null;
    document.getElementById("tituloForm").innerText = "Cadastrar tarefa";
    document.getElementById("salvar").innerText = "Cadastrar";
    document.getElementById("cancelar").style.display = "none";
    atualizarQuadro();
});

document.getElementById("cancelar").addEventListener("click", function() {
    formulario.reset();
    idEditando = null;
    document.getElementById("tituloForm").innerText = "Cadastrar tarefa";
    document.getElementById("salvar").innerText = "Cadastrar";
    this.style.display = "none";
});

function atualizarQuadro() {
    localStorage.setItem("kanbanEstadoOperacional", JSON.stringify(tarefasKanban));
    sincronizarEstadoQuadro();
}

function sincronizarEstadoQuadro() {
    let sequenciaVisualTarefas = tarefasKanban;
    let listas = [document.getElementById("lista0"), document.getElementById("lista1"), document.getElementById("lista2")];
    let contagem = [0, 0, 0];

    for (let i = 0; i < listas.length; i++) {
        listas[i].innerHTML = "";
    }

    quantitativoSituacoes = {"A fazer": 0, "Em andamento": 0, "Concluídas": 0};

    for (let i = 0; i < sequenciaVisualTarefas.length; i++) {
        let tarefa = sequenciaVisualTarefas[i];
        let coluna = 0;

        if (tarefa.situacao === "Em andamento") coluna = 1;
        if (tarefa.situacao === "Concluídas") coluna = 2;

        contagem[coluna]++;
        quantitativoSituacoes[tarefa.situacao]++;

        let botoes = "";
        if (coluna > 0) botoes += `<button onclick="moverTarefa(${tarefa.id}, -1)">Voltar</button> `;
        if (coluna < 2) botoes += `<button onclick="moverTarefa(${tarefa.id}, 1)">Avançar</button> `;
        botoes += `<button onclick="editarTarefa(${tarefa.id})">Editar</button> `;
        botoes += `<button onclick="excluirTarefa(${tarefa.id})">Excluir</button>`;

        listas[coluna].innerHTML += `<div class="cartao prioridade-${tarefa.prioridade}">
            <h3>${tarefa.titulo}</h3>
            <p>${tarefa.descricao}</p>
            <p>Prioridade: ${tarefa.prioridade}</p>
            <p>Prazo: ${tarefa.prazo}</p>
            ${botoes}
        </div>`;
    }

    for (let i = 0; i < 3; i++) {
        document.getElementById("qtd" + i).innerText = contagem[i];
    }

    atualizarDistribuicaoKanban();
}

function atualizarDistribuicaoKanban() {
    let valores = [
        quantitativoSituacoes["A fazer"],
        quantitativoSituacoes["Em andamento"],
        quantitativoSituacoes["Concluídas"]
    ];

    if (graficoKanban === null) {
        graficoKanban = new Chart(document.getElementById("graficoKanban"), {
            type: "pie",
            data: {
                labels: situacoes,
                datasets: [{
                    data: valores,
                    backgroundColor: ["#4779b8", "orange", "green"]
                }]
            }
        });
    } else {
        graficoKanban.data.datasets[0].data = valores;
        graficoKanban.update();
    }
}

function moverTarefa(id, movimento) {
    for (let i = 0; i < tarefasKanban.length; i++) {
        if (tarefasKanban[i].id === id) {
            let posicao = situacoes.indexOf(tarefasKanban[i].situacao);
            tarefasKanban[i].situacao = situacoes[posicao + movimento];
        }
    }
    atualizarQuadro();
}

function editarTarefa(id) {
    for (let i = 0; i < tarefasKanban.length; i++) {
        if (tarefasKanban[i].id === id) {
            idEditando = id;
            titulo.value = tarefasKanban[i].titulo;
            descricao.value = tarefasKanban[i].descricao;
            prioridade.value = tarefasKanban[i].prioridade;
            prazo.value = tarefasKanban[i].prazo;
            document.getElementById("tituloForm").innerText = "Editar tarefa";
            document.getElementById("salvar").innerText = "Salvar";
            document.getElementById("cancelar").style.display = "inline";
        }
    }
}

function excluirTarefa(id) {
    if (confirm("Deseja excluir esta tarefa?")) {
        for (let i = 0; i < tarefasKanban.length; i++) {
            if (tarefasKanban[i].id === id) tarefasKanban.splice(i, 1);
        }
        atualizarQuadro();
    }
}

sincronizarEstadoQuadro();
