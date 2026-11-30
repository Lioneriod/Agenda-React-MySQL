function Avatar({ contact }) {
  const initials =
    `${contact.nome[0]}${contact.sobrenome?.[0] ?? ""}`.toUpperCase();

  return (
    <span
      className={`avatar avatarTone${contact.idContato % 4}`}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export default Avatar;
