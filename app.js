// ===== CONFIGURAÇÃO INICIAL =====
const CHAVE_API = "7b3ff00b";
const URL_BASE = "https://www.omdbapi.com/";

// ===== CONEXÃO COM O HTML =====
const campoBusca = document.getElementById("campo-busca");
const listaResultados = document.getElementById("lista-resultados");
const mensagemStatus = document.getElementById("mensagem-status");

// ===== VARIÁVEIS DE CONTROLE =====
let termoBusca = "";
let paginaAtual = 1;

// ===== FUNÇÃO DO BOTÃO "BUSCAR" =====
function buscarFilmes() {
  termoBusca = campoBusca.value.trim();
  paginaAtual = 1;
  pesquisarFilmes();
}

// ===== FUNÇÕES DE PAGINAÇÃO =====
function proximaPagina() {
  paginaAtual++;
  pesquisarFilmes();
}

function paginaAnterior() {
  if (paginaAtual > 1) {
    paginaAtual--;
    pesquisarFilmes();
  }
}

// ===== FUNÇÃO PRINCIPAL DE PESQUISA =====
async function pesquisarFilmes() {
  const ano = document.getElementById("campo-ano")?.value.trim();
  const ator = document.getElementById("campo-ator")?.value.trim();

  if (!termoBusca && !ano && !ator) {
    mensagemStatus.textContent = "Digite um título, ano ou ator para pesquisar.";
    listaResultados.innerHTML = "";
    return;
  }

  mensagemStatus.textContent = "🔄 Buscando filmes, aguarde...";
  listaResultados.innerHTML = "";

  try {
    let url;

    // ===== CASO 1: Busca apenas pelo ano =====
    if (!termoBusca && ano && !ator) {
      url = `${URL_BASE}?apikey=${CHAVE_API}&s=movie&y=${encodeURIComponent(ano)}&page=${paginaAtual}`;
    }
    // ===== CASO 2: Busca apenas por ator =====
    else if (ator && !termoBusca) {
      // Busca genérica para depois filtrar pelo ator
      url = `${URL_BASE}?apikey=${CHAVE_API}&s=the&page=${paginaAtual}`;
    }
    // ===== CASO 3: Busca por título (com ou sem ano/ator) =====
    else {
      url = `${URL_BASE}?apikey=${CHAVE_API}&page=${paginaAtual}`;
      if (termoBusca) url += `&s=${encodeURIComponent(termoBusca)}`;
      if (ano) url += `&y=${encodeURIComponent(ano)}`;
    }

    const resposta = await fetch(url);
    const dados = await resposta.json();

    if (dados.Response === "False") {
      mensagemStatus.textContent = "Nenhum resultado encontrado.";
      listaResultados.innerHTML = "";
      return;
    }

    let filmes = dados.Search;

    // ===== FILTRAR POR ATOR =====
    if (ator) {
      const resultadosComAtores = [];
      for (const f of filmes) {
        const detalhesURL = `${URL_BASE}?apikey=${CHAVE_API}&t=${encodeURIComponent(f.Title)}`;
        const detalhesResp = await fetch(detalhesURL);
        const detalhes = await detalhesResp.json();

        if (detalhes.Actors && detalhes.Actors.toLowerCase().includes(ator.toLowerCase())) {
          resultadosComAtores.push(f);
        }
      }
      filmes = resultadosComAtores;
    }

    if (filmes.length === 0) {
      mensagemStatus.textContent = "Nenhum filme encontrado com esses filtros.";
      listaResultados.innerHTML = "";
      return;
    }

    exibirFilmes(filmes);

    // ===== Mensagem dinâmica =====
    if (ator && !termoBusca && !ano) {
      mensagemStatus.textContent = `Página ${paginaAtual} — mostrando filmes com o ator "${ator}"`;
    } else if (ano && !termoBusca && !ator) {
      mensagemStatus.textContent = `Página ${paginaAtual} — mostrando filmes lançados em ${ano}`;
    } else {
      mensagemStatus.textContent = `Página ${paginaAtual} — resultados para "${termoBusca || ator}"${ano ? " (" + ano + ")" : ""}`;
    }

  } catch (erro) {
    console.error(erro);
    mensagemStatus.textContent = "❌ Erro ao buscar dados. Verifique sua conexão.";
  }
}

// ===== FUNÇÃO PARA MOSTRAR FILMES =====
function exibirFilmes(filmes) {
  listaResultados.innerHTML = "";

  filmes.forEach(filme => {
    const div = document.createElement("div");
    div.classList.add("card");

    const poster = filme.Poster !== "N/A"
      ? filme.Poster
      : "https://via.placeholder.com/300x450?text=Sem+Poster";

    div.innerHTML = `
      <img src="${poster}" alt="Pôster do filme ${filme.Title}">
      <h3>${filme.Title}</h3>
      <p>Ano: ${filme.Year}</p>
    `;

    listaResultados.appendChild(div);
  });
}
