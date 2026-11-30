CREATE DATABASE IF NOT EXISTS agendaContatos CHARACTER SET utf8mb4;

USE agendaContatos;

CREATE TABLE IF NOT EXISTS
  contatos (
    idContato INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    sobrenome VARCHAR(100) NOT NULL,
    INDEX idxNome (nome)
  );

CREATE TABLE IF NOT EXISTS
  telefones (
    idTelefone INT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(20) NOT NULL,
    idContato INT NOT NULL,
    FOREIGN KEY (idContato) REFERENCES contatos (idContato) ON DELETE CASCADE,
    UNIQUE (idContato, numero)
  );
