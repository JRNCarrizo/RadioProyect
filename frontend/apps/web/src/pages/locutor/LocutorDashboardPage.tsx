import { useEffect, useMemo, useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/api-client";
import { fetchLiveMetrics } from "@/lib/metrics-api";
import { config } from "@/lib/config";
import type { ProgramSummary, ScheduleSlotSummary } from "@/types/admin";
import type { LiveSessionSummary } from "@/types/locutor";
import type { StreamMode } from "@/types/common";
import type { LiveMetrics } from "@/types/live";

async function fetchPrograms(locutorId: number) {
	const response = await apiClient.get<ProgramSummary[]>(`/api/locutor/${locutorId}/programs`);
	return response.data;
}

async function fetchSchedule(locutorId: number) {
	const response = await apiClient.get<ScheduleSlotSummary[]>(`/api/locutor/${locutorId}/schedule`);
	return response.data;
}

async function startLiveSession(input: { slotId: number; streamMode: StreamMode }) {
	const response = await apiClient.post<LiveSessionSummary>("/api/locutor/live/start", input);
	return response.data;
}

async function finishLiveSession(input: { sessionId: number }) {
	const response = await apiClient.post<LiveSessionSummary>("/api/locutor/live/finish", input);
	return response.data;
}

const sectionStyle: React.CSSProperties = {
	marginBottom: "32px",
	background: "#ffffff",
	borderRadius: "12px",
	padding: "24px",
	boxShadow: "0 12px 32px rgba(15, 23, 42, 0.08)",
};

const sectionTitleStyle: React.CSSProperties = {
	fontSize: "1.1rem",
	fontWeight: 600,
	marginBottom: "12px",
};

const tableStyle: React.CSSProperties = {
	width: "100%",
	borderCollapse: "collapse",
	fontSize: "0.9rem",
};

const thStyle: React.CSSProperties = {
	textAlign: "left",
	padding: "10px",
	borderBottom: "1px solid #e5e7eb",
	color: "#52606d",
	fontWeight: 600,
};

const tdStyle: React.CSSProperties = {
	padding: "10px",
	borderBottom: "1px solid #e5e7eb",
	color: "#1f2933",
};

const badgeStyle: React.CSSProperties = {
	display: "inline-flex",
	alignItems: "center",
	padding: "4px 10px",
	borderRadius: "999px",
	background: "#e4e7eb",
	fontSize: "0.75rem",
	fontWeight: 600,
};

const statusStyles: Record<string, React.CSSProperties> = {
	SCHEDULED: { ...badgeStyle, background: "#e0f2fe", color: "#0c4a6e" },
	LIVE: { ...badgeStyle, background: "#dcfce7", color: "#14532d" },
	ENDED: { ...badgeStyle, background: "#ede9fe", color: "#3730a3" },
	CANCELLED: { ...badgeStyle, background: "#fee2e2", color: "#991b1b" },
};

const metricsSectionStyle: React.CSSProperties = {
	marginBottom: "32px",
};

const metricsCardContainerStyle: React.CSSProperties = {
	display: "grid",
	gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
	gap: "16px",
};

const metricsCardStyle: React.CSSProperties = {
	background: "#ffffff",
	borderRadius: "14px",
	padding: "18px 22px",
	boxShadow: "0 10px 24px rgba(15, 23, 42, 0.08)",
	display: "grid",
	gap: "6px",
};

const metricsLabelStyle: React.CSSProperties = {
	fontSize: "0.85rem",
	fontWeight: 600,
	color: "#6b7280",
	textTransform: "uppercase",
	letterSpacing: "0.08em",
};

const metricsValueStyle: React.CSSProperties = {
	fontSize: "2rem",
	fontWeight: 700,
	color: "#111827",
};

const metricsCaptionStyle: React.CSSProperties = {
	fontSize: "0.85rem",
	color: "#6b7280",
};

export function LocutorDashboardPage() {
	const { user } = useAuth();
	const queryClient = useQueryClient();

	const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null);

	const programsQuery = useQuery({
		queryKey: ["locutor", user?.id, "programs"],
		queryFn: () => fetchPrograms(user!.id),
		enabled: Boolean(user?.id),
	});

	const scheduleQuery = useQuery({
		queryKey: ["locutor", user?.id, "schedule"],
		queryFn: () => fetchSchedule(user!.id),
		enabled: Boolean(user?.id),
	});

	const metricsQuery = useQuery({
		queryKey: ["locutor", "metrics"],
		queryFn: fetchLiveMetrics,
		refetchInterval: 15000,
	});

	const [metrics, setMetrics] = useState<LiveMetrics | null>(metricsQuery.data ?? null);

	useEffect(() => {
		if (metricsQuery.data) {
			setMetrics(metricsQuery.data);
		}
	}, [metricsQuery.data]);

	useEffect(() => {
		const socket = new SockJS(config.wsUrl);
		const client = new Client({
			webSocketFactory: () => socket as unknown as WebSocket,
			reconnectDelay: 5000,
		});

		client.onConnect = () => {
			client.subscribe("/topic/live-metrics", (frame) => {
				const body = frame.body;
				if (!body) return;
				try {
					const snapshot = JSON.parse(body) as LiveMetrics;
					setMetrics(snapshot);
				}
				catch {
					// ignore malformed payloads
				}
			});
		};

		client.activate();
		return () => {
			client.deactivate();
		};
	}, []);

	const startMutation = useMutation({
		mutationFn: startLiveSession,
		onSuccess: (session) => {
			queryClient.setQueryData(["locutor", "live-session"], session);
			queryClient.invalidateQueries({ queryKey: ["locutor", user?.id, "schedule"] });
		},
	});

	const finishMutation = useMutation({
		mutationFn: finishLiveSession,
		onSuccess: (session) => {
			queryClient.setQueryData(["locutor", "live-session"], session);
			queryClient.invalidateQueries({ queryKey: ["locutor", user?.id, "schedule"] });
		},
	});

	const activeSession = queryClient.getQueryData<LiveSessionSummary>(["locutor", "live-session"]);

	const nextSlots = useMemo(() => {
		if (!scheduleQuery.data) return [];
		const now = new Date();
		return scheduleQuery.data
			.filter((slot) => new Date(slot.endTime) >= now)
			.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
	}, [scheduleQuery.data]);

	const selectedSlot = nextSlots.find((slot) => slot.id === selectedSlotId) ?? nextSlots[0] ?? null;

	return (
		<div>
			<section style={metricsSectionStyle}>
				<div style={metricsCardContainerStyle}>
					<div style={metricsCardStyle}>
						<span style={metricsLabelStyle}>Oyentes conectados</span>
						<span style={metricsValueStyle}>{metrics?.activeListeners ?? "—"}</span>
						<span style={metricsCaptionStyle}>
							Conectados al stream o chat ahora mismo.
						</span>
					</div>
					<div style={metricsCardStyle}>
						<span style={metricsLabelStyle}>Mensajes últimos 5 minutos</span>
						<span style={metricsValueStyle}>{metrics?.messagesLastFiveMinutes ?? "—"}</span>
						<span style={metricsCaptionStyle}>
							{metrics?.generatedAt ? `Actualizado ${new Date(metrics.generatedAt).toLocaleTimeString()}` : "Actualizando..."}
						</span>
					</div>
				</div>
			</section>

			<section style={sectionStyle}>
				<div style={sectionTitleStyle}>Sala de transmisión</div>
				<p style={{ color: "#52606d", marginBottom: "16px", fontSize: "0.9rem" }}>
					Seleccioná el slot asignado y comenzá la transmisión. Podés controlar el modo (audio/video) que vas a
					usar según lo definido en la programación.
				</p>

				{selectedSlot ? (
					<div
						style={{
							padding: "20px",
							border: "1px solid #d2d6dc",
							borderRadius: "12px",
							marginBottom: "20px",
							display: "grid",
							gap: "12px",
						}}
					>
						<div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
							<span style={{ fontWeight: 600, fontSize: "1rem" }}>{selectedSlot.programTitle}</span>
							<span style={statusStyles[selectedSlot.status] ?? badgeStyle}>{selectedSlot.status}</span>
							<span style={badgeStyle}>{selectedSlot.streamMode}</span>
						</div>
						<div style={{ fontSize: "0.9rem", color: "#52606d" }}>
							<span>
								{new Date(selectedSlot.startTime).toLocaleString()} -{" "}
								{new Date(selectedSlot.endTime).toLocaleString()}
							</span>
						</div>
						<div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
							<button
								onClick={() =>
									startMutation.mutate({
										slotId: selectedSlot.id,
										streamMode: selectedSlot.streamMode,
									})
								}
								style={{
									padding: "10px 18px",
									borderRadius: "8px",
									border: "none",
									background: "#16a34a",
									color: "#ffffff",
									fontWeight: 600,
									cursor: "pointer",
								}}
								disabled={startMutation.isPending || selectedSlot.status === "LIVE"}
							>
								{startMutation.isPending ? "Iniciando..." : "Iniciar transmisión"}
							</button>
							{activeSession && activeSession.status === "LIVE" && (
								<button
									onClick={() =>
										finishMutation.mutate({
											sessionId: activeSession.id,
										})
									}
									style={{
										padding: "10px 18px",
										borderRadius: "8px",
										border: "none",
										background: "#b91c1c",
										color: "#ffffff",
										fontWeight: 600,
										cursor: "pointer",
									}}
									disabled={finishMutation.isPending}
								>
									{finishMutation.isPending ? "Cerrando..." : "Finalizar transmisión"}
								</button>
							)}
						</div>
						{startMutation.isError && (
							<p style={{ color: "#b91c1c", fontSize: "0.85rem" }}>
								No pudimos iniciar la sesión. Verificá que estés dentro del horario asignado.
							</p>
						)}
						{finishMutation.isError && (
							<p style={{ color: "#b91c1c", fontSize: "0.85rem" }}>
								Ocurrió un error al finalizar la sesión. Intentalo nuevamente.
							</p>
						)}
					</div>
				) : (
					<p style={{ color: "#52606d", fontSize: "0.9rem" }}>
						Seleccioná uno de los próximos slots para habilitar los controles.
					</p>
				)}

				<div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "16px" }}>
					{nextSlots.map((slot) => (
						<button
							key={slot.id}
							onClick={() => setSelectedSlotId(slot.id)}
							style={{
								padding: "10px 16px",
								borderRadius: "8px",
								border: slot.id === selectedSlot?.id ? "2px solid #111827" : "1px solid #d2d6dc",
								background: "#ffffff",
								cursor: "pointer",
							}}
						>
							<div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{slot.programTitle}</div>
							<div style={{ fontSize: "0.75rem", color: "#52606d" }}>
								{new Date(slot.startTime).toLocaleString()}
							</div>
						</button>
					))}
				</div>

				{activeSession && (
					<div
						style={{
							padding: "18px",
							borderRadius: "12px",
							border: "1px solid #c7d2fe",
							background: "#eef2ff",
							display: "grid",
							gap: "12px",
							fontSize: "0.9rem",
						}}
					>
						<div style={{ fontWeight: 600, color: "#3730a3" }}>Sesión en curso</div>
						<div>
							<strong>Status:</strong> <span style={statusStyles[activeSession.status] ?? badgeStyle}>{activeSession.status}</span>
						</div>
						{activeSession.ingestUrl && (
							<div>
								<strong>URL de ingest:</strong> <code>{activeSession.ingestUrl}</code>
							</div>
						)}
						{activeSession.playbackUrl && (
							<div>
								<strong>URL de playback:</strong> <code>{activeSession.playbackUrl}</code>
							</div>
						)}
					</div>
				)}
			</section>

			<section style={sectionStyle}>
				<div style={sectionTitleStyle}>Programas asignados</div>
				<table style={tableStyle}>
					<thead>
						<tr>
							<th style={thStyle}>Programa</th>
							<th style={thStyle}>Modo</th>
							<th style={thStyle}>Estado</th>
							<th style={thStyle}>Alta</th>
						</tr>
					</thead>
					<tbody>
						{programsQuery.data?.map((program) => (
							<tr key={program.id}>
								<td style={tdStyle}>{program.title}</td>
								<td style={tdStyle}>
									<span style={badgeStyle}>{program.defaultStreamMode}</span>
								</td>
								<td style={tdStyle}>{program.status}</td>
								<td style={tdStyle}>{new Date(program.createdAt).toLocaleDateString()}</td>
							</tr>
						))}
						{programsQuery.data?.length === 0 && (
							<tr>
								<td colSpan={4} style={tdStyle}>
									Aún no te asignaron programas.
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</section>
		</div>
	);
}

