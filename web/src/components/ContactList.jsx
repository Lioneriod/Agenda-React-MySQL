import Avatar from "./Avatar";

function phoneCounter(total) {
  return total === 1 ? "1 telefone" : `${total} telefones`;
}

// A table with every contact, and all the phones of the same person grouped in one row
function ContactList({ title, contacts, isLoading, emptyMessage }) {
  let content;

  if (isLoading) {
    content = <p className="emptyText">Carregando contatos...</p>;
  } else if (contacts.length === 0) {
    content = <p className="emptyText">{emptyMessage}</p>;
  } else {
    content = (
      // The wrapper lets the table scroll sideways on tiny screens, instead of the page
      <div className="tableWrapper">
        <table className="contactTable">
          <thead>
            <tr>
              <th scope="col">Contato</th>
              <th scope="col">Telefones</th>
              <th scope="col" className="statusColumn">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {contacts.map((contact) => (
              <tr key={contact.idContato}>
                <td>
                  <div className="contactCell">
                    <Avatar contact={contact} />
                    <span className="contactName">
                      {contact.nome} {contact.sobrenome}
                    </span>
                  </div>
                </td>

                <td>
                  <ul className="phoneList">
                    {contact.telefones.map((telefone) => (
                      <li key={telefone.idTelefone}>
                        {/* tel: makes the number clickable on the phone */}
                        <a
                          href={`tel:${telefone.numero.replace(/[^\d+]/g, "")}`}
                        >
                          {telefone.numero}
                        </a>
                      </li>
                    ))}
                  </ul>
                </td>

                <td className="statusColumn">
                  <span
                    className={`statusPill ${contact.telefones.length > 1 ? "multi" : ""}`}
                  >
                    {phoneCounter(contact.telefones.length)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <section className="card" aria-labelledby="listLabel">
      <h2 id="listLabel" className="cardLabel">
        {title}
        {!isLoading && <span className="cardCount">{contacts.length}</span>}
      </h2>
      {content}
    </section>
  );
}

export default ContactList;
