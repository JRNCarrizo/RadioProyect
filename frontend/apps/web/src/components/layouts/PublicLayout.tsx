import { Link, Outlet } from "react-router-dom";

import "./Layout.css";

export function PublicLayout() {
	return (
		<div className="public-wrapper">
			<header className="public-header">
				<div className="public-header__inner">
					<div className="public-brand">
						<span className="public-brand__title">Proyecto Radio</span>
						<span className="public-brand__tagline">Tu sonido en vivo las 24 hs</span>
					</div>
					<nav className="public-header__nav">
						<a href="#en-vivo" className="public-header__link">
							En vivo
						</a>
						<a href="#programacion" className="public-header__link">
							Programación
						</a>
						<a href="#contacto" className="public-header__link">
							Contacto
						</a>
					</nav>
					<Link to="/login" className="public-header__login">
						Ingresar
					</Link>
				</div>
			</header>
			<main className="public-main">
				<Outlet />
			</main>
			<footer className="public-footer" id="contacto">
				<div className="public-footer__inner">
					<p>© {new Date().getFullYear()} Proyecto Radio. Todos los derechos reservados.</p>
					<div className="public-footer__links">
						<a href="mailto:info@proyectoradio.com">info@proyectoradio.com</a>
						<span> · </span>
						<a href="tel:+540000000000">+54 00 0000 0000</a>
					</div>
				</div>
			</footer>
		</div>
	);
}

