import type { RequestEvent } from '@sveltejs/kit';
import { BlockList, isIP } from 'node:net';
import { SITE_ALLOW_IPS } from '$app/env/private';
import { getContent } from './store.ts';
import { holdingLang, holdingPage } from './holding.ts';

// Before launch the site can be limited to a few addresses with SITE_ALLOW_IPS
// (comma-separated IPs or CIDR ranges, IPv4 and IPv6). Everyone else opening a
// page gets the holding page in holding.ts, and anything else a plain 403.
// The address comes from X-Forwarded-For (ADDRESS_HEADER), which
// nginx builds from Cloudflare's real client IP, so it can't be spoofed.
// Static build files (scripts, styles, fonts, the logo) are served before the
// hooks run and stay public; pages, the admin and uploads are covered.
//
// /healthz answers either way, for the deploy checks.

const allowList = SITE_ALLOW_IPS ? parse(SITE_ALLOW_IPS) : undefined;

function parse(value: string) {
	const list = new BlockList();
	for (const entry of value.split(',').map((s) => s.trim()).filter(Boolean)) {
		const [address, bits] = entry.split('/');
		const family = isIP(address);
		if (!family) throw new Error(`SITE_ALLOW_IPS: "${entry}" is not an IP address or CIDR range`);
		const type = family === 6 ? 'ipv6' : 'ipv4';
		if (bits === undefined) list.addAddress(address, type);
		else list.addSubnet(address, Number(bits), type);
	}
	return list;
}

function allowed(event: RequestEvent) {
	let address: string;
	try {
		address = event.getClientAddress();
	} catch {
		// No X-Forwarded-For, so the request did not come through nginx
		return false;
	}
	const family = isIP(address);
	return family !== 0 && allowList!.check(address, family === 6 ? 'ipv6' : 'ipv4');
}

const headers = (type: string) => ({
	'content-type': type,
	'cache-control': 'no-store',
	'x-robots-tag': 'noindex, nofollow'
});

const text = (status: number, body: string) =>
	new Response(body, { status, headers: headers('text/plain; charset=utf-8') });

/**
 * A browser or a link preview opening a page, as opposed to an upload, a file
 * or a form post. Link previews (WhatsApp, Facebook, Slack...) ask for any
 * type, or for none, rather than for HTML, so those count as pages too.
 */
function isPage({ request, url }: RequestEvent) {
	if (request.method !== 'GET' && request.method !== 'HEAD') return false;
	if (url.pathname.startsWith('/uploads/') || /\.\w+$/.test(url.pathname)) return false;
	const accept = request.headers.get('accept') ?? '';
	return !accept || accept.includes('text/html') || accept.includes('*/*');
}

/** A response when the request must not reach the site, otherwise undefined. */
export async function gate(event: RequestEvent) {
	if (event.url.pathname === '/healthz') return text(200, 'ok\n');
	if (!allowList || allowed(event)) return undefined;
	if (!isPage(event)) {
		return text(
			403,
			"K'ART Racing Team\n\nO site está quase pronto. Volte em breve.\nThe site is almost ready. Check back soon.\n"
		);
	}
	// The settings give the Instagram account and email on the page; it still shows without them
	const settings = await getContent().then(
		(content) => content.settings,
		() => undefined
	);
	// 200 rather than 403, so a shared link shows its preview; noindex keeps the page out of search
	return new Response(holdingPage(holdingLang(event.url), settings, event.url.origin), {
		status: 200,
		headers: headers('text/html; charset=utf-8')
	});
}
