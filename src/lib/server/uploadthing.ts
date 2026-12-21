import { createUploadthing, UploadThingError } from 'uploadthing/server';
import type { FileRouter } from 'uploadthing/server';
import { eq } from 'drizzle-orm';
import { symmetric } from './crypto';
import { db, rawUsers } from './db';

const f = createUploadthing();

async function requireAdmin(req: Request) {
	const cookie = req.headers
		.get('cookie')
		?.split(/;\s*/)
		.find((c) => c.startsWith('_boba_mahad_says_hi_session='))
		?.slice('_boba_mahad_says_hi_session='.length);
	const slackId = cookie
		? await symmetric
				.decrypt(decodeURIComponent(cookie), process.env.SESSIONS_SECRET!)
				.catch(() => undefined)
		: undefined;
	const [user] = slackId
		? await db.select().from(rawUsers).where(eq(rawUsers.slackId, slackId)).limit(1)
		: [];
	if (!user?.isAdmin) throw new UploadThingError('Unauthorized');
	return { slackId: user.slackId };
}

export const ourFileRouter = {
	imageUploader: f({
		image: {
			maxFileSize: '4MB',
			maxFileCount: 1
		}
	})
		.middleware(({ req }) => requireAdmin(req))
		.onUploadComplete(async ({ file }) => {
			console.log('file url', file.ufsUrl);
		})
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
