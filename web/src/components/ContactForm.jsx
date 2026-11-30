import { CircleAlert } from "lucide-react";
import { iconProps } from "./iconProps";

function ErrorStart() {
  return (
    <>
      <CircleAlert {...iconProps} size={13} />
      <span className="visuallyHidden">Erro:</span>
    </>
  );
}

function ContactForm({ formData, onChange, onSubmit, isSaving, nameInputRef }) {
  return (
    <form id="contactForm" onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="nome">Nome</label>
        <input
          ref={nameInputRef}
          id="nome"
          name="nome"
          type="text"
          value={formData.nome}
          onChange={onChange}
          maxLength={100}
          autoComplete="off"
          autoFocus
          required
        />
        <p className="errorMsg">
          <ErrorStart /> Faltou o nome.
        </p>
      </div>

      <div className="field">
        <label htmlFor="sobrenome">Sobrenome</label>
        <input
          id="sobrenome"
          name="sobrenome"
          type="text"
          value={formData.sobrenome}
          onChange={onChange}
          maxLength={100}
          autoComplete="off"
          required
        />
        <p className="errorMsg">
          <ErrorStart /> Faltou o sobrenome.
        </p>
      </div>

      <div className="field">
        <div className="labelRow">
          <label htmlFor="telefone">Telefone</label>
          <span id="telefoneHint" className="hint">
            Ex.: (21) 98765-4321
          </span>
        </div>
        <input
          id="telefone"
          name="telefone"
          type="tel"
          value={formData.telefone}
          onChange={onChange}
          aria-describedby="telefoneHint"
          pattern="[\d\s\(\)\+\-]{8,20}"
          maxLength={20}
          autoComplete="off"
          required
        />
        <p className="errorMsg">
          <ErrorStart /> Use só números, espaço, ( ), + ou -, de 8 a 20
          caracteres.
        </p>
      </div>

      <button
        type="submit"
        id="saveButton"
        className="primaryButton"
        disabled={isSaving}
      >
        {isSaving ? "Salvando..." : "Salvar contato"}
      </button>
    </form>
  );
}

export default ContactForm;
