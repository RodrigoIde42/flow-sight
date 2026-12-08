import { Suspense } from "react";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/top-bar";
import SheetProvider from "@/providers/sheet-provider";

type Props = {
	children: React.ReactNode;
};

export default function DashboardLayout({ children }: Props) {
	return (
		<Suspense>
			<SheetProvider />
			<div className="flex min-h-screen">
				<Sidebar />
				<div className="min-w-0 flex-1">
					<TopBar />
					<main className="px-4 pb-10 lg:px-8">{children}</main>
				</div>
			</div>
		</Suspense>
	);
}
