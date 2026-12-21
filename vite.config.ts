import adapter from '@sveltejs/adapter-node';
import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit({ adapter: adapter(), alias: { $lib: 'src/lib' } })],
	server: {
		port: 36889,
		allowedHosts: ['localhost', '127.0.0.1']
	}
});
