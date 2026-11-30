import { useEffect, useRef } from "react";
import { ChevronRight } from "lucide-react";
import Avatar from "./Avatar";
import { iconProps } from "./iconProps";

// Native <dialog> opened with showModal(): the browser gives us the dark backdrop,
// Esc to close and keeps the focus inside the popup, all for free
function DuplicatePopup({ nome, telefone, duplicates, onAnswer }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    // The "if" is because StrictMode runs this twice while developing
    if (!dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  }, []);

  // Every way of closing the popup ends up here.
  // The returnValue says which button was clicked: an idContato, "new" or "cancel".
  // Esc or clicking outside leaves it empty, so we count it as cancel
  function handleClose() {
    const answer = dialogRef.current.returnValue;
    dialogRef.current.returnValue = "";
    onAnswer(answer);
  }

  return (
    <dialog
      id="duplicatePopup"
      ref={dialogRef}
      onClose={handleClose}
      aria-labelledby="popupTitle"
      closedby="any"
    >
      <p className="eyebrow">Nome repetido</p>
      <h1 id="popupTitle">Já existe alguém chamado {nome}</h1>
      <p className="popupText">
        Quer adicionar o telefone <strong>{telefone}</strong> a um desses
        contatos?
      </p>

      {/* method="dialog" closes the popup and puts the button value in returnValue */}
      <form method="dialog">
        <ul className="optionList">
          {duplicates.map((contact) => (
            <li key={contact.idContato}>
              <button value={contact.idContato} className="optionButton">
                <Avatar contact={contact} />
                <span className="optionInfo">
                  <span className="optionName">
                    <span className="visuallyHidden">Adicionar em </span>
                    {contact.nome} {contact.sobrenome}
                  </span>
                  <span className="optionPhones">
                    {contact.telefones.map((t) => t.numero).join(" · ")}
                  </span>
                </span>
                <ChevronRight {...iconProps} className="optionArrow" />
              </button>
            </li>
          ))}
        </ul>

        <div className="popupButtons">
          <button value="cancel" id="cancelButton" className="secondaryButton">
            Cancelar
          </button>
          <button value="new" id="newContactButton" className="primaryButton">
            Não, criar contato novo
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default DuplicatePopup;
