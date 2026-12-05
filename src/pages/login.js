import { entrar } from "../api.js";
import { el, mostrarMensagem, esconderMensagem } from "../ui.js";

export function telaLogin(app, aoEntrar) {
  const caixa = el("p", { hidden: "" });
  const matricula = el("input", { name: "matricula", required: "", autocomplete: "username" });
  const senha = el("input", {
    name: "senha",
    type: "password",
    required: "",
    autocomplete: "current-password",
  });

  const form = el(
    "form",
    {
      onsubmit: async (evento) => {
        evento.preventDefault();
        esconderMensagem(caixa);
        try {
          const militar = await entrar(matricula.value.trim(), senha.value);
          aoEntrar(militar);
        } catch (erro) {
          mostrarMensagem(caixa, erro.message, "erro");
          senha.value = "";
        }
      },
    },
    el("label", {}, "Matrícula ", matricula),
    el("label", {}, "Senha ", senha),
    el("button", { type: "submit" }, "Entrar"),
  );

  app.replaceChildren(el("h1", {}, "Entrar"), caixa, form);
  matricula.focus();
}
