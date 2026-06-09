import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';
import { settingStore } from '@/stores/setting';

const storeCommon = commonStore();
const storeSetting = settingStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const sendSmsBoilerplateGroupStore = defineStore('sendSmsBoilerplateGroup', () => {
	const smsDomain = 'http://xxxx';
	const sendSmsBoilerplateGroupList = ref([]);
	async function getSendSmsBoilerplateGroupList(obj) {
		this.sendSmsBoilerplateGroupList = await localApi.get('/crmSendSmsBoilerplateGroupList', {
			query: {
				use_yn: obj.use_yn,
				del_yn: 'N',
			},
			headers: { 'token': storeCommon.token }
		});

		return this.sendSmsBoilerplateGroupList;
	}

	async function insertSendSmsBoilerplateGroup(obj) {
		let formData = new FormData();
		formData.append('group_title', obj.group_title);
		formData.append('use_yn', obj.use_yn);
		formData.append('write_id', storeCommon.memberId);

		return await localApi.post('/crmSendSmsBoilerplateGroup', formData, { headers: { 'token': storeCommon.token } });
	}

	async function updateSendSmsBoilerplateGroup(obj) {
		let formData = new FormData();
		formData.append('sms_boilerplate_group_idx', obj.sms_boilerplate_group_idx);
		formData.append('group_title', obj.group_title);
		formData.append('use_yn', obj.use_yn);
		formData.append('modify_id', storeCommon.memberId);

		return await localApi.put('/crmSendSmsBoilerplateGroup', formData, { headers: { 'token': storeCommon.token } });
	}

	async function deleteSendSmsBoilerplateGroup(obj) {
		return await localApi.delete('/crmSendSmsBoilerplateGroup', {
			query: {
				sms_boilerplate_group_idx: obj.sms_boilerplate_group_idx,
				del_id: storeCommon.memberId
			},
			headers: {
				'token': storeCommon.token
			}
		});
	}

	async function updateSendSmsBoilerplateGroupSort(obj) {
		let formData = new FormData();
		formData.append("arrSms", obj.arrSms)

		return await localApi.put('/crmSendSmsBoilerplateGroupSort', formData, { headers: { 'token': storeCommon.token } });
	}

	return {
		sendSmsBoilerplateGroupList,
		getSendSmsBoilerplateGroupList,
		insertSendSmsBoilerplateGroup,
		updateSendSmsBoilerplateGroup,
		deleteSendSmsBoilerplateGroup,
		updateSendSmsBoilerplateGroupSort,
	};
});
