import { useEffect, useRef } from "react";
import MagicIcon from "./MagicIcon";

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
      <h1 id="popupTitle">
        <MagicIcon>🔮</MagicIcon> Opa, já conheço alguém chamado {nome}!
      </h1>
      <p className="dramaText">
        Quer colocar o telefone <strong>{telefone}</strong> num contato que já
        existe?
      </p>

      {/* method="dialog" closes the popup and puts the button value in returnValue */}
      <form method="dialog">
        <div className="optionList">
          {duplicates.map((contact) => (
            <button
              key={contact.idContato}
              value={contact.idContato}
              className="optionButton"
            >
              <span>
                <MagicIcon>💖</MagicIcon> Sim, em{" "}
                <strong>
                  {contact.nome} {contact.sobrenome}
                </strong>
              </span>
              <span className="optionPhones">
                {contact.telefones.map((t) => t.numero).join(" • ")}
              </span>
            </button>
          ))}
        </div>

        <div className="popupButtons">
          <button value="new" id="newContactButton">
            <MagicIcon>🦄</MagicIcon> Não, é outra pessoa
          </button>
          <button value="cancel" id="cancelButton">
            Cancelar
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default DuplicatePopup;
