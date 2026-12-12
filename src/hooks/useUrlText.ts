import { useEffect, useRef, useState } from "react";

const SETTLE_MS = 500;

/**
 * A search box backed by the URL. It shows each keystroke at once, writes the
 * URL once typing pauses, and follows the URL on Back and Forward.
 */
export function useUrlText(urlText: string, write: (text: string) => void) {
	const [text, setText] = useState(urlText);
	// What this box last wrote, to tell its own change from a navigation.
	const written = useRef<string | null>(null);

	useEffect(() => {
		if (urlText !== written.current) {
			setText(urlText);
		}
		written.current = null;
	}, [urlText]);

	useEffect(() => {
		const next = text.trim() ? text : "";
		if (next === urlText) {
			return;
		}
		const timeout = setTimeout(() => {
			written.current = next;
			write(next);
		}, SETTLE_MS);
		return () => clearTimeout(timeout);
	}, [text]);

	return [text, setText] as const;
}
