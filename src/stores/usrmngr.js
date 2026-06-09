import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';

const storeCommon = commonStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const usrmngrStore = defineStore('usrmngr', () => {
	const usrmngrList = ref([]);
	async function getUsermngrList() {
		this.usrmngrList = await localApi.get('/crmUsrmngr', {
			query: { },
			headers: { 'token': storeCommon.token }
		});

		return this.usrmngrList;
	}

	async function insertUsrmngr(obj) {
		let formData = new FormData();
		formData.append('xur_id', obj.xur_id);
		formData.append('xur_pass', obj.xur_pass);
		formData.append('xur_name', obj.xur_name);
		formData.append('xur_stop', obj.xur_stop);
		formData.append('xur_uid', storeCommon.memberId);

		return await localApi.post('/crmUsrmngr', formData, {headers: {'token': storeCommon.token}});
	}

	async function updateUsrmngr(obj) {
		let formData = new FormData();
		formData.append('xur_id', obj.xur_id);
		formData.append('xur_pass', obj.xur_pass);
		formData.append('xur_name', obj.xur_name);
		formData.append('xur_stop', obj.xur_stop);
		formData.append('xur_uid', storeCommon.memberId);

		return await localApi.put('/crmUsrmngr', formData, {headers: {'token': storeCommon.token}});
	}

	async function getAuthMenuList(id) {
		return storeCommon.setArrAuthMenu(
			await localApi.get('/crmAuthMenuList', {
				query: { id: id },
				headers: {'token': storeCommon.token}
			})
		);
	}

	return {
		usrmngrList,
		getUsermngrList,
		insertUsrmngr,
		updateUsrmngr,
		getAuthMenuList,
	};
});
