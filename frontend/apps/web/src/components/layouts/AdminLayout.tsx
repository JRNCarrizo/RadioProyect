import { Link, Outlet } from "react-router-dom";

import "./Layout.css";

import { useAuth } from "@/context/AuthContext";

export function AdminLayout() {
	const { user, logout } = useAuth();

	return (
		<div className="admin-wrapper">
			<header className="admin-header">
				<div className="admin-header__inner">
					<h1 style={{ fontSize: "1.25rem", fontWeight: 600 }}>Panel Administrador</h1>
					<div style={{ display: "flex", alignItems: "center", gap: "16px", fontSize: "0.9rem" }}>
						<span>{user?.displayName}</span>
						<button onClick={logout} className="admin-header__logout">
							Cerrar sesión
						</button>
					</div>
				</div>
			</header>
			<nav className="admin-nav">
				<div className="admin-nav__inner">
					<Link to="/admin" className="admin-nav__link">
						Resumen
					</Link>
					<Link to="/admin/applications" className="admin-nav__link">
						Solicitudes
					</Link>
				</div>
			</nav>
			<main className="admin-main">
				<Outlet />
			</main>
		</div>
	);
}

