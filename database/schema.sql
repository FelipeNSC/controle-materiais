SET NAMES utf8mb4;

DROP DATABASE IF EXISTS controle_materiais;
CREATE DATABASE controle_materiais
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE controle_materiais;

CREATE TABLE categorias (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(60) NOT NULL,
  CONSTRAINT uq_categorias_nome UNIQUE (nome)
) ENGINE=InnoDB;

CREATE TABLE setores (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL,
  sigla VARCHAR(15) NULL,
  CONSTRAINT uq_setores_nome UNIQUE (nome)
) ENGINE=InnoDB;

CREATE TABLE fornecedores (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  cnpj CHAR(14) NULL,
  telefone VARCHAR(20) NULL,
  email VARCHAR(120) NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_fornecedores_cnpj UNIQUE (cnpj)
) ENGINE=InnoDB;

CREATE TABLE militares (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  re VARCHAR(10) NOT NULL,
  nome_guerra VARCHAR(40) NOT NULL,
  nome_completo VARCHAR(120) NOT NULL,
  posto_graduacao VARCHAR(30) NOT NULL,
  setor_id INT UNSIGNED NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_militares_re UNIQUE (re),
  CONSTRAINT fk_militares_setor FOREIGN KEY (setor_id)
    REFERENCES setores (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE materiais (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(30) NOT NULL,
  nome VARCHAR(100) NOT NULL,
  descricao TEXT NULL,
  unidade VARCHAR(20) NOT NULL DEFAULT 'un',
  quantidade_estoque INT NOT NULL DEFAULT 0,
  estoque_minimo INT NOT NULL DEFAULT 0,
  categoria_id INT UNSIGNED NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_materiais_codigo UNIQUE (codigo),
  CONSTRAINT ck_materiais_estoque CHECK (quantidade_estoque >= 0),
  CONSTRAINT ck_materiais_minimo CHECK (estoque_minimo >= 0),
  CONSTRAINT fk_materiais_categoria FOREIGN KEY (categoria_id)
    REFERENCES categorias (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE entradas (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  fornecedor_id INT UNSIGNED NOT NULL,
  militar_id INT UNSIGNED NOT NULL,
  data_entrada DATE NOT NULL,
  nota_fiscal VARCHAR(30) NULL,
  observacao VARCHAR(255) NULL,
  CONSTRAINT fk_entradas_fornecedor FOREIGN KEY (fornecedor_id)
    REFERENCES fornecedores (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_entradas_militar FOREIGN KEY (militar_id)
    REFERENCES militares (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE entrada_itens (
  entrada_id INT UNSIGNED NOT NULL,
  material_id INT UNSIGNED NOT NULL,
  quantidade INT NOT NULL,
  PRIMARY KEY (entrada_id, material_id),
  CONSTRAINT ck_entrada_itens_qtd CHECK (quantidade > 0),
  CONSTRAINT fk_entrada_itens_entrada FOREIGN KEY (entrada_id)
    REFERENCES entradas (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_entrada_itens_material FOREIGN KEY (material_id)
    REFERENCES materiais (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE requisicoes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  setor_id INT UNSIGNED NOT NULL,
  solicitante_id INT UNSIGNED NOT NULL,
  data_requisicao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status ENUM('pendente', 'atendida', 'cancelada') NOT NULL DEFAULT 'pendente',
  observacao VARCHAR(255) NULL,
  CONSTRAINT fk_requisicoes_setor FOREIGN KEY (setor_id)
    REFERENCES setores (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_requisicoes_solicitante FOREIGN KEY (solicitante_id)
    REFERENCES militares (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE requisicao_itens (
  requisicao_id INT UNSIGNED NOT NULL,
  material_id INT UNSIGNED NOT NULL,
  quantidade INT NOT NULL,
  PRIMARY KEY (requisicao_id, material_id),
  CONSTRAINT ck_requisicao_itens_qtd CHECK (quantidade > 0),
  CONSTRAINT fk_requisicao_itens_req FOREIGN KEY (requisicao_id)
    REFERENCES requisicoes (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_requisicao_itens_material FOREIGN KEY (material_id)
    REFERENCES materiais (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;