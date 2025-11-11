import type { FormEvent } from "react";
import { useState } from "react";

import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/api-client";
import type { AuthResponse } from "@/types/auth";

async function loginRequest(email: string, password: string) {
	const response = await apiClient.post<AuthResponse>("/api/auth/login", { email, password });
	return response.data;
}

const pageStyle: React.CSSProperties = {
	display: "flex",
	alignItems: "center",
	justifyContent: "center",
	minHeight: "100vh",
	background: "#0f172a",
	color: "#ffffff",
};

const cardStyle: React.CSSProperties = {
	background: "#ffffff",
	color: "#1f2933",
	borderRadius: "12px",
	padding: "32px",
	width: "100%",
	maxWidth: "400px",
	boxShadow: "0 20px 45px rgba(15, 23, 42, 0.25)",
};

const titleStyle: React.CSSProperties = {
	fontSize: "1.5rem",
	fontWeight: 600,
	marginBottom: "8px",
};

const subtitleStyle: React.CSSProperties = {
	color: "#52606d",
	marginBottom: "24px",
};

const labelStyle: React.CSSProperties = {
	display: "block",
	fontSize: "0.9rem",
	fontWeight: 500,
	color: "#52606d",
	marginBottom: "6px",
};

const inputStyle: React.CSSProperties = {
	width: "100%",
	padding: "12px 14px",
	borderRadius: "8px",
	border: "1px solid #d2d6dc",
	marginBottom: "16px",
	fontSize: "0.95rem",
};

const buttonStyle: React.CSSProperties = {
	width: "100%",
	padding: "12px",
	borderRadius: "8px",
	border: "none",
	background: "#111827",
	color: "#ffffff",
	fontWeight: 600,
	cursor: "pointer",
};

const errorStyle: React.CSSProperties = {
	background: "#fee2e2",
	color: "#b91c1c",
	borderRadius: "8px",
	padding: "12px",
	fontSize: "0.9rem",
	marginBottom: "16px",
};

export function LoginPage() {
	const navigate = useNavigate();
	const { login } = useAuth();

	const [email, setEmail] = useState("admin@radio.local");
	const [password, setPassword] = useState("admin123");

	const mutation = useMutation({
		mutationFn: ({ email: emailValue, password: passwordValue }: { email: string; password: string }) =>
			loginRequest(emailValue, passwordValue),
		onSuccess: (data) => {
			login(data);
			if (data.user.roles.includes("ADMIN")) {
				navigate("/admin", { replace: true });
				return;
			}
			if (data.user.roles.includes("LOCUTOR")) {
				navigate("/locutor", { replace: true });
				return;
			}
			navigate("/", { replace: true });
		},
	});

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		mutation.mutate({ email, password });
	}

	return (
		<div style={pageStyle}>
			<form style={cardStyle} onSubmit={handleSubmit}>
				<div style={titleStyle}>Proyecto Radio</div>
				<p style={subtitleStyle}>Ingresá con tus credenciales para acceder al panel.</p>

				{mutation.isError && (
					<div style={errorStyle}>No pudimos iniciar sesión. Verificá el email y la contraseña.</div>
				)}

				<label htmlFor="email" style={labelStyle}>
					Email
				</label>
				<input
					id="email"
					type="email"
					required
					value={email}
					onChange={(event) => setEmail(event.target.value)}
					style={inputStyle}
					placeholder="usuario@radio.com"
				/>

				<label htmlFor="password" style={labelStyle}>
					Contraseña
				</label>
				<input
					id="password"
					type="password"
					required
					value={password}
					onChange={(event) => setPassword(event.target.value)}
					style={inputStyle}
					placeholder="••••••••"
				/>

				<button type="submit" style={buttonStyle} disabled={mutation.isPending}>
					{mutation.isPending ? "Ingresando..." : "Ingresar"}
				</button>

				<p style={{ textAlign: "center", marginTop: "16px", fontSize: "0.85rem" }}>
					<a href="/" style={{ color: "#1f2933" }}>
						← Volver a la radio
					</a>
				</p>
			</form>
		</div>
	);
}

