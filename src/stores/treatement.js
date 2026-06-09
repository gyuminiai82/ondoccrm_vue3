import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';
import { settingStore } from '@/stores/setting';

const storeCommon = commonStore();
const storeSetting = settingStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const treatementStore = defineStore('treatement', () => {
	const treatementList = ref(null);
	async function getTreatementList(obj) {
		this.treatementList = await localApi.get('/crmTreatementList', {
			query: {
				ptno: obj.ptno,
				treatement_date: obj.treatement_date,
				del_yn: 'N'
			},
			headers: { 'token': storeCommon.token }
		});

		return this.treatementList;
	}

	//결제가 필요한 진료항목을 가져옴
	async function getTreatementPaymentItemList(obj) {
		return await localApi.get('/crmTreatementPaymentItemList', {
			query: { ptno: obj.ptno, del_yn: 'N' },
			headers: { 'token': storeCommon.token }
		});
	}

	async function insertTreatement(obj) {
		let formData = new FormData();
		formData.append('operation_schedule_idx', obj.operation_schedule_idx);
		formData.append('ptno', obj.ptno);
		formData.append('treatement_date', obj.treatement_date);
		formData.append('receptionist_id', obj.receptionist_id);
		formData.append('counselor_id', obj.counselor_id);
		formData.append('therapist_id', obj.therapist_id);
		formData.append('doctor_id', obj.doctor_id);
		formData.append('treatement_memo', obj.treatement_memo);
		formData.append('item_arr', JSON.stringify(obj.item_arr));
		formData.append('write_id', storeCommon.memberId);

		return await localApi.post('/crmTreatement', formData, { headers: { 'token': storeCommon.token } });
	}

	async function updateTreatement(obj) {
		let formData = new FormData();
		formData.append('treatement_idx', obj.treatement_idx);
		formData.append('ptno', obj.ptno);
		formData.append('treatement_date', obj.treatement_date);
		formData.append('receptionist_id', obj.receptionist_id);
		formData.append('counselor_id', obj.counselor_id);
		formData.append('therapist_id', obj.therapist_id);
		formData.append('doctor_id', obj.doctor_id);
		formData.append('treatement_memo', obj.treatement_memo);
		formData.append('item_arr', JSON.stringify(obj.item_arr));
		formData.append('modify_id', storeCommon.memberId);

		return await localApi.put('/crmTreatement', formData, { headers: { 'token': storeCommon.token } });
	}

	async function deleteTreatement(obj) {
		return await localApi.delete('/crmTreatement', {
			query: {
				treatement_idx: obj.treatement_idx,
				del_id: storeCommon.memberId
			},
			headers: {
				'token': storeCommon.token
			}
		});
	}

	return { treatementList, getTreatementList, insertTreatement, updateTreatement, deleteTreatement, getTreatementPaymentItemList };
});
