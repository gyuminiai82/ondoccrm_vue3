import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';

const storeCommon = commonStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const usrmngrSelectRelationStore = defineStore('usrmngrSelectRelation', () => {
	const list = ref([]);
	async function getList() {
		this.list = await localApi.get('/crmUsrmngrSelectRelationList', {
			query: { del_yn: 'N' },
            headers: {'token': storeCommon.token}
		});

		return this.list;
	}

	async function insert(obj) {
		let formData = new FormData();
		formData.append('gubun', obj.gubun);
		formData.append('usrmngr_id', obj.usrmngr_id);
		formData.append('write_id', storeCommon.memberId);

		return await localApi.post('/crmUsrmngrSelectRelation', formData, {headers: {'token': storeCommon.token}});
	}

	async function del(obj) {
		return await localApi.delete('/crmUsrmngrSelectRelation', {
			query: {
				gubun: obj.gubun,
				usrmngr_id: obj.usrmngr_id,
				del_id: storeCommon.memberId
			},
			headers: {
				'token': storeCommon.token
			}
		});
	}

	return {
		list,
		getList,
		insert,
		del,
	};
});
