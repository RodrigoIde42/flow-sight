import { Suspense } from "react";
import Header from "@/components/header";
import SheetProvider from "@/providers/sheet-provider";

type Props = {
	children: React.ReactNode;
};

export default function DashboardLayout({ children }: Props) {
	return (
		<Suspense>
			<SheetProvider />
			<Header />
			<main className="px-3 lg:px-14">{children}</main>
		</Suspense>
	);
}
