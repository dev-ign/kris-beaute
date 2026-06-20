interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  onBook: () => void;
}

export default function MobileMenu({ open, onClose, onBook }: MobileMenuProps) {
  if (!open) return null;

  const linkStyle: React.CSSProperties = {
    fontFamily: "'Bodoni Moda', serif",
    fontSize: '34px',
    color: '#17140E',
    textDecoration: 'none',
    display: 'block',
    padding: '4px 0',
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: '#FBF7F1',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px clamp(20px,6vw,40px)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: '50px',
        }}
      >
        <span
          style={{
            fontFamily: "'Jost', sans-serif",
            fontWeight: 400,
            letterSpacing: '.26em',
            fontSize: '20px',
          }}
        >
          KRIS&nbsp;BEAUTÉ
        </span>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '30px',
            cursor: 'pointer',
            lineHeight: 1,
            color: '#17140E',
            padding: 0,
          }}
        >
          &times;
        </button>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '48px' }}>
        <a onClick={onClose} href="#top" style={linkStyle}>Home</a>
        <a onClick={onClose} href="#services" style={linkStyle}>Services</a>
        <a onClick={onClose} href="#about" style={linkStyle}>About</a>
        <a onClick={onClose} href="#contact" style={linkStyle}>Contact</a>
      </nav>

      <button
        onClick={onBook}
        style={{
          marginTop: 'auto',
          background: '#17140E',
          color: '#F4ECE1',
          border: 'none',
          padding: '18px',
          fontSize: '12px',
          letterSpacing: '.2em',
          textTransform: 'uppercase',
          cursor: 'pointer',
          fontWeight: 500,
        }}
      >
        Book Appointment
      </button>
    </div>
  );
}
