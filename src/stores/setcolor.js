import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';

const storeCommon = commonStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const setcolorStore = defineStore('setcolor', () => {
	const setcolorData = ref(null);
	async function getSetcolorList() {
		this.setcolorData = await localApi.get('/crmSetcolorList', {
			query: { del_yn: 'N' },
            headers: {'token': storeCommon.token},
		});

		return this.setcolorData;
	}

	async function insertSetcolor(obj) {
		let formData = new FormData();
		formData.append('name', obj.name);
		formData.append('background_color', obj.background_color);
		formData.append('color', obj.color);
		formData.append('use_yn', obj.use_yn);
		formData.append('write_id', storeCommon.memberId);

		return await localApi.post('/crmSetcolor', formData, {headers: {'token': storeCommon.token}});
	}

	async function updateSetcolor(obj) {
		let formData = new FormData();
		formData.append('setcolor_idx', obj.setcolor_idx);
		formData.append('name', obj.name);
		formData.append('background_color', obj.background_color);
		formData.append('color', obj.color);
		formData.append('use_yn', obj.use_yn);
		formData.append('modify_id', storeCommon.memberId);

		return await localApi.put('/crmSetcolor', formData, {headers: {'token': storeCommon.token}});
	}

	async function updateSetcolorSort(obj) {
		let formData = new FormData();
		formData.append('arrColor', obj.arrColor);

		return await localApi.put('/crmSetcolorSort', formData, {headers: {'token': storeCommon.token}})
	}

	async function deleteSetcolor(obj) {
		return await localApi.delete('/crmSetcolor', {
			query: {
				setcolor_idx: obj.setcolor_idx,
				del_id: storeCommon.memberId
			},
			headers: {
				'token': storeCommon.token,
			}
		});
	}

	return {
		setcolorData,
		getSetcolorList,
		insertSetcolor,
		updateSetcolor,
		updateSetcolorSort,
		deleteSetcolor,
	};
});
