import Brand from "@/components/layout/brand";
import NavLinks from "@/components/layout/nav-links";
import StatusCard from "@/components/layout/status-card";

export default function Sidebar() {
	return (
		<aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar px-5 py-8 lg:flex">
			<div className="px-2">
				<Brand />
			</div>
			<div className="mt-12 flex-1">
				<NavLinks />
			</div>
			<StatusCard />
		</aside>
	);
}
