import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';

const storeCommon = commonStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const groupMenuRelationStore = defineStore('groupMenuRelation', () => {
	const list = ref([]);
	async function getList(group_idx) {
		this.list = await localApi.get('/crmGroupMenuRelationList', {
			query: { group_idx: group_idx, del_yn: 'N' },
            headers: {'token': storeCommon.token}
		});

		return this.list;
	}

	async function insert(obj) {
		let formData = new FormData();
		formData.append('group_idx', obj.group_idx);
		formData.append('menu_code', obj.menu_code);
		formData.append('write_id', storeCommon.memberId);

		return await localApi.post('/crmGroupMenuRelation', formData, {headers: {'token': storeCommon.token}});
	}

	async function del(obj) {
		return await localApi.delete('/crmGroupMenuRelation', {
			query: {
				group_idx: obj.group_idx,
				menu_code: obj.menu_code,
				del_id: storeCommon.memberId,
				del_yn: 'N'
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
