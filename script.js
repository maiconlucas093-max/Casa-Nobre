
// CASA NOBRE — FUNCIONALIDADES

// MENU MOBILE
const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const menuAberto = navigation.classList.toggle("active");

    menuToggle.setAttribute("aria-expanded", menuAberto);
    menuToggle.setAttribute(
      "aria-label",
      menuAberto ? "Fechar menu" : "Abrir menu"
    );
  });

  navigation.querySelectorAll("a").forEach((link) => {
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

// CONEXÃO COM SUPABASE
async function carregarCategorias() {
  const grade = document.getElementById("departmentGrid");

  if (!grade) return;

  try {
    const config = window.CASA_NOBRE_CONFIG;

    if (!config || !window.supabase) {
      throw new Error("Configuração do Supabase não encontrada.");
    }

    const client = window.supabase.createClient(
      config.SUPABASE_URL,
      config.SUPABASE_ANON_KEY
    );

    const { data, error } = await client
      .from("categories")
      .select("name, icon, sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) throw error;

    grade.replaceChildren();

    if (!data || data.length === 0) {
      grade.textContent = "Nenhuma categoria disponível no momento.";
      return;
    }

    data.forEach((categoria, index) => {
      const card = document.createElement("a");
      card.href = "#destaques";
      card.className = "department-card";

      const numero = document.createElement("span");
      numero.className = "department-number";
      numero.textContent = String(index + 1).padStart(2, "0");

      const titulo = document.createElement("h3");
      titulo.textContent = `${categoria.icon || "🏡"} ${categoria.name}`;

      const link = document.createElement("span");
      link.textContent = "Descobrir →";

      card.append(numero, titulo, link);
      grade.appendChild(card);
    });

  } catch (error) {
    console.error("Erro ao carregar categorias:", error);
    grade.textContent =
      "Não foi possível carregar as categorias. Tente novamente mais tarde.";
  }
}

carregarCategorias();
