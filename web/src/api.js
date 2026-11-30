// Every talk with the API lives here, so the components don't need to know any URL
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Does the fetch, and if the API answers with an error, throws it with the message
async function requester(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    // fetch only fails like this when the API is off (or the URL is wrong)
    throw new Error("Não consegui falar com a API. Ela tá rodando?");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || "Algo deu errado na API.");
  }

  return data;
}

export function getContacts() {
  return requester("/contatos");
}

export function findContactsByName(nome) {
  return requester(`/contatos?nome=${encodeURIComponent(nome)}`);
}

export function createContact(contact) {
  return requester("/contatos", {
    method: "POST",
    body: JSON.stringify(contact),
  });
}

export function addPhone(idContato, telefone) {
  return requester(`/contatos/${idContato}/telefones`, {
    method: "POST",
    body: JSON.stringify({ telefone }),
  });
}
