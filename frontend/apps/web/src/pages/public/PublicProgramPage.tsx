import { useMemo } from "react";

import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";

import { fetchPublicProgram } from "@/lib/public-api";
import type { PublicProgramDetail, PublicScheduleItem, LiveMessage } from "@/types/public";

import "./PublicProgramPage.css";

export function PublicProgramPage() {
	const { programId } = useParams<{ programId: string }>();

	const programQuery = useQuery({
		queryKey: ["public", "program", programId],
		queryFn: () => fetchPublicProgram(programId!),
		enabled: Boolean(programId),
	});

	const program: PublicProgramDetail | undefined = programQuery.data;

	const upcomingSlots = useMemo(
			() => program?.upcomingSlots ?? [],
			[program?.upcomingSlots],
	);

	return (
		<div className="program-page">
			{programQuery.isLoading && (
				<section className="program-section">
					<div className="program-loading">Cargando programa…</div>
				</section>
			)}

			{programQuery.isError && (
				<section className="program-section">
					<div className="program-error">
						No pudimos cargar el programa. Volvé a intentarlo en unos segundos.
					</div>
				</section>
			)}

			{program && (
				<>
					<header className="program-hero">
						<div
							className="program-hero__cover"
							style={
								program.coverImageUrl
									? { backgroundImage: `url(${program.coverImageUrl})` }
									: undefined
							}
						/>
						<div className="program-hero__content">
							<span className="program-pill">{program.defaultStreamMode}</span>
							<h1>{program.title}</h1>
							<p>{program.description ?? "Este programa todavía no tiene descripción."}</p>
							<div className="program-actions">
								<button type="button" className="program-primary">
									Seguir programa
								</button>
								<a className="program-secondary" href="#agenda">
									Ver agenda
								</a>
							</div>
						</div>
						{program.locutor && (
							<div className="program-hero__locutor">
								{program.locutor.avatarUrl ? (
									<img src={program.locutor.avatarUrl} alt={program.locutor.displayName} />
								) : (
									<div className="program-hero__avatar-fallback">
										{program.locutor.displayName.charAt(0)}
									</div>
								)}
								<div>
									<span className="program-hero__label">Host</span>
									<Link to={`/locutors/${program.locutor.id}`}>
										{program.locutor.displayName}
									</Link>
								</div>
							</div>
						)}
					</header>

					<section className="program-section program-grid">
						<div className="program-card">
							<h2>Próxima transmisión</h2>
							{program.currentSlot ? (
								<ProgramSlot slot={program.currentSlot} badge="En vivo" />
							) : upcomingSlots.length > 0 ? (
								<ProgramSlot slot={upcomingSlots[0]} badge="Próximamente" />
							) : (
								<p className="program-empty">
									Todavía no hay una transmisión programada. Pronto habrá novedades.
								</p>
							)}
						</div>
						<div className="program-card" id="agenda">
							<h2>Agenda</h2>
							{upcomingSlots.length === 0 && (
								<p className="program-empty">
									Aún no hay fechas publicadas para este programa.
								</p>
							)}
							<ul className="program-schedule">
								{upcomingSlots.map((slot) => (
									<li key={slot.slotId}>
										<ProgramSlot slot={slot} />
									</li>
								))}
							</ul>
						</div>
						<div className="program-card">
							<h2>Lo que dice la comunidad</h2>
							{program.recentMessages.length === 0 && (
								<p className="program-empty">
									Nadie comentó todavía. Sumate al chat durante la próxima transmisión.
								</p>
							)}
							<ul className="program-chat-preview">
								{program.recentMessages.slice(-6).map((message: LiveMessage) => (
									<li key={message.id}>
										<strong>{message.nickname}</strong>
										<p>{message.message}</p>
										<span>
											{new Date(message.createdAt).toLocaleString()}
										</span>
									</li>
								))}
							</ul>
						</div>
					</section>

					{program.locutor && (
						<section className="program-section program-card">
							<h2>Sobre {program.locutor.displayName}</h2>
							<p>
								{program.locutor.bio
									?? "Este locutor todavía no escribió una biografía. Muy pronto vas a poder conocerlo más a fondo."}
							</p>
							<div className="program-socials">
								{program.locutor.websiteUrl && (
									<a href={program.locutor.websiteUrl} target="_blank" rel="noreferrer">
										Web
									</a>
								)}
								{program.locutor.instagramHandle && (
									<a
										href={`https://instagram.com/${program.locutor.instagramHandle.replace(/^@/, "")}`}
										target="_blank"
										rel="noreferrer"
									>
										Instagram
									</a>
								)}
								{program.locutor.twitterHandle && (
									<a
										href={`https://x.com/${program.locutor.twitterHandle.replace(/^@/, "")}`}
										target="_blank"
										rel="noreferrer"
									>
										X / Twitter
									</a>
								)}
								{program.locutor.youtubeChannel && (
									<a href={program.locutor.youtubeChannel} target="_blank" rel="noreferrer">
										YouTube
									</a>
								)}
							</div>
						</section>
					)}
				</>
			)}
		</div>
	);
}

interface ProgramSlotProps {
	slot: PublicScheduleItem;
	badge?: string;
}

function ProgramSlot({ slot, badge }: ProgramSlotProps) {
	return (
		<div className="program-slot">
			<div>
				{badge && <span className="program-slot__badge">{badge}</span>}
				<h3>{slot.programTitle}</h3>
				<p>{slot.locutor}</p>
			</div>
			<div className="program-slot__meta">
				<span>{new Date(slot.startTime).toLocaleString()}</span>
				<span>{new Date(slot.endTime).toLocaleTimeString()}</span>
				<span className="program-slot__mode">{slot.streamMode}</span>
			</div>
		</div>
	);
}

