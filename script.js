
// CASA NOBRE — LOJA INTEGRADA AO SUPABASE

"use strict";

// MENU MOBILE
const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const aberto = navigation.classList.toggle("active");

    menuToggle.setAttribute("aria-expanded", String(aberto));
    menuToggle.setAttribute(
      "aria-label",
      aberto ? "Fechar menu" : "Abrir menu"
    );
  });

  navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navigation.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Abrir menu");
    });
  });
}

// ANO DO RODAPÉ
const currentYear = document.getElementById("currentYear");

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

// SUPABASE
const config = window.CASA_NOBRE_CONFIG;

let supabaseClient = null;
let categorias = [];
let produtos = [];
let categoriaSelecionada = "Todas";

function criarElemento(tag, classe, texto) {
  const elemento = document.createElement(tag);

  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;

  return elemento;
}

function linkAfiliadoValido(valor) {
  try {
    const url = new URL(valor);
    const host = url.hostname.toLowerCase();

    const dominioValido =
      host === "meli.la" ||
      /(^|\.)mercadolivre\.com(\.br)?$|(^|\.)mercadolibre\.com$/
        .test(host);

    return url.protocol === "https:" && dominioValido;
  } catch {
    return false;
  }
}


function formatarPreco(valor) {
  const numero = Number(valor);

  if (!Number.isFinite(numero) || numero <= 0) {
    return "Consulte o preço";
  }

  return numero.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

// CATEGORIAS
function renderizarCategorias() {
  const grade = document.getElementById("departmentGrid");

  if (!grade) return;

  grade.replaceChildren();

  categorias.forEach((categoria, index) => {
    const card = criarElemento("button", "department-card");
    card.type = "button";

    const numero = criarElemento(
      "span",
      "department-number",
      String(index + 1).padStart(2, "0")
    );

    const titulo = criarElemento(
      "h3",
      "",
      `${categoria.icon || "🏡"} ${categoria.name}`
    );

    const chamada = criarElemento(
      "span",
      "",
      "Descobrir →"
    );

    card.append(numero, titulo, chamada);

    card.addEventListener("click", () => {
      selecionarCategoria(categoria.name);

      document.getElementById("destaques")
        ?.scrollIntoView({ behavior: "smooth" });
    });

    grade.appendChild(card);
  });
}

// FILTROS DE PRODUTOS
function renderizarFiltros() {
  const area = document.getElementById("productFilters");

  if (!area) return;

  area.replaceChildren();

  const nomes = ["Todas", ...categorias.map(c => c.name)];

  nomes.forEach(nome => {
    const botao = criarElemento(
      "button",
      "product-filter",
      nome
    );

    botao.type = "button";

    const ativo = categoriaSelecionada === nome;

    if (ativo) botao.classList.add("active");

    botao.setAttribute("aria-pressed", String(ativo));

    botao.addEventListener("click", () => {
      selecionarCategoria(nome);
    });

    area.appendChild(botao);
  });
}

function selecionarCategoria(nome) {
  categoriaSelecionada = nome;

  renderizarFiltros();
  renderizarProdutos();
}

// CARTÕES DE PRODUTOS
function criarCardProduto(produto) {
  const card = criarElemento("article", "product-card");

  const imagemArea = criarElemento("div", "product-image");

  if (produto.image_url) {
    try {
      const urlImagem = new URL(produto.image_url);

      if (["https:", "http:"].includes(urlImagem.protocol)) {
        const imagem = document.createElement("img");

        imagem.src = urlImagem.href;
        imagem.alt = produto.name || "Produto Casa Nobre";
        imagem.loading = "lazy";

        imagemArea.appendChild(imagem);
      }
    } catch {
      // Mantém o espaço reservado se a imagem for inválida.
    }
  }

  if (!imagemArea.hasChildNodes()) {
    imagemArea.appendChild(
      criarElemento("span", "product-image-placeholder", "CASA NOBRE")
    );
  }

  const informacoes = criarElemento("div", "product-info");

  if (produto.category) {
    informacoes.appendChild(
      criarElemento("span", "product-category", produto.category)
    );
  }

  if (produto.brand) {
    informacoes.appendChild(
      criarElemento("span", "product-brand", produto.brand)
    );
  }

  informacoes.appendChild(
    criarElemento("h3", "product-name", produto.name)
  );

  if (produto.description) {
    informacoes.appendChild(
      criarElemento("p", "product-description", produto.description)
    );
  }

  informacoes.appendChild(
    criarElemento("p", "product-price", formatarPreco(produto.price))
  );

  if (linkAfiliadoValido(produto.affiliate_url)) {
    const comprar = criarElemento(
      "a",
      "product-buy-button",
      "Ver produto no Mercado Livre →"
    );

    comprar.href = produto.affiliate_url;
    comprar.target = "_blank";
    comprar.rel = "sponsored nofollow noopener noreferrer";

    informacoes.appendChild(comprar);
  } else {
    informacoes.appendChild(
      criarElemento(
        "span",
        "product-link-unavailable",
        "Link de compra indisponível"
      )
    );
  }

  card.append(imagemArea, informacoes);

  return card;
}

// LISTAGEM E FILTRAGEM
function renderizarProdutos() {
  const grade = document.getElementById("productsGrid");

  if (!grade) return;

  grade.replaceChildren();

  const lista = categoriaSelecionada === "Todas"
    ? produtos
    : produtos.filter(
        produto => produto.category === categoriaSelecionada
      );

  if (lista.length === 0) {
    const mensagem = criarElemento("div", "empty-products");

    mensagem.appendChild(
      criarElemento("span", "", "✧")
    );

    mensagem.appendChild(
      criarElemento(
        "h3",
        "",
        produtos.length === 0
          ? "Estamos preparando nossa seleção"
          : "Nenhum produto nesta categoria"
      )
    );

    mensagem.appendChild(
      criarElemento(
        "p",
        "",
        produtos.length === 0
          ? "Em breve você encontrará novidades para transformar seu lar."
          : "Novos produtos poderão aparecer aqui em breve."
      )
    );

    grade.appendChild(mensagem);
    return;
  }

  lista.forEach(produto => {
    grade.appendChild(criarCardProduto(produto));
  });
}

// BUSCAR DADOS NO SUPABASE
async function carregarLoja() {
  const gradeCategorias = document.getElementById("departmentGrid");
  const gradeProdutos = document.getElementById("productsGrid");

  try {
    if (!config || !window.supabase) {
      throw new Error("Configuração do Supabase não encontrada.");
    }

    supabaseClient = window.supabase.createClient(
      config.SUPABASE_URL,
      config.SUPABASE_ANON_KEY
    );

    const [resultadoCategorias, resultadoProdutos] =
      await Promise.all([
        supabaseClient
          .from("categories")
          .select("name, icon, sort_order")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),

        supabaseClient
          .from("products")
          .select(`
            id,
            name,
            brand,
            category,
            price,
            affiliate_url,
            image_url,
            description,
            created_at
          `)
          .eq("active", true)
          .order("created_at", { ascending: false })
      ]);

    if (resultadoCategorias.error) {
      throw resultadoCategorias.error;
    }

    if (resultadoProdutos.error) {
      throw resultadoProdutos.error;
    }

    categorias = resultadoCategorias.data || [];
    produtos = resultadoProdutos.data || [];

    categoriaSelecionada = "Todas";

    renderizarCategorias();
    renderizarFiltros();
    renderizarProdutos();

  } catch (erro) {
    console.error("Erro ao carregar a Casa Nobre:", erro);

    if (gradeCategorias) {
      gradeCategorias.textContent =
        "Não foi possível carregar as categorias.";
    }

    if (gradeProdutos) {
      gradeProdutos.textContent =
        "Não foi possível carregar os produtos. Tente novamente mais tarde.";
    }
  }
}

carregarLoja();
