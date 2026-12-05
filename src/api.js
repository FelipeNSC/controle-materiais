const CHAVE_TOKEN = "token";
export const lerToken = () => localStorage.getItem(CHAVE_TOKEN);

// Todas as chamadas à API passam por aqui. As telas nunca usam fetch diretamente.
async function requisicao(caminho, opcoes = {}) {
  const token = lerToken();
  let resposta;
  try {
    resposta = await fetch(`/api${caminho}`, {
      ...opcoes,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}), // envia o token em toda requisição
        ...opcoes.headers,
      },
    });
  } catch {
    throw new Error("Sem conexão com o servidor. Verifique se o backend está rodando.");
  }
  if (resposta.status === 204) return null; // resposta sem corpo
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    // Token ausente, inválido ou vencido: descarta e volta para o login
    if (resposta.status === 401 && caminho !== "/auth/login") {
      localStorage.removeItem(CHAVE_TOKEN);
      window.dispatchEvent(new Event("sessao-expirada"));
    }
    throw new Error(
      dados?.erro ?? `A API não respondeu (erro ${resposta.status}). Ela está rodando?`,
    );
  }
  return dados;
}

// Autenticação
export async function entrar(matricula, senha) {
  const { token, usuario } = await requisicao("/auth/login", {
    method: "POST",
    body: JSON.stringify({ matricula, senha }),
  });
  localStorage.setItem(CHAVE_TOKEN, token); // o frontend guarda o token
  return usuario;
}

export async function sair() {
  try {
    await requisicao("/auth/logout", { method: "POST" });
  } finally {
    localStorage.removeItem(CHAVE_TOKEN);
  }
}

export async function quemSouEu() {
  if (!lerToken()) throw new Error("Sem sessão.");
  return requisicao("/auth/eu");
}

export const listarAcessos = () => requisicao("/acessos");

// Militares
export const listarMilitares = () => requisicao("/militares");
export const criarMilitar = (militar) =>
  requisicao("/militares", { method: "POST", body: JSON.stringify(militar) });
export const atualizarMilitar = (id, militar) =>
  requisicao(`/militares/${id}`, { method: "PUT", body: JSON.stringify(militar) });
export const excluirMilitar = (id) => requisicao(`/militares/${id}`, { method: "DELETE" });

// Materiais
export const listarMateriais = () => requisicao("/materiais");
export const registrarMateriais = (material) =>
  requisicao("/materiais", { method: "POST", body: JSON.stringify(material) });

// Saúde da API
export const verificarSaude = () => requisicao("/health");
