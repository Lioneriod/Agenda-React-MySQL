# Agenda Unicórnio

Agenda de contatos feita com React e MySQL para a mini atividade de Web. Ela salva nome, sobrenome e telefone, e antes de cadastrar confere se já existe alguém com o mesmo nome. Se existir, pergunta se o telefone novo deve ir para esse contato.

## Tecnologias utilizadas

- **React** (com Vite) na interface, com ícones do `lucide-react`
- **Node.js + Express** na API
- **MySQL** para guardar os dados (com `mysql2`)

## Recursos

- Cadastro de contatos com **nome**, **sobrenome** e **telefone**
- Tudo salvo no MySQL, e a lista é recarregada do banco depois de cada alteração
- Verificação de duplicidade **só pelo nome** (sem diferenciar maiúsculas e minúsculas, então "ana" encontra "Ana")
- Se o nome já existe, um popup pergunta o que fazer:
  - **Clicar num dos contatos** → o telefone novo vai para o contato escolhido (se houver mais de um com o mesmo nome, todos aparecem como opção)
  - **Não, criar contato novo** → cria um contato novo normalmente
  - **Cancelar** (ou `Esc`) → não salva nada e mantém o formulário preenchido
- **Desafio extra:** cada contato pode ter vários telefones, mostrados agrupados na mesma linha da tabela
- O mesmo telefone não pode ser salvo duas vezes no mesmo contato
- Busca na barra de cima (atalho `/`) por nome ou telefone, sem diferenciar acentos
- A página **Vários telefones** na barra lateral mostra só quem tem mais de um número

## Estrutura

```
database/schema.sql   -> cria o banco agendaContatos e as tabelas
api/                  -> API em Express (server.js e db.js)
web/                  -> interface em React (src/App.jsx e src/components/)
```

### Banco de dados

- `contatos` (`idContato`, `nome`, `sobrenome`)
- `telefones` (`idTelefone`, `numero`, `idContato`) → um contato tem vários telefones

### Rotas da API

| Método | Rota | O que faz |
|---|---|---|
| GET | `/contatos` | Lista todos os contatos com os telefones agrupados |
| GET | `/contatos?nome=Ana` | Lista só os contatos com esse nome (é a verificação de duplicidade) |
| POST | `/contatos` | Cria um contato com o primeiro telefone |
| POST | `/contatos/:idContato/telefones` | Adiciona um telefone a um contato que já existe |

## Como usar localmente

Precisa ter o **Node.js** e o **MySQL** instalados.

1. Crie o banco rodando o `database/schema.sql` no MySQL (pelo Workbench ou pelo terminal):

   ```bash
   mysql -u root -p < database/schema.sql
   ```

2. Configure e rode a API:

   ```bash
   cd api
   cp .env.example .env   # coloque o usuário e a senha do seu MySQL aqui
   npm install
   npm start
   ```

   A API fica em `http://localhost:8000`.

3. Em outro terminal, rode a interface:

   ```bash
   cd web
   npm install
   npm run dev
   ```

   Depois é só abrir `http://localhost:5173`.

> Se a API estiver em outro endereço, crie um `web/.env` com `VITE_API_URL=...` (tem um exemplo no `web/.env.example`).

---

Made with love, by Lioneriod
