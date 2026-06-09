import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';

const storeCommon = commonStore();

let localApi = mande('')
if (import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const statisticsStore = defineStore('statistics', () => {
	const periodPaymentList = ref(null);
	async function getPeriodPaymentList(obj) {
		this.periodPaymentList = await localApi.get('/crmStatisticsPeriodPaymentList', {
			query: {
				startDate: obj.startDate,
				endDate: obj.endDate,
				sex: obj.sex,
				ptno: obj.ptno,
				name: obj.name,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.periodPaymentList;
	}

	const periodPaymentDetailList = ref(null);
	async function getPeriodPaymentDetailList(obj) {
		this.periodPaymentDetailList = await localApi.get('/crmStatisticsPeriodPaymentDetailList', {
			query: {
				payment_idx: obj.payment_idx,
				ptno: obj.ptno,
				del_yn: 'N',
			},
			headers: { 'token': storeCommon.token }
		});

		return this.periodPaymentDetailList;
	}

	const periodPaymentDayList = ref(null);
	async function getPeriodPaymentDayList(obj) {
		this.periodPaymentDayList = await localApi.get('/crmStatisticsPeriodPaymentDayList', {
			query: {
				startDate: obj.startDate,
				endDate: obj.endDate,
				sex: obj.sex,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.periodPaymentDayList;
	}

	const periodPaymentMonthList = ref(null);
	async function getPeriodPaymentMonthList(obj) {
		this.periodPaymentMonthList = await localApi.get('/crmStatisticsPeriodPaymentMonthList', {
			query: {
				startDate: obj.startDate,
				endDate: obj.endDate,
				sex: obj.sex,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.periodPaymentMonthList;
	}

	const periodPaymentTotal = ref(null);
	async function getPeriodPaymentTotal(obj) {
		this.periodPaymentTotal = await localApi.get('/crmStatisticsPeriodPaymentTotalList', {
			query: {
				startDate: obj.startDate,
				endDate: obj.endDate,
				sex: obj.sex,
				ptno: obj.ptno,
				name: obj.name,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.periodPaymentTotal;
	}

	//예약통계-내원경로
	const pathSalesList = ref(null);
	async function getPathSalesList(obj) {
		this.pathSalesList = await localApi.get('/crmStatisticsPathSalesList', {
			query: {
				startDate: obj.startDate,
				endDate: obj.endDate,
				sex: obj.sex,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.pathSalesList;
	}

	//예약통계-요일별
	const weekdaySalesList = ref(null);
	async function getWeekdaySalesList(obj) {
		this.weekdaySalesList = await localApi.get('/crmStatisticsWeekdaySalesList', {
			query: {
				startDate: obj.startDate,
				endDate: obj.endDate,
				sex: obj.sex,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.weekdaySalesList;
	}

	//예약통계-시간대별
	const timeSalesList = ref(null);
	async function getTimeSalesList(obj) {
		this.timeSalesList = await localApi.get('/crmStatisticsTimeSalesList', {
			query: {
				startDate: obj.startDate,
				endDate: obj.endDate,
				sex: obj.sex,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.timeSalesList;
	}

	//예약통계-연령대별
	const ageSalesList = ref(null);
	async function getAgeSalesList(obj) {
		this.ageSalesList = await localApi.get('/crmStatisticsAgeSalesList', {
			query: {
				startDate: obj.startDate,
				endDate: obj.endDate,
				sex: obj.sex,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.ageSalesList;
	}

	//매출통계-상담자별
	const counselorList = ref(null);
	async function getCounselorList(obj) {
		this.counselorList = await localApi.get('/crmStatisticsCounselorList', {
			query: {
				startDate: obj.startDate,
				endDate: obj.endDate,
				sex: obj.sex,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.counselorList;
	}

	//매출통계-담당의별
	const doctorList = ref(null);
	async function getDoctorList(obj) {
		this.doctorList = await localApi.get('/crmStatisticsDoctorList', {
			query: {
				startDate: obj.startDate,
				endDate: obj.endDate,
				sex: obj.sex,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.doctorList;
	}

	//매출통계-치료사별
	const therapistList = ref(null);
	async function getTherapistList(obj) {
		this.therapistList = await localApi.get('/crmStatisticsTherapistList', {
			query: {
				startDate: obj.startDate,
				endDate: obj.endDate,
				sex: obj.sex,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.therapistList;
	}

	//매출통계-연령대별
	const ageList = ref(null);
	async function getAgeList(obj) {
		this.ageList = await localApi.get('/crmStatisticsAgeList', {
			query: {
				startDate: obj.startDate,
				endDate: obj.endDate,
				sex: obj.sex,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.ageList;
	}

	const itemSearchList = ref([]);
	async function getItemSearchList(obj) {
		this.itemSearchList = await localApi.get('/crmStatisticsItemSearchList', {
			query: {
				startDate: obj.startDate,
				endDate: obj.endDate,
				sex: obj.sex,
				doctor_id: obj.doctor_id,
				counselor_id: obj.counselor_id,
				therapist_id: obj.therapist_id,
				age: obj.age,
				item_name: obj.item_name,
				gubun: obj.gubun,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.itemSearchList;
	}

	const itemList = ref(null);
	async function getItemList(obj) {
		this.itemList = await localApi.get('/crmStatisticsItemList', {
			query: {
				startDate: obj.startDate,
				endDate: obj.endDate,
				sex: obj.sex,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.itemList;
	}

	const itemDetailList = ref(null);
	async function getItemDetailList(obj) {
		this.itemDetailList = await localApi.get('/crmStatisticsItemDetailList', {
			query: {
				startDate: obj.startDate,
				endDate: obj.endDate,
				sex: obj.sex,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.itemDetailList;
	}

	//매출통계-담당의사 매출추이
	const doctorProgressList = ref(null);
	async function getDoctorProgressList(obj) {
		this.doctorProgressList = await localApi.get('/crmDoctorProgressList', {
			query: {
				doctor_id: obj.doctor_id,
				counselor_id: obj.counselor_id,
				therapist_id: obj.therapist_id,
				name: obj.item_name,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.doctorProgressList;
	}

	//매출통계-상담자 매출추이
	const counselorProgressList = ref(null);
	async function getCounselorProgressList(obj) {
		this.counselorProgressList = await localApi.get('/crmCounselorProgressList', {
			query: {
				doctor_id: obj.doctor_id,
				counselor_id: obj.counselor_id,
				therapist_id: obj.therapist_id,
				name: obj.item_name,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.counselorProgressList;
	}

	//매출통계-치료사 매출추이
	const therapistProgressList = ref(null);
	async function getTherapistProgressList(obj) {
		this.therapistProgressList = await localApi.get('/crmTherapistProgressList', {
			query: {
				doctor_id: obj.doctor_id,
				counselor_id: obj.counselor_id,
				therapist_id: obj.therapist_id,
				name: obj.item_name,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.therapistProgressList;
	}

	return {
		timeSalesList,
		getTimeSalesList,
		weekdaySalesList,
		getWeekdaySalesList,
		periodPaymentList,
		getPeriodPaymentList,
		periodPaymentDayList,
		getPeriodPaymentDayList,
		periodPaymentTotal,
		getPeriodPaymentTotal,
		periodPaymentMonthList,
		getPeriodPaymentMonthList,
		pathSalesList,
		getPathSalesList,
		ageSalesList,
		getAgeSalesList,
		counselorList,
		getCounselorList,
		counselorList,
		getCounselorList,
		doctorList,
		getTherapistList,
		therapistList,
		getDoctorList,
		ageList,
		getAgeList,
		itemList,
		getItemList,
		itemDetailList,
		getItemDetailList,
		periodPaymentDetailList,
		getPeriodPaymentDetailList,
		itemSearchList,
		getItemSearchList,
		doctorProgressList,
		getDoctorProgressList,
		counselorProgressList,
		getCounselorProgressList,
		therapistProgressList,
		getTherapistProgressList,
	};
});
