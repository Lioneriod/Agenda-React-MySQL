import { Phone, Sparkles, UserPlus, Users } from "lucide-react";
import { iconProps } from "./iconProps";

// The pages of the sidebar, each one shows the list with a different filter
const viewItems = [
  { id: "all", label: "Contatos", icon: Users },
  { id: "multiPhone", label: "Vários telefones", icon: Phone },
];

function Sidebar({ view, counts, onViewChange, onNewContact }) {
  return (
    <aside id="sidebar">
      <div className="brand">
        <Sparkles {...iconProps} className="brandIcon" />
        <span>
          <strong>Agenda</strong> Unicórnio
        </span>
      </div>

      <nav aria-label="Menu">
        <p className="navLabel">Agenda</p>
        <ul className="navList">
          {viewItems.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <button
                className={`navItem ${view === id ? "active" : ""}`}
                aria-current={view === id ? "page" : undefined}
                onClick={() => onViewChange(id)}
              >
                <Icon {...iconProps} />
                {label}
                <span className="navCount">{counts[id]}</span>
              </button>
            </li>
          ))}
        </ul>

        <p className="navLabel">Ações</p>
        <ul className="navList">
          <li>
            <button className="navItem" onClick={onNewContact}>
              <UserPlus {...iconProps} />
              Novo contato
            </button>
          </li>
        </ul>
      </nav>

      <div id="signature">
        <span className="avatar avatarTone0" aria-hidden="true">
          LI
        </span>
        <span>
          <span className="signatureName">Lioneriod</span>
          <span className="signatureText">Made with love</span>
        </span>
      </div>
    </aside>
  );
}

export default Sidebar;
