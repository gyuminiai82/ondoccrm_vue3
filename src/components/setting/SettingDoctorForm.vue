<script setup>
import { ref, onMounted, inject } from 'vue';
import { doctorStore } from '@/stores/doctor';
import Loading from '../common/Loading.vue';

const storeDoctor = doctorStore();
const action = ref('insert');
const loading = ref(false);

const form = ref({
	bdt_license: '',
	bdt_hosnum: '',
	bdt_hosname: '',
	bdt_docjumin: '',
    bdt_docname: '',
    bdt_kwa: '',
    bdt_kwaname: '',
    bdt_tel: '',
    bdt_addr: '',
    bdt_drno: '',
    bdt_docename: '',
});

const init = obj => {
	form.value = { ...form.value, ...obj };
	action.value = 'update';
};

const fnInsertForm = () => {
	console.log('fnInsertForm');
	if (form.value.bdt_license.trim().length == 0) {
		emit('alertMessage', '면허번호를 입력하세요.');

		return;
	}

	console.log('fnInsertForm');

	loading.value = true;
	storeDoctor
		.insert(form.value)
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
	if (form.value.bdt_license.trim().length == 0) {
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
	storeDoctor
		.update(form.value)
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
	<div class="setting-doctor-form-wrap">
		<div class="section-row">
			<span class="label">면허번호</span
			><input type="text" id="bdt_license" v-model="form.bdt_license" v-bind:disabled="action == 'update'" autocomplete="off" maxlength="10" />
		</div>
		<div class="section-row">
			<span class="label">의사성명</span><input type="text" id="bdt_docname" v-model="form.bdt_docname" autocomplete="off" />
		</div>
		<div class="section-row">
			<span class="label">전문의번호</span><input type="text" id="bdt_drno" v-model="form.bdt_drno" autocomplete="off" />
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
.setting-doctor-form-wrap {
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
