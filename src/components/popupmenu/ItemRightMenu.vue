<script setup>
import { onMounted, onUpdated, ref, inject } from 'vue';
import { commonStore } from '@/stores/common';
import { settingStore } from '@/stores/setting';

const storeCommon = commonStore();
const storeSetting = settingStore();

const reserve_type = ref('normal');

const position = ref({ x: -1000, y: -1000 });

const init = obj => {
	reserve_type.value = obj.reserve_type;
};

const setPosition = obj => {
	console.log('setPosition');

	let docWidth = document.documentElement.clientWidth;
	let docHeight = document.documentElement.clientHeight;
	let propPopup = document.querySelector('.item-right-menu-wrap').getBoundingClientRect();

	if (docWidth < obj.x + propPopup.width) obj.x = obj.x - propPopup.width;
	if (docHeight < obj.y + propPopup.height) obj.y = obj.y - propPopup.height;

	position.value = obj;
};

defineExpose({ init, setPosition });
</script>

<template>
	<div class="item-right-menu-wrap" v-bind:style="{ top: position.y + 'px', left: position.x + 'px' }" style="width: 150px">
		<div v-for="status in storeSetting.scheduleStatus" class="popup-menu status-change">
			{{ status.name }}
			<input type="hidden" name="status" v-bind:value="JSON.stringify(status)" />
		</div>
		<div class="popup-menu status-reset">방문취소</div>
		<div class="popup-menu treatement-receipt">
			<strong>진료접수</strong>
		</div>
		<div class="popup-menu reserve-move">
			<strong>예약이동</strong>
		</div>
		<div class="popup-menu reserve-copy" v-if="reserve_type == 'normal'">
			<strong>예약복사</strong>
		</div>
		<div class="popup-menu reserve-cancel">
			<strong>예약삭제</strong>
		</div>
	</div>
</template>

<style scoped>
.item-right-menu-wrap {
	z-index: 99;
	position: absolute;
	top: 0;
	left: 0;

	background-color: #fff;
	border: 1px solid #000;
	border-radius: 5px;

	box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

	.popup-menu {
		border: 1px solid #ccc;
		padding: 0 20px;
		margin: 1px;
		font-size: 16px;

		cursor: pointer;

		strong {
			font-size: 16px;
		}
	}

	.popup-menu:hover {
		color: #fff;
		background-color: #6c757d;
	}
}
</style>
