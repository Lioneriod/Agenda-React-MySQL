-- Agenda de contatos (Mini atividade Web)
-- Run this file once to create the database and the tables
CREATE DATABASE IF NOT EXISTS agendaContatos CHARACTER SET utf8mb4;

USE agendaContatos;

-- 1 Contacts, one row per person
CREATE TABLE IF NOT EXISTS
  contatos (
    idContato INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    sobrenome VARCHAR(100) NOT NULL,
    -- The duplicate check searches by name all the time, so an index helps
    INDEX idxNome (nome)
  );

-- 2 Phones, in their own table so one contact can have many (the extra challenge)
CREATE TABLE IF NOT EXISTS
  telefones (
    idTelefone INT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(20) NOT NULL,
    idContato INT NOT NULL,
    FOREIGN KEY (idContato) REFERENCES contatos (idContato) ON DELETE CASCADE,
    -- The same phone can't be saved twice in the same contact
    UNIQUE (idContato, numero)
  );
