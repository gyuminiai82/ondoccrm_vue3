<script setup></script>

<template>
	<div class="no-auth-wrap">
		<div class="message">
			<strong>해당 메뉴의 접근권한이 없습니다.</strong>
		</div>
	</div>
</template>

<style scoped>
.no-auth-wrap {
	position: absolute;

	z-index: 9999999;
	left: 0;
	top: 0;
	display: flex;
	width: 100%;
	height: 100%;

	background-color: #fff;

	align-items: center;
	justify-content: center;

	.message {
		text-align: center;

		strong {
			font-size: 3em;
		}
	}
}
</style>
