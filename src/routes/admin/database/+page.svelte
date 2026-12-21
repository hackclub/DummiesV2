<script lang="ts">
	import { enhance } from '$app/forms';
	import { toast } from 'svelte-sonner';

	let { form, data }: { form: any; data: any } = $props();

	// State for user management
	let selectedUserId = $state('');
	let isUpdatingUser = $state(false);

	// State for item management
	let selectedItemId = $state('');
	let isUpdatingItem = $state(false);

	// State for backup/restore
	let isBackingUp = $state(false);
	let isRestoring = $state(false);

	$effect(() => {
		if (form?.success) {
			toast.success(form.message || 'Operation completed successfully!', {
				duration: 3000
			});
		}
		if (form?.error) {
			toast.error(`Error: ${form.error}`, {
				duration: 5000
			});
		}
	});
</script>

<div class="flex flex-col gap-8">
	<!-- Header -->
	<section class="boba-panel flex flex-wrap items-center justify-between gap-6 animate-bubble">
		<div class="space-y-2">
			<h1 class="text-3xl font-semibold text-stone-900">Database Management</h1>
			<p class="text-base text-stone-600">Full database control panel - use with caution!</p>
		</div>
		<div class="flex flex-wrap items-center gap-3">
			<a href="/admin" class="boba-action motion-pop text-sm md:text-base">Back to Admin</a>
		</div>
	</section>

	<!-- Quick Actions -->
	<section class="boba-panel animate-bubble" style:animation-delay="0.1s">
		<h2 class="text-xl font-semibold text-stone-900 mb-4">Quick Actions</h2>
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
			<!-- User Management -->
			<form method="POST" action="?/manageUser" use:enhance class="space-y-3">
				<h3 class="font-medium text-stone-700">User Management</h3>
				<select
					name="userId"
					bind:value={selectedUserId}
					required
					class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
				>
					<option value="">Select User...</option>
					{#each data.users as user}
						<option value={user.slackId}>
							{user.displayName || user.slackId} ({user.isAdmin ? 'Admin' : 'User'})
						</option>
					{/each}
				</select>
				<div class="flex gap-2">
					<button
						type="submit"
						name="action"
						value="toggleAdmin"
						disabled={!selectedUserId || isUpdatingUser}
						class="flex-1 rounded bg-blue-600 px-3 py-2 text-xs text-white hover:bg-blue-700 disabled:opacity-50"
					>
						Toggle Admin
					</button>
					<button
						type="submit"
						name="action"
						value="deleteUser"
						disabled={!selectedUserId || isUpdatingUser}
						class="flex-1 rounded bg-red-600 px-3 py-2 text-xs text-white hover:bg-red-700 disabled:opacity-50"
					>
						Delete User
					</button>
				</div>
			</form>

			<!-- Item Management -->
			<form method="POST" action="?/manageItem" use:enhance class="space-y-3">
				<h3 class="font-medium text-stone-700">Item Management</h3>
				<select
					name="itemId"
					bind:value={selectedItemId}
					required
					class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
				>
					<option value="">Select Item...</option>
					{#each data.items as item}
						<option value={item.id}>{item.name} - {item.price} tokens</option>
					{/each}
				</select>
				<div class="flex gap-2">
					<button
						type="submit"
						name="action"
						value="deleteItem"
						disabled={!selectedItemId || isUpdatingItem}
						class="flex-1 rounded bg-red-600 px-3 py-2 text-xs text-white hover:bg-red-700 disabled:opacity-50"
					>
						Delete Item
					</button>
				</div>
			</form>

			<!-- Database Operations -->
			<div class="space-y-3">
				<h3 class="font-medium text-stone-700">Database Operations</h3>
				<!--<form method="POST" action="?/backup" use:enhance class="space-y-2">
					<button type="submit" disabled={isBackingUp} 
						class="w-full rounded bg-green-600 px-3 py-2 text-xs text-white hover:bg-green-700 disabled:opacity-50">
						{isBackingUp ? 'Creating Backup...' : 'Create Backup'}
					</button>
				</form>-->
				<form method="POST" action="?/resetOrders" use:enhance>
					<button
						type="submit"
						onclick={(e) => {
							if (!confirm('This will delete ALL orders. Are you sure?')) e.preventDefault();
						}}
						class="w-full rounded bg-orange-600 px-3 py-2 text-xs text-white hover:bg-orange-700"
					>
						Reset All Orders
					</button>
				</form>
				<form method="POST" action="?/resetTokens" use:enhance>
					<button
						type="submit"
						onclick={(e) => {
							if (!confirm('This will reset ALL user tokens to 0. Are you sure?'))
								e.preventDefault();
						}}
						class="w-full rounded bg-red-600 px-3 py-2 text-xs text-white hover:bg-red-700"
					>
						Reset All Tokens
					</button>
				</form>
			</div>
		</div>
	</section>
</div>
