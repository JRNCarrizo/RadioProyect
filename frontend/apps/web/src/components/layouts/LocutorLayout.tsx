import { NavLink, Outlet } from "react-router-dom";

import "./Layout.css";

import { useAuth } from "@/context/AuthContext";

export function LocutorLayout() {
	const { user, logout } = useAuth();

	return (
		<div className="locutor-wrapper">
			<header className="locutor-header">
				<div className="locutor-header__inner">
					<h1 style={{ fontSize: "1.25rem", fontWeight: 600 }}>Panel Locutor</h1>
					<div style={{ display: "flex", alignItems: "center", gap: "16px", fontSize: "0.9rem" }}>
						<span>{user?.displayName}</span>
						<button onClick={logout} className="locutor-header__logout">
							Cerrar sesión
						</button>
					</div>
				</div>
			</header>
			<nav className="locutor-nav">
				<div className="locutor-nav__inner">
					<NavLink to="/locutor" className={({ isActive }) => linkClasses(isActive)}>
						Transmisión en vivo
					</NavLink>
					<NavLink to="/locutor/media" className={({ isActive }) => linkClasses(isActive)}>
						Biblioteca de media
					</NavLink>
					<NavLink to="/locutor/messages" className={({ isActive }) => linkClasses(isActive)}>
						Mensajes
					</NavLink>
					<NavLink to="/locutor/profile" className={({ isActive }) => linkClasses(isActive)}>
						Mi perfil
					</NavLink>
				</div>
			</nav>
			<main className="locutor-main">
				<Outlet />
			</main>
		</div>
	);
}

function linkClasses(isActive: boolean) {
	return isActive ? "locutor-nav__link locutor-nav__link--active" : "locutor-nav__link";
}

