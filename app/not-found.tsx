import Link from "next/link";
import s from "./landing/landing.module.css";
import { urls } from "@/app/shared/lib/urls";

export default function NotFound() {
  return (
    <div className={s.page}>
      <div className={s.lava} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <header className={s.nav}>
        <Link href="/" className={s.brand}>Numination</Link>
        <nav aria-label="Principal">
          <Link href="/#funciones">Funciones</Link>
          <Link href="/#planes">Planes</Link>
          <Link href="/#preguntas">Preguntas</Link>
          <Link href={urls.docs}>Docs</Link>
        </nav>
        <Link href="/downloads" className={s.pill}>Descargas</Link>
      </header>

      <main>
        <section className={s.hero} style={{ paddingTop: 140, paddingBottom: 120 }}>
          <h1 style={{ maxWidth: "12ch" }}>Página no encontrada</h1>
          <p>
            La ruta que buscas no existe o fue movida.
            <br />
            Vuelve al inicio o descarga la app.
          </p>
          <div className={s.actions}>
            <Link href="/" className={s.btn}>Volver al inicio</Link>
            <Link href="/downloads" className={s.ghost}>Descargas</Link>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <strong>Numination</strong>
        <Link href={urls.docs}>Documentación</Link>
        <Link href={urls.status}>Estado</Link>
        <Link href="/legal/privacy">Privacidad</Link>
        <Link href="/legal/terms">Términos</Link>
      </footer>
    </div>
  );
}
