// Every contact becomes a card, and all the phones of the same person stay grouped inside it
function ContactList({ contacts, isLoading }) {
  if (isLoading) {
    return <p className="emptyText">Carregando a fofoca...</p>;
  }

  if (contacts.length === 0) {
    return (
      <p className="emptyText">
        Ninguém por aqui ainda... sua agenda tá mais vazia que geladeira de
        estudante.
      </p>
    );
  }

  return (
    <ul id="contactGrid">
      {contacts.map((contact) => (
        <li key={contact.idContato} className="contactCard">
          <span className="avatar" aria-hidden="true">
            {contact.nome[0].toUpperCase()}
          </span>

          <div className="contactInfo">
            <h3 className="contactName">
              {contact.nome} {contact.sobrenome}
            </h3>

            <ul className="phoneList">
              {contact.telefones.map((telefone) => (
                <li key={telefone.idTelefone}>
                  {/* tel: makes the number clickable on the phone */}
                  <a href={`tel:${telefone.numero.replace(/[^\d+]/g, "")}`}>
                    {telefone.numero}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {contact.telefones.length > 1 && (
            <span className="phoneCount">
              {contact.telefones.length} telefones
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export default ContactList;
