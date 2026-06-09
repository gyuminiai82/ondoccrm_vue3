import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';
import { settingStore } from '@/stores/setting';

const storeCommon = commonStore();
const storeSetting = settingStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const treatementCounselStore = defineStore('treatementCounsel', () => {
	const treatementCounselList = ref(null);
	async function getTreatementCounselList(obj) {
		this.treatementCounselList = await localApi.get('/crmTreatementCounselList', {
			query: {
				ptno: obj.ptno,
				counsel_date: obj.counsel_date,
				del_yn: 'N'
			},
			headers: { 'token': storeCommon.token }
		});

		return this.treatementCounselList;
	}

	async function insertTreatementCounsel(obj) {
		let formData = new FormData();
		formData.append('operation_schedule_idx', obj.operation_schedule_idx);
		formData.append('ptno', obj.ptno);
		formData.append('counsel_date', obj.counsel_date);
		formData.append('receptionist_id', obj.receptionist_id);
		formData.append('counselor_id', obj.counselor_id);
		formData.append('therapist_id', obj.therapist_id);
		formData.append('doctor_id', obj.doctor_id);
		formData.append('counsel_memo', obj.counsel_memo);
		formData.append('item_arr', JSON.stringify(obj.item_arr));
		formData.append('write_id', storeCommon.memberId);

		return await localApi.post('/crmTreatementCounsel', formData, { headers: { 'token': storeCommon.token } });
	}

	async function updateTreatementCounsel(obj) {
		let formData = new FormData();
		formData.append('counsel_idx', obj.counsel_idx);
		formData.append('ptno', obj.ptno);
		formData.append('counsel_date', obj.counsel_date);
		formData.append('receptionist_id', obj.receptionist_id);
		formData.append('counselor_id', obj.counselor_id);
		formData.append('therapist_id', obj.therapist_id);
		formData.append('doctor_id', obj.doctor_id);
		formData.append('counsel_memo', obj.counsel_memo);
		formData.append('item_arr', JSON.stringify(obj.item_arr));
		formData.append('modify_id', storeCommon.memberId);

		return await localApi.put('/crmTreatementCounsel', formData, { headers: { 'token': storeCommon.token } });
	}

	async function deleteTreatementCounsel(obj) {
		return await localApi.delete('/crmTreatementCounsel', {
			query: {
				counsel_idx: obj.counsel_idx,
				del_id: storeCommon.memberId
			},
			headers: {
				'token': storeCommon.token
			}
		});
	}

	return { treatementCounselList, getTreatementCounselList, insertTreatementCounsel, updateTreatementCounsel, deleteTreatementCounsel };
});
