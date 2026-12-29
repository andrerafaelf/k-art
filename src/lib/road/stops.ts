// Scrolling the home page's lap goes from one thing painted on the road to the
// next: one turn of the wheel, swipe or key press each. The page jumps to the
// next stop, which can't be seen because the view stays put, and the car drives
// there at its own pace. Past either end of the lap the page scrolls as usual.
// Dragging the scrollbar still moves freely.

/** A pause this long, in ms, means the next wheel event is a new gesture */
const PAUSE = 160;
/** A wheel turned without a pause moves on after this long; the fading end of a trackpad swipe doesn't */
const HELD = 1400;
const FADING = 40;
/** The least time between two stops */
const STEP = 600;
/** How far a finger moves before it counts, in px */
const SWIPE = 24;
/** With no movement for this long, in ms, a swipe is over */
const STILL = 700;

/** lap is the tall section and stops are shares of it, from 0 to 1. Returns how to undo it. */
export function stopAt(lap: HTMLElement, stops: () => number[]) {
	const top = () => lap.getBoundingClientRect().top + scrollY;
	const places = () => stops().map((s) => top() + s * (lap.offsetHeight - innerHeight));
	const end = () => top() + lap.offsetHeight - innerHeight;

	let lastWheel = -1e9;
	let lastStep = -1e9;

	const go = (y: number) => {
		lastStep = performance.now();
		scrollTo({ top: y, behavior: 'instant' });
	};
	/** The next stop that way, undefined where the page takes over */
	const next = (way: number) => {
		const y = scrollY;
		return way > 0 ? places().find((p) => p > y + 3) : places().findLast((p) => p < y - 3);
	};
	const onLap = () => scrollY <= end() + 2 && lap.getBoundingClientRect().bottom > 0;

	const wheel = (e: WheelEvent) => {
		if (e.ctrlKey || e.defaultPrevented || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
		// The phone menu and dialogs scroll by themselves
		if ((e.target as Element).closest?.('dialog, #menu')) return;
		const now = performance.now();
		const fresh = now - lastWheel > PAUSE;
		lastWheel = now;
		const pixels = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1);
		if (!onLap()) {
			// Coming back up into the lap stops at its end first
			if (pixels < 0 && scrollY + pixels * 1.5 < end()) {
				e.preventDefault();
				go(end());
			}
			return;
		}
		const wait = now - lastStep < (fresh ? STEP : HELD) || (!fresh && Math.abs(pixels) < FADING);
		const y = next(Math.sign(pixels));
		if (wait) e.preventDefault();
		else if (y !== undefined) {
			e.preventDefault();
			go(y);
		}
	};

	const OTHER = ['wheel', 'keydown', 'click'];
	const DOWN = ['ArrowDown', 'PageDown', ' '];
	const UP = ['ArrowUp', 'PageUp'];
	const key = (e: KeyboardEvent) => {
		if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !onLap()) return;
		if ((e.target as Element).closest?.('a, button, input, textarea, select, dialog, [contenteditable]') && e.key === ' ') return;
		if (document.querySelector('dialog[open], #menu.open')) return;
		const way = DOWN.includes(e.key) ? (e.shiftKey ? -1 : 1) : UP.includes(e.key) ? -1 : 0;
		if (!way) return;
		const y = next(way);
		if (y === undefined) return;
		e.preventDefault();
		if (performance.now() - lastStep >= (e.repeat ? HELD : 250)) go(y);
	};

	let finger: { x: number; y: number; mine?: boolean; done?: boolean } | undefined;
	const touchstart = (e: TouchEvent) => {
		const t = e.touches[0];
		finger = e.touches.length === 1 && onLap() ? { x: t.clientX, y: t.clientY } : undefined;
	};
	const touchmove = (e: TouchEvent) => {
		if (!finger || e.touches.length > 1) return;
		const [dx, dy] = [finger.x - e.touches[0].clientX, finger.y - e.touches[0].clientY];
		// The first movement decides whose gesture it is; the browser won't give it back later
		finger.mine ??= Math.abs(dy) >= Math.abs(dx) && next(Math.sign(dy)) !== undefined;
		if (!finger.mine) return;
		if (e.cancelable) e.preventDefault();
		if (finger.done || Math.abs(dy) < SWIPE) return;
		finger.done = true;
		const y = next(Math.sign(dy));
		if (y !== undefined) go(y);
	};
	// A swipe up from the page below can run on into the lap: finish at its end,
	// so no stop is skipped however far it ran. It can also run on after being
	// stopped, so this holds until the page has been still for a while.
	let settle = 0;
	let running = false;
	let below = false;
	let lastMove = 0;
	const began = () => {
		below = !onLap();
	};
	const touchend = () => {
		running = true;
		lastMove = performance.now();
		finger = undefined;
	};
	/** A tap, a key or the wheel moves the page by itself, for example to the top */
	const other = () => {
		running = false;
	};
	const scrolled = () => {
		clearTimeout(settle);
		const now = performance.now();
		if (now - lastMove > STILL) running = false;
		lastMove = now;
		if (!running) return;
		settle = window.setTimeout(() => {
			const y = scrollY;
			if (finger || !running || y > end() - 3) return;
			const near = below ? end() : places().reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
			if (Math.abs(near - y) > 3) go(near);
		}, 180);
	};

	addEventListener('wheel', wheel, { passive: false });
	addEventListener('keydown', key);
	lap.addEventListener('touchstart', touchstart, { passive: true });
	lap.addEventListener('touchmove', touchmove, { passive: false });
	addEventListener('touchstart', began, { passive: true });
	addEventListener('touchend', touchend, { passive: true });
	for (const type of OTHER) addEventListener(type, other, { capture: true, passive: true });
	addEventListener('scroll', scrolled, { passive: true });
	return () => {
		clearTimeout(settle);
		removeEventListener('wheel', wheel);
		removeEventListener('keydown', key);
		lap.removeEventListener('touchstart', touchstart);
		lap.removeEventListener('touchmove', touchmove);
		removeEventListener('touchstart', began);
		removeEventListener('touchend', touchend);
		for (const type of OTHER) removeEventListener(type, other, { capture: true });
		removeEventListener('scroll', scrolled);
	};
}
