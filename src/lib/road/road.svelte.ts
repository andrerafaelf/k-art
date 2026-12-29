import { getContext, setContext } from 'svelte';
import type { Place } from './engine.ts';

// Shared between the layout, which keeps the road running, and the opening of
// each page, which says where on the lap it is.

interface Opening {
	place: Place;
	lines: string[];
	/** The opening's element: the road shows for as long as it is on screen */
	el: HTMLElement;
}

export class RoadState {
	opening = $state.raw<Opening>();
	/** How far through the opening the drawn view is, from 0 to 1 */
	at = $state(0);
	/** undefined until known, then whether the road could be drawn at all */
	on = $state<boolean>();
}

const KEY = Symbol('road');
export const setRoad = () => setContext(KEY, new RoadState());
export const useRoad = () => getContext<RoadState>(KEY);
