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

const today = dayjs().locale('ko');

const formSearch = ref({
	startDate: '',
	endDate: '',
	department_idx: '',
	sex: '',
});

const startYear = ref(dayjs().locale('ko').format('YYYY'));
const startMonth = ref(dayjs().locale('ko').format('MM'));
const endYear = ref(dayjs().locale('ko').format('YYYY'));
const endMonth = ref(dayjs().locale('ko').format('MM'));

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

const arrYear = ref(util.getYearsArray(today.format('YYYY')));
const arrMonth = ref(['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12']);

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
	formSearch.value.startDate = startYear.value + startMonth.value + '01';
	formSearch.value.endDate = endYear.value + endMonth.value + '31';

	emit('execSearch', formSearch.value);
};

const emit = defineEmits(['alertMessage', 'execSearch']);
</script>

<template>
	<div class="section">
		<h2>검색 조건</h2>
		<form id="formSubmit" v-on:submit.prevent="fnSearch">
			<div class="searchCondition flex">
				<div class="mb-1">
					<select name="scheduleStartYear" v-model="startYear">
						<option value="">전체</option>
						<option v-for="year in arrYear" :value="year">{{ year }}</option>
					</select>
					년
					<select name="scheduleStartMonth" v-model="startMonth">
						<option value="">전체</option>
						<option v-for="month in arrMonth" :value="month">{{ month }}</option>
					</select>
					월 ~
					<select name="scheduleEndYear" v-model="endYear">
						<option value="">전체</option>
						<option v-for="year in arrYear" :value="year">{{ year }}</option>
					</select>
					년
					<select name="scheduleEndMonth" v-model="endMonth">
						<option value="">전체</option>
						<option v-for="month in arrMonth" :value="month">{{ month }}</option>
					</select>
					월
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
			<div class="btn-wrap">
				<button type="submit" class="btn m-1"><IconSearch /> 검색</button>
				<!-- <button class="btn" onclick="window.location.reload()"><IconRefresh /> 초기화</button> -->
			</div>
		</form>
	</div>
</template>

<style scoped>
.section {
	box-shadow: 5px 5px 5px 5px #efefef;
	margin-top: 10px;
	position: relative;
	padding: 10px;

	border: 1px solid #ccc;
	border-radius: 5px;

	.flex {
		display: flex;
		gap: 10px;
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
	}
}
</style>
