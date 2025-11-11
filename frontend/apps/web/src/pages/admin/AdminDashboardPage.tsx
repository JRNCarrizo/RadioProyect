import type { FormEvent } from "react";
import { useMemo, useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";
import type { ProgramSummary, ScheduleSlotSummary, UserSummary } from "@/types/admin";
import type { StreamMode } from "@/types/common";

interface CreateLocutorInput {
	email: string;
	password: string;
	displayName: string;
	phone?: string;
}

interface CreateProgramInput {
	title: string;
	description?: string;
	ownerId: number;
	defaultStreamMode: StreamMode;
}

interface CreateSlotInput {
	programId: number;
	startTime: string;
	endTime: string;
	streamModeOverride?: StreamMode;
}

async function fetchLocutors() {
	const response = await apiClient.get<UserSummary[]>("/api/admin/locutors");
	return response.data;
}

async function fetchPrograms() {
	const response = await apiClient.get<ProgramSummary[]>("/api/admin/programs");
	return response.data;
}

async function fetchProgramSlots(programId: number) {
	const response = await apiClient.get<ScheduleSlotSummary[]>(`/api/admin/programs/${programId}/slots`);
	return response.data;
}

async function createLocutor(input: CreateLocutorInput) {
	const response = await apiClient.post<UserSummary>("/api/admin/locutors", input);
	return response.data;
}

async function createProgram(input: CreateProgramInput) {
	const response = await apiClient.post<ProgramSummary>("/api/admin/programs", input);
	return response.data;
}

async function createSlot(input: CreateSlotInput) {
	const response = await apiClient.post<ScheduleSlotSummary>("/api/admin/schedule/slots", {
		...input,
		startTime: new Date(input.startTime).toISOString(),
		endTime: new Date(input.endTime).toISOString(),
	});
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

const formRowStyle: React.CSSProperties = {
	display: "grid",
	gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
	gap: "16px",
	marginBottom: "16px",
};

const labelStyle: React.CSSProperties = {
	display: "flex",
	flexDirection: "column",
	gap: "6px",
	fontSize: "0.9rem",
	color: "#52606d",
	fontWeight: 500,
};

const inputStyle: React.CSSProperties = {
	padding: "10px 12px",
	borderRadius: "8px",
	border: "1px solid #d2d6dc",
	fontSize: "0.95rem",
};

const buttonStyle: React.CSSProperties = {
	padding: "10px 18px",
	borderRadius: "8px",
	border: "none",
	background: "#111827",
	color: "#ffffff",
	fontWeight: 600,
	cursor: "pointer",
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
	COMPLETED: { ...badgeStyle, background: "#ede9fe", color: "#3730a3" },
	CANCELLED: { ...badgeStyle, background: "#fee2e2", color: "#991b1b" },
};

export function AdminDashboardPage() {
	const queryClient = useQueryClient();

	const locutorsQuery = useQuery({
		queryKey: ["admin", "locutors"],
		queryFn: fetchLocutors,
	});

	const programsQuery = useQuery({
		queryKey: ["admin", "programs"],
		queryFn: fetchPrograms,
	});

	const [selectedProgramId, setSelectedProgramId] = useState<number | null>(null);

	const slotsQuery = useQuery({
		queryKey: ["admin", "programs", selectedProgramId, "slots"],
		queryFn: () => fetchProgramSlots(selectedProgramId!),
		enabled: selectedProgramId !== null,
	});

	const createLocutorMutation = useMutation({
		mutationFn: createLocutor,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["admin", "locutors"] });
		},
	});

	const createProgramMutation = useMutation({
		mutationFn: createProgram,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["admin", "programs"] });
		},
	});

	const createSlotMutation = useMutation({
		mutationFn: createSlot,
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({ queryKey: ["admin", "programs", variables.programId, "slots"] });
		},
	});

	const [locutorForm, setLocutorForm] = useState<CreateLocutorInput>({
		email: "",
		password: "",
		displayName: "",
		phone: "",
	});

	const [programForm, setProgramForm] = useState<CreateProgramInput>({
		title: "",
		description: "",
		ownerId: 0,
		defaultStreamMode: "AUDIO",
	});

	const [slotForm, setSlotForm] = useState<CreateSlotInput>({
		programId: 0,
		startTime: "",
		endTime: "",
		streamModeOverride: "AUDIO",
	});

	const programOwners = useMemo(() => {
		return programsQuery.data?.map((program) => ({
			id: program.id,
			title: program.title,
		}));
	}, [programsQuery.data]);

	const handleCreateLocutor = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		createLocutorMutation.mutate(locutorForm, {
			onSuccess: () => {
				setLocutorForm({ email: "", password: "", displayName: "", phone: "" });
			},
		});
	};

	const handleCreateProgram = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!programForm.ownerId) return;
		createProgramMutation.mutate(programForm, {
			onSuccess: () => {
				setProgramForm({ title: "", description: "", ownerId: 0, defaultStreamMode: "AUDIO" });
			},
		});
	};

	const handleCreateSlot = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!slotForm.programId) return;
		createSlotMutation.mutate(slotForm, {
			onSuccess: () => {
				setSlotForm({ programId: slotForm.programId, startTime: "", endTime: "", streamModeOverride: "AUDIO" });
				setSelectedProgramId(slotForm.programId);
			},
		});
	};

	return (
		<div>
			<section style={sectionStyle}>
				<div style={sectionTitleStyle}>Locutores</div>
				<p style={{ color: "#52606d", marginBottom: "16px", fontSize: "0.9rem" }}>
					Alta de nuevos locutores y listado de los que ya están configurados.
				</p>
				<form onSubmit={handleCreateLocutor} style={{ marginBottom: "24px" }}>
					<div style={formRowStyle}>
						<label style={labelStyle}>
							Nombre a mostrar
							<input
								style={inputStyle}
								value={locutorForm.displayName}
								onChange={(event) => setLocutorForm((prev) => ({ ...prev, displayName: event.target.value }))}
								required
							/>
						</label>
						<label style={labelStyle}>
							Email
							<input
								type="email"
								style={inputStyle}
								value={locutorForm.email}
								onChange={(event) => setLocutorForm((prev) => ({ ...prev, email: event.target.value }))}
								required
							/>
						</label>
						<label style={labelStyle}>
							Teléfono (opcional)
							<input
								style={inputStyle}
								value={locutorForm.phone}
								onChange={(event) => setLocutorForm((prev) => ({ ...prev, phone: event.target.value }))}
							/>
						</label>
						<label style={labelStyle}>
							Contraseña
							<input
								type="password"
								style={inputStyle}
								value={locutorForm.password}
								onChange={(event) => setLocutorForm((prev) => ({ ...prev, password: event.target.value }))}
								required
							/>
						</label>
					</div>
					<button type="submit" style={buttonStyle} disabled={createLocutorMutation.isPending}>
						{createLocutorMutation.isPending ? "Creando..." : "Crear Locutor"}
					</button>
					{createLocutorMutation.isError && (
						<p style={{ marginTop: "12px", color: "#b91c1c", fontSize: "0.85rem" }}>
							Ocurrió un error al crear el locutor.
						</p>
					)}
				</form>

				<table style={tableStyle}>
					<thead>
						<tr>
							<th style={thStyle}>Nombre</th>
							<th style={thStyle}>Email</th>
							<th style={thStyle}>Estado</th>
							<th style={thStyle}>Roles</th>
							<th style={thStyle}>Alta</th>
						</tr>
					</thead>
					<tbody>
						{locutorsQuery.data?.map((locutor) => (
							<tr key={locutor.id}>
								<td style={tdStyle}>{locutor.displayName}</td>
								<td style={tdStyle}>{locutor.email}</td>
								<td style={tdStyle}>
									<span style={badgeStyle}>{locutor.status}</span>
								</td>
								<td style={tdStyle}>{locutor.roles.join(", ")}</td>
								<td style={tdStyle}>{new Date(locutor.createdAt).toLocaleString()}</td>
							</tr>
						))}
						{locutorsQuery.data?.length === 0 && (
							<tr>
								<td style={tdStyle} colSpan={5}>
									Aún no se registraron locutores.
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</section>

			<section style={sectionStyle}>
				<div style={sectionTitleStyle}>Programas y Slots</div>
				<p style={{ color: "#52606d", marginBottom: "16px", fontSize: "0.9rem" }}>
					Asigná programas a los locutores y definí los horarios disponibles.
				</p>

				<form onSubmit={handleCreateProgram} style={{ marginBottom: "24px" }}>
					<div style={formRowStyle}>
						<label style={labelStyle}>
							Título
							<input
								style={inputStyle}
								value={programForm.title}
								onChange={(event) => setProgramForm((prev) => ({ ...prev, title: event.target.value }))}
								required
							/>
						</label>
						<label style={labelStyle}>
							Descripción
							<input
								style={inputStyle}
								value={programForm.description}
								onChange={(event) =>
									setProgramForm((prev) => ({ ...prev, description: event.target.value }))
								}
							/>
						</label>
					</div>
					<div style={formRowStyle}>
						<label style={labelStyle}>
							Locutor titular
							<select
								style={inputStyle}
								value={programForm.ownerId || ""}
								onChange={(event) =>
									setProgramForm((prev) => ({ ...prev, ownerId: Number(event.target.value) }))
								}
								required
							>
								<option value="">Seleccionar...</option>
								{locutorsQuery.data?.map((locutor) => (
									<option key={locutor.id} value={locutor.id}>
										{locutor.displayName}
									</option>
								))}
							</select>
						</label>
						<label style={labelStyle}>
							Modo por defecto
							<select
								style={inputStyle}
								value={programForm.defaultStreamMode}
								onChange={(event) =>
									setProgramForm((prev) => ({
										...prev,
										defaultStreamMode: event.target.value as StreamMode,
									}))
								}
							>
								<option value="AUDIO">Solo audio</option>
								<option value="VIDEO">Solo video</option>
								<option value="BOTH">Audio y video</option>
							</select>
						</label>
					</div>
					<button type="submit" style={buttonStyle} disabled={createProgramMutation.isPending}>
						{createProgramMutation.isPending ? "Guardando..." : "Crear Programa"}
					</button>
					{createProgramMutation.isError && (
						<p style={{ marginTop: "12px", color: "#b91c1c", fontSize: "0.85rem" }}>
							No pudimos crear el programa. Revisá los datos.
						</p>
					)}
				</form>

				<div style={{ marginBottom: "16px" }}>
					<label style={{ ...labelStyle, maxWidth: "260px" }}>
						Ver slots del programa
						<select
							style={inputStyle}
							value={selectedProgramId ?? ""}
							onChange={(event) => {
								const programId = event.target.value ? Number(event.target.value) : null;
								setSelectedProgramId(programId);
								if (programId) {
									setSlotForm((prev) => ({ ...prev, programId }));
								}
							}}
						>
							<option value="">Seleccionar programa...</option>
							{programOwners?.map((program) => (
								<option key={program.id} value={program.id}>
									{program.title}
								</option>
							))}
						</select>
					</label>
				</div>

				{selectedProgramId && (
					<form onSubmit={handleCreateSlot} style={{ marginBottom: "24px" }}>
						<div style={formRowStyle}>
							<label style={labelStyle}>
								Inicio
								<input
									type="datetime-local"
									style={inputStyle}
									value={slotForm.startTime}
									onChange={(event) => setSlotForm((prev) => ({ ...prev, startTime: event.target.value }))}
									required
								/>
							</label>
							<label style={labelStyle}>
								Fin
								<input
									type="datetime-local"
									style={inputStyle}
									value={slotForm.endTime}
									onChange={(event) => setSlotForm((prev) => ({ ...prev, endTime: event.target.value }))}
									required
								/>
							</label>
							<label style={labelStyle}>
								Modo para este slot
								<select
									style={inputStyle}
									value={slotForm.streamModeOverride}
									onChange={(event) =>
										setSlotForm((prev) => ({
											...prev,
											streamModeOverride: event.target.value as StreamMode,
										}))
									}
								>
									<option value="AUDIO">Solo audio</option>
									<option value="VIDEO">Solo video</option>
									<option value="BOTH">Audio y video</option>
								</select>
							</label>
						</div>
						<button type="submit" style={buttonStyle} disabled={createSlotMutation.isPending}>
							{createSlotMutation.isPending ? "Agendando..." : "Agregar Slot"}
						</button>
						{createSlotMutation.isError && (
							<p style={{ marginTop: "12px", color: "#b91c1c", fontSize: "0.85rem" }}>
								Ocurrió un problema al crear el slot. Verificá que no se superpongan horarios.
							</p>
						)}
					</form>
				)}

				<table style={tableStyle}>
					<thead>
						<tr>
							<th style={thStyle}>Programa</th>
							<th style={thStyle}>Locutor</th>
							<th style={thStyle}>Modo</th>
							<th style={thStyle}>Creado</th>
						</tr>
					</thead>
					<tbody>
						{programsQuery.data?.map((program) => (
							<tr key={program.id}>
								<td style={tdStyle}>{program.title}</td>
								<td style={tdStyle}>{program.ownerName}</td>
								<td style={tdStyle}>
									<span style={badgeStyle}>{program.defaultStreamMode}</span>
								</td>
								<td style={tdStyle}>{new Date(program.createdAt).toLocaleDateString()}</td>
							</tr>
						))}
						{programsQuery.data?.length === 0 && (
							<tr>
								<td style={tdStyle} colSpan={4}>
									No hay programas configurados todavía.
								</td>
							</tr>
						)}
					</tbody>
				</table>

				{selectedProgramId && (
					<div style={{ marginTop: "24px" }}>
						<h3 style={{ ...sectionTitleStyle, fontSize: "1rem" }}>Slots del programa seleccionado</h3>
						<table style={tableStyle}>
							<thead>
								<tr>
									<th style={thStyle}>Inicio</th>
									<th style={thStyle}>Fin</th>
									<th style={thStyle}>Estado</th>
									<th style={thStyle}>Modo</th>
								</tr>
							</thead>
							<tbody>
								{slotsQuery.data?.map((slot) => (
									<tr key={slot.id}>
										<td style={tdStyle}>{new Date(slot.startTime).toLocaleString()}</td>
										<td style={tdStyle}>{new Date(slot.endTime).toLocaleString()}</td>
										<td style={tdStyle}>
											<span style={statusStyles[slot.status] ?? badgeStyle}>{slot.status}</span>
										</td>
										<td style={tdStyle}>
											<span style={badgeStyle}>{slot.streamMode}</span>
										</td>
									</tr>
								))}
								{slotsQuery.data?.length === 0 && (
									<tr>
										<td style={tdStyle} colSpan={4}>
											Este programa aún no tiene slots.
										</td>
									</tr>
								)}
							</tbody>
						</table>
					</div>
				)}
			</section>
		</div>
	);
}

