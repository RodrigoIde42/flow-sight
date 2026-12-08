import { ClerkLoaded, ClerkLoading, SignUp } from "@clerk/nextjs";
import { Loader2 } from "lucide-react";
import Image from "next/image";

export default function SignUpPage() {
	return (
		<div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
			<div className="h-full lg:flex flex-col items-center justify-center px-4">
				<div className="text-center space-y-4 pt-16">
					<h1 className="font-bold text-3xl text-foreground">Welcome Back!</h1>
					<p className="text-base text-muted-foreground">
						Log in or Create account to get back to your dashboard
					</p>
				</div>
				<div className="flex items-center justify-items-center mt-8">
					<ClerkLoaded>
						<SignUp />
					</ClerkLoaded>
					<ClerkLoading>
						<Loader2 className="animate-spin text-muted-foreground" />
					</ClerkLoading>
				</div>
			</div>
			<div className="h-full bg-sidebar border-l border-sidebar-border hidden lg:flex flex-col items-center justify-center gap-y-4">
				<Image src="/logo.png" height={100} width={100} alt="FlowSight logo" />
				<p className="text-2xl font-semibold">FlowSight</p>
			</div>
		</div>
	);
}
