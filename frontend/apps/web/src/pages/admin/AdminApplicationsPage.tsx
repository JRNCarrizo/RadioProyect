
import { useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchLocutorApplications, decideLocutorApplication } from "@/lib/admin-applications-api";
import type { LocutorApplicationSummary, LocutorApplicationStatus } from "@/types/admin";

import "./AdminApplicationsPage.css";

const statusFilters: Array<{ label: string; value?: LocutorApplicationStatus }> = [
	{ label: "Todas", value: undefined },
	{ label: "Pendientes", value: "PENDING" },
	{ label: "Aprobadas", value: "APPROVED" },
	{ label: "Rechazadas", value: "REJECTED" },
];

export function AdminApplicationsPage() {
	const [selectedStatus, setSelectedStatus] = useState<LocutorApplicationStatus | undefined>(undefined);

	const queryClient = useQueryClient();
	const applicationsQuery = useQuery({
		queryKey: ["admin", "locutor-applications", selectedStatus],
		queryFn: () => fetchLocutorApplications(selectedStatus),
	});

	const decideMutation = useMutation({
		mutationFn: ({ id, status, adminNotes }: { id: number; status: LocutorApplicationStatus; adminNotes?: string }) =>
			decideLocutorApplication(id, { status, adminNotes }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["admin", "locutor-applications"] });
		},
	});

	const handleStatusFilter = (status?: LocutorApplicationStatus) => {
		setSelectedStatus(status);
	};

	const handleDecision = (id: number, status: LocutorApplicationStatus) => {
		const adminNotes = window.prompt(
				status === "APPROVED"
					? "Notas internas (opcional) para esta aprobación."
					: "Motivo del rechazo (opcional).",
		);
		decideMutation.mutate({ id, status, adminNotes: adminNotes ?? undefined });
	};

	return (
		<div className="admin-applications">
			<header className="admin-applications__header">
				<div>
					<h1>Solicitudes de locutor</h1>
					<p>Revisá y gestioná las propuestas de nuevos programas enviadas desde la landing.</p>
				</div>
			</header>

			<nav className="admin-applications__filters">
				{statusFilters.map((filter) => (
					<button
						key={filter.label}
						type="button"
						className={filter.value === selectedStatus ? "active" : ""}
						onClick={() => handleStatusFilter(filter.value)}
					>
						{filter.label}
					</button>
				))}
			</nav>

			<section className="admin-applications__table">
				{applicationsQuery.isLoading && <div className="admin-applications__loading">Cargando solicitudes…</div>}

				{applicationsQuery.isError && (
					<div className="admin-applications__error">
						No pudimos obtener las solicitudes. Refrescá la página para reintentar.
					</div>
				)}

				{applicationsQuery.data && applicationsQuery.data.length === 0 && (
					<div className="admin-applications__empty">
						No hay solicitudes en esta categoría por el momento.
					</div>
				)}

				{applicationsQuery.data && applicationsQuery.data.length > 0 && (
					<div className="admin-applications__list">
						{applicationsQuery.data.map((application: LocutorApplicationSummary) => (
							<article key={application.id} className="admin-applications__item">
								<header>
									<div>
										<h2>{application.projectName}</h2>
										<p>
											<strong>{application.applicantName}</strong> · {application.email}
											{application.phone ? ` · ${application.phone}` : ""}
										</p>
									</div>
									<span className={`status status-${application.status.toLowerCase()}`}>
										{application.status === "PENDING" && "Pendiente"}
										{application.status === "APPROVED" && "Aprobada"}
										{application.status === "REJECTED" && "Rechazada"}
									</span>
								</header>
								<div className="admin-applications__body">
									{application.description && (
										<div>
											<span>Descripción</span>
											<p>{application.description}</p>
										</div>
									)}
									{application.audience && (
										<div>
											<span>Público objetivo</span>
											<p>{application.audience}</p>
										</div>
									)}
									{application.experience && (
										<div>
											<span>Experiencia</span>
											<p>{application.experience}</p>
										</div>
									)}
									<div className="admin-applications__meta">
										{application.demoUrl && (
											<a href={application.demoUrl} target="_blank" rel="noreferrer">
												Escuchar demo
											</a>
										)}
										{application.socialLinks && (
											<a href={application.socialLinks} target="_blank" rel="noreferrer">
												Redes sociales
											</a>
										)}
									</div>
								</div>
								<footer className="admin-applications__footer">
									<div className="admin-applications__notes">
										<span>
											Enviada el {new Date(application.createdAt).toLocaleString()}
										</span>
										{application.adminNotes && <p>Notas: {application.adminNotes}</p>}
										{application.createdUserId && (
											<p className="admin-applications__tag success">
												Locutor creado (ID usuario {application.createdUserId}
												{application.createdProgramId ? `, programa ${application.createdProgramId}` : ""})
											</p>
										)}
									</div>
									{application.status === "PENDING" && (
										<div className="admin-applications__actions">
											<button
												type="button"
												onClick={() => handleDecision(application.id, "REJECTED")}
												disabled={decideMutation.isPending}
											>
												Rechazar
											</button>
											<button
												type="button"
												className="primary"
												onClick={() => handleDecision(application.id, "APPROVED")}
												disabled={decideMutation.isPending}
											>
												Aprobar
											</button>
										</div>
									)}
								</footer>
							</article>
						))}
					</div>
				)}
			</section>
		</div>
	);
}

