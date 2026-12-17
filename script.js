// MusicalySonic • catálogo e biblioteca pessoal.
(() => {
    "use strict";
    const {
        albuns,
        $,
        $$,
        esc,
        normalizar,
        estado,
        ler,
        notaDe,
        linkAlbum,
        capaHTML,
        estrelasHTML,
        botoesHTML,
        atualizarBotao,
        atualizarControles,
        ativarControles,
        sincronizar
    } = window.MS;
    const busca = $("#campo-busca");
    const ordenar = $("#ordenar-albuns");
    const genero = $("#filtrar-genero");
    const limpar = $("#limpar-filtros");
    const total = $("#total-albuns");
    const grades = {
        catalogo: $("#grade-albuns"),
        favoritos: $("#grade-favoritos"),
        avaliacoes: $("#grade-avaliacoes"),
        colecao: $("#grade-colecao")
    };
    let dados;
    const comparar = new Intl.Collator("pt-BR", { sensitivity: "base" }).compare;
    const indice = albuns.map((album) => ({
        album,
        texto: normalizar([album.nome, album.artista, album.genero].join(" ")),
        generos: album.genero.split("/").map((s) => s.trim())
    }));
    const generos = [...new Set(indice.flatMap((item) => item.generos))].sort(comparar);
    generos.forEach((item) => genero.add(new Option(item, item)));
    const parametros = new URLSearchParams(location.search);
    if (parametros.has("busca")) busca.value = parametros.get("busca");
    if (generos.includes(parametros.get("genero"))) genero.value = parametros.get("genero");
    if ([...ordenar.options].some((op) => op.value === parametros.get("ordem")))
        ordenar.value = parametros.get("ordem");

    function filtrosDoCatalogo() {
        const p = new URLSearchParams();
        if (busca.value.trim()) p.set("busca", busca.value.trim());
        if (genero.value) p.set("genero", genero.value);
        if (ordenar.value !== "padrao") p.set("ordem", ordenar.value);
        return p.toString() ? "&" + p : "";
    }

    function criarCartao(album) {
        const cartao = document.createElement("article");
        cartao.className = "cartao-album";
        cartao.dataset.album = album.id;
        cartao.innerHTML = `
            <a class="link-album" href="${linkAlbum(album.id)}">
                ${capaHTML(album, "capa-wrap", "lazy", true)}
                <p class="genero-album">${esc(album.genero)}</p>
                <h3>${esc(album.nome)}</h3>
                <p class="artista-album">${esc(album.artista)}</p>
            </a>
            <p class="nota-album"><span data-origem></span> · <span data-valor></span> / 5</p>
            ${estrelasHTML(album)}
            <button type="button" class="botao-limpar remover-cartao" data-acao="remover-nota"
                aria-label="Remover nota de ${esc(album.nome)}" data-id="${album.id}" hidden>Remover nota</button>
            ${botoesHTML(album)}`;
        return cartao;
    }

    // Mantém os elementos de cada álbum. Filtrar, reordenar e avaliar não
    // recarrega as capas nem recria os controles que continuam na tela.
    function mostrar(lista, grade, vazio) {
        const foco = document.activeElement;
        const cartaoFocado = grade.contains(foco) ? foco.closest("article") : null;
        const posicao = cartaoFocado ? [...grade.children].indexOf(cartaoFocado) : -1;
        const existentes = new Map([...grade.children].map((el) => [Number(el.dataset.album), el]));
        const ids = new Set(lista.map((a) => a.id));
        if (!lista.length && grade.firstElementChild?.classList.contains("texto-apoio")) return;
        for (const [id, el] of existentes) if (!ids.has(id)) el.remove();
        if (!lista.length) {
            const aviso = document.createElement("p");
            aviso.className = "texto-apoio";
            aviso.textContent = vazio;
            grade.append(aviso);
        }
        const filtros = grade === grades.catalogo ? filtrosDoCatalogo() : "";
        lista.forEach((album, i) => {
            const el = existentes.get(album.id) || criarCartao(album);
            if (grade === grades.catalogo) {
                const link = $(".link-album", el);
                const href = linkAlbum(album.id) + filtros;
                if (link.getAttribute("href") !== href) link.setAttribute("href", href);
            }
            atualizarControles(el, album, dados);
            const resenha = dados.resenhas[album.id];
            if (grade === grades.avaliacoes) {
                let trecho = $(".trecho-resenha", el);
                if (resenha) {
                    if (!trecho) {
                        trecho = document.createElement("p");
                        trecho.className = "trecho-resenha";
                        $(".link-album", el).after(trecho);
                    }
                    if (trecho.textContent !== resenha) trecho.textContent = resenha;
                } else trecho?.remove();
            }
            if (grade.children[i] !== el) grade.insertBefore(el, grade.children[i] || null);
        });
        if (cartaoFocado && !cartaoFocado.isConnected) {
            const vizinho = grade.children[Math.min(posicao, lista.length - 1)];
            const destino = vizinho ? $(".link-album", vizinho) : grade.closest("section");
            destino.focus();
        } else if (cartaoFocado && document.activeElement === document.body) {
            (foco.hidden ? $(".nota-controle", cartaoFocado) : foco).focus();
        }
    }

    function atualizarCatalogo() {
        const termos = normalizar(busca.value.trim()).split(/\s+/).filter(Boolean);
        const lista = indice
            .filter(
                (item) =>
                    termos.every((t) => item.texto.includes(t)) &&
                    (!genero.value || item.generos.includes(genero.value))
            )
            .map((item) => item.album);
        switch (ordenar.value) {
            case "maior-nota":
                lista.sort((a, b) => notaDe(b, dados) - notaDe(a, dados));
                break;
            case "menor-nota":
                lista.sort((a, b) => notaDe(a, dados) - notaDe(b, dados));
                break;
            case "nome":
                lista.sort((a, b) => comparar(a.nome, b.nome));
                break;
            case "artista":
                lista.sort((a, b) => comparar(a.artista, b.artista));
                break;
        }
        const contagem = lista.length + " de " + albuns.length + " álbuns";
        if (total.textContent !== contagem) total.textContent = contagem;
        limpar.hidden = !busca.value && !genero.value && ordenar.value === "padrao";
        mostrar(lista, grades.catalogo, "Nenhum álbum encontrado. Tente outros termos ou limpe os filtros.");
        agendarMenu();
    }

    function atualizarSemana() {
        const secao = $("#album-semana");
        secao.hidden = !albuns.length;
        if (!albuns.length) return;
        const agora = new Date();
        const dia = Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate());
        const semana = Math.floor((dia - Date.UTC(1970, 0, 5)) / 604800000);
        const album = albuns[((semana % albuns.length) + albuns.length) % albuns.length];
        const botao = $("#semana-colecao");
        if (botao.dataset.id !== String(album.id)) {
            botao.dataset.id = album.id;
            $("#semana-nome").textContent = album.nome;
            $("#semana-artista").textContent = album.artista;
            $("#semana-genero").textContent = album.genero;
            const capa = $("#semana-link-capa");
            capa.innerHTML = capaHTML(album);
            capa.href = $("#semana-link").href = linkAlbum(album.id);
            $("#semana-link").setAttribute("aria-label", "Abrir álbum " + album.nome);
        }
        atualizarBotao(botao, dados.colecao.includes(album.id), album);
    }

    function atualizar(tipo, id) {
        if (tipo) dados[tipo] = ler(tipo);
        else dados = estado();
        if (!id || (tipo === "avaliacoes" && ordenar.value.endsWith("-nota"))) {
            atualizarCatalogo();
        }
        if (!tipo || tipo === "colecao") {
            atualizarSemana();
            mostrar(
                albuns.filter((a) => dados.colecao.includes(a.id)),
                grades.colecao,
                "Sua coleção está vazia. Adicione os álbuns que deseja guardar."
            );
        }
        if (!tipo || tipo === "favoritos") {
            mostrar(
                albuns.filter((a) => dados.favoritos.includes(a.id)),
                grades.favoritos,
                "Você ainda não favoritou nenhum álbum."
            );
        }
        if (!tipo || tipo === "avaliacoes" || tipo === "resenhas") {
            mostrar(
                albuns
                    .filter((a) => dados.avaliacoes[a.id] || dados.resenhas[a.id])
                    .sort((a, b) => (dados.avaliacoes[b.id] || 0) - (dados.avaliacoes[a.id] || 0)),
                grades.avaliacoes,
                "Avalie um álbum ou escreva uma resenha para vê-lo aqui."
            );
        }
        // Nas outras grades, basta sincronizar os controles do disco afetado.
        if (id) {
            const album = window.MS.porId.get(id);
            $$('[data-album="' + id + '"]').forEach((el) => atualizarControles(el, album, dados));
        } else if (tipo) {
            $$(".secao-pessoal [data-album]").forEach((el) => {
                atualizarControles(el, window.MS.porId.get(Number(el.dataset.album)), dados);
            });
        }
        agendarMenu();
    }

    let buscaPendente;
    busca.addEventListener("input", () => {
        cancelAnimationFrame(buscaPendente);
        buscaPendente = requestAnimationFrame(atualizarCatalogo);
    });
    ordenar.addEventListener("change", atualizarCatalogo);
    genero.addEventListener("change", atualizarCatalogo);
    limpar.addEventListener("click", () => {
        busca.value = "";
        genero.value = "";
        ordenar.value = "padrao";
        atualizarCatalogo();
        genero.focus({ preventScroll: true });
    });
    $("#form-busca").addEventListener("submit", (evento) => {
        evento.preventDefault();
        cancelAnimationFrame(buscaPendente);
        atualizarCatalogo();
        $("#explorar").focus({ preventScroll: true });
        $("#explorar").scrollIntoView();
    });
    document.addEventListener("keydown", (evento) => {
        if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === "k") {
            evento.preventDefault();
            busca.focus();
            busca.select();
        }
    });

    const links = $$(".menu-link");
    const secoes = links.map((link) => $(link.hash));
    const nomes = {
        inicio: "Início",
        explorar: "Explorar",
        avaliacoes: "Avaliações",
        favoritos: "Favoritos",
        colecao: "Coleção"
    };
    let anterior;
    let agendado = false;
    function destacarMenu() {
        agendado = false;
        const ponto = window.innerHeight * 0.28;
        let atual = "inicio";
        for (const secao of secoes) if (secao.getBoundingClientRect().top <= ponto) atual = secao.id;
        if (
            window.scrollY > 0 &&
            Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight
        ) {
            const alvo = secoes.find((s) => "#" + s.id === location.hash);
            atual = alvo && alvo.getBoundingClientRect().top >= 0 ? alvo.id : "colecao";
        }
        if (atual === anterior) return;
        anterior = atual;
        for (const link of links) {
            const ativo = link.hash === "#" + atual;
            link.classList.toggle("ativo", ativo);
            if (ativo) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
        }
        $("#secao-atual").textContent = nomes[atual].toUpperCase();
    }
    function agendarMenu() {
        if (agendado) return;
        agendado = true;
        requestAnimationFrame(destacarMenu);
    }
    window.addEventListener("scroll", agendarMenu, { passive: true });
    window.addEventListener("resize", agendarMenu);
    window.addEventListener("hashchange", agendarMenu);
    ativarControles($("main"), atualizar);
    sincronizar(atualizar);
    atualizar();
})();
