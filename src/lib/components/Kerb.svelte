<!-- The painted kerb: where the road ends and the page begins -->
<div class="kerb" aria-hidden="true"></div>

<style>
	.kerb {
		position: relative;
		z-index: 2;
		height: clamp(0.8rem, 1.3vw, 1.15rem);
		background: repeating-linear-gradient(
			104deg,
			#0d74c4 0 clamp(2.6rem, 5vw, 4.6rem),
			#fff 0 calc(2 * clamp(2.6rem, 5vw, 4.6rem))
		);
		box-shadow: 0 -10px 26px rgb(8 14 18 / 0.35);
	}
</style>
