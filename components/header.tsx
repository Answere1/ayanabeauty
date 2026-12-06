import Image from "next/image";
import Link from "next/link"


type HeaderProps = {
  onOpen: (section: 'about' | 'journal') => void;
};

export default function Header({ onOpen }: HeaderProps) {
  return (
    <header className="site-header">
      <nav className="header-nav" aria-label="Основная навигация">
        <div className="header-links">
          <a href="#care">Каталог</a>
          <a href="#care">Уход за лицом</a>
        </div>

        <Link className="wordmark" href="/" aria-label="AYANA home"><Image src="/img/ayanalogo2.png" alt="ayana" width={100} height={50} style={{
          width: "180px",
          height: "auto",
        }}
        /></Link>

        <div className="header-links1">
          <button onClick={() => onOpen('about')}>О бренде</button>
          <button onClick={() => onOpen('journal')}>Журнал</button>
        </div>
      </nav>
    </header>
  );
}
