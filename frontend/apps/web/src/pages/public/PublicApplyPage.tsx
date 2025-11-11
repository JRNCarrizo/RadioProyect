import { useState } from "react";

import { useMutation } from "@tanstack/react-query";

import { submitLocutorApplication } from "@/lib/public-api";
import type { LocutorApplicationPayload } from "@/types/public";

import "./PublicApplyPage.css";

const initialForm: LocutorApplicationPayload = {
	applicantName: "",
	email: "",
	phone: "",
	projectName: "",
	description: "",
	audience: "",
	demoUrl: "",
	socialLinks: "",
	experience: "",
};

export function PublicApplyPage() {
	const [form, setForm] = useState<LocutorApplicationPayload>(initialForm);
	const [successMessage, setSuccessMessage] = useState<string | null>(null);

	const mutation = useMutation({
		mutationFn: submitLocutorApplication,
		onSuccess: () => {
			setSuccessMessage("¡Recibimos tu propuesta! Te contactaremos apenas la revisemos.");
			setForm(initialForm);
		},
	});

	const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = event.target;
		setForm((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setSuccessMessage(null);
		mutation.mutate(form);
	};

	return (
		<div className="apply-page">
			<section className="apply-hero">
				<div className="apply-hero__content">
					<h1>Proponé tu programa</h1>
					<p>
						Contanos sobre tu propuesta, experiencia y qué te gustaría transmitir. Nuestro equipo revisará la solicitud y se pondrá en contacto si encaja con la programación.
					</p>
				</div>
				<div className="apply-hero__highlight">
					<h2>Qué buscamos</h2>
					<ul>
						<li>Ideas con identidad propia y comunidad por activar</li>
						<li>Compromiso con la audiencia y calidad en la producción</li>
						<li>Proyectos que sumen diversidad a la grilla</li>
					</ul>
				</div>
			</section>

			<section className="apply-form-section">
				<form className="apply-form" onSubmit={handleSubmit}>
					<div className="apply-form__grid">
						<label>
							<span>Tu nombre completo *</span>
							<input
								type="text"
								name="applicantName"
								value={form.applicantName}
								onChange={handleChange}
								required
								maxLength={120}
							/>
						</label>
						<label>
							<span>Email de contacto *</span>
							<input
								type="email"
								name="email"
								value={form.email}
								onChange={handleChange}
								required
								maxLength={150}
							/>
						</label>
						<label>
							<span>Teléfono / WhatsApp</span>
							<input
								type="text"
								name="phone"
								value={form.phone ?? ""}
								onChange={handleChange}
								maxLength={40}
							/>
						</label>
						<label>
							<span>Nombre del programa *</span>
							<input
								type="text"
								name="projectName"
								value={form.projectName}
								onChange={handleChange}
								required
								maxLength={160}
							/>
						</label>
					</div>
					<label>
						<span>Descripción del programa</span>
						<textarea
							name="description"
							value={form.description ?? ""}
							onChange={handleChange}
							maxLength={2000}
							rows={4}
							placeholder="¿Qué temáticas vas a abordar? ¿Qué formato tendría?"
						/>
					</label>
					<label>
						<span>Público y comunidad</span>
						<textarea
							name="audience"
							value={form.audience ?? ""}
							onChange={handleChange}
							maxLength={1000}
							rows={3}
							placeholder="¿A quién te gustaría llegar? ¿Ya contás con audiencia?"
						/>
					</label>
					<label>
						<span>Links a demos o episodios</span>
						<input
							type="url"
							name="demoUrl"
							value={form.demoUrl ?? ""}
							onChange={handleChange}
							maxLength={255}
							placeholder="https://"
						/>
					</label>
					<label>
						<span>Redes sociales / canales</span>
						<textarea
							name="socialLinks"
							value={form.socialLinks ?? ""}
							onChange={handleChange}
							maxLength={1000}
							rows={3}
							placeholder="Instagram, YouTube, Twitch, etc."
						/>
					</label>
					<label>
						<span>Experiencia previa</span>
						<textarea
							name="experience"
							value={form.experience ?? ""}
							onChange={handleChange}
							maxLength={1500}
							rows={3}
							placeholder="Contanos si tenés experiencia en radio, streaming o docencia."
						/>
					</label>

					<footer className="apply-form__footer">
						<button type="submit" disabled={mutation.isPending}>
							{mutation.isPending ? "Enviando..." : "Enviar propuesta"}
						</button>
						{mutation.isError && (
							<p className="apply-form__error">
								No pudimos enviar la solicitud. Revisá los datos e intentá nuevamente.
							</p>
						)}
						{successMessage && <p className="apply-form__success">{successMessage}</p>}
					</footer>
				</form>
			</section>
		</div>
	);
}

