import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';
import { settingStore } from '@/stores/setting';

const storeCommon = commonStore();
const storeSetting = settingStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const treatementReceiptStore = defineStore('treatementReceipt', () => {
	async function insertTreatementReceipt(obj) {
        if (!obj.ptno) {
            throw new Error('obj가 null이거나 undefined입니다.');
        }
        
		let formData = new FormData();
		formData.append('ptno', obj.ptno);
		formData.append('visit_type', obj.visit_type);

		return await localApi.post('/crmTreatementReceipt', formData, {headers: {'token': storeCommon.token}});
	}

	return {
		insertTreatementReceipt,
	};
});
