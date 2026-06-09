<script setup>
import { ref, onMounted, inject } from 'vue';
import { setcolorStore } from '@/stores/setcolor';
import Loading from '../common/Loading.vue';

const storeSetcolor = setcolorStore();
const action = ref('insert');
const loading = ref(false);

const formColor = ref({
	setcolor_idx: '',
	name: '',
	background_color: '#efefef',
	color: '#000000',
	use_yn: 'Y',
});

const init = obj => {
	formColor.value = { ...formColor.value, ...obj };
	action.value = 'update';
};

const fnInsertFormColor = () => {
	if (formColor.value.name.trim().length == 0) {
		emit('alertMessage', '상태명을 입력하세요.');

		return;
	}

	loading.value = true;
	storeSetcolor
		.insertSetcolor(formColor.value)
		.then(data => {
			if (data.status == '200') {
				emit('insertColorComplete');
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnUpdateFormColor = () => {
	if (formColor.value.name.trim().length == 0) {
		emit('alertMessage', '상태명을 입력하세요.');

		return;
	}

	loading.value = true;
	storeSetcolor
		.updateSetcolor(formColor.value)
		.then(data => {
			if (data.status == '200') {
				emit('insertColorComplete');
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loading.value = false;
		});
};

const emit = defineEmits(['modalClose', 'alertMessage', 'insertColorComplete']);
defineExpose({ init });
</script>

<template>
	<div class="setting-color-form-wrap">
		<div class="section-row">
			<span class="label">상태명</span><input type="text" id="name" autocomplete="off" v-model="formColor.name" />
		</div>
		<div class="section-row">
			<span class="label">배경색상</span>
			<span>
				<input type="color" id="background_color" v-model="formColor.background_color" /> {{ formColor.background_color }}
			</span>
		</div>
		<div class="section-row">
			<span class="label">글씨색상</span>
			<span> <input type="color" id="color" v-model="formColor.color" /> {{ formColor.color }} </span>
		</div>
		<div class="section-row">
			<span class="label">사용여부</span>
			<span>
				<label for="use_yn1"><input type="radio" id="use_yn1" value="Y" v-model="formColor.use_yn" /> 사용함</label>
				<label for="use_yn2"><input type="radio" id="use_yn2" value="N" v-model="formColor.use_yn" /> 사용안함</label>
			</span>
		</div>
		<div class="btn-wrap">
			<button v-if="action == 'insert'" class="active" v-on:click="fnInsertFormColor">저장하기</button>
			<button v-if="action == 'update'" class="active" v-on:click="fnUpdateFormColor">수정하기</button>

			<button v-on:click="emit('modalClose', {})">등록취소</button>
		</div>

		<Loading v-if="loading" />
	</div>
</template>

<style>
.setting-color-form-wrap {
	z-index: 9;
	position: absolute;
	padding: 10px 20px 20px 20px;
	top: 0;
	right: 120px;

	border: 1px solid #000;
	border-radius: 5px;

	background-color: #fff;

	text-align: initial;

	.section-row {
		display: flex;
		align-items: center;
		padding: 5px 0;
		span.label {
			display: inline-block;
			width: 70px;
		}

		span {
			label {
				input {
					vertical-align: middle;
				}
				margin-left: 5px;
			}
		}
	}

	.btn-wrap {
		margin: 10px 0 0 0;
		text-align: center;

		button {
			margin: 0 10px;
		}
	}
}
</style>
