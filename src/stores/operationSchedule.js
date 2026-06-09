import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';
import { settingStore } from '@/stores/setting';

const storeCommon = commonStore();
const storeSetting = settingStore();

let localApi = mande('')
if (import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const operationScheduleStore = defineStore('operationSchedule', () => {
	async function getOperationSchedulePatientList(date) {
		return await localApi.get('/crmOperationSchedulePatient', {
			query: { second: storeCommon.refreshTime, schedule_date: date, del_yn: 'N' },
			headers: { 'token': storeCommon.token }
		});
	}

	async function getOperationScheduleLimitList(obj) {
		return await localApi.get('/crmOperationScheduleLimit', {
			query: {
				department_idx: obj.department_idx,
				department_number: obj.department_number,
				schedule_date: obj.schedule_date,
			},
			headers: { 'token': storeCommon.token }
		});
	}

	const operationScheduleList = ref(null);
	async function getOperationScheduleList(ptno) {
		this.operationScheduleList = await localApi.get('/crmOperationSchedule', {
			query: { ptno: ptno, del_yn: 'N' },
			headers: { 'token': storeCommon.token }
		});

		return this.operationScheduleList;
	}

	async function getOperationSchedule(idx) {
		return await localApi.get('/crmOperationScheduleIdx', {
			query: { idx: idx },
			headers: { 'token': storeCommon.token }
		});
	}

	const totalList = ref(null);
	async function getTotalList(ptno) {
		this.totalList = await localApi.get('/crmTotal', {
			query: { ptno: ptno, del_yn: 'N' },
			headers: { 'token': storeCommon.token }
		});

		return this.totalList;
	}

	async function insertOperationSchedule(obj) {
		let formData = new FormData();
		formData.append('status_idx', '0'); //기존 상태 제일위가 기본이었으나 고객지정색상 적용을 위해 최초 등록시에는 상태 등록값 없음
		//formData.append('status_idx', storeSetting.scheduleStatus[0].status_idx);
		formData.append('ptno', obj.ptno);
		formData.append('name', obj.name);
		formData.append('resno', (obj.resno) ? obj.resno : '');
		formData.append('cen', (obj.cen) ? obj.cen : '');
		formData.append(
			'birthday',
			obj.birthday != '' ? obj.birthday : obj.birthday_year ? obj.birthday_year + obj.birthday_month + obj.birthday_day : ''
		);
		formData.append('age', obj.age);
		formData.append('sex', obj.sex);
		formData.append('hpno', obj.hpno);
		formData.append('zip', obj.zip);
		formData.append('addr', obj.addr);
		formData.append('addr2', obj.addr2);
		formData.append('customer_memo', obj.customer_memo);
		formData.append('setcolor_idx', obj.setcolor_idx);
		formData.append('department_idx', obj.department_idx);
		formData.append('department_number', obj.department_number);
		formData.append('schedule_date', obj.schedule_date);
		formData.append('schedule_time', obj.schedule_time);
		formData.append('treatement_time', obj.treatement_time);
		formData.append('receptionist_id', obj.receptionist_id);
		formData.append('counselor_id', obj.counselor_id);
		formData.append('therapist_id', obj.therapist_id);
		formData.append('doctor_id', obj.doctor_id);
		formData.append('visit_type', obj.visit_type);
		formData.append('sms_send_check', obj.sms_send_check ? 'Y' : 'N');
		formData.append('rev_bookingkey', obj.rev_bookingkey);
		formData.append('rev_reservationkey', obj.rev_reservationkey);
		formData.append('reserve_type', obj.reserve_type);
		formData.append('reserve_memo', obj.reserve_memo);
		formData.append('item_arr', JSON.stringify(obj.item_arr));
		formData.append('sms_reversed_id', '');
		formData.append('kakao_group_id', '');
		formData.append('write_id', storeCommon.memberId);

		return await localApi.post('/crmOperationSchedule', formData, { headers: { 'token': storeCommon.token } });
	}

	async function updateOperationSchedule(obj) {
		let formData = new FormData();
		formData.append('operation_schedule_idx', obj.operation_schedule_idx);
		formData.append('status_idx', obj.status_idx);
		formData.append('ptno', obj.ptno);
		formData.append('name', obj.name);
		formData.append('resno', obj.resno);
		formData.append('cen', obj.cen);
		formData.append(
			'birthday',
			obj.birthday != '' ? obj.birthday : obj.birthday_year ? obj.birthday_year + obj.birthday_month + obj.birthday_day : ''
		);
		formData.append('age', obj.age);
		formData.append('sex', obj.sex);
		formData.append('hpno', obj.hpno);
		formData.append('zip', obj.zip);
		formData.append('addr', obj.addr);
		formData.append('addr2', obj.addr2);
		formData.append('customer_memo', obj.customer_memo);
		formData.append('setcolor_idx', obj.setcolor_idx);
		formData.append('department_idx', obj.department_idx);
		formData.append('department_number', obj.department_number);
		formData.append('schedule_date', obj.schedule_date);
		formData.append('schedule_time', obj.schedule_time);
		formData.append('treatement_time', obj.treatement_time);
		formData.append('receptionist_id', obj.receptionist_id);
		formData.append('counselor_id', obj.counselor_id);
		formData.append('therapist_id', obj.therapist_id);
		formData.append('doctor_id', obj.doctor_id);
		formData.append('visit_type', obj.visit_type);
		formData.append('sms_send_check', obj.sms_send_check ? 'Y' : 'N');
		formData.append('rev_bookingkey', obj.rev_bookingkey);
		formData.append('rev_reservationkey', obj.rev_reservationkey);
		formData.append('reserve_type', obj.reserve_type);
		formData.append('reserve_memo', obj.reserve_memo);
		formData.append('item_arr', JSON.stringify(obj.item_arr));
		formData.append('sms_reserved_id', obj.sms_reserved_id);
		formData.append('kakao_group_id', obj.kakao_group_id);
		formData.append('action_type', obj.action_type);
		formData.append('modify_id', storeCommon.memberId);

		return await localApi.put('/crmOperationSchedule', formData, { headers: { 'token': storeCommon.token } });
	}

	async function restoreOperationSchedule(obj) {
		let formData = new FormData();
		formData.append('operation_schedule_idx', obj.idx);
		formData.append('modify_id', storeCommon.memberId);

		return await localApi.put('/crmOperationScheduleRestore', formData, { headers: { 'token': storeCommon.token } });
	}

	async function countOperationSchedule(obj) {
		return await localApi.get('/crmOperationScheduleCount', {
			query: {
				department_idx: obj.department_idx,
				department_number: obj.department_number,
				schedule_date: obj.schedule_date,
				schedule_time: obj.schedule_time
			},
			headers: { 'token': storeCommon.token }
		});
	}

	async function updateOperationScheduleMove(obj) {
		let formData = new FormData();
		formData.append('operation_schedule_idx', obj.operation_schedule_idx);
		formData.append('status_idx', obj.status_idx);
		formData.append('ptno', obj.ptno);
		formData.append('name', obj.name);
		formData.append(
			'birthday',
			obj.birthday != '' ? obj.birthday : obj.birthday_year ? obj.birthday_year + obj.birthday_month + obj.birthday_day : ''
		);
		formData.append('age', obj.age);
		formData.append('sex', obj.sex);
		formData.append('hpno', obj.hpno);
		formData.append('zip', obj.zip);
		formData.append('addr', obj.addr);
		formData.append('addr2', obj.addr2);
		formData.append('customer_memo', obj.customer_memo);
		formData.append('department_idx', obj.department_idx);
		formData.append('department_number', obj.department_number);
		formData.append('schedule_date', obj.schedule_date);
		formData.append('schedule_time', obj.schedule_time);
		formData.append('treatement_time', obj.treatement_time);
		formData.append('receptionist_id', obj.receptionist_id);
		formData.append('counselor_id', obj.counselor_id);
		formData.append('therapist_id', obj.therapist_id);
		formData.append('doctor_id', obj.doctor_id);
		formData.append('visit_type', obj.visit_type);
		formData.append('sms_send_check', obj.sms_send_check ? 'Y' : 'N');
		formData.append('rev_bookingkey', obj.rev_bookingkey);
		formData.append('rev_reservationkey', obj.rev_reservationkey);
		formData.append('reserve_type', obj.reserve_type);
		formData.append('reserve_memo', obj.reserve_memo);
		formData.append('item_arr', JSON.stringify(obj.item_arr));
		formData.append('sms_reserved_id', obj.sms_reserved_id);
		formData.append('kakao_group_id', obj.kakao_group_id);
		formData.append('modify_id', storeCommon.memberId);

		return await localApi.put('/crmOperationScheduleMove', formData, { headers: { 'token': storeCommon.token } });
	}

	async function updateOperationScheduleStatus(obj) {
		let formData = new FormData();
		if (obj.operation_schedule_idx) formData.append('operation_schedule_idx', obj.operation_schedule_idx);
		if (obj.status_idx) formData.append('status_idx', obj.status_idx);
		formData.append('modify_id', storeCommon.memberId);

		return await localApi.put('/crmOperationSchedule', formData, { headers: { 'token': storeCommon.token } });
	}

	async function deleteOperationSchedule(obj) {
		return await localApi.delete('/crmOperationSchedule', {
			query: {
				operation_schedule_idx: obj.operation_schedule_idx,
				cancel_memo: obj.cancel_memo,
				sms_rserved_id: obj.sms_reserved_id,
				kakao_group_id: obj.kakao_group_id,
				del_id: storeCommon.memberId
			},
			headers: {
				'token': storeCommon.token
			}
		});
	}

	async function getPatientCalculateAge(obj) {
		return await localApi.get('/crmPatientCalculateAge', {
			query: {
				bpt_ptno: obj.ptno,
				bpt_birth: obj.birth,
			},
			headers: { 'token': storeCommon.token }
		});
	}

	async function cntReserveRelation(idx) {
		return await localApi.get('/cntReserveRelation', {
			query: { idx: idx },
			headers: { 'token': storeCommon.token }
		});
	}

	return {
		totalList,
		getTotalList,
		operationScheduleList,
		getOperationSchedulePatientList,
		getOperationScheduleLimitList,
		getOperationSchedule,
		getOperationScheduleList,
		insertOperationSchedule,
		updateOperationSchedule,
		updateOperationScheduleMove,
		updateOperationScheduleStatus,
		deleteOperationSchedule,
		countOperationSchedule,
		restoreOperationSchedule,
		getPatientCalculateAge,
		cntReserveRelation,
	};
});
