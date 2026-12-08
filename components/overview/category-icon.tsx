import {
	Banknote,
	Car,
	Coffee,
	Droplets,
	Dumbbell,
	Film,
	Fuel,
	Gift,
	GraduationCap,
	HeartPulse,
	House,
	type LucideIcon,
	PawPrint,
	PiggyBank,
	Plane,
	Receipt,
	Shirt,
	ShoppingBag,
	ShoppingCart,
	Smartphone,
	Utensils,
	Wallet,
	Wifi,
	Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "red" | "blue" | "green" | "amber" | "purple";

// Matched against the category, then the payee, in order. Portuguese and
// English keywords so bank exports in either language get a sensible icon.
const RULES: { pattern: RegExp; icon: LucideIcon; tone: Tone }[] = [
	{
		pattern: /salar|salário|payroll|income|renda|freela/i,
		icon: Wallet,
		tone: "green",
	},
	{ pattern: /invest|saving|poupan|dividend/i, icon: PiggyBank, tone: "green" },
	{
		pattern: /supermarket|supermercado|grocer|mercado/i,
		icon: ShoppingCart,
		tone: "red",
	},
	{
		pattern: /restaurant|food|aliment|comida|ifood|delivery/i,
		icon: Utensils,
		tone: "red",
	},
	{ pattern: /coffee|café|cafe|padaria|bakery/i, icon: Coffee, tone: "amber" },
	{
		pattern: /electric|energia|\bluz\b|power|\bbills?\b|\bcontas?\b/i,
		icon: Zap,
		tone: "blue",
	},
	{ pattern: /internet|wifi|wi-fi|broadband/i, icon: Wifi, tone: "purple" },
	{
		pattern: /phone|celular|telefone|mobile/i,
		icon: Smartphone,
		tone: "purple",
	},
	{ pattern: /water|água|agua|sabesp/i, icon: Droplets, tone: "blue" },
	{
		pattern: /fuel|gas station|combust|gasolina|posto/i,
		icon: Fuel,
		tone: "amber",
	},
	{
		pattern:
			/transport|uber|\b99\b|taxi|\bcar\b|carro|\bbus\b|ônibus|metr[oô]/i,
		icon: Car,
		tone: "amber",
	},
	{
		pattern: /travel|viage|flight|voo|hotel|airbnb/i,
		icon: Plane,
		tone: "blue",
	},
	{
		pattern: /rent|aluguel|home|casa|condom|mortgage/i,
		icon: House,
		tone: "blue",
	},
	{
		pattern: /health|saúde|saude|pharma|farmác|farmac|doctor|médic|medic/i,
		icon: HeartPulse,
		tone: "red",
	},
	{ pattern: /gym|academia|fitness|sport/i, icon: Dumbbell, tone: "green" },
	{
		pattern: /education|educa|school|escola|curso|course/i,
		icon: GraduationCap,
		tone: "purple",
	},
	{
		pattern: /entertain|lazer|netflix|spotify|stream|cinema|movie/i,
		icon: Film,
		tone: "purple",
	},
	{ pattern: /cloth|roupa|fashion|vestu/i, icon: Shirt, tone: "purple" },
	{
		pattern: /shopping|compras|amazon|store|loja/i,
		icon: ShoppingBag,
		tone: "red",
	},
	{ pattern: /gift|presente|donation|doação/i, icon: Gift, tone: "amber" },
	{ pattern: /\bpets?\b|\bvet/i, icon: PawPrint, tone: "amber" },
];

const TONES: Record<Tone, string> = {
	red: "bg-destructive/15 text-destructive",
	blue: "bg-chart-1/15 text-chart-1",
	green: "bg-success/15 text-success",
	amber: "bg-chart-3/15 text-chart-3",
	purple: "bg-chart-2/15 text-chart-2",
};

export function pickIcon(
	labels: (string | null | undefined)[],
	isIncome: boolean,
): { icon: LucideIcon; tone: Tone } {
	for (const label of labels) {
		if (!label) continue;
		const rule = RULES.find((r) => r.pattern.test(label));
		if (rule) return rule;
	}
	return isIncome
		? { icon: Banknote, tone: "green" }
		: { icon: Receipt, tone: "red" };
}

type Props = {
	labels: (string | null | undefined)[];
	isIncome?: boolean;
	className?: string;
};

export default function CategoryIcon({
	labels,
	isIncome = false,
	className,
}: Props) {
	const { icon: Icon, tone } = pickIcon(labels, isIncome);
	return (
		<span
			className={cn(
				"flex size-11 shrink-0 items-center justify-center rounded-full",
				TONES[tone],
				className,
			)}
		>
			<Icon className="size-5" />
		</span>
	);
}
