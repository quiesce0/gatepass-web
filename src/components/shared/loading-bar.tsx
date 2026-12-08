import { cn } from "cn";
import { useEffect, useState } from "react";
import { useLoadingStates } from "@/hooks/use-loading-states";

export const LoadingBar = () => {
	const { isRouterLoading } = useLoadingStates();
	const [visible, setVisible] = useState(false);
	const [progress, setProgress] = useState(0);

	useEffect(() => {
		let showTimeout: ReturnType<typeof setTimeout> | undefined;
		let interval: ReturnType<typeof setInterval> | undefined;
		let hideTimeout: ReturnType<typeof setTimeout> | undefined;

		if (isRouterLoading) {
			showTimeout = setTimeout(() => {
				setVisible(true);
				setProgress(10);
			}, 150);

			interval = setInterval(() => {
				setProgress((p) => (p >= 90 ? p : p + Math.random() * 10));
			}, 300);
		} else {
			hideTimeout = setTimeout(() => {
				setVisible(false);
				setProgress(0);
			}, 300);
		}

		return () => {
			clearTimeout(showTimeout);
			clearInterval(interval);
			clearTimeout(hideTimeout);
		};
	}, [isRouterLoading]);

	if (!visible) return null;

	const displayProgress = isRouterLoading ? progress : 100;

	return (
		<div
			role="progressbar"
			aria-valuenow={Math.round(displayProgress)}
			aria-valuemin={0}
			aria-valuemax={100}
			aria-hidden={!visible}
			className="fixed top-0 right-0 left-0 z-100 h-0.5 bg-transparent"
		>
			<div
				className={cn(
					"h-full rounded-r-full bg-linear-to-r from-primary via-ring to-accent-foreground shadow-[0_0_8px_color-mix(in_oklch,var(--ring)_35%,transparent)] transition-all duration-300 ease-out",
					!isRouterLoading && "opacity-0",
				)}
				style={{ width: `${displayProgress}%` }}
			/>
		</div>
	);
};
