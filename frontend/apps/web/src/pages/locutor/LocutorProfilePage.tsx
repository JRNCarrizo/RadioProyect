import { useEffect, useState } from "react";

import { useMutation, useQuery } from "@tanstack/react-query";

import { fetchLocutorProfile, updateLocutorProfile } from "@/lib/locutor-profile-api";

import "./LocutorProfilePage.css";

type ProfileForm = {
	displayName: string;
	bio: string;
	avatarUrl: string;
	phone: string;
	websiteUrl: string;
	instagramHandle: string;
	twitterHandle: string;
	youtubeChannel: string;
};

const emptyProfile: ProfileForm = {
	displayName: "",
	bio: "",
	avatarUrl: "",
	phone: "",
	websiteUrl: "",
	instagramHandle: "",
	twitterHandle: "",
	youtubeChannel: "",
};

export function LocutorProfilePage() {
	const [form, setForm] = useState<ProfileForm>(emptyProfile);
	const [successMessage, setSuccessMessage] = useState<string | null>(null);

	const profileQuery = useQuery({
		queryKey: ["locutor", "profile"],
		queryFn: fetchLocutorProfile,
	});

	useEffect(() => {
		if (profileQuery.data) {
			const data = profileQuery.data;
			setForm({
				displayName: data.displayName ?? "",
				bio: data.bio ?? "",
				avatarUrl: data.avatarUrl ?? "",
				phone: data.phone ?? "",
				websiteUrl: data.websiteUrl ?? "",
				instagramHandle: data.instagramHandle ?? "",
				twitterHandle: data.twitterHandle ?? "",
				youtubeChannel: data.youtubeChannel ?? "",
			});
		}
	}, [profileQuery.data]);

	const mutation = useMutation({
		mutationFn: updateLocutorProfile,
		onSuccess: (data) => {
			setSuccessMessage("Perfil actualizado correctamente.");
			setForm({
				displayName: data.displayName ?? "",
				bio: data.bio ?? "",
				avatarUrl: data.avatarUrl ?? "",
				phone: data.phone ?? "",
				websiteUrl: data.websiteUrl ?? "",
				instagramHandle: data.instagramHandle ?? "",
				twitterHandle: data.twitterHandle ?? "",
				youtubeChannel: data.youtubeChannel ?? "",
			});
		},
	});

	const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = event.target;
		setForm((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setSuccessMessage(null);
		const payload = {
			displayName: form.displayName.trim(),
			bio: form.bio.trim() || undefined,
			avatarUrl: form.avatarUrl.trim() || undefined,
			phone: form.phone.trim() || undefined,
			websiteUrl: form.websiteUrl.trim() || undefined,
			instagramHandle: form.instagramHandle.trim() || undefined,
			twitterHandle: form.twitterHandle.trim() || undefined,
			youtubeChannel: form.youtubeChannel.trim() || undefined,
		};
		mutation.mutate(payload);
	};

	return (
		<div className="locutor-profile">
			<header className="locutor-profile__header">
				<div>
					<h1>Mi perfil</h1>
					<p>Actualizá la información que aparece en tu ficha pública y en tus programas.</p>
				</div>
			</header>

			<section className="locutor-profile__card">
				{profileQuery.isLoading && <div className="locutor-profile__loading">Cargando perfil…</div>}
				{profileQuery.isError && (
					<div className="locutor-profile__error">
						No pudimos cargar tus datos. Refrescá e intentá nuevamente.
					</div>
				)}
				{profileQuery.data && (
					<form className="locutor-profile__form" onSubmit={handleSubmit}>
						<div className="locutor-profile__grid">
							<label>
								<span>Nombre para mostrar *</span>
								<input
									type="text"
									name="displayName"
									value={form.displayName}
									onChange={handleChange}
									required
									maxLength={100}
								/>
							</label>
							<label>
								<span>Teléfono / WhatsApp</span>
								<input
									type="text"
									name="phone"
									value={form.phone}
									onChange={handleChange}
									maxLength={30}
								/>
							</label>
							<label>
								<span>Avatar (URL)</span>
								<input
									type="url"
									name="avatarUrl"
									value={form.avatarUrl}
									onChange={handleChange}
									maxLength={255}
									placeholder="https://"
								/>
							</label>
							<label>
								<span>Sitio web</span>
								<input
									type="url"
									name="websiteUrl"
									value={form.websiteUrl}
									onChange={handleChange}
									maxLength={255}
									placeholder="https://"
								/>
							</label>
						</div>

						<label>
							<span>Biografía</span>
							<textarea
								name="bio"
								value={form.bio}
								onChange={handleChange}
								maxLength={1500}
								rows={4}
								placeholder="Presentate en pocas líneas, contá sobre tu proyecto y estilo."
							/>
						</label>

						<div className="locutor-profile__grid">
							<label>
								<span>Instagram</span>
								<input
									type="text"
									name="instagramHandle"
									value={form.instagramHandle}
									onChange={handleChange}
									maxLength={120}
									placeholder="@usuario"
								/>
							</label>
							<label>
								<span>X / Twitter</span>
								<input
									type="text"
									name="twitterHandle"
									value={form.twitterHandle}
									onChange={handleChange}
									maxLength={120}
									placeholder="@usuario"
								/>
							</label>
							<label>
								<span>Canal de YouTube</span>
								<input
									type="url"
									name="youtubeChannel"
									value={form.youtubeChannel}
									onChange={handleChange}
									maxLength={255}
									placeholder="https://youtube.com/..."
								/>
							</label>
						</div>

						<footer className="locutor-profile__footer">
							<button type="submit" disabled={mutation.isPending}>
								{mutation.isPending ? "Guardando..." : "Guardar cambios"}
							</button>
							{mutation.isError && (
								<p className="locutor-profile__error">
									No pudimos guardar los cambios. Revisá la información e intentá otra vez.
								</p>
							)}
							{successMessage && <p className="locutor-profile__success">{successMessage}</p>}
						</footer>
					</form>
				)}
			</section>
		</div>
	);
}

