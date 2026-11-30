// The problem: A contact book that saves name, surname and phone in MySQL,
// but if the name already exists, we need to ask if the phone should go to that contact.

// The plan: App keeps the contacts in state and talks to the API (api.js).
// Before creating a contact, we ask the API for contacts with the same name.
// If there's anyone, a popup (DuplicatePopup) lets the user choose what to do.

// The Pseudocode:
// 1. When the page opens, load every contact from the API and save it in state
// 2. User fills the form and submits
// 3. Ask the API for contacts with that same name
// 4. Nobody? Create the contact right away
// 5. Found someone? Open the popup with them:
//    - picked one of them -> add the new phone to that contact
//    - said no -> create a brand new contact anyway
//    - canceled -> nothing is saved, the form keeps the data
// 6. After any change, load the contacts again, so the screen matches the database

import { useEffect, useState } from "react";
import ContactForm from "./components/ContactForm";
import ContactList from "./components/ContactList";
import DuplicatePopup from "./components/DuplicatePopup";
import MagicIcon from "./components/MagicIcon";
import MagicSparkles from "./components/MagicSparkles";
import {
  getContacts,
  findContactsByName,
  createContact,
  addPhone,
} from "./api";

const emptyForm = { nome: "", sobrenome: "", telefone: "" };

function App() {
  const [contacts, setContacts] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  // Contacts with the same name, the popup shows up when this isn't empty
  const [duplicates, setDuplicates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState({ text: "", type: "" });
  // Changing the key makes React build a fresh form, cleaning the red error marks too
  const [formKey, setFormKey] = useState(0);

  async function loadContacts() {
    try {
      setContacts(await getContacts());
    } catch (error) {
      setFeedback({ text: error.message, type: "error" });
    } finally {
      setIsLoading(false);
    }
  }

  // Step 1
  useEffect(() => {
    loadContacts();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((oldData) => ({ ...oldData, [name]: value }));
  }

  // After saving: clean the form, show the message and reload from the database (step 6)
  async function finishSave(message) {
    setFormData(emptyForm);
    setFormKey((oldKey) => oldKey + 1);
    setFeedback({ text: message, type: "success" });
    await loadContacts();
  }

  // Steps 2 to 5
  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setFeedback({ text: "", type: "" });

    try {
      const matches = await findContactsByName(formData.nome.trim());

      if (matches.length > 0) {
        // The popup takes it from here
        setDuplicates(matches);
      } else {
        await createContact(formData);
        await finishSave(`${formData.nome.trim()} entrou pra agenda!`);
      }
    } catch (error) {
      setFeedback({ text: error.message, type: "error" });
    } finally {
      setIsSaving(false);
    }
  }

  // The popup answer: an idContato, "new", "cancel" or "" (Esc / clicked outside)
  async function handlePopupAnswer(answer) {
    // Saving the chosen one before cleaning the list
    const chosen = duplicates.find(
      (contact) => contact.idContato === Number(answer),
    );
    setDuplicates([]);

    if (answer === "" || answer === "cancel") {
      setFeedback({ text: "Beleza, nada foi salvo.", type: "" });
      return;
    }

    setIsSaving(true);

    try {
      if (answer === "new") {
        await createContact(formData);
        await finishSave(
          `${formData.nome.trim()} ${formData.sobrenome.trim()} entrou pra agenda!`,
        );
      } else {
        await addPhone(chosen.idContato, formData.telefone);
        await finishSave(
          `Telefone novo adicionado em ${chosen.nome} ${chosen.sobrenome}!`,
        );
      }
    } catch (error) {
      setFeedback({ text: error.message, type: "error" });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <MagicSparkles />

      <header id="header">
        <h1 className="title">
          <MagicIcon className="titleIcon">🦄</MagicIcon> Agenda Unicórnio{" "}
          <MagicIcon>✨</MagicIcon>
        </h1>
        <p className="subtitle">
          Porque decorar telefone é coisa do século passado.
        </p>
      </header>

      <main id="content">
        <section id="lefter">
          <ContactForm
            key={formKey}
            formData={formData}
            onChange={handleChange}
            onSubmit={handleSubmit}
            isSaving={isSaving}
          />
          {/* role="status" makes screen readers read the message when it changes */}
          <p id="feedbackText" className={feedback.type} role="status">
            {/* The space goes outside, inline-block eats the space inside it */}
            {feedback.type === "success" && <MagicIcon>✨</MagicIcon>}{" "}
            {feedback.text}
          </p>
        </section>

        <section id="righter">
          <h2 className="sectionTitle">
            <MagicIcon>💖</MagicIcon> Seus contatos{" "}
            <span className="counter">({contacts.length})</span>
          </h2>
          <ContactList contacts={contacts} isLoading={isLoading} />
        </section>
      </main>

      {duplicates.length > 0 && (
        <DuplicatePopup
          nome={duplicates[0].nome}
          telefone={formData.telefone.trim()}
          duplicates={duplicates}
          onAnswer={handlePopupAnswer}
        />
      )}

      <footer id="footer">
        Made with love, by Lioneriod <MagicIcon>🦄💖</MagicIcon>
      </footer>
    </>
  );
}

export default App;
