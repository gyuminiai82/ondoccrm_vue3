import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';

const storeCommon = commonStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const groupStore = defineStore('group', () => {
	const list = ref([]);
	async function getList() {
		this.list = await localApi.get('/crmGroupList', {
			query: {del_yn: 'N'},
			headers: {'token': storeCommon.token}
		});

		return this.list;
	}

	async function insert(obj) {
		let formData = new FormData();
		formData.append('name', obj.name);
		formData.append('write_id', storeCommon.memberId);

		return await localApi.post('/crmGroup', formData, {headers: {'token': storeCommon.token}});
	}

	async function update(obj) {
		let formData = new FormData();
		formData.append('group_idx', obj.group_idx);
		formData.append('name', obj.name);
		formData.append('modify_id', storeCommon.memberId);

		return await localApi.put('/crmGroup', formData, {headers: {'token': storeCommon.token}});
	}

	async function del(obj) {
		return await localApi.delete('/crmGroup', {
			query: {
				group_idx: obj.group_idx,
				del_id: storeCommon.memberId
			},
			headers: {
				'token': storeCommon.token
			}
		});
	}

	return {
		getList,
		list,
		insert,
		update,
		del,
	};
});
