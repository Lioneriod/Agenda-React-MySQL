import MagicIcon from "./MagicIcon";

// The form only shows the fields, the App is the one keeping the data (controlled inputs)
function ContactForm({ formData, onChange, onSubmit, isSaving }) {
  return (
    <form id="contactForm" onSubmit={onSubmit}>
      <h2 className="sectionTitle">
        <MagicIcon>🪄</MagicIcon> Novo contato
      </h2>
      <p className="hint">Quem é a próxima vítima?</p>

      <div className="field">
        <label htmlFor="nome">
          <MagicIcon>⭐</MagicIcon> Nome
        </label>
        <input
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
          <span role="img" aria-label="Erro">
            ✖
          </span>{" "}
          Faltou o nome.
        </p>
      </div>

      <div className="field">
        <label htmlFor="sobrenome">
          <MagicIcon>🌙</MagicIcon> Sobrenome
        </label>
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
          <span role="img" aria-label="Erro">
            ✖
          </span>{" "}
          Faltou o sobrenome.
        </p>
      </div>

      <div className="field">
        <label htmlFor="telefone">
          <MagicIcon>💌</MagicIcon> Telefone
        </label>
        {/* The hint stays above the input, so the keyboard on the phone doesn't cover it */}
        <span id="telefoneHint" className="hint">
          Ex.: (21) 98765-4321
        </span>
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
          <span role="img" aria-label="Erro">
            ✖
          </span>{" "}
          Use só números, espaço, ( ), + ou -, com 8 a 20 caracteres.
        </p>
      </div>

      <button type="submit" id="saveButton" disabled={isSaving}>
        <MagicIcon>{isSaving ? "🪄" : "✨"}</MagicIcon>{" "}
        {isSaving ? "Salvando..." : "Salvar contato"}
      </button>
    </form>
  );
}

export default ContactForm;
