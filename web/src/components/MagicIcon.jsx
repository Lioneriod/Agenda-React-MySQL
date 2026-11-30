// Every cute icon in the page goes through here.
// aria-hidden because they're just decoration, so the screen reader
// doesn't read "unicorn face" in the middle of the text
function MagicIcon({ children, className = "" }) {
  return (
    <span className={`magicIcon ${className}`} aria-hidden="true">
      {children}
    </span>
  );
}

export default MagicIcon;
