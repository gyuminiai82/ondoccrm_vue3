<script setup>
import { ref, onMounted, inject } from 'vue';
import { settingStore } from '@/stores/setting';
import Loading from '../common/Loading.vue';

const storeSetting = settingStore();
const action = ref('insert');
const loading = ref(false);

const formColor = ref({
	background_color: '#efefef',
	color: '#000000',
});

const init = obj => {
	formColor.value = { ...formColor.value, ...obj };

	console.log(formColor.value);
};

const fnUpdateForm = () => {
	let obj = {};
	if (formColor.value.gubun === 'first') {
		obj.status_first_background_color = formColor.value.background_color;
		obj.status_first_color = formColor.value.color;
	} else {
		obj.status_re_background_color = formColor.value.background_color;
		obj.status_re_color = formColor.value.color;
	}

	loading.value = true;
	storeSetting
		.updateColorSetting(obj)
		.then(data => {
			if (data.status == '200') {
				emit('insertSettingComplete', obj);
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

const emit = defineEmits(['modalClose', 'alertMessage', 'insertSettingComplete']);
defineExpose({ init });
</script>

<template>
	<div class="setting-color-form-wrap">
		<div class="section-row">
			<span class="label">배경색상</span>
			<span>
				<input type="color" id="background_color" autocomplete="off" v-model="formColor.background_color" />
				{{ formColor.background_color }}
			</span>
		</div>
		<div class="section-row">
			<span class="label">글씨색상</span>
			<span> <input type="color" id="color" v-model="formColor.color" /> {{ formColor.color }} </span>
		</div>
		<div class="btn-wrap">
			<button class="active" v-on:click="fnUpdateForm">수정하기</button>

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
