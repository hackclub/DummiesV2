<script lang="ts">
	import type { ShopItem } from '$lib/server/db/schema';
	import { onMount } from 'svelte';
	import ItemCard from '$lib/components/shop/item-card.svelte';

	let shopItems: ShopItem[] = $state([]);

	onMount(async () => {
		const response = await fetch('/shop/items');
		shopItems = await response.json();
	});
</script>

<h1>The Shop was closed, For any problams contact @peleg2210</h1>
<div class="shop-grid">
	{#each shopItems as item}
		<ItemCard {item} userTokens={0} />
	{/each}
</div>

<style>
	.shop-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 1rem;
	}
</style>
