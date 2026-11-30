import { ChevronRight, PanelLeft, Search } from "lucide-react";
import { iconProps } from "./iconProps";

function TopBar({
  pageTitle,
  isSidebarOpen,
  onToggleSidebar,
  search,
  onSearchChange,
  searchRef,
}) {
  return (
    <header id="topBar">
      <button
        className="iconButton"
        onClick={onToggleSidebar}
        aria-label="Menu lateral"
        aria-expanded={isSidebarOpen}
        aria-controls="sidebar"
      >
        <PanelLeft {...iconProps} />
      </button>

      <nav id="breadcrumb" aria-label="Caminho">
        <ol>
          <li className="crumbRoot">Agenda</li>
          <li aria-hidden="true">
            <ChevronRight {...iconProps} size={14} />
          </li>
          <li aria-current="page">{pageTitle}</li>
        </ol>
      </nav>

      {/* Clicking anywhere in the box focuses the input, because it's all one label */}
      <label id="searchBox">
        <Search {...iconProps} size={15} />
        <span className="visuallyHidden">Buscar contato</span>
        <input
          ref={searchRef}
          type="search"
          placeholder="Buscar contato..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          aria-keyshortcuts="/"
        />
        <kbd aria-hidden="true">/</kbd>
      </label>
    </header>
  );
}

export default TopBar;
