import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';
import { useCookies } from 'vue3-cookies';

const { cookies } = useCookies();

const storeCommon = commonStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

const patientListCount = ref(cookies.get('ondoccrm.patientListCount') ? cookies.get('ondoccrm.patientListCount') : '10');

function setPatientListCount(value) {
	cookies.set('ondoccrm.patientListCount', value, '3y');

	patientListCount.value = value;
}

export const patientStore = defineStore('patient', () => {
	const patientData = ref(null);
	const patientList = ref(null);
	async function getPatientList(obj) {
		this.patientData = await localApi.get('/crmPatientList', {
			query: { ...obj },
            headers: {'token': storeCommon.token}
		});
		this.patientList = this.patientData.data;

		return this.patientData;
	}
	
	async function getPatient(obj) {
		return await localApi.get('/crmPatient', {
			query: { ...obj },
            headers: {'token': storeCommon.token}
		});
	}

	async function insertPatient(obj) {
		let formData = new FormData();
		formData.append('bpt_name', obj.name);
		formData.append('bpt_birth', obj.birthday);
		formData.append('bpt_resno', obj.resno);
		formData.append('bpt_cen', obj.cen);
		formData.append('bpt_sex', obj.sex);
		formData.append('bpt_hpno', obj.hpno);
		formData.append('bpt_jubsumemo', obj.customer_memo);
		formData.append('bpt_channel', obj.visit_path);/* 예약구분 0:내방예약,1:인터넷예약,2:전화예약,3:카톡상담,4:홈페이지,5:카페,6:블로그상담,7:모바일예약,8:메이크봇예약,9:똑닥예약 */
		//formData.append('event_sms', obj.event_sms);

		return await localApi.post('/crmPatient', formData, {headers: {'token': storeCommon.token}});
	}

	async function getPatientCount(obj) {
		return await localApi.get('/crmPatientCount', {
			query: { ...obj },
			headers: {'token': storeCommon.token}
		});
	}

	return { patientData, patientListCount, patientList, getPatient, getPatientList, setPatientListCount, insertPatient, getPatientCount };
});
