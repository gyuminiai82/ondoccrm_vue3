import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';

const storeCommon = commonStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const usrmngrGroupRelationStore = defineStore('usrmngrGroupRelation', () => {
	const list = ref([]);
	async function getList(xur_id) {
		this.list = await localApi.get('/crmUsrmngrGroupRelationList', {
			query: { xur_id: xur_id, del_yn: 'N' },
			headers: {'token': storeCommon.token}
		});

		return this.list;
	}

	async function insert(obj) {
		let formData = new FormData();
		formData.append('group_idx', obj.group_idx);
		formData.append('xur_id', obj.xur_id);
		formData.append('write_id', storeCommon.memberId);

		return await localApi.post('/crmUsrmngrGroupRelation', formData, {headers: {'token': storeCommon.token}});
	}
/*
	async function del(obj) {
		let formData = new FormData();
		formData.append('group_idx', obj.group_idx);
		formData.append('xur_id', obj.xur_id);
		formData.append('del_id', storeCommon.memberId);
		formData.append('del_yn', 'N');

		return await localApi.post('/crmUsrmngrGroupRelation', formData, {headers: {'token': storeCommon.token}});
	}*/

	async function del(obj) {
		return await localApi.delete('/crmUsrmngrGroupRelation', {
			query: {
				xur_id: obj.xur_id,
				group_idx: obj.group_idx,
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
