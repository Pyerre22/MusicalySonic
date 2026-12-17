// MusicalySonic • biblioteca e controles usados pelas duas páginas.
(() => {
    "use strict";
    const $ = (seletor, raiz = document) => raiz.querySelector(seletor);
    const $$ = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)];
    const albuns = Array.isArray(window.albuns) ? window.albuns : [];
    const porId = new Map(albuns.map((a) => [a.id, a]));
    const chaves = {
        favoritos: "musicalysonic-favoritos",
        colecao: "musicalysonic-colecao",
        avaliacoes: "musicalysonic-avaliacoes",
        resenhas: "musicalysonic-resenhas"
    };
    const memoria = new Map();
    const temporario = (tipo) => memoria.has(tipo);
    const idValido = (id) => /^\d+$/.test(String(id)) && porId.has(Number(id));
    const notaValida = (n) => n >= 0.5 && n <= 5 && Number.isInteger(n * 2);

    function limpar(tipo, valor) {
        if (tipo === "favoritos" || tipo === "colecao") {
            if (!Array.isArray(valor)) return [];
            const ids = valor.filter((id) => ["string", "number"].includes(typeof id) && idValido(id));
            return [...new Set(ids.map(Number))];
        }
        const objeto = {};
        if (!valor || typeof valor !== "object" || Array.isArray(valor)) return objeto;
        for (const [id, dado] of Object.entries(valor)) {
            if (!idValido(id)) continue;
            if (tipo === "avaliacoes" && ["string", "number"].includes(typeof dado) && notaValida(Number(dado))) {
                objeto[Number(id)] = Number(dado);
            } else if (tipo === "resenhas" && typeof dado === "string" && dado.trim()) {
                objeto[Number(id)] = dado.trim().slice(0, 3000);
            }
        }
        return objeto;
    }

    function ler(tipo) {
        if (temporario(tipo)) return limpar(tipo, memoria.get(tipo));
        try {
            return limpar(tipo, JSON.parse(localStorage.getItem(chaves[tipo])));
        } catch {
            return limpar(tipo, null);
        }
    }

    // A página continua funcionando quando o navegador bloqueia a gravação.
    function salvar(tipo, valor) {
        const dados = limpar(tipo, valor);
        try {
            localStorage.setItem(chaves[tipo], JSON.stringify(dados));
            memoria.delete(tipo);
            return true;
        } catch {
            memoria.set(tipo, dados);
            return false;
        }
    }

    function alternar(tipo, id) {
        const lista = ler(tipo);
        const ativo = !lista.includes(id);
        const persistiu = salvar(tipo, ativo ? [...lista, id] : lista.filter((item) => item !== id));
        return { ativo, persistiu };
    }

    function avaliar(id, nota) {
        const avaliacoes = ler("avaliacoes");
        if (nota === null) delete avaliacoes[id];
        else if (notaValida(nota)) avaliacoes[id] = nota;
        return salvar("avaliacoes", avaliacoes);
    }

    function salvarResenha(id, texto) {
        const resenhas = ler("resenhas");
        if (texto.trim()) resenhas[id] = texto.trim().slice(0, 3000);
        else delete resenhas[id];
        return salvar("resenhas", resenhas);
    }

    function estado() {
        return Object.fromEntries(Object.keys(chaves).map((tipo) => [tipo, ler(tipo)]));
    }

    function sincronizar(atualizar) {
        window.addEventListener("storage", (evento) => {
            const tipo = Object.keys(chaves).find((t) => chaves[t] === evento.key);
            if (evento.key !== null && !tipo) return;
            atualizar(tipo);
        });
        // pageshow também ocorre no carregamento inicial, já tratado pela página.
        window.addEventListener("pageshow", (evento) => {
            if (evento.persisted) atualizar();
        });
    }

    const esc = (texto) =>
        String(texto ?? "").replace(
            /[&<>"']/g,
            (c) =>
                ({
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;"
                })[c]
        );
    const normalizar = (texto) =>
        String(texto ?? "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    const notaPessoal = (album, dados) => dados.avaliacoes[album.id] ?? null;
    const notaDe = (album, dados) => notaPessoal(album, dados) ?? album.nota;
    const formato = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const formatarNota = (nota) => formato.format(nota);
    const linkAlbum = (id) => "album.html?id=" + encodeURIComponent(id);

    function capaHTML(album, classe = "capa-wrap", carregamento = "lazy", decorativa = false) {
        return `<span class="${classe}">
            <span class="capa-placeholder" aria-hidden="true">${esc(album.nome)}</span>
            <img src="${esc(album.capa)}" alt="${decorativa ? "" : "Capa de " + esc(album.nome)}"
                loading="${carregamento}" decoding="async" width="400" height="400">
        </span>`;
    }

    // Uma única escuta em captura também atende às imagens inseridas depois.
    function falhaImagem(img) {
        if (!(img instanceof HTMLImageElement)) return;
        img.hidden = true;
        const capa = img.closest(".capa-wrap");
        if (capa && img.alt) {
            capa.setAttribute("role", "img");
            capa.setAttribute("aria-label", img.alt + " indisponível");
        }
    }
    document.addEventListener("error", (e) => falhaImagem(e.target), true);
    $$("img[src]").forEach((img) => {
        if (img.complete && !img.naturalWidth) falhaImagem(img);
    });

    function estrelasHTML(album) {
        const nome = esc(album.nome + " — " + album.artista);
        return `<span class="estrelas-avaliacao">
            <span class="estrelas-visual" aria-hidden="true"></span>
            <input class="nota-controle" type="range" min="0.5" max="5" step="0.5"
                data-id="${album.id}" aria-label="Avaliar ${nome}" aria-describedby="ajuda-estrelas">
        </span>`;
    }

    function botoesHTML(album) {
        return `<button type="button" class="botao-favorito" data-id="${album.id}" data-acao="favoritos"></button>
            <button type="button" class="botao-colecao" data-id="${album.id}" data-acao="colecao"></button>`;
    }

    function atualizarBotao(botao, ativo, album) {
        const favorito = botao.dataset.acao === "favoritos";
        const texto = favorito
            ? ativo
                ? "Favoritado"
                : "Favoritar"
            : ativo
              ? "Na coleção"
              : "Adicionar à coleção";
        const icone = favorito ? (ativo ? "♥" : "♡") : ativo ? "✓" : "+";
        botao.innerHTML = `<span aria-hidden="true">${icone}</span> ${texto}`;
        botao.setAttribute("aria-pressed", String(ativo));
        botao.setAttribute("aria-label", texto + " • " + album.nome);
    }

    function pintar(controle, valor) {
        controle.parentElement.style.setProperty("--nota", 20 * valor + "%");
    }

    function atualizarControles(raiz, album, dados) {
        const nota = notaDe(album, dados);
        const pessoal = notaPessoal(album, dados) !== null;
        const favorito = dados.favoritos.includes(album.id);
        const colecao = dados.colecao.includes(album.id);
        const assinatura = [nota, pessoal, favorito, colecao].join("/");
        if (raiz.dataset.estado === assinatura) return;
        raiz.dataset.estado = assinatura;
        const controle = $(".nota-controle", raiz);
        const valor = formatarNota(nota);
        controle.value = nota;
        controle.dataset.pessoal = pessoal ? String(nota) : "";
        controle.setAttribute("aria-valuetext", (pessoal ? "Sua nota, " : "Curadoria, ") + valor + " de 5");
        pintar(controle, nota);
        $("[data-origem]", raiz).textContent = pessoal ? "Sua nota" : "Curadoria";
        $("[data-valor]", raiz).textContent = valor;
        const remover = $('[data-acao="remover-nota"]', raiz);
        if (!pessoal && document.activeElement === remover) controle.focus({ preventScroll: true });
        remover.hidden = !pessoal;
        atualizarBotao($(".botao-favorito", raiz), favorito, album);
        atualizarBotao($(".botao-colecao", raiz), colecao, album);
    }

    let timer;
    function feedback(texto, persistiu = true) {
        const aviso = $("#feedback-global");
        aviso.textContent = persistiu
            ? texto
            : texto + " A alteração vale só nesta página. O navegador não permitiu salvar.";
        clearTimeout(timer);
        timer = setTimeout(
            () => {
                aviso.textContent = "";
            },
            persistiu ? 3200 : 7500
        );
    }

    function ativarControles(raiz, atualizar) {
        const campo = (e) => e.target.closest(".nota-controle");
        const registrar = (controle) => {
            if (controle.dataset.pessoal === controle.value) return;
            const id = Number(controle.dataset.id);
            const nota = controle.valueAsNumber;
            feedback("Sua nota é " + formatarNota(nota) + " de 5.", avaliar(id, nota));
            atualizar("avaliacoes", id);
        };
        raiz.addEventListener("input", (e) => {
            const controle = campo(e);
            if (!controle) return;
            pintar(controle, controle.valueAsNumber);
            controle.setAttribute("aria-valuetext", formatarNota(controle.valueAsNumber) + " de 5");
        });
        raiz.addEventListener("change", (e) => {
            if (campo(e)) registrar(campo(e));
        });
        // No WebKit móvel, um toque pode encerrar o gesto sem disparar change ou click.
        // Se o navegador também emitir change, registrar ignora o valor já aplicado.
        raiz.addEventListener("pointerup", (e) => {
            const controle = campo(e);
            if (controle && e.pointerType === "touch") registrar(controle);
        });
        raiz.addEventListener("pointercancel", (e) => {
            const controle = campo(e);
            if (!controle) return;
            const album = porId.get(Number(controle.dataset.id));
            const pessoal = controle.dataset.pessoal;
            controle.value = pessoal || album.nota;
            pintar(controle, controle.valueAsNumber);
            const origem = pessoal ? "Sua nota, " : "Curadoria, ";
            controle.setAttribute("aria-valuetext", origem + formatarNota(controle.valueAsNumber) + " de 5");
        });
        raiz.addEventListener("keydown", (e) => {
            if (campo(e) && ["Enter", " "].includes(e.key)) {
                e.preventDefault();
                registrar(campo(e));
            }
        });
        raiz.addEventListener("pointermove", (e) => {
            const controle = campo(e);
            if (!controle || e.pointerType !== "mouse" || e.buttons) return;
            const rect = controle.getBoundingClientRect();
            const valor = Math.max(1, Math.ceil(((e.clientX - rect.left) / rect.width) * 10)) / 2;
            pintar(controle, valor);
        });
        raiz.addEventListener("pointerout", (e) => {
            if (campo(e)) pintar(campo(e), campo(e).valueAsNumber);
        });
        raiz.addEventListener("click", (e) => {
            // Clicar na mesma nota da curadoria não dispara o evento change.
            if (campo(e)) return registrar(campo(e));
            const botao = e.target.closest("button[data-acao]");
            if (!botao) return;
            const id = Number(botao.dataset.id);
            const acao = botao.dataset.acao;
            if (!porId.has(id)) return;
            if (acao === "remover-nota") {
                feedback("Avaliação removida.", avaliar(id, null));
                atualizar("avaliacoes", id);
            } else if (acao === "favoritos" || acao === "colecao") {
                const { ativo, persistiu } = alternar(acao, id);
                const texto =
                    acao === "favoritos"
                        ? ativo
                            ? "Adicionado aos favoritos."
                            : "Removido dos favoritos."
                        : ativo
                          ? "Adicionado à coleção."
                          : "Removido da coleção.";
                feedback(texto, persistiu);
                atualizar(acao, id);
            }
        });
    }

    window.MS = {
        albuns,
        porId,
        $,
        $$,
        esc,
        normalizar,
        ler,
        estado,
        temporario,
        salvarResenha,
        sincronizar,
        notaDe,
        notaPessoal,
        formatarNota,
        linkAlbum,
        capaHTML,
        estrelasHTML,
        botoesHTML,
        atualizarBotao,
        atualizarControles,
        ativarControles,
        feedback
    };
})();
