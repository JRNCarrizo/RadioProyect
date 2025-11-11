import { useMemo, useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/context/AuthContext";
import { listMediaAssets, uploadMediaAsset, deleteMediaAsset } from "@/lib/media-api";
import { apiClient } from "@/lib/api-client";
import type { ProgramSummary } from "@/types/admin";
import type { MediaAsset } from "@/types/media";

async function fetchLocutorPrograms(locutorId: number) {
	const response = await apiClient.get<ProgramSummary[]>(`/api/locutor/${locutorId}/programs`);
	return response.data;
}

export function LocutorMediaPage() {
	const { user } = useAuth();
	const queryClient = useQueryClient();

	const mediaQuery = useQuery({
		queryKey: ["locutor", "media"],
		queryFn: listMediaAssets,
	});

	const programsQuery = useQuery({
		queryKey: ["locutor", user?.id, "programs"],
		queryFn: () => fetchLocutorPrograms(user!.id),
		enabled: Boolean(user?.id),
	});

	const uploadMutation = useMutation({
		mutationFn: uploadMediaAsset,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["locutor", "media"] }),
	});

	const deleteMutation = useMutation({
		mutationFn: deleteMediaAsset,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["locutor", "media"] }),
	});

	const [selectedProgramId, setSelectedProgramId] = useState<number | "">("");

	const mediaAssets = mediaQuery.data ?? [];
	const programs = programsQuery.data ?? [];

	const audioAssets = useMemo(() => mediaAssets.filter((asset) => asset.type === "AUDIO"), [mediaAssets]);
	const videoAssets = useMemo(() => mediaAssets.filter((asset) => asset.type === "VIDEO"), [mediaAssets]);

	const handleUpload = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		const form = event.currentTarget;
		const fileInput = form.elements.namedItem("file") as HTMLInputElement;

		if (!fileInput.files || fileInput.files.length === 0) {
			return;
		}

		const formData = new FormData();
		formData.append("file", fileInput.files[0]);
		if (selectedProgramId) {
			formData.append("programId", String(selectedProgramId));
		}

		uploadMutation.mutate(formData, {
			onSuccess: () => {
				form.reset();
				setSelectedProgramId("");
			},
		});
	};

	const handleDelete = (asset: MediaAsset) => {
		if (confirm(`¿Eliminar "${asset.fileName}" de tu biblioteca?`)) {
			deleteMutation.mutate(asset.id);
		}
	};

	return (
		<div style={{ display: "grid", gap: "32px" }}>
			<section style={sectionStyle}>
				<div style={sectionHeaderStyle}>
					<h2 style={sectionTitleStyle}>Subir nuevo material</h2>
					<p style={sectionSubtitleStyle}>
						Cargá tus audios o videos para usarlos en tus transmisiones. Aceptamos MP3, WAV, MP4, MOV, WEBM.
					</p>
				</div>
				<form onSubmit={handleUpload} style={formStyle}>
					<label style={labelStyle}>
						<span>Archivo</span>
						<input type="file" name="file" accept="audio/*,video/*" required style={fileInputStyle} />
					</label>
					<label style={labelStyle}>
						<span>Asociar a programa (opcional)</span>
						<select
							value={selectedProgramId}
							onChange={(event) => setSelectedProgramId(event.target.value ? Number(event.target.value) : "")}
							style={selectStyle}
						>
							<option value="">Sin programa</option>
							{programs.map((program) => (
								<option key={program.id} value={program.id}>
									{program.title}
								</option>
							))}
						</select>
					</label>
					<button type="submit" style={primaryButtonStyle} disabled={uploadMutation.isPending}>
						{uploadMutation.isPending ? "Subiendo..." : "Subir archivo"}
					</button>
					{uploadMutation.isError && (
						<p style={errorMessageStyle}>No pudimos subir el archivo. Verificá el tamaño y formato.</p>
					)}
				</form>
			</section>

			<section style={sectionStyle}>
				<div style={sectionHeaderStyle}>
					<h2 style={sectionTitleStyle}>Colección de audio</h2>
					<p style={sectionSubtitleStyle}>Material disponible para tus programas en vivo.</p>
				</div>
				<div style={assetGridStyle}>
					{audioAssets.map((asset) => (
						<MediaCard key={asset.id} asset={asset} onDelete={() => handleDelete(asset)} />
					))}
					{audioAssets.length === 0 && <EmptyState message="Todavía no subiste audios" />}
				</div>
			</section>

			<section style={sectionStyle}>
				<div style={sectionHeaderStyle}>
					<h2 style={sectionTitleStyle}>Colección de video</h2>
					<p style={sectionSubtitleStyle}>Videos para tus transmisiones con streaming visual.</p>
				</div>
				<div style={assetGridStyle}>
					{videoAssets.map((asset) => (
						<MediaCard key={asset.id} asset={asset} onDelete={() => handleDelete(asset)} />
					))}
					{videoAssets.length === 0 && <EmptyState message="Aún no subiste videos" />}
				</div>
			</section>
		</div>
	);
}

function MediaCard({ asset, onDelete }: { asset: MediaAsset; onDelete: () => void }) {
	const isAudio = asset.type === "AUDIO";
	const uploadedText = new Date(asset.uploadedAt).toLocaleString();

	return (
		<div style={mediaCardStyle}>
			<div style={mediaCardHeaderStyle}>
				<span style={badgeStyle}>{asset.type}</span>
				<button onClick={() => onDelete()} style={deleteButtonStyle}>
					Eliminar
				</button>
			</div>
			<h3 style={mediaCardTitleStyle}>{asset.fileName}</h3>
			{asset.programTitle && <p style={programTagStyle}>Programa: {asset.programTitle}</p>}
			<p style={mediaMetaStyle}>Subido: {uploadedText}</p>

			{asset.url && (
				<div style={previewWrapperStyle}>
					{isAudio ? (
						<audio controls src={asset.url} style={{ width: "100%" }} />
					) : (
						<video controls src={asset.url} style={{ width: "100%", borderRadius: "8px" }} />
					)}
				</div>
			)}

			{asset.url && (
				<button
					onClick={() => navigator.clipboard.writeText(window.location.origin + asset.url)}
					style={secondaryButtonStyle}
				>
					Copiar enlace
				</button>
			)}
		</div>
	);
}

function EmptyState({ message }: { message: string }) {
	return (
		<div style={emptyStateStyle}>
			<p>{message}</p>
		</div>
	);
}

const sectionStyle: React.CSSProperties = {
	background: "#ffffff",
	borderRadius: "18px",
	padding: "24px 28px",
	boxShadow: "0 16px 40px rgba(15, 23, 42, 0.12)",
	display: "grid",
	gap: "18px",
};

const sectionHeaderStyle: React.CSSProperties = {
	display: "grid",
	gap: "8px",
};

const sectionTitleStyle: React.CSSProperties = {
	margin: 0,
	fontSize: "1.4rem",
	fontWeight: 600,
};

const sectionSubtitleStyle: React.CSSProperties = {
	margin: 0,
	fontSize: "0.95rem",
	color: "#52606d",
};

const formStyle: React.CSSProperties = {
	display: "grid",
	gap: "14px",
	maxWidth: "480px",
};

const labelStyle: React.CSSProperties = {
	display: "grid",
	gap: "6px",
	fontSize: "0.9rem",
	fontWeight: 600,
	color: "#374151",
};

const fileInputStyle: React.CSSProperties = {
	border: "1px dashed #9ca3af",
	borderRadius: "10px",
	padding: "14px",
	cursor: "pointer",
};

const selectStyle: React.CSSProperties = {
	padding: "10px",
	borderRadius: "8px",
	border: "1px solid #d1d5db",
	fontSize: "0.95rem",
};

const primaryButtonStyle: React.CSSProperties = {
	padding: "12px 18px",
	borderRadius: "10px",
	border: "none",
	background: "#1f2937",
	color: "#ffffff",
	fontWeight: 600,
	cursor: "pointer",
};

const secondaryButtonStyle: React.CSSProperties = {
	padding: "10px 14px",
	borderRadius: "8px",
	border: "1px solid #e5e7eb",
	background: "#f9fafb",
	color: "#1f2937",
	fontWeight: 500,
	cursor: "pointer",
};

const deleteButtonStyle: React.CSSProperties = {
	border: "none",
	background: "transparent",
	color: "#b91c1c",
	cursor: "pointer",
	fontWeight: 600,
};

const errorMessageStyle: React.CSSProperties = {
	color: "#b91c1c",
	fontSize: "0.85rem",
};

const assetGridStyle: React.CSSProperties = {
	display: "grid",
	gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
	gap: "18px",
};

const mediaCardStyle: React.CSSProperties = {
	border: "1px solid #e5e7eb",
	borderRadius: "14px",
	padding: "18px",
	display: "grid",
	gap: "12px",
	background: "#f9fafb",
};

const mediaCardHeaderStyle: React.CSSProperties = {
	display: "flex",
	alignItems: "center",
	justifyContent: "space-between",
};

const badgeStyle: React.CSSProperties = {
	fontSize: "0.75rem",
	textTransform: "uppercase",
	background: "#e5e7eb",
	color: "#111827",
	padding: "4px 10px",
	borderRadius: "999px",
	fontWeight: 700,
};

const mediaCardTitleStyle: React.CSSProperties = {
	margin: 0,
	fontSize: "1rem",
	fontWeight: 600,
};

const programTagStyle: React.CSSProperties = {
	margin: 0,
	fontSize: "0.85rem",
	color: "#4b5563",
};

const mediaMetaStyle: React.CSSProperties = {
	fontSize: "0.8rem",
	color: "#6b7280",
	margin: 0,
};

const previewWrapperStyle: React.CSSProperties = {
	borderRadius: "10px",
	overflow: "hidden",
	background: "#ffffff",
	padding: "10px",
};

const emptyStateStyle: React.CSSProperties = {
	border: "1px dashed #d1d5db",
	borderRadius: "12px",
	padding: "32px 24px",
	textAlign: "center",
	color: "#6b7280",
	background: "#ffffff",
};

