import useAuth from "../hooks/useAuth";
import { Outlet, useNavigate } from "react-router";
import { useEffect } from "react";
import { Loader2, Sparkles } from "lucide-react";

const ProtectedRoute = () => {
    const { isLoading, data, isAuthenticated }: { isLoading: boolean, data: any, isAuthenticated: boolean } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if(!isLoading && !isAuthenticated)
            navigate("/");
    }, [isLoading, data, isAuthenticated]);

    if (isLoading)
        return (
            <div className="flex min-h-screen w-full items-center justify-center bg-[#F8FAFC] px-4">
                <div className="flex flex-col items-center gap-4 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-8 py-7 shadow-xs">
                    <div className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                        <Loader2 className="h-6 w-6 animate-spin text-[#4F46E5]" />
                        <Sparkles className="absolute -right-1.5 -top-1.5 h-3.5 w-3.5 text-[#4F46E5]" />
                    </div>
                    <div className="text-center">
                        <p className="text-sm font-semibold text-[#0F172A]">
                            Verifying session
                        </p>
                        <p className="mt-0.5 text-xs text-[#475569]">
                            Checking your workspace access...
                        </p>
                    </div>
                </div>
            </div>
        );

    else if(!isLoading && isAuthenticated)
        return <Outlet/>

};

export default ProtectedRoute;