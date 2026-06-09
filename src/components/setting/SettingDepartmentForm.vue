<script setup>
import { ref, onMounted, inject } from 'vue';
import { departmentStore } from '@/stores/department';
import Loading from '../common/Loading.vue';

const storeDepartment = departmentStore();
const action = ref('insert');
const loading = ref(false);

const formDepartment = ref({
	department_idx: '',
	department_name: '',
	department_number: '1',
	use_yn: 'Y',
	online_reserve_yn: 'N',
	manless_reserve_yn: 'N'
});

const init = obj => {
	formDepartment.value = { ...formDepartment.value, ...obj };
	action.value = 'update';
};

const fnInsertFormDepartment = () => {
	if (formDepartment.value.department_name.trim().length == 0) {
		emit('alertMessage', '부서명을 입력하세요.');

		return;
	}

	loading.value = true;
	storeDepartment
		.insertDepartment(formDepartment.value)
		.then(data => {
			if (data.status == '200') {
				emit('insertDepartmentComplete');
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

const fnUpdateFormDepartment = () => {
	if (formDepartment.value.department_name.trim().length == 0) {
		emit('alertMessage', '부서명을 입력하세요.');

		return;
	}

	loading.value = true;
	storeDepartment
		.updateDepartment(formDepartment.value)
		.then(data => {
			if (data.status == '200') {
				emit('insertDepartmentComplete');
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

const emit = defineEmits(['modalClose', 'alertMessage', 'insertDepartmentComplete']);
defineExpose({ init });
</script>

<template>
	<div class="setting-department-form-wrap">
		<div class="section-row">
			<span class="label">부서명</span
			><input type="text" id="department_name" autocomplete="off" v-model="formDepartment.department_name" />
		</div>
		<div class="section-row">
			<span class="label">부서개수</span>
			<span>
				<label for="department_number1"
					><input type="radio" id="department_number1" value="1" v-model="formDepartment.department_number" /> 1개</label
				>
				<label for="department_number2"
					><input type="radio" id="department_number2" value="2" v-model="formDepartment.department_number" /> 2개</label
				>
				<label for="department_number3"
					><input type="radio" id="department_number3" value="3" v-model="formDepartment.department_number" /> 3개</label
				>
				<label for="department_number4"
					><input type="radio" id="department_number4" value="4" v-model="formDepartment.department_number" /> 4개</label
				>
				<label for="department_number5"
					><input type="radio" id="department_number5" value="5" v-model="formDepartment.department_number" /> 5개</label
				>
				<br />
				<label for="department_number6"
					><input type="radio" id="department_number6" value="6" v-model="formDepartment.department_number" /> 6개</label
				>
				<label for="department_number7"
					><input type="radio" id="department_number7" value="7" v-model="formDepartment.department_number" /> 7개</label
				>
				<label for="department_number8"
					><input type="radio" id="department_number8" value="8" v-model="formDepartment.department_number" /> 8개</label
				>
				<label for="department_number9"
					><input type="radio" id="department_number9" value="9" v-model="formDepartment.department_number" /> 9개</label
				>
				<label for="department_number10"
					><input type="radio" id="department_number10" value="10" v-model="formDepartment.department_number" /> 10개</label
				>
			</span>
		</div>
		<!-- <div class="section-row">
            <span class="label">온라인예약 <br />사용여부</span>
            <span>
                <label for="online_reserve_yn1"><input type="radio" id="online_reserve_yn1" value="Y" v-model="formDepartment.online_reserve_yn"> 사용함</label>
                <label for="online_reserve_yn2"><input type="radio" id="online_reserve_yn2" value="N" v-model="formDepartment.online_reserve_yn"> 사용안함</label>
            </span>
        </div> -->
		<div class="section-row">
			<span class="label">모바일예약<br />노출여부</span>
			<span>
				<label for="manless_reserve_yn1"><input type="radio" id="manless_reserve_yn1" value="Y" v-model="formDepartment.manless_reserve_yn" /> 사용함</label>
				<label for="manless_reserve_yn2"><input type="radio" id="manless_reserve_yn2" value="N" v-model="formDepartment.manless_reserve_yn" /> 사용안함</label>
			</span>
		</div>
		<div class="section-row">
			<span class="label">사용여부</span>
			<span>
				<label for="use_yn1"><input type="radio" id="use_yn1" value="Y" v-model="formDepartment.use_yn" /> 사용함</label>
				<label for="use_yn2"><input type="radio" id="use_yn2" value="N" v-model="formDepartment.use_yn" /> 사용안함</label>
			</span>
		</div>
		<div class="btn-wrap">
			<button v-if="action == 'insert'" class="active" v-on:click="fnInsertFormDepartment">저장하기</button>
			<button v-if="action == 'update'" class="active" v-on:click="fnUpdateFormDepartment">수정하기</button>

			<button v-on:click="emit('modalClose', {})">등록취소</button>
		</div>

		<Loading v-if="loading" />
	</div>
</template>

<style scoped>
.setting-department-form-wrap {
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
