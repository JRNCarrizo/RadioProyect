import { createBrowserRouter, Navigate } from "react-router-dom";

import { AdminLayout } from "@/components/layouts/AdminLayout";
import { LocutorLayout } from "@/components/layouts/LocutorLayout";
import { PublicLayout } from "@/components/layouts/PublicLayout";
import { AuthenticatedRoute } from "@/routes/AuthenticatedRoute";
import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage";
import { AdminApplicationsPage } from "@/pages/admin/AdminApplicationsPage";
import { LocutorDashboardPage } from "@/pages/locutor/LocutorDashboardPage";
import { LocutorMediaPage } from "@/pages/locutor/LocutorMediaPage";
import { LocutorMessagesPage } from "@/pages/locutor/LocutorMessagesPage";
import { LocutorProfilePage } from "@/pages/locutor/LocutorProfilePage";
import { LoginPage } from "@/pages/public/LoginPage";
import { PublicHomePage } from "@/pages/public/PublicHomePage";
import { PublicProgramPage } from "@/pages/public/PublicProgramPage";
import { PublicLocutorPage } from "@/pages/public/PublicLocutorPage";
import { PublicApplyPage } from "@/pages/public/PublicApplyPage";

export const router = createBrowserRouter([
	{
		path: "/",
		element: <PublicLayout />,
		children: [
			{
				index: true,
				element: <PublicHomePage />,
			},
			{
				path: "programs/:programId",
				element: <PublicProgramPage />,
			},
			{
				path: "locutors/:locutorId",
				element: <PublicLocutorPage />,
			},
			{
				path: "postula-tu-programa",
				element: <PublicApplyPage />,
			},
		],
	},
	{
		path: "/login",
		element: <LoginPage />,
	},
	{
		path: "/admin",
		element: (
			<AuthenticatedRoute requiredRole="ADMIN">
				<AdminLayout />
			</AuthenticatedRoute>
		),
		children: [
			{
				index: true,
				element: <AdminDashboardPage />,
			},
				{
					path: "applications",
					element: <AdminApplicationsPage />,
				},
		],
	},
	{
		path: "/locutor",
		element: (
			<AuthenticatedRoute requiredRole="LOCUTOR">
				<LocutorLayout />
			</AuthenticatedRoute>
		),
		children: [
			{
				index: true,
				element: <LocutorDashboardPage />,
			},
			{
				path: "media",
				element: <LocutorMediaPage />,
			},
			{
				path: "messages",
				element: <LocutorMessagesPage />,
			},
			{
				path: "profile",
				element: <LocutorProfilePage />,
			},
		],
	},
	{
		path: "*",
		element: <Navigate to="/" replace />,
	},
]);

