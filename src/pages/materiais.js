import { listarMateriais, registrarMateriais } from "../api.js";
import { el, estado, mostrarMensagem, esconderMensagem, hoje } from "../ui.js";

export async function telaMateriais(app) {
  const lista = el("ul", {}, estado("Carregando..."));
  const caixa = el("p", { hidden: "" });
  app.replaceChildren(el("h1", {}, "Materiais"), caixa, lista);

  try {
    const materiais = await listarMateriais();
    lista.replaceChildren(
      ...(materiais.length
        ? materiais.map((m) => el("li", { class: "cartao" }, `${m.nome} (${m.quantidade})`))
        : [estado("Nenhum material registrado.")]),
    );
  } catch (erro) {
    lista.replaceChildren();
    mostrarMensagem(caixa, erro.message, "erro");
  }
}

export function telaNovaMateriais(app) {
  const caixa = el("p", { hidden: "" });
  const nome = el("input", { name: "nome", required: "" });
  const quantidade = el("input", { name: "quantidade", type: "number", required: "" });
  const data = el("input", { name: "data", type: "date", value: hoje() });

  const form = el(
    "form",
    {
      onsubmit: async (evento) => {
        evento.preventDefault();
        esconderMensagem(caixa);
        try {
          await registrarMateriais({
            nome: nome.value,
            quantidade: Number(quantidade.value),
            data: data.value,
          });
          mostrarMensagem(caixa, "Material registrado!");
          form.reset();
        } catch (erro) {
          mostrarMensagem(caixa, erro.message, "erro");
        }
      },
    },
    el("label", {}, "Nome ", nome),
    el("label", {}, "Quantidade ", quantidade),
    el("label", {}, "Data ", data),
    el("button", { type: "submit" }, "Registrar"),
  );

  app.replaceChildren(el("h1", {}, "Registrar materiais"), caixa, form);
}
