import {
	ArrowLeftRight,
	House,
	type LucideIcon,
	Shapes,
	WalletCards,
} from "lucide-react";

export type NavRoute = {
	href: string;
	label: string;
	icon: LucideIcon;
	/** Shown in the top bar on pages other than the overview. */
	description: string;
};

export const NAV_ROUTES: NavRoute[] = [
	{
		href: "/",
		label: "Overview",
		icon: House,
		description: "Your financial overview",
	},
	{
		href: "/transactions",
		label: "Transactions",
		icon: ArrowLeftRight,
		description: "Every income and expense, in one place",
	},
	{
		href: "/accounts",
		label: "Accounts",
		icon: WalletCards,
		description: "The accounts your money moves through",
	},
	{
		href: "/categories",
		label: "Categories",
		icon: Shapes,
		description: "How your spending is grouped",
	},
];
