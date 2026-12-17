# MusicalySonic

O MusicalySonic é um site para explorar álbuns, dar notas e escrever resenhas. Criei o projeto para reunir em um só lugar os discos que ouvi e o que achei de cada um.

<!-- Quando o GitHub Pages estiver ativo, confira o endereço e remova os marcadores de comentário da linha abaixo. -->
<!-- [Acessar o MusicalySonic](https://pyerre22.github.io/MusicalySonic/) -->

## Experimente

Busque por **Playboi Carti** e abra *Die Lit*. Na página do álbum, dê uma nota de 4,5 estrelas e escreva uma resenha. Volte ao catálogo e abra **Avaliações** para encontrar o disco com a sua nota e um trecho do que escreveu.

## Funcionalidades

- Explore um catálogo de 22 álbuns com um destaque diferente a cada semana.
- Busque por álbum, artista ou gênero e ordene os resultados por título, artista ou nota.
- Avalie discos de 0,5 a 5 estrelas e edite resenhas de até 3.000 caracteres.
- Organize sua coleção e marque seus álbuns favoritos.
- Navegue pelo teclado ou por toque, com uma página para cada álbum e a foto do artista ao fundo.

## Como o site foi construído

Usei **HTML5** para estruturar as páginas, **CSS Grid e Flexbox** para adaptar o layout a diferentes telas e **JavaScript puro** para controlar a busca, os filtros e a biblioteca pessoal.

Um mesmo álbum pode aparecer no catálogo, nos favoritos e na coleção. Ao mudar uma nota, o JavaScript atualiza os controles desse disco nas listas em que ele aparece. Na primeira versão, adicionar um álbum à coleção recriava os 22 cartões do catálogo. Na versão atual, os 22 cartões são reaproveitados.

As notas, resenhas e listas ficam no `localStorage` do navegador. Elas permanecem após recarregar a página, mas não são sincronizadas entre dispositivos.

## Como executar localmente

1. Baixe ou clone este repositório.
2. Abra a pasta que contém `index.html` no VS Code.
3. Com a extensão Live Server instalada, clique com o botão direito em `index.html` e escolha **Open with Live Server**.

Se tiver Python 3 instalado, também pode iniciar um servidor na pasta do projeto com o comando abaixo.

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Nesse caso, abra [o site local](http://127.0.0.1:8000/) no navegador.

## Autor

[Thiago Pyerre](https://github.com/pyerre22) · Estudante de Análise e Desenvolvimento de Sistemas
