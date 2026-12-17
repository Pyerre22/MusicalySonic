// MusicalySonic • detalhes do álbum e resenhas pessoais.
(() => {
    "use strict";
    const {
        albuns,
        porId,
        $,
        esc,
        estado,
        ler,
        temporario,
        salvarResenha,
        sincronizar,
        linkAlbum,
        capaHTML,
        estrelasHTML,
        botoesHTML,
        ativarControles,
        atualizarControles
    } = window.MS;
    const detalhes = $("#detalhes-album");
    const params = new URLSearchParams(location.search);
    const chave = params.get("id");
    const id = /^[1-9]\d*$/.test(chave) && params.getAll("id").length === 1 ? Number(chave) : null;
    const album = porId.get(id);
    // O retorno só admite parâmetros de filtro e sempre aponta para a página local.
    const filtros = new URLSearchParams();
    for (const nome of ["busca", "genero", "ordem"]) {
        if (params.get(nome)) filtros.set(nome, params.get(nome));
    }
    const retorno = "index.html" + (filtros.toString() ? "?" + filtros : "") + "#explorar";
    $(".voltar-albuns").href = retorno;
    if (!album) {
        document.title = "Álbum não encontrado | MusicalySonic";
        detalhes.classList.add("album-nao-encontrado");
        detalhes.innerHTML = `<div class="info-detalhes">
            <h1>Álbum não encontrado.</h1>
            <p class="artista-detalhes">Este endereço não corresponde a um álbum do catálogo.</p>
            <a href="${esc(retorno)}" class="botao-principal">Voltar ao catálogo <span aria-hidden="true">→</span></a>
        </div>`;
        return;
    }

    document.title = album.nome + " — " + album.artista + " | MusicalySonic";
    // Carrega só a foto do álbum aberto. A camada decorativa cobre também as resenhas.
    function mostrarFundo(disco) {
        if (!disco.fotoArtista) return;
        const pagina = $(".pagina-album");
        const fundo = document.createElement("div");
        fundo.className = "fundo-artista";
        fundo.setAttribute("aria-hidden", "true");

        const foto = new Image();
        foto.className = "foto-artista";
        foto.alt = "";
        foto.decoding = "async";
        foto.draggable = false;
        if (disco.focoFoto) foto.style.objectPosition = disco.focoFoto;
        foto.addEventListener("load", () => {
            if (foto.naturalHeight > foto.naturalWidth) fundo.classList.add("retrato");
            fundo.classList.add("pronto");
        }, { once: true });
        foto.addEventListener("error", () => {
            fundo.remove();
            pagina.classList.remove("com-foto");
        }, { once: true });

        fundo.append(foto);
        pagina.before(fundo);
        pagina.classList.add("com-foto");
        foto.src = disco.fotoArtista;
    }
    mostrarFundo(album);

    const indice = albuns.indexOf(album);
    const anterior = albuns[(indice - 1 + albuns.length) % albuns.length];
    const proximo = albuns[(indice + 1) % albuns.length];
    const navegar = (alvo) => esc(linkAlbum(alvo.id) + (filtros.toString() ? "&" + filtros : ""));
    detalhes.innerHTML = `
        ${capaHTML(album, "capa-detalhes capa-wrap", "eager")}
        <div class="info-detalhes">
            <div class="identidade-album">
                <p class="etiqueta-detalhes">ÁLBUM</p>
                <h1>${esc(album.nome)}</h1>
                <p class="artista-detalhes">${esc(album.artista)}</p>
                <p class="genero-detalhes">${esc(album.genero)}</p>
            </div>
            <div class="interacoes-album">
                <div class="nota-detalhes">
                    <p data-origem></p>
                    <strong><span data-valor></span> <span class="escala">/ 5</span></strong>
                    ${estrelasHTML(album)}
                    <small id="ajuda-estrelas">Toque nas estrelas ou use as setas para avaliar de 0,5 a 5. Enter confirma a nota exibida.</small>
                    <button type="button" data-id="${id}" data-acao="remover-nota" class="botao-limpar nota-remover" hidden>Remover minha nota</button>
                </div>
                <div class="acoes-album">${botoesHTML(album)}</div>
            </div>
            ${
                albuns.length > 1
                    ? `<nav class="nav-albuns" aria-label="Navegar entre álbuns">
                <a href="${navegar(anterior)}" aria-label="Álbum anterior, ${esc(anterior.nome)}">
                    <span aria-hidden="true">←</span> <span>${esc(anterior.nome)}</span>
                </a>
                <a href="${navegar(proximo)}" aria-label="Próximo álbum, ${esc(proximo.nome)}">
                    <span>${esc(proximo.nome)}</span> <span aria-hidden="true">→</span>
                </a>
            </nav>`
                    : ""
            }
        </div>`;
    const dados = estado();
    function atualizar(tipo) {
        if (tipo) dados[tipo] = ler(tipo);
        else Object.assign(dados, estado());
        atualizarControles(detalhes, album, dados);
    }
    atualizarControles(detalhes, album, dados);
    ativarControles(detalhes, atualizar);

    $("#area-resenhas").hidden = false;
    const formulario = $("#form-resenha");
    const campo = $("#texto-resenha");
    const contador = $("#contador-resenha");
    const mensagem = $("#mensagem-resenha");
    const resenhaExibida = $("#resenha-exibida");
    const status = $("#status-publicacao");
    const excluir = $("#excluir-resenha");
    const textoSalvo = () => ler("resenhas")[id] || "";
    let original = textoSalvo();
    let alterado = false;
    function protegerRascunho(evento) {
        evento.preventDefault();
        evento.returnValue = true;
    }
    function atualizarCampo() {
        contador.textContent = campo.value.length + "/" + campo.maxLength;
        const mudou = campo.value !== original;
        if (mudou === alterado) return;
        alterado = mudou;
        if (alterado) window.addEventListener("beforeunload", protegerRascunho);
        else window.removeEventListener("beforeunload", protegerRascunho);
    }
    // Um texto longo ganha foco apenas quando a leitura exige rolagem interna.
    function permitirLeitura() {
        if (resenhaExibida.scrollHeight > resenhaExibida.clientHeight) {
            resenhaExibida.tabIndex = 0;
        } else {
            resenhaExibida.removeAttribute("tabindex");
        }
    }
    if ("ResizeObserver" in window) {
        new ResizeObserver(permitirLeitura).observe(resenhaExibida);
    } else {
        window.addEventListener("resize", permitirLeitura);
    }

    function carregarResenha(preservar = false) {
        const texto = textoSalvo();
        resenhaExibida.textContent = texto || "Você ainda não escreveu uma resenha para este álbum.";
        status.textContent = texto
            ? temporario("resenhas")
                ? "Temporária nesta página"
                : "Salva neste navegador"
            : "Nenhuma resenha salva";
        if (!texto && document.activeElement === excluir) campo.focus();
        excluir.hidden = !texto;
        requestAnimationFrame(permitirLeitura);
        if (!preservar || campo.value === texto) {
            original = texto;
            campo.value = texto;
            campo.removeAttribute("aria-invalid");
        } else if (texto !== original) {
            mensagem.textContent = "A resenha mudou em outra aba. Seu rascunho foi mantido.";
        }
        atualizarCampo();
    }

    campo.addEventListener("input", () => {
        campo.removeAttribute("aria-invalid");
        atualizarCampo();
        mensagem.textContent = "";
    });
    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const texto = campo.value.trim();
        if (!texto) {
            campo.setAttribute("aria-invalid", "true");
            mensagem.textContent = "Escreva uma resenha antes de salvar.";
            campo.focus();
            return;
        }
        if (
            textoSalvo() !== original &&
            !window.confirm("A resenha mudou em outra aba. Substituir pela sua versão?")
        )
            return;
        const persistiu = salvarResenha(id, texto);
        carregarResenha();
        mensagem.textContent = persistiu
            ? "Resenha salva neste navegador."
            : "O navegador não permitiu salvar. O texto fica disponível só até sair desta página.";
    });
    excluir.addEventListener("click", () => {
        if (!window.confirm("Excluir a resenha salva deste álbum?")) return;
        const persistiu = salvarResenha(id, "");
        original = "";
        carregarResenha(alterado);
        mensagem.textContent = persistiu
            ? "Resenha excluída."
            : "A exclusão vale só nesta página. O navegador bloqueou a gravação.";
        campo.focus();
    });
    sincronizar((tipo) => {
        if (tipo !== "resenhas") atualizar(tipo);
        if (!tipo || tipo === "resenhas") {
            mensagem.textContent = "";
            carregarResenha(alterado);
        }
    });
    carregarResenha();
})();
