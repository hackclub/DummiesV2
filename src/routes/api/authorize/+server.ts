import { dev } from '$app/env';
import { redirect, type RequestHandler } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ url }) => {
	// Server-side: pick ORIGIN env if set, otherwise derive from request and force https
	const redirectUriBase = process.env.ORIGIN || url.origin.replace('http://', 'https://');
	const redirectUri = `${redirectUriBase}/api/slack-callback`;

	if (dev && (url.hostname === 'localhost' || url.hostname === '127.0.0.1')) {
		// when in local, redirect to mock user flow
		throw redirect(302, '/api/slack-callback?mock_user=bort-the-fargler');
	}

	const clientId = encodeURIComponent(process.env.PUBLIC_SLACK_CLIENT_ID || '');
	const scope = 'openid profile email';
	const authorizeUrl = `https://slack.com/openid/connect/authorize?response_type=code&client_id=${clientId}&scope=${encodeURIComponent(
		scope
	)}&redirect_uri=${encodeURIComponent(redirectUri)}`;

	throw redirect(302, authorizeUrl, {
		external: ['https://hackclub.slack.com', 'https://slack.com']
	});
};
