import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { shopItems, shopOrders, usersWithTokens } from '$lib/server/db/schema';
import { eq, sql } from 'drizzle-orm';

const SHOP_OPEN = false;

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!SHOP_OPEN) {
		return json({ error: 'The shop is closed' }, { status: 403 });
	}

	try {
		const { shopItemId } = await request.json();

		if (!shopItemId) {
			return json({ error: 'Shop item ID is required' }, { status: 400 });
		}

		// Get user from session (assuming you have auth setup)
		const userId = locals.user?.slackId;
		if (!userId) {
			return json({ error: 'Authentication required' }, { status: 401 });
		}

		// Get the shop item
		const shopItem = await db.select().from(shopItems).where(eq(shopItems.id, shopItemId)).limit(1);
		if (!shopItem.length) {
			return json({ error: 'Shop item not found' }, { status: 404 });
		}

		const item = shopItem[0];

		const result = await db.transaction(async (tx) => {
			// serialize orders per user so two requests can't spend the same tokens
			await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${userId}))`);

			const [user] = await tx
				.select()
				.from(usersWithTokens)
				.where(eq(usersWithTokens.slackId, userId))
				.limit(1);
			if (!user) {
				return { error: json({ error: 'User not found' }, { status: 404 }) };
			}

			if (user.tokens < item.price) {
				return {
					error: json(
						{
							error: 'Insufficient tokens',
							required: item.price,
							available: user.tokens
						},
						{ status: 400 }
					)
				};
			}

			const newOrder = await tx
				.insert(shopOrders)
				.values({
					shopItemId: item.id,
					priceAtOrder: item.price,
					userId: userId,
					status: 'pending'
				})
				.returning();
			return { newOrder, remainingTokens: user.tokens - item.price };
		});
		if (result.error) return result.error;
		const { newOrder, remainingTokens } = result;

		return json({
			success: true,
			order: newOrder[0],
			message: 'Order created successfully',
			remainingTokens
		});
	} catch (error) {
		console.error('Order creation error:', error);
		return json({ error: 'Internal server error' }, { status: 500 });
	}
};
