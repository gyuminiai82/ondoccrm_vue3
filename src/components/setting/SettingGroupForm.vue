<script setup>
import { ref, onMounted, inject } from 'vue';
import { groupStore } from '@/stores/group';
import Loading from '../common/Loading.vue';

const storeGroup = groupStore();
const action = ref('insert');
const loading = ref(false);

const form = ref({
	group_idx: '',
	name: '',
});

const init = obj => {
	form.value = { ...form.value, ...obj };
	action.value = 'update';
};

const fnInsertForm = () => {
	if (form.value.name.trim().length == 0) {
		emit('alertMessage', '성명을 입력하세요.');

		return;
	}

	loading.value = true;
	storeGroup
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
	if (form.value.name.trim().length == 0) {
		emit('alertMessage', '성명을 입력하세요.');

		return;
	}

	loading.value = true;
	storeGroup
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
	<div class="setting-group-form-wrap">
		<div class="section-row">
			<span class="label">그룹명</span><input type="text" id="name" v-model="form.name" autocomplete="off" />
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
.setting-group-form-wrap {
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
