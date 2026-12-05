import { listarMilitares, criarMilitar, atualizarMilitar, excluirMilitar } from "../api.js";
import { el, estado, mostrarMensagem, esconderMensagem } from "../ui.js";

export function telaMilitares(app) {
  const caixa = el("p", { hidden: "" });
  const lista = el("ul");
  const nome = el("input", { name: "nome", required: "", placeholder: "Ex.: Ana Souza" });
  const posto = el("input", { name: "posto", placeholder: "Ex.: Sargento" });
  const matricula = el("input", { name: "matricula", required: "" });
  const senha = el("input", {
    name: "senha",
    type: "password",
    required: "",
    minlength: "6",
    autocomplete: "new-password",
  });
  const perfil = el(
    "select",
    { name: "perfil" },
    el("option", { value: "militar" }, "Militar"),
    el("option", { value: "admin" }, "Administrador"),
  );

  async function carregar() {
    lista.replaceChildren(estado("Carregando..."));
    try {
      const militares = await listarMilitares();
      lista.replaceChildren(
        ...(militares.length ? militares.map(itemMilitar) : [estado("Nenhum militar cadastrado.")]),
      );
    } catch (erro) {
      lista.replaceChildren();
      mostrarMensagem(caixa, erro.message, "erro");
    }
  }

  // Executa uma ação e mostra o resultado na caixa de mensagem
  async function executar(acao, sucesso) {
    try {
      await acao();
      mostrarMensagem(caixa, sucesso);
      await carregar();
    } catch (erro) {
      mostrarMensagem(caixa, erro.message, "erro");
    }
  }

  function itemMilitar(m) {
    const titulo = `${m.posto ? m.posto + " " : ""}${m.nome} · matrícula ${m.matricula}`;
    return el(
      "li",
      { class: "cartao linha" },
      el("span", {}, m.perfil === "admin" ? `${titulo} (admin)` : titulo),
      el(
        "span",
        { class: "acoes" },
        el(
          "button",
          {
            type: "button",
            class: "secundario",
            onclick: () => {
              const novoNome = prompt("Novo nome:", m.nome);
              if (novoNome?.trim()) {
                executar(
                  () => atualizarMilitar(m.id, { nome: novoNome.trim() }),
                  "Militar atualizado!",
                );
              }
            },
          },
          "Editar",
        ),
        el(
          "button",
          {
            type: "button",
            class: "secundario",
            onclick: () => {
              const nova = prompt(`Nova senha para ${m.nome} (mínimo 6 caracteres):`);
              if (nova)
                executar(() => atualizarMilitar(m.id, { senha: nova }), "Senha redefinida!");
            },
          },
          "Nova senha",
        ),
        el(
          "button",
          {
            type: "button",
            class: "perigo",
            onclick: () => {
              if (confirm(`Excluir ${m.nome}?`)) {
                executar(() => excluirMilitar(m.id), "Militar excluído.");
              }
            },
          },
          "Excluir",
        ),
      ),
    );
  }

  const form = el(
    "form",
    {
      onsubmit: async (evento) => {
        evento.preventDefault();
        esconderMensagem(caixa);
        await executar(
          () =>
            criarMilitar({
              nome: nome.value.trim(),
              posto: posto.value.trim(),
              matricula: matricula.value.trim(),
              senha: senha.value,
              perfil: perfil.value,
            }),
          "Militar cadastrado!",
        );
        form.reset();
      },
    },
    el("label", {}, "Nome ", nome),
    el("label", {}, "Posto / graduação (opcional) ", posto),
    el("label", {}, "Matrícula (usada no login) ", matricula),
    el("label", {}, "Senha inicial ", senha),
    el("label", {}, "Perfil ", perfil),
    el("button", { type: "submit" }, "Cadastrar"),
  );

  app.replaceChildren(el("h1", {}, "Militares"), caixa, form, el("h2", {}, "Cadastrados"), lista);
  carregar();
}
