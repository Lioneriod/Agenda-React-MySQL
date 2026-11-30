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
// 7. The sidebar switches between all contacts and the ones with many phones,
//    and the search box on the top filters the list while typing

import { useEffect, useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import ContactForm from "./components/ContactForm";
import ContactList from "./components/ContactList";
import DuplicatePopup from "./components/DuplicatePopup";
import {
  getContacts,
  findContactsByName,
  createContact,
  addPhone,
} from "./api";

const emptyForm = { nome: "", sobrenome: "", telefone: "" };

// The texts of each page of the sidebar
const pages = {
  all: {
    title: "Contatos",
    subtitle: "Quem está na sua agenda, e todos os telefones de cada um.",
    listTitle: "Todos os contatos",
    emptyMessage:
      "Sua agenda está vazia. Cadastre o primeiro contato no formulário acima.",
  },
  multiPhone: {
    title: "Vários telefones",
    subtitle: "Contatos que já têm mais de um número salvo.",
    listTitle: "Com mais de um telefone",
    emptyMessage: "Nenhum contato tem mais de um telefone ainda.",
  },
};

// Same width where the CSS turns the sidebar into a drawer
const phoneScreen = "(max-width: 800px)";

// Lowercase and without accents, so "joao" finds "João"
function searchNormalizer(text) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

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
  const [view, setView] = useState("all");
  const [search, setSearch] = useState("");
  // Starts open on the computer and closed on the phone
  const [isSidebarOpen, setIsSidebarOpen] = useState(
    () => !window.matchMedia(phoneScreen).matches,
  );
  const nameInputRef = useRef(null);
  const searchRef = useRef(null);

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

  // Pressing "/" anywhere jumps to the search box (unless the user is typing in a field)
  useEffect(() => {
    function handleKeyDown(event) {
      const isTyping = ["INPUT", "TEXTAREA"].includes(event.target.tagName);

      if (event.key === "/" && !isTyping) {
        event.preventDefault();
        searchRef.current.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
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
        await finishSave(`${formData.nome.trim()} entrou pra agenda.`);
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
          `${formData.nome.trim()} ${formData.sobrenome.trim()} entrou pra agenda.`,
        );
      } else {
        await addPhone(chosen.idContato, formData.telefone);
        await finishSave(
          `Telefone novo adicionado em ${chosen.nome} ${chosen.sobrenome}.`,
        );
      }
    } catch (error) {
      setFeedback({ text: error.message, type: "error" });
    } finally {
      setIsSaving(false);
    }
  }

  // Step 7: sidebar and search

  // On the phone the sidebar covers the page, so it closes after a click
  function closeSidebarOnPhone() {
    if (window.matchMedia(phoneScreen).matches) {
      setIsSidebarOpen(false);
    }
  }

  function handleViewChange(newView) {
    setView(newView);
    closeSidebarOnPhone();
  }

  function handleNewContact() {
    closeSidebarOnPhone();
    nameInputRef.current.focus();
  }

  const page = pages[view];
  const searchText = searchNormalizer(search.trim());
  const searchDigits = search.replace(/\D/g, "");

  const visibleContacts = contacts.filter((contact) => {
    if (view === "multiPhone" && contact.telefones.length < 2) {
      return false;
    }

    if (!searchText) {
      return true;
    }

    const fullName = searchNormalizer(`${contact.nome} ${contact.sobrenome}`);
    const phoneMatch =
      searchDigits !== "" &&
      contact.telefones.some((telefone) =>
        telefone.numero.replace(/\D/g, "").includes(searchDigits),
      );

    return fullName.includes(searchText) || phoneMatch;
  });

  const counts = {
    all: contacts.length,
    multiPhone: contacts.filter((contact) => contact.telefones.length > 1)
      .length,
  };

  const emptyMessage = searchText
    ? `Nenhum contato encontrado para "${search.trim()}".`
    : page.emptyMessage;

  return (
    <div className={`appShell ${isSidebarOpen ? "" : "sidebarClosed"}`}>
      <Sidebar
        view={view}
        counts={counts}
        onViewChange={handleViewChange}
        onNewContact={handleNewContact}
      />

      {/* Dark layer behind the sidebar on the phone, clicking it closes the sidebar */}
      {isSidebarOpen && (
        <button
          id="sidebarBackdrop"
          aria-label="Fechar menu"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <TopBar
        pageTitle={page.title}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((isOpen) => !isOpen)}
        search={search}
        onSearchChange={setSearch}
        searchRef={searchRef}
      />

      <main id="content">
        <div className="pageHeader">
          <p className="eyebrow">Agenda</p>
          <h1 className="pageTitle">{page.title}</h1>
          <p className="pageSubtitle">{page.subtitle}</p>
        </div>

        <section className="card" aria-labelledby="formLabel">
          <h2 id="formLabel" className="cardLabel">
            Novo contato
          </h2>
          <ContactForm
            key={formKey}
            formData={formData}
            onChange={handleChange}
            onSubmit={handleSubmit}
            isSaving={isSaving}
            nameInputRef={nameInputRef}
          />
          {/* Outside the form on purpose: the form is rebuilt after saving,
              and role="status" only gets read if it was already on the page */}
          <p id="feedbackText" className={feedback.type} role="status">
            {feedback.text}
          </p>
        </section>

        <ContactList
          title={page.listTitle}
          contacts={visibleContacts}
          isLoading={isLoading}
          emptyMessage={emptyMessage}
        />
      </main>

      {duplicates.length > 0 && (
        <DuplicatePopup
          nome={duplicates[0].nome}
          telefone={formData.telefone.trim()}
          duplicates={duplicates}
          onAnswer={handlePopupAnswer}
        />
      )}
    </div>
  );
}

export default App;
