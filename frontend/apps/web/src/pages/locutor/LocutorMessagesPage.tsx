import { useEffect, useMemo, useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

import { config } from "@/lib/config";
import { fetchModerationMessages, hideModerationMessage } from "@/lib/moderation-api";
import type { ModerationMessage } from "@/types/live";
import type { LiveMessageEvent } from "@/types/public";

export function LocutorMessagesPage() {
	const queryClient = useQueryClient();
	const moderationQuery = useQuery({
		queryKey: ["locutor", "moderation-messages"],
		queryFn: fetchModerationMessages,
	});

	const hideMutation = useMutation({
		mutationFn: hideModerationMessage,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["locutor", "moderation-messages"] }),
	});

	const [messages, setMessages] = useState<ModerationMessage[]>([]);

	useEffect(() => {
		if (moderationQuery.data) {
			setMessages(moderationQuery.data);
		}
	}, [moderationQuery.data]);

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
					setMessages((prev) => {
						if (payload.type === "ADDED" && payload.message) {
							const next: ModerationMessage = {
								id: payload.message.id,
								nickname: payload.message.nickname,
								message: payload.message.message,
								sessionId: payload.message.sessionId ?? null,
								userEmail: payload.message.userEmail ?? null,
								visible: true,
								createdAt: payload.message.createdAt,
							};
							const filtered = prev.filter((msg) => msg.id !== next.id);
							return [...filtered, next].sort((a, b) =>
									new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
							);
						}
						if (payload.type === "REMOVED") {
							return prev.map((msg) =>
									msg.id === payload.messageId ? { ...msg, visible: false } : msg
							);
						}
						return prev;
					});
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

	const handleHide = (id: number) => {
		hideMutation.mutate(id, {
			onSuccess: () => {
				setMessages((prev) =>
						prev.map((msg) => (msg.id === id ? { ...msg, visible: false } : msg))
				);
			},
		});
	};

	const orderedMessages = useMemo(
			() =>
					[...messages].sort(
							(a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
					),
			[messages],
	);

	return (
		<div style={pageStyle}>
			<header style={headerStyle}>
				<div>
					<h1 style={{ margin: 0, fontSize: "1.6rem" }}>Moderación del chat</h1>
					<p style={{ margin: "6px 0 0", color: "#4b5563" }}>
						Revisá los mensajes enviados por los oyentes. Podés ocultarlos del feed público cuando sea necesario.
					</p>
				</div>
			</header>

			<section style={tableWrapperStyle}>
				<div style={tableHeaderStyle}>
					<span>{orderedMessages.length} mensajes recientes</span>
					{moderationQuery.isFetching && <span style={{ color: "#6b7280" }}>Actualizando…</span>}
				</div>
				<div style={tableStyle}>
					<div style={tableHeadStyle}>
						<span>Mensaje</span>
						<span>Estado</span>
						<span>Hora</span>
						<span>Acciones</span>
					</div>
					<div style={tableBodyStyle}>
						{orderedMessages.map((msg) => (
							<div key={msg.id} style={rowStyle}>
								<div style={messageColumnStyle}>
									<div style={{ fontWeight: 600 }}>{msg.nickname}</div>
									<p style={{ margin: "4px 0 0" }}>{msg.message}</p>
									{msg.userEmail && (
										<span style={metaStyle}>Email registrado: {msg.userEmail}</span>
									)}
									{msg.sessionId && (
										<span style={metaStyle}>Slot #{msg.sessionId}</span>
									)}
								</div>
								<div style={statusColumnStyle}>
									<span style={msg.visible ? badgeVisibleStyle : badgeHiddenStyle}>
										{msg.visible ? "Visible" : "Oculto"}
									</span>
								</div>
								<div style={timeColumnStyle}>
									{new Date(msg.createdAt).toLocaleString()}
								</div>
								<div style={actionsColumnStyle}>
									<button
										style={dangerButtonStyle}
										onClick={() => handleHide(msg.id)}
										disabled={!msg.visible || hideMutation.isPending}
									>
										Ocultar
									</button>
								</div>
							</div>
						))}
						{orderedMessages.length === 0 && (
							<div style={emptyStyle}>Todavía no hay mensajes para moderar.</div>
						)}
					</div>
				</div>
			</section>
		</div>
	);
}

const pageStyle: React.CSSProperties = {
	display: "grid",
	gap: "24px",
};

const headerStyle: React.CSSProperties = {
	background: "#ffffff",
	borderRadius: "16px",
	padding: "24px",
	boxShadow: "0 16px 32px rgba(15, 23, 42, 0.08)",
};

const tableWrapperStyle: React.CSSProperties = {
	background: "#ffffff",
	borderRadius: "16px",
	padding: "16px 0",
	boxShadow: "0 16px 32px rgba(15, 23, 42, 0.08)",
};

const tableHeaderStyle: React.CSSProperties = {
	display: "flex",
	alignItems: "center",
	justifyContent: "space-between",
	padding: "0 24px 12px",
	color: "#1f2937",
	fontWeight: 600,
};

const tableStyle: React.CSSProperties = {
	display: "grid",
	gap: "0",
};

const tableHeadStyle: React.CSSProperties = {
	display: "grid",
	gridTemplateColumns: "3fr 1fr 1fr 1fr",
	gap: "16px",
	padding: "12px 24px",
	fontSize: "0.85rem",
	textTransform: "uppercase",
	letterSpacing: "0.08em",
	color: "#6b7280",
	borderBottom: "1px solid #e5e7eb",
};

const tableBodyStyle: React.CSSProperties = {
	display: "grid",
};

const rowStyle: React.CSSProperties = {
	display: "grid",
	gridTemplateColumns: "3fr 1fr 1fr 1fr",
	gap: "16px",
	padding: "16px 24px",
	alignItems: "center",
	borderBottom: "1px solid #f3f4f6",
};

const messageColumnStyle: React.CSSProperties = {
	display: "grid",
	gap: "4px",
};

const statusColumnStyle: React.CSSProperties = {
	display: "flex",
};

const timeColumnStyle: React.CSSProperties = {
	color: "#4b5563",
	fontSize: "0.9rem",
};

const actionsColumnStyle: React.CSSProperties = {
	display: "flex",
	justifyContent: "flex-start",
};

const badgeVisibleStyle: React.CSSProperties = {
	background: "#dcfce7",
	color: "#166534",
	padding: "4px 12px",
	borderRadius: "999px",
	fontWeight: 600,
	fontSize: "0.8rem",
};

const badgeHiddenStyle: React.CSSProperties = {
	background: "#fee2e2",
	color: "#991b1b",
	padding: "4px 12px",
	borderRadius: "999px",
	fontWeight: 600,
	fontSize: "0.8rem",
};

const dangerButtonStyle: React.CSSProperties = {
	background: "#ef4444",
	color: "#ffffff",
	borderRadius: "8px",
	padding: "8px 14px",
	border: "none",
	fontWeight: 600,
	cursor: "pointer",
};

const emptyStyle: React.CSSProperties = {
	padding: "32px",
	textAlign: "center",
	color: "#6b7280",
};

const metaStyle: React.CSSProperties = {
	fontSize: "0.8rem",
	color: "#6b7280",
};

