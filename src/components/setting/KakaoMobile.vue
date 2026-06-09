<script setup>
import { ref, onMounted } from 'vue';
import { commonStore } from '@/stores/common';

const storeCommon = commonStore();

const kakaoMessage = ref('');

let eleTextarea = null;

onMounted(() => {

});

const init = val => {
	kakaoMessage.value = val;
};

const emit = defineEmits(['setKakaoMessage']);
defineExpose({ init });
</script>

<template>
	<div class="mobile-wrap">
		<div class="mobile">
			<textarea name="kakao-message" v-model="kakaoMessage" disabled="true"></textarea>
		</div>
	</div>
</template>

<style scope>
.mobile-wrap {
	margin: 0 auto;
	width: 250px;
	height: 250px;
	padding: 10px;
	border: 1px solid #000;
	background-color: #009fe3;
	border-radius: 1rem;

	.mobile {
		text-align: left;
		width: 100%;
		height: 100%;
		border: 1px solid #000;
		background-color: #fff;

		textarea {
			margin: 0;
			padding: 0 5px;
			width: 100%;
			height: 100%;
			resize: none;
		}

		textarea:focus {
			outline: none;
		}

		.flex {
			display: flex;

			.column {
				padding: 0 5px;
				flex: 1 1 0;
			}
		}
	}
}
</style>
