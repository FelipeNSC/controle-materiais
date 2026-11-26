import "./style.css";

const app = document.querySelector("#app");

app.innerHTML = `
  <h1>Controle de Materiais</h1>
  <p id="status">Verificando API...</p>
`;

async function verificarApi() {
  const status = document.querySelector("#status");
  try {
    const resposta = await fetch("/api/health");
    const dados = await resposta.json();
    status.textContent = `API: ${dados.status} - ${dados.message}`;
  } catch (erro) {
    status.textContent = "API indisponível";
  }
}

verificarApi();
