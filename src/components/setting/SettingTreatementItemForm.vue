<script setup>
import { ref, onMounted, inject } from 'vue';
import { treatementItemStore } from '@/stores/treatementItem';
import Loading from '../common/Loading.vue';

const storeTreatementItem = treatementItemStore();
const action = ref('insert');
const loading = ref(false);

const formTreatementItem = ref({
	treatement_item_idx: '',
	name: '',
	sort: '1',
	use_yn: 'Y',
});

const init = obj => {
	formTreatementItem.value = { ...formTreatementItem.value, ...obj };
	action.value = 'update';
};

const fnInsertformTreatementItem = () => {
	if (formTreatementItem.value.name.trim().length == 0) {
		emit('alertMessage', '항목명을 입력하세요.');

		return;
	}

	loading.value = true;
	storeTreatementItem
		.insertTreatementItem(formTreatementItem.value)
		.then(data => {
			if (data.status == '200') {
				emit('insertTreatementItemComplete');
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

const fnUpdateformTreatementItem = () => {
	if (formTreatementItem.value.name.trim().length == 0) {
		emit('alertMessage', '항목명을 입력하세요.');

		return;
	}

	loading.value = true;
	storeTreatementItem
		.updateTreatementItem(formTreatementItem.value)
		.then(data => {
			if (data.status == '200') {
				emit('insertTreatementItemComplete');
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

const emit = defineEmits(['modalClose', 'alertMessage', 'insertTreatementItemComplete']);
defineExpose({ init });
</script>

<template>
	<div class="setting-treatement-item-form-wrap">
		<div class="section-row">
			<span class="label">항목명</span><input type="text" id="name" v-model="formTreatementItem.name" autocomplete="off" />
		</div>
		<div class="section-row">
			<span class="label">사용여부</span>
			<span>
				<label for="use_yn1"><input type="radio" id="use_yn1" value="Y" v-model="formTreatementItem.use_yn" /> 사용함</label>
				<label for="use_yn2"><input type="radio" id="use_yn2" value="N" v-model="formTreatementItem.use_yn" /> 사용안함</label>
			</span>
		</div>
		<div class="btn-wrap">
			<button v-if="action == 'insert'" class="active" v-on:click="fnInsertformTreatementItem">저장하기</button>
			<button v-if="action == 'update'" class="active" v-on:click="fnUpdateformTreatementItem">수정하기</button>

			<button v-on:click="emit('modalClose', {})">등록취소</button>
		</div>

		<Loading v-if="loading" />
	</div>
</template>

<style scoped>
.setting-treatement-item-form-wrap {
	z-index: 9;
	position: absolute;
	padding: 10px 20px 20px 20px;
	top: 36px;
	right: 10px;

	border: 1px solid #000;
	border-radius: 5px;

	background-color: #fff;

	text-align: initial;

	.section-row {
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
