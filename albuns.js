// MusicalySonic • Os arquivos JPG e PNG ficam diretamente na pasta img.
// Mantenha os IDs dos álbuns para preservar as notas, os favoritos e as resenhas.
// Fotos de fundo em img/artistas/. Use o nome exato do arquivo, inclusive espaços.
// Se necessário, adicione focoFoto: "50% 30%" ao álbum para ajustar o enquadramento.
// O primeiro valor controla o recorte horizontal e o segundo, o vertical.
window.albuns = [
    { id: 1, nome: "TOP", artista: "NBA YoungBoy", genero: "Hip-Hop / Trap", nota: 4.5, capa: "img/top.png", fotoArtista: "img/artistas/youngboy.jpg" },
    { id: 2, nome: "Monster", artista: "Future", genero: "Hip-Hop / Trap", nota: 4.5, capa: "img/monster.jpg", fotoArtista: "img/artistas/future.jpg" },
    { id: 3, nome: "Rodeo", artista: "Travis Scott", genero: "Hip-Hop / Trap", nota: 5, capa: "img/rodeo.jpg", fotoArtista: "img/artistas/travis scott.jpg" },
    { id: 4, nome: "Die Lit", artista: "Playboi Carti", genero: "Hip-Hop / Trap", nota: 5, capa: "img/dielit.jpg", fotoArtista: "img/artistas/carti.jpg" },
    { id: 5, nome: "Lil Uzi Vert vs. The World", artista: "Lil Uzi Vert", genero: "Hip-Hop / Melodic Rap", nota: 4.5, capa: "img/lil uzi vert vs the world.jpg", fotoArtista: "img/artistas/lil uzi vert.jpg" },
    { id: 6, nome: "good kid, m.A.A.d city", artista: "Kendrick Lamar", genero: "Hip-Hop / West Coast", nota: 5, capa: "img/gkmc.jpg", fotoArtista: "img/artistas/kendrick.jpg" },
    { id: 7, nome: "Culture III", artista: "Migos", genero: "Hip-Hop / Trap", nota: 4.5, capa: "img/cultureiii.jpg", fotoArtista: "img/artistas/migos.jpg" },
    { id: 8, nome: "?", artista: "XXXTentacion", genero: "Hip-Hop / Emo Rap", nota: 4.5, capa: "img/xtentacion.jpg", fotoArtista: "img/artistas/xxxtentacion.jpg" },
    { id: 9, nome: "Tha Carter III", artista: "Lil Wayne", genero: "Hip-Hop", nota: 5, capa: "img/thacarteriii.jpg", fotoArtista: "img/artistas/lil wayne.jpg" },
    { id: 10, nome: "Barter 6", artista: "Young Thug", genero: "Hip-Hop / Trap", nota: 4.5, capa: "img/barter6.jpg", fotoArtista: "img/artistas/young thug.jpg" },
    { id: 11, nome: "The College Dropout", artista: "Kanye West", genero: "Hip-Hop", nota: 5, capa: "img/tcd.jpg", fotoArtista: "img/artistas/kanye.jpg" },
    { id: 12, nome: "Aquemini", artista: "Outkast", genero: "Hip-Hop / Southern Rap", nota: 5, capa: "img/aquemini.jpg", fotoArtista: "img/artistas/outkast.jpg" },
    { id: 13, nome: "System of a Down", artista: "System of a Down", genero: "Alternative Metal", nota: 4.5, capa: "img/soad.jpg", fotoArtista: "img/artistas/system.jpg" },
    { id: 14, nome: "A Night at the Opera", artista: "Queen", genero: "Rock", nota: 5, capa: "img/anato.jpg", fotoArtista: "img/artistas/queen.jpg" },
    { id: 15, nome: "The Black Parade", artista: "My Chemical Romance", genero: "Alternative Rock / Emo", nota: 5, capa: "img/tbp.jpg", fotoArtista: "img/artistas/mcr.jpg" },
    { id: 16, nome: "Nevermind", artista: "Nirvana", genero: "Grunge / Alternative Rock", nota: 5, capa: "img/nevermind.jpg", fotoArtista: "img/artistas/nirvana.jpg" },
    { id: 17, nome: "Off the Wall", artista: "Michael Jackson", genero: "Pop / Disco / R&B", nota: 5, capa: "img/ofw.jpg", fotoArtista: "img/artistas/michael jackson.jpg" },
    { id: 18, nome: "Abbey Road", artista: "The Beatles", genero: "Rock / Pop Rock", nota: 5, capa: "img/abbey.jpg", fotoArtista: "img/artistas/beatles.jpg" },
    { id: 19, nome: "Currents", artista: "Tame Impala", genero: "Psychedelic Pop / Indie", nota: 5, capa: "img/currents.jpg", fotoArtista: "img/artistas/tame.jpg" },
    { id: 20, nome: "Born to Die", artista: "Lana Del Rey", genero: "Pop / Dream Pop", nota: 4.5, capa: "img/btd.jpg", fotoArtista: "img/artistas/lana del rey.jpg" },
    { id: 21, nome: "Blonde", artista: "Frank Ocean", genero: "Alternative R&B", nota: 5, capa: "img/blond.jpg", fotoArtista: "img/artistas/frank ocean.jpg" },
    { id: 22, nome: "The Dark Side of the Moon", artista: "Pink Floyd", genero: "Progressive Rock", nota: 5, capa: "img/tdsotm.jpg", fotoArtista: "img/artistas/pink floyd.jpg" },
];

// Se uma capa original falhar, tenta a arte SVG correspondente uma única vez.
// O app.js continua tratando falhas do SVG e de todas as demais imagens.
if (typeof document !== "undefined") {
    const reservas = new Map(
        window.albuns.map(({ id, capa }) => [capa, "img/capas/" + String(id).padStart(2, "0") + ".svg"])
    );

    window.addEventListener("error", (evento) => {
        const imagem = evento.target;
        if (!(imagem instanceof HTMLImageElement) || !imagem.closest(".capa-wrap")) return;
        const reserva = reservas.get(imagem.getAttribute("src"));
        if (!reserva) return;
        // Deixe o tratamento de imagem indisponível para a falha da própria reserva.
        evento.stopPropagation();
        imagem.src = reserva;
    }, true);
}
