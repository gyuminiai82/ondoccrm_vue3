<script setup>
import { onMounted } from 'vue';
import { settingStore } from '@/stores/setting';

const storeSetting = settingStore();

onMounted(() => {
	//console.log(storeSetting.setcolor);
});

const fnSelectColor = obj => {
	emit('selectColor', obj);
};

const emit = defineEmits(['modalClose', 'selectColor']);
</script>

<template>
	<div class="setcolor-wrap" v-on:mouseleave="emit('modalClose')">
		<span class="color" v-on:click="fnSelectColor({ setcolor_idx: 0, background_color: '#fff', color: '#000', name: '미지정' })">
			미지정
		</span>
		<span
			class="color"
			v-for="setcolor in storeSetting.setcolor"
			v-on:click="fnSelectColor(setcolor)"
			v-bind:style="{ backgroundColor: setcolor.background_color, color: setcolor.color }"
		>
			{{ setcolor.name }}
		</span>
	</div>
</template>

<style scoped>
.setcolor-wrap {
	text-align: left;
	z-index: 1;
	position: absolute;
	top: 0;
	right: -10px;

	width: 138px;
	overflow-x: hidden;
	overflow-y: auto;
	background-color: #fff;

	border: 1px solid #000;

	.color {
		display: inline-block;
		padding: 5px 10px;

		width: 100%;

		vertical-align: middle;
		text-align: center;

		cursor: pointer;

		text-wrap: nowrap;
	}
}
</style>
