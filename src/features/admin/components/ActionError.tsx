/** Why a Review or Document review action was refused. */
export function ActionError({ message }: { readonly message: string }) {
	return (
		<p
			role="alert"
			className="rounded-md bg-destructive-soft p-3 text-body-md text-destructive-soft-foreground"
		>
			{message}
		</p>
	);
}
