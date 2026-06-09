import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';

const storeCommon = commonStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const revptCidStore = defineStore('revptCid', () => {
	const list = ref([]);
	async function getList(minute) {
		//최근 minute분간 화면에 출력
		this.list = await localApi.get('/crmRevptCid', {
			query: { minute: minute },
			headers: { 'token': storeCommon.token }
		});

		return this.list;
	}

	async function update(obj) {
		let formData = new FormData();
		formData.append('cid_uid', obj.cid_uid);
		formData.append('cid_unm', obj.cid_unm);
		formData.append('cid_memo', obj.cid_memo);

		return await localApi.post('/crmRevptCid', formData, { headers: { 'token': storeCommon.token } });
	}

	return {
		list,
		getList,
		update,
	};
});
