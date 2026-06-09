<script setup>
import { ref, onMounted, inject } from 'vue';
import { settingStore } from '@/stores/setting';
import { calendarStore } from '@/stores/calendar';
import { departmentStore } from '@/stores/department';
import IconSearch from '@/components/icons/IconSearch.vue';
import IconRefresh from '@/components/icons/IconRefresh.vue';

import dayjs from 'dayjs';

const storeCalendar = calendarStore();
const stringUtil = inject('stringUtil');
const util = inject('util');

const storeSetting = settingStore();
const storeDepartment = departmentStore();

const formSearch = ref({
	startDate: '',
	endDate: '',
	department_idx: '',
	sex: '',
	ptno: '',
	name: '',
});

const startDate = ref(dayjs().locale('ko').subtract(1, 'week').add(1, 'day').format('YYYY-MM-DD'));
const endDate = ref(dayjs().locale('ko').format('YYYY-MM-DD'));

const dataLoading = () => {
	try {
		storeSetting.departmentCate.forEach(() => {});
	} catch (error) {
		let tempArr = [];

		//부서정보 가져오기기
		storeDepartment
			.getDepartmentList()
			.then(arr => {
				arr.forEach(obj => {
					if (obj.use_yn == 'Y')
						tempArr.push({ name: obj.department_name, idx: obj.department_idx, number: obj.department_number });
				});

				storeSetting.departmentCate = ref(tempArr);
			})
			.catch(error => {
				//에러시에 값을 넣어줘야 무한루프에 빠지지 않음
				storeSetting.departmentCate = ref([]);
			})
			.finally(() => {});
	}

	return true;
};

onMounted(() => {
	const dataLoadingComplete = () => {
		if (dataLoading()) {
			fnSearch();
		} else {
			tempCount++;
			if (tempCount > 5) return;
			setTimeout(() => {
				dataLoadingComplete();
			}, 500);
		}
	};

	dataLoadingComplete();
});

const fnSearch = () => {
	formSearch.value.startDate = startDate.value.replaceAll('-', '');
	formSearch.value.endDate = endDate.value.replaceAll('-', '');

	emit('execSearch', formSearch.value);
};

const searchCondition = gubun => {
	switch (gubun) {
		case 'today':
			startDate.value = dayjs(endDate.value.replaceAll('-', '')).format('YYYY-MM-DD');
			break;
		case '1week':
			startDate.value = dayjs(endDate.value.replaceAll('-', '')).subtract(1, 'week').add(1, 'day').format('YYYY-MM-DD');
			break;
		case '1month':
			startDate.value = dayjs(endDate.value.replaceAll('-', '')).subtract(1, 'month').add(1, 'day').format('YYYY-MM-DD');
			break;
		case '3month':
			startDate.value = dayjs(endDate.value.replaceAll('-', '')).subtract(3, 'month').add(1, 'day').format('YYYY-MM-DD');
			break;
	}
};

const emit = defineEmits(['alertMessage', 'execSearch']);
</script>

<template>
	<div class="section">
		<h2>검색 조건</h2>
		<form id="formSubmit" v-on:submit.prevent="fnSearch">
			<div class="searchCondition">
				<div class="mb-1 flex">
					<div class="flex_nogap">
						<button type="button" class="btn-sm ml-5" v-on:click="searchCondition('today')">오 늘</button>
						<button type="button" class="btn-sm ml-5" v-on:click="searchCondition('1week')">1 주</button>
						<button type="button" class="btn-sm ml-5" v-on:click="searchCondition('1month')">1 개월</button>
						<button type="button" class="btn-sm ml-5" v-on:click="searchCondition('3month')">3 개월</button>

						&nbsp;&nbsp;&nbsp;
						<input type="date" v-model="startDate" />&nbsp;~&nbsp;<input type="date" v-model="endDate" />
					</div>
				</div>
				<div class="mt-10 mb-1 flex">
					<div>
						차트번호 :
						<input type="text" name="ptno" v-model="formSearch.ptno" />
					</div>
					<div>
						환자명 :
						<input type="text" name="name" v-model="formSearch.name" />
					</div>
					<div>
						성별 :
						<select name="" id="" v-model="formSearch.sex">
							<option value="">전체</option>
							<option value="M">남자</option>
							<option value="F">여자</option>
						</select>
					</div>
				</div>
			</div>
			<div class="btn-wrap">
				<button type="submit" class="btn m-1"><IconSearch /> 검색</button>
				<!-- <button class="btn" onclick="window.location.reload()"><IconRefresh /> 초기화</button> -->
			</div>
		</form>
	</div>
</template>

<style scoped>
.section {
	max-width: 1000px;
	box-shadow: 5px 5px 5px 5px #efefef;
	margin-top: 10px;
	position: relative;
	padding: 10px;

	border: 1px solid #ccc;
	border-radius: 5px;

	.searchCondition {
		input[name='ptno'] {
			width: 100px;
		}
		input[name='name'] {
			width: 100px;
		}
	}

	.flex {
		display: flex;
		gap: 10px;

		align-items: center;
	}

	.flex_nogap {
		display: flex;
		align-items: center;
	}

	h2 {
		position: absolute;
		top: -10px;

		padding: 0 5px;

		font-size: 14px;
		font-weight: bold;
		color: #999;

		background-color: #fff;
	}

	input,
	select {
		height: 30px;
	}

	.btn-wrap {
		display: flex;
		flex: none;

		width: 100%;

		justify-content: right;

		align-items: center;

		button {
			display: flex;
			align-items: center;
			height: 30px;
			border: 1px solid #000;
		}

		.ml-5 {
			margin-left: 5px;
		}
	}

	.btn-sm {
		display: inline-flex;
		align-items: center;
		padding: 0 20px;
		height: 28px;
		background-color: #fff;
		cursor: pointer;
	}

	.mt-10 {
		margin-top: 10px !important;
	}
}
</style>
