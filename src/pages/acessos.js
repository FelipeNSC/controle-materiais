import { listarAcessos } from "../api.js";
import { el, estado, mostrarMensagem } from "../ui.js";

const EVENTOS = { login: "Entrou", logout: "Saiu", login_falhou: "Tentativa falha" };

export async function telaAcessos(app) {
  const caixa = el("p", { hidden: "" });
  const lista = el("ul", {}, estado("Carregando..."));
  app.replaceChildren(el("h1", {}, "Registro de acessos"), caixa, lista);

  try {
    const acessos = await listarAcessos();
    lista.replaceChildren(
      ...(acessos.length
        ? acessos.map((a) =>
            el(
              "li",
              { class: `cartao linha acesso-${a.evento}` },
              el(
                "span",
                {},
                `${a.nome ?? "Desconhecido"} (${a.matricula ?? "-"}): ${EVENTOS[a.evento] ?? a.evento}`,
              ),
              el(
                "span",
                { class: "data" },
                `${new Date(a.data).toLocaleString("pt-BR")} · ${a.ip}`,
              ),
            ),
          )
        : [estado("Nenhum acesso registrado.")]),
    );
  } catch (erro) {
    lista.replaceChildren();
    mostrarMensagem(caixa, erro.message, "erro");
  }
}
