import { Navigate } from "react-router-dom";

import { useAuth } from "@/context/AuthContext";
import type { RoleName } from "@/types/auth";

type Props = {
	children: React.ReactNode;
	requiredRole?: RoleName;
};

export function AuthenticatedRoute({ children, requiredRole }: Props) {
	const { isAuthenticated, hasRole } = useAuth();

	if (!isAuthenticated) {
		return <Navigate to="/login" replace />;
}

	if (requiredRole && !hasRole(requiredRole)) {
		return <Navigate to="/login" replace />;
	}

	return <>{children}</>;
}

