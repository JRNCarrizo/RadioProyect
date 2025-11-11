import { useEffect, useMemo, useState } from "react";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { Link } from "react-router-dom";

import { apiClient } from "@/lib/api-client";
import { config } from "@/lib/config";
import type { ProgramSummary } from "@/types/admin";
import type { PublicOverview, LiveMessage, LiveMessageEvent } from "@/types/public";
import { fetchLiveMessages, postLiveMessage } from "@/lib/live-api";

import "./PublicHomePage.css";

async function fetchOverview() {
	const response = await apiClient.get<PublicOverview>("/api/public/overview");
	return response.data;
}

export function PublicHomePage() {
	const overviewQuery = useQuery({
		queryKey: ["public", "overview"],
		queryFn: fetchOverview,
	});

	const messagesQuery = useQuery({
		queryKey: ["public", "messages"],
		queryFn: () => fetchLiveMessages(),
		refetchInterval: 5000,
	});

	const postMessageMutation = useMutation({
		mutationFn: postLiveMessage,
		onSuccess: () => {
			messagesQuery.refetch();
		},
	});

	const currentProgram = overviewQuery.data?.currentProgram;
	const currentSlot = overviewQuery.data?.currentSlot;

	const upcomingSlots = useMemo(() => overviewQuery.data?.upcomingSlots ?? [], [overviewQuery.data?.upcomingSlots]);
	const programs = useMemo<ProgramSummary[]>(() => overviewQuery.data?.programs ?? [], [overviewQuery.data?.programs]);
	const overviewMessages = overviewQuery.data?.messages ?? [];
	const [messages, setMessages] = useState<LiveMessage[]>(overviewMessages);

	useEffect(() => {
		if (overviewMessages.length > 0) {
			setMessages(overviewMessages);
		}
	}, [overviewMessages]);

	useEffect(() => {
		if (messagesQuery.data) {
			setMessages(messagesQuery.data);
		}
	}, [messagesQuery.data]);

	useEffect(() => {
		const socket = new SockJS(config.wsUrl);
		const client = new Client({
			webSocketFactory: () => socket as unknown as WebSocket,
			reconnectDelay: 5000,
		});

		client.onConnect = () => {
			client.subscribe("/topic/live-messages", (frame) => {
				const body = frame.body;
				if (!body) {
					return;
				}
				try {
					const payload = JSON.parse(body) as LiveMessageEvent;
					if (payload.type === "ADDED" && payload.message) {
						setMessages((prev) => [...prev.slice(-49), payload.message!]);
					}
					if (payload.type === "REMOVED") {
						setMessages((prev) => prev.filter((msg) => msg.id !== payload.messageId));
					}
				}
				catch {
					// ignore parse errors
				}
			});
		};

		client.activate();

		return () => {
			client.deactivate();
		};
	}, []);

	const [nickname, setNickname] = useState("");
	const [message, setMessage] = useState("");

	const adSpots = [
		{
			title: "Festival Sonido Urbano",
			description: "Entradas anticipadas con 20% off para oyentes de Proyecto Radio.",
			cta: "Comprar entradas",
			link: "#",
		},
		{
			title: "Escuela de Locución",
			description: "Capacitate con profesionales y produce tu programa con nosotros.",
			cta: "Conocer más",
			link: "#",
		},
		{
			title: "Patrociná un show",
			description: "Tu marca en vivo junto a nuestra audiencia digital y FM.",
			cta: "Quiero auspicitar",
			link: "#",
		},
	];

	const newsItems = [
		{
			title: "Nuevo ciclo de entrevistas",
			excerpt: "Cada jueves a las 20 hs, Martín Gómez conversa con referentes de la escena indie local.",
			date: "10 NOV",
		},
		{
			title: "Sesiones acústicas",
			excerpt: "Las bandas que marcan tendencia pasan por nuestro estudio para tocar en vivo y charlar.",
			date: "08 NOV",
		},
		{
			title: "Podcast exclusivo",
			excerpt: "Sumate a la comunidad premium y accedé a contenidos especiales sin cortes comerciales.",
			date: "05 NOV",
		},
	];

	const handleSendMessage = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!message.trim()) {
			return;
		}

		postMessageMutation.mutate(
				{
					nickname: nickname.trim() || undefined,
					message: message.trim(),
					sessionId: currentSlot?.slotId,
				},
				{
					onSuccess: () => setMessage(""),
				},
		);
	};

	return (
		<div className="public-home">
			<section className="public-hero" id="en-vivo">
				<div className="public-hero__content">
					<h1>Transmitiendo en vivo</h1>
					<p>
						Sintonizá la radio online con los mejores conductores, shows y programas especiales. Disco, indie,
						rock y entrevistas en una sola plataforma.
					</p>
					<div className="public-hero__cta">
						<Link to="/postula-tu-programa" className="public-hero__cta-primary">
							Quiero postular mi programa
						</Link>
						<a href="#programacion" className="public-hero__cta-secondary">
							Ver grilla
						</a>
					</div>
					<div className="public-hero__player-card">
						<div className="public-hero__player-info">
							<span className="public-hero__tag">NOW PLAYING</span>
							<h2>{currentProgram?.title ?? "No hay programa en vivo ahora"}</h2>
							<p>
								{currentSlot
									? `${new Date(currentSlot.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} – ${new Date(
											currentSlot.endTime,
									  ).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} hs · ${currentSlot.locutor}`
									: "Volvé a visitarnos en breve para la próxima transmisión en vivo."}
							</p>
						</div>
						<audio className="public-hero__audio" src={config.streamUrl} controls preload="none">
							Tu navegador no soporta el reproductor de audio.
						</audio>
					</div>
				</div>
				<div className="public-hero__sponsors">
					<span>Auspician</span>
					<div className="public-hero__sponsors-logos">
						<div>Estudio ABC</div>
						<div>AudioLab</div>
						<div>LiveWave</div>
					</div>
				</div>
			</section>

			<section className="public-ads">
				{adSpots.map((spot) => (
					<div key={spot.title} className="public-ads__card">
						<h3>{spot.title}</h3>
						<p>{spot.description}</p>
						<a href={spot.link} className="public-ads__cta">
							{spot.cta}
						</a>
					</div>
				))}
			</section>

			<section className="public-schedule" id="programacion">
				<div className="public-section__header">
					<h2>Próxima programación</h2>
					<p>Descubrí lo que se viene en la grilla de esta semana</p>
				</div>
				<div className="public-schedule__grid">
					{upcomingSlots.length === 0 && (
						<div className="public-schedule__empty">Estamos preparando la próxima grilla. Vuelve pronto.</div>
					)}
					{upcomingSlots.map((slot) => (
						<div key={slot.slotId} className="public-schedule__card">
							<div className="public-schedule__card-header">
								<span className="public-schedule__mode">{slot.streamMode}</span>
								<span className="public-schedule__time">
									{new Date(slot.startTime).toLocaleDateString()} ·{" "}
									{new Date(slot.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} hs
								</span>
							</div>
							<h3>{slot.programTitle}</h3>
							<p className="public-schedule__locutor">Con {slot.locutor}</p>
							<p className="public-schedule__duration">
								{new Date(slot.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} -{" "}
								{new Date(slot.endTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} hs
							</p>
						</div>
					))}
				</div>
			</section>

			<section className="public-programs">
				<div className="public-section__header">
					<h2>Programas destacados</h2>
					<p>Historias, música y voces que te acompañan todos los días</p>
				</div>
				<div className="public-programs__grid">
					{programs.map((program) => (
						<Link key={program.id} to={`/programs/${program.id}`} className="public-programs__card">
							<div className="public-programs__badge">{program.defaultStreamMode}</div>
							<h3>{program.title}</h3>
							<p>{program.description ?? "Pronto más información sobre este programa."}</p>
							<span className="public-programs__owner">Con {program.ownerName}</span>
						</Link>
					))}
					{programs.length === 0 && (
						<div className="public-programs__empty">Estamos preparando la nueva grilla de programas.</div>
					)}
				</div>
			</section>

			<section className="public-news">
				<div className="public-section__header">
					<h2>Novedades</h2>
					<p>Noticias y lanzamientos de nuestra comunidad</p>
				</div>
				<div className="public-news__grid">
					{newsItems.map((news) => (
						<article key={news.title} className="public-news__card">
							<span className="public-news__date">{news.date}</span>
							<h3>{news.title}</h3>
							<p>{news.excerpt}</p>
							<a href="#" className="public-news__link">
								Ver más
							</a>
						</article>
					))}
				</div>
			</section>

			<section className="public-live-chat" id="chat">
				<div className="public-live-chat__header">
					<div>
						<h2>Chat en vivo</h2>
						<p>Compartí tus mensajes mientras escuchás la radio. Mantené un trato respetuoso.</p>
					</div>
					<div className="public-live-chat__status">
						<span className="public-live-chat__dot" /> {messages.length} mensajes recientes
					</div>
				</div>
				<div className="public-live-chat__content">
					<div className="public-live-chat__messages">
						{messages.length === 0 && (
							<div className="public-live-chat__empty">Aún no hay mensajes. ¡Sé el primero en saludar!</div>
						)}
						{messages.map((msg: LiveMessage) => (
							<div key={msg.id} className="public-live-chat__message">
								<div className="public-live-chat__message-header">
									<span className="public-live-chat__nickname">{msg.nickname}</span>
									<span className="public-live-chat__timestamp">
										{new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
									</span>
								</div>
								<p>{msg.message}</p>
							</div>
						))}
					</div>
					<form className="public-live-chat__form" onSubmit={handleSendMessage}>
						<label>
							<span>Tu nombre (opcional)</span>
							<input
								type="text"
								value={nickname}
								onChange={(event) => setNickname(event.target.value)}
								maxLength={40}
								placeholder="Oyente"
							/>
						</label>
						<label>
							<span>Mensaje</span>
							<textarea
								value={message}
								onChange={(event) => setMessage(event.target.value)}
								maxLength={500}
								required
								placeholder="Escribí tu mensaje para el aire…"
							/>
						</label>
						<button type="submit" disabled={postMessageMutation.isPending}>
							{postMessageMutation.isPending ? "Enviando..." : "Enviar mensaje"}
						</button>
						{postMessageMutation.isError && (
							<p className="public-live-chat__error">
								No pudimos enviar tu mensaje. Intentá nuevamente en unos segundos.
							</p>
						)}
					</form>
				</div>
			</section>

			<section className="public-cta">
				<div className="public-cta__content">
					<h2>¿Querés producir tu programa con nosotros?</h2>
					<p>Unite a la comunidad de Proyecto Radio. Escribinos y armemos juntos tu espacio en la agenda.</p>
				</div>
				<div className="public-cta__actions">
					<Link to="/postula-tu-programa" className="public-cta__button primary">
						Postulá tu programa
					</Link>
					<a href="mailto:produccion@proyectoradio.com" className="public-cta__button secondary">
						Contactar producción
					</a>
				</div>
			</section>
		</div>
	);
}

