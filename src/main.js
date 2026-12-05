import "./style.css";
import { verificarSaude, quemSouEu, sair } from "./api.js";
import { telaLogin } from "./pages/login.js";
import { telaMilitares } from "./pages/militares.js";
import { telaNovaMateriais, telaMateriais } from "./pages/materiais.js";
import { telaAcessos } from "./pages/acessos.js";

const app = document.querySelector("#app");
const menu = document.querySelector("#menu");
const conta = document.querySelector("#conta");

// Rotas liberadas para todos e rotas só do administrador
const rotasComuns = {
  "#/materiais/nova": telaNovaMateriais,
  "#/materiais": telaMateriais,
};
const rotasAdmin = {
  "#/militares": telaMilitares,
  "#/acessos": telaAcessos,
};

let usuario = null; // quem está logado (null = ninguém)

function atualizarCabecalho() {
  menu.hidden = !usuario;
  conta.hidden = !usuario;
  document.querySelector("#usuario").textContent = usuario
    ? `${usuario.nome} (${usuario.matricula})`
    : "";
  for (const link of document.querySelectorAll("nav a[data-admin]")) {
    link.hidden = usuario?.perfil !== "admin";
  }
}

function navegar() {
  menu.removeAttribute("open");
  if (!usuario) return telaLogin(app, entrou);

  const rotas = usuario.perfil === "admin" ? { ...rotasComuns, ...rotasAdmin } : rotasComuns;
  const rota = rotas[location.hash] ? location.hash : "#/materiais";
  for (const link of document.querySelectorAll("nav a")) {
    if (link.getAttribute("href") === rota) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  rotas[rota](app);
}

function entrou(militar) {
  usuario = militar;
  history.replaceState(null, "", "#/materiais");
  atualizarCabecalho();
  navegar();
}

function saiu() {
  usuario = null;
  atualizarCabecalho();
  navegar();
}

window.addEventListener("hashchange", navegar);
window.addEventListener("sessao-expirada", saiu);

document.querySelector("#sair").addEventListener("click", async () => {
  try {
    await sair();
  } catch {
    // se falhar, saímos da tela mesmo assim
  }
  saiu();
});

// Fecha o menu ao clicar fora dele
document.addEventListener("click", (evento) => {
  if (!menu.contains(evento.target)) menu.removeAttribute("open");
});

// Ao abrir o site, descobre se já existe uma sessão ativa
quemSouEu()
  .then((militar) => {
    usuario = militar;
  })
  .catch(() => {
    usuario = null;
  })
  .finally(() => {
    atualizarCabecalho();
    navegar();
  });

// Indicador de status da API no rodapé
const statusApi = document.querySelector("#status-api");
verificarSaude()
  .then((saude) => statusApi && (statusApi.textContent = `${saude.status}, banco: ${saude.banco}`))
  .catch(() => statusApi && (statusApi.textContent = "fora do ar"));
