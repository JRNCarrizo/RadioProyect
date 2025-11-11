import { useMemo } from "react";

import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";

import { fetchPublicLocutor } from "@/lib/public-api";
import type { PublicLocutorDetail } from "@/types/public";

import "./PublicLocutorPage.css";

export function PublicLocutorPage() {
	const { locutorId } = useParams<{ locutorId: string }>();

	const locutorQuery = useQuery({
		queryKey: ["public", "locutor", locutorId],
		queryFn: () => fetchPublicLocutor(locutorId!),
		enabled: Boolean(locutorId),
	});

	const locutor: PublicLocutorDetail | undefined = locutorQuery.data;
	const profile = locutor?.profile;
	const upcomingSlots = useMemo(() => locutor?.upcomingSlots ?? [], [locutor?.upcomingSlots]);

	return (
		<div className="locutor-page">
			<section className="locutor-section">
				{locutorQuery.isLoading && <div className="locutor-loading">Cargando perfil…</div>}
				{locutorQuery.isError && (
					<div className="locutor-error">
						No pudimos cargar la información del locutor. Intentá nuevamente en unos segundos.
					</div>
				)}

				{profile && (
					<div className="locutor-hero">
						<div className="locutor-hero__avatar">
							{profile.avatarUrl ? (
								<img src={profile.avatarUrl} alt={profile.displayName} />
							) : (
								<div className="locutor-hero__avatar-fallback">
									{profile.displayName.charAt(0)}
								</div>
							)}
						</div>
						<div className="locutor-hero__content">
							<h1>{profile.displayName}</h1>
							<p>{profile.bio ?? "Este locutor todavía no completó su biografía."}</p>
							<div className="locutor-hero__socials">
								{profile.websiteUrl && (
									<a href={profile.websiteUrl} target="_blank" rel="noreferrer">
										Web
									</a>
								)}
								{profile.instagramHandle && (
									<a
										href={`https://instagram.com/${profile.instagramHandle.replace(/^@/, "")}`}
										target="_blank"
										rel="noreferrer"
									>
										Instagram
									</a>
								)}
								{profile.twitterHandle && (
									<a
										href={`https://x.com/${profile.twitterHandle.replace(/^@/, "")}`}
										target="_blank"
										rel="noreferrer"
									>
										X / Twitter
									</a>
								)}
								{profile.youtubeChannel && (
									<a href={profile.youtubeChannel} target="_blank" rel="noreferrer">
										YouTube
									</a>
								)}
							</div>
						</div>
					</div>
				)}
			</section>

			{locutor && (
				<section className="locutor-section">
					<div className="locutor-card">
						<h2>Programas</h2>
						{locutor.programs.length === 0 && (
							<p className="locutor-empty">Todavía no tiene programas publicados.</p>
						)}
						<div className="locutor-programs">
							{locutor.programs.map((program) => (
								<Link key={program.id} to={`/programs/${program.id}`} className="locutor-program">
									<span className="locutor-program__mode">{program.defaultStreamMode}</span>
									<h3>{program.title}</h3>
									<p>{program.description ?? "Pronto más información sobre este programa."}</p>
									<span className="locutor-program__status">{program.status}</span>
								</Link>
							))}
						</div>
					</div>
				</section>
			)}

			{upcomingSlots.length > 0 && (
				<section className="locutor-section">
					<div className="locutor-card">
						<h2>Próximas transmisiones</h2>
						<ul className="locutor-schedule">
							{upcomingSlots.map((slot) => (
								<li key={slot.slotId}>
									<div>
										<strong>{new Date(slot.startTime).toLocaleDateString()}</strong>
										<span>
											{new Date(slot.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} –{" "}
											{new Date(slot.endTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} hs
										</span>
									</div>
									<span className="locutor-schedule__mode">{slot.streamMode}</span>
								</li>
							))}
						</ul>
					</div>
				</section>
			)}
		</div>
	);
}

