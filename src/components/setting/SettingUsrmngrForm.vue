<script setup>
import { ref, onMounted, inject } from 'vue';
import { usrmngrStore } from '@/stores/usrmngr';
import Loading from '../common/Loading.vue';

const storeUsrmngr = usrmngrStore();
const action = ref('insert');
const loading = ref(false);

const form = ref({
	xur_id: '',
	xur_pass: '',
	xur_name: '',
	xur_stop: 'N',
});

const init = obj => {
	form.value = { ...form.value, ...obj };
	action.value = 'update';
};

const fnInsertForm = () => {
	console.log('fnInsertForm');
	if (form.value.xur_id.trim().length == 0) {
		emit('alertMessage', '아이디를 입력하세요.');

		return;
	}

	if (form.value.xur_pass.trim().length == 0) {
		emit('alertMessage', '비밀번호를 입력하세요.');

		return;
	}

	if (form.value.xur_pass.trim().length < 8) {
		emit('alertMessage', '비밀번호는 8자리이상 입력하세요.');

		return;
	}
	console.log('fnInsertForm');

	loading.value = true;
	storeUsrmngr
		.insertUsrmngr(form.value)
		.then(data => {
			if (data.status == '200') {
				emit('insertComplete');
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

const fnUpdateForm = () => {
	if (form.value.xur_id.trim().length == 0) {
		emit('alertMessage', '아이디를 입력하세요.');

		return;
	}

	// if (form.value.xur_pass.trim().length == 0) {
	// 	emit('alertMessage', '비밀번호를 입력하세요.');

	// 	return;
	// }

	// if (form.value.xur_pass.trim().length < 8) {
	// 	emit('alertMessage', '비밀번호는 8자리이상 입력하세요.');

	// 	return;
	// }

	loading.value = true;
	storeUsrmngr
		.updateUsrmngr(form.value)
		.then(data => {
			if (data.status == '200') {
				emit('insertComplete');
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

const emit = defineEmits(['modalClose', 'alertMessage', 'insertComplete']);
defineExpose({ init });
</script>

<template>
	<div class="setting-usrmngr-form-wrap">
		<div class="section-row">
			<span class="label">아이디</span
			><input type="text" id="xur_id" v-model="form.xur_id" v-bind:disabled="action == 'update'" autocomplete="off" maxlength="10" />
		</div>
		<div class="section-row">
			<span class="label">비밀번호</span><input type="password" id="xur_pass" v-model="form.xur_pass" autocomplete="off" />
		</div>
		<div class="section-row">
			<span class="label">성명</span><input type="text" id="xur_name" v-model="form.xur_name" autocomplete="off" />
		</div>
		<div class="section-row">
			<span class="label">사용중지여부</span>
			<span>
				<label for="xur_stop1"><input type="radio" id="xur_stop1" value="Y" v-model="form.xur_stop" /> 중지함</label>
				<label for="xur_stop2"><input type="radio" id="xur_stop2" value="N" v-model="form.xur_stop" /> 중지안함</label>
			</span>
		</div>
		<div class="btn-wrap">
			<button v-if="action == 'insert'" class="active" v-on:click="fnInsertForm">저장하기</button>
			<button v-if="action == 'update'" class="active" v-on:click="fnUpdateForm">수정하기</button>

			<button v-on:click="emit('modalClose', {})">등록취소</button>
		</div>

		<Loading v-if="loading" />
	</div>
</template>

<style scoped>
.setting-usrmngr-form-wrap {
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
			width: 100px;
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
