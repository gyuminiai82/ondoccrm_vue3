import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';



export const settingStore = defineStore('setting', () => {
	const storeCommon = commonStore();

	let localApi = mande('')
	if (import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)
	const openTime = ref(null);
	const closeTime = ref(null);
	const lunchTime = ref(null);

	// const openTime = ref({'Mon':'0900', 'Tue':'0900', 'Wed':'0900', 'Thu':'0900', 'Fri':'0900', 'Sat':'0900', 'Sun':'0900'})
	// const closeTime = ref({'Mon':'1800', 'Tue':'1800', 'Wed':'1800', 'Thu':'1500', 'Fri':'1800', 'Sat':'1800', 'Sun':'1800'})
	// const lunchTime = ref({'startTime': '1300', 'endTime': '1400'})

	const departmentCate = ref(null);

	//{name: obj.department_name, idx: obj.department_idx, number: obj.department_number}

	//초진/재진예약 색상값
	const statusColor = ref(null);
	//고객지정색 사용여부
	const setColorUseYn = ref(null);
	//고객지정색 상태변경시 유지여부
	const setColorChangeUseYn = ref(null);

	//스케줄 상태
	const scheduleStatus = ref(null);

	//고객지정색
	const setcolor = ref(null);

	const settingData = ref(null);

	const treatementItem = ref(null);

	const onlineReserveYn = ref(null);

	const smsUseYn = ref(null);

	const smsKakaoUseYn = ref(null);

	async function getSetting() {
		this.settingData = await localApi.get('/crmSetting', {
			query: {},
			headers: { 'token': storeCommon.token }
		});

		return this.settingData;
	}

	async function updateSetting(obj) {
		let formData = new FormData();
		formData.append('open_time_monday', obj.open_time_monday);
		formData.append('close_time_monday', obj.close_time_monday);
		formData.append('open_time_tuesday', obj.open_time_tuesday);
		formData.append('close_time_tuesday', obj.close_time_tuesday);
		formData.append('open_time_wednesday', obj.open_time_wednesday);
		formData.append('close_time_wednesday', obj.close_time_wednesday);
		formData.append('open_time_thursday', obj.open_time_thursday);
		formData.append('close_time_thursday', obj.close_time_thursday);
		formData.append('open_time_friday', obj.open_time_friday);
		formData.append('close_time_friday', obj.close_time_friday);
		formData.append('open_time_saturday', obj.open_time_saturday);
		formData.append('close_time_saturday', obj.close_time_saturday);
		formData.append('open_time_sunday', obj.open_time_sunday);
		formData.append('close_time_sunday', obj.close_time_sunday);
		formData.append('lunch_start_time', obj.lunch_start_time);
		formData.append('lunch_end_time', obj.lunch_end_time);
		formData.append('online_reserve_yn', obj.online_reserve_yn);
		formData.append('sms_member_id', obj.sms_member_id);
		formData.append('sms_send_number', obj.sms_send_number);
		formData.append('sms_use_yn', obj.sms_use_yn);
		formData.append('sms_kakao_hospitalCode', obj.sms_kakao_hospitalCode);
		formData.append('sms_kakao_send_number', obj.sms_kakao_send_number);
		formData.append('sms_kakao_use_yn', obj.sms_kakao_use_yn);
		formData.append('modify_id', storeCommon.memberId);

		return await localApi.put('/crmSetting', formData, { headers: { 'token': storeCommon.token } });
	}

	async function updateColorSetting(obj) {
		let formData = new FormData();
		if ('status_setcolor_use_yn' in obj) formData.append('status_setcolor_use_yn', obj.status_setcolor_use_yn);
		if ('status_setcolor_change_use_yn' in obj) formData.append('status_setcolor_change_use_yn', obj.status_setcolor_change_use_yn);
		if ('status_first_background_color' in obj) formData.append('status_first_background_color', obj.status_first_background_color);
		if ('status_first_color' in obj) formData.append('status_first_color', obj.status_first_color);
		if ('status_re_background_color' in obj) formData.append('status_re_background_color', obj.status_re_background_color);
		if ('status_re_color' in obj) formData.append('status_re_color', obj.status_re_color);
		formData.append('modify_id', storeCommon.memberId);

		return await localApi.put('/crmColorSetting', formData, { headers: { 'token': storeCommon.token } });
	}

	const doctorData = ref(null);
	async function getDoctor() {
		this.doctorData = await localApi.get('/crmDoctor', {
			query: {},
			headers: { 'token': storeCommon.token }
		});

		return this.doctorData;
	}

	const usrmngrData = ref(null);
	async function getUsrmngr() {
		this.usrmngrData = await localApi.get('/crmUsrmngr', {
			query: { xur_stop: 'N' },
			headers: { 'token': storeCommon.token }
		});

		return this.usrmngrData;
	}

	const receptionistList = ref([]);
	const counselorList = ref([]);
	const therapistList = ref([]);
	const doctorList = ref([]);

	const visitPath = ref([
		{ idx: 0, name: '내방예약' },
		{ idx: 1, name: '인터넷예약' },
		{ idx: 2, name: '전화예약' },
		{ idx: 3, name: '카톡상담' },
		{ idx: 4, name: '홈페이지' },
		//{ idx: 5, name: '카페' },
		{ idx: 6, name: '블로그상담' },
		//{ idx: 7, name: '모바일예약' },
		//{ idx: 8, name: '메이크봇예약' },
		{ idx: 10, name: '네이버예약' },
		{ idx: 11, name: '카카오예약' },
		{ idx: 12, name: '당근예약' },

		//여기서 중간 숫자 삭제시
		//온닥서버 crmStatisticsPathSalesList 71줄 continue를 해야 스크립트 오류 안남
	]);

	return {
		openTime,
		closeTime,
		lunchTime,
		departmentCate,
		scheduleStatus,
		statusColor,
		setColorUseYn,
		setColorChangeUseYn,
		setcolor,
		treatementItem,
		onlineReserveYn,
		smsUseYn,
		smsKakaoUseYn,
		usrmngrData,
		visitPath,
		receptionistList,
		counselorList,
		therapistList,
		doctorList,
		getSetting,
		settingData,
		updateSetting,
		updateColorSetting,
		getDoctor,
		getUsrmngr,
	};
});
