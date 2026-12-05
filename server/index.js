import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET?.trim();
const ARQUIVO = new URL("./dados.json", import.meta.url);

if (!JWT_SECRET) {
  console.error("Defina JWT_SECRET no arquivo .env");
  process.exit(1);
}

app.use(express.json());

// ---------- Dados salvos em arquivo (sobrevivem ao reinício) ----------
const dados = existsSync(ARQUIVO)
  ? JSON.parse(readFileSync(ARQUIVO, "utf8"))
  : { militares: [], materiais: [], acessos: [], proximoId: 1 };

function salvar() {
  writeFileSync(ARQUIVO, JSON.stringify(dados, null, 2));
}

// ---------- Senhas: guardamos só o hash bcrypt ----------
const gerarHash = (senha) => bcrypt.hashSync(senha, 10);
const publico = ({ senhaHash, ...resto }) => resto; // nunca devolver o hash

const normalizarMatricula = (matricula) => String(matricula ?? "").trim();

// Cria o administrador inicial se ainda não existir
if (!dados.militares.some((m) => m.perfil === "admin")) {
  const matricula = normalizarMatricula(process.env.ADMIN_MATRICULA);
  const senha = process.env.ADMIN_SENHA?.trim();
  if (!matricula || !senha) {
    console.error("Defina ADMIN_MATRICULA e ADMIN_SENHA no arquivo .env");
    process.exit(1);
  }
  dados.militares.push({
    id: dados.proximoId++,
    nome: "Administrador",
    matricula,
    perfil: "admin",
    senhaHash: gerarHash(senha),
  });
  salvar();
}

// ---------- Registro de acessos ----------
function registrarAcesso(evento, militar, req, matriculaTentada = null) {
  dados.acessos.push({
    data: new Date().toISOString(),
    evento, // "login", "logout" ou "login_falhou"
    militarId: militar?.id ?? null,
    nome: militar?.nome ?? null,
    matricula: militar?.matricula ?? matriculaTentada,
    ip: req.ip,
  });
  salvar();
}

// ---------- Middlewares ----------
// Confere o token JWT antes de cada rota protegida. Sem token ou inválido: 401
function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? "").split(" ");
  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ erro: "Token não informado." });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET); // confere assinatura e validade
    const militar = dados.militares.find((m) => m.id === Number(payload.sub));
    if (!militar) return res.status(401).json({ erro: "Usuário não encontrado." });
    req.militar = militar;
    next();
  } catch {
    res.status(401).json({ erro: "Token inválido ou expirado." });
  }
}

function exigirAdmin(req, res, next) {
  if (req.militar.perfil !== "admin") {
    return res.status(403).json({ erro: "Apenas administradores podem fazer isso." });
  }
  next();
}

// ---------- Rotas públicas ----------
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", banco: "arquivo JSON" });
});

app.post("/api/auth/login", (req, res) => {
  const { matricula, senha } = req.body ?? {};
  const matriculaNormalizada = normalizarMatricula(matricula);
  const militar = dados.militares.find((m) => m.matricula === matriculaNormalizada);
  if (!militar || typeof senha !== "string" || !bcrypt.compareSync(senha, militar.senhaHash)) {
    registrarAcesso("login_falhou", militar, req, matriculaNormalizada);
    return res.status(401).json({ erro: "Matrícula ou senha incorretas." });
  }
  const token = jwt.sign({ perfil: militar.perfil }, JWT_SECRET, {
    subject: String(militar.id),
    expiresIn: "8h",
  });
  registrarAcesso("login", militar, req);
  res.json({ token, usuario: publico(militar) });
});

// ---------- Daqui para baixo, tudo exige token ----------
app.use("/api", autenticar);

app.get("/api/auth/eu", (req, res) => res.json(publico(req.militar)));

// O token não pode ser "cancelado" no servidor; o frontend o descarta.
// Esta rota existe para registrar a saída no histórico de acessos.
app.post("/api/auth/logout", (req, res) => {
  registrarAcesso("logout", req.militar, req);
  res.status(204).end();
});

// Materiais (qualquer militar logado)
app.get("/api/materiais", (req, res) => res.json(dados.materiais));

app.post("/api/materiais", (req, res) => {
  const { nome, quantidade } = req.body ?? {};
  if (!nome || !quantidade) {
    return res.status(400).json({ erro: "Nome e quantidade são obrigatórios." });
  }
  const material = {
    id: dados.proximoId++,
    ...req.body,
    registradoPor: req.militar.nome,
    registradoEm: new Date().toISOString(),
  };
  dados.materiais.push(material);
  salvar();
  res.status(201).json(material);
});

// Militares e acessos (somente administrador)
app.use("/api/militares", exigirAdmin);
app.use("/api/acessos", exigirAdmin);

app.get("/api/militares", (req, res) => res.json(dados.militares.map(publico)));

app.post("/api/militares", (req, res) => {
  const { nome, senha, posto, perfil } = req.body ?? {};
  const matricula = normalizarMatricula(req.body?.matricula);
  if (!nome || !matricula || !senha) {
    return res.status(400).json({ erro: "Nome, matrícula e senha são obrigatórios." });
  }
  if (senha.length < 6) {
    return res.status(400).json({ erro: "A senha precisa ter pelo menos 6 caracteres." });
  }
  if (dados.militares.some((m) => m.matricula === matricula)) {
    return res.status(409).json({ erro: "Já existe um militar com essa matrícula." });
  }
  const militar = {
    id: dados.proximoId++,
    nome,
    matricula,
    posto: posto ?? "",
    perfil: perfil === "admin" ? "admin" : "militar",
    senhaHash: gerarHash(senha),
  };
  dados.militares.push(militar);
  salvar();
  res.status(201).json(publico(militar));
});

app.put("/api/militares/:id", (req, res) => {
  const militar = dados.militares.find((m) => m.id === Number(req.params.id));
  if (!militar) return res.status(404).json({ erro: "Militar não encontrado." });
  const { nome, posto, senha } = req.body ?? {};
  if (nome) militar.nome = nome;
  if (posto !== undefined) militar.posto = posto;
  if (senha) {
    if (senha.length < 6) {
      return res.status(400).json({ erro: "A senha precisa ter pelo menos 6 caracteres." });
    }
    militar.senhaHash = gerarHash(senha);
  }
  salvar();
  res.json(publico(militar));
});

app.delete("/api/militares/:id", (req, res) => {
  const id = Number(req.params.id);
  if (id === req.militar.id) {
    return res.status(400).json({ erro: "Você não pode excluir o seu próprio usuário." });
  }
  dados.militares = dados.militares.filter((m) => m.id !== id);
  salvar();
  res.status(204).end();
});

app.get("/api/acessos", (req, res) => {
  res.json([...dados.acessos].reverse().slice(0, 200));
});

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});
