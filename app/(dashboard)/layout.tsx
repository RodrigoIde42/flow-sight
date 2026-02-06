import { Suspense } from "react";
import Header from "@/components/header";

type Props = {
	children: React.ReactNode;
};

export default function DashboardLayout({ children }: Props) {
	return (
		<Suspense>
			<Header />
			<main className="px-3 lg:px-14">{children}</main>
		</Suspense>
	);
}
