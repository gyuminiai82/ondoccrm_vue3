import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';
import { settingStore } from '@/stores/setting';

const storeCommon = commonStore();
const storeSetting = settingStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const sendSmsBoilerplateStore = defineStore('sendSmsBoilerplate', () => {
	const smsDomain = 'http://xxxx';
	const sendSmsBoilerplateList = ref([]);
	async function getSendSmsBoilerplateList(obj) {
		this.sendSmsBoilerplateList = await localApi.get('/crmSendSmsBoilerplateList', {
			query: {
				sms_boilerplate_group_idx: obj.sms_boilerplate_group_idx,
				use_yn: obj.use_yn,
				del_yn: 'N',
			},
			headers: { 'token': storeCommon.token }
		});

		return this.sendSmsBoilerplateList;
	}

	async function insertSendSmsBoilerplate(obj) {
		let formData = new FormData();
		formData.append('sms_boilerplate_group_idx', obj.sms_boilerplate_group_idx);
		formData.append('sms_title', obj.sms_title);
		formData.append('sms_message', obj.sms_message);
		formData.append('use_yn', obj.use_yn);
		formData.append('write_id', storeCommon.memberId);

		return await localApi.post('/crmSendSmsBoilerplate', formData, { headers: { 'token': storeCommon.token } });
	}

	async function updateSendSmsBoilerplate(obj) {
		let formData = new FormData();
		formData.append('sms_boilerplate_idx', obj.sms_boilerplate_idx);
		formData.append('sms_boilerplate_group_idx', obj.sms_boilerplate_group_idx);
		formData.append('sms_title', obj.sms_title);
		formData.append('sms_message', obj.sms_message);
		formData.append('use_yn', obj.use_yn);
		formData.append('modify_id', storeCommon.memberId);

		return await localApi.put('/crmSendSmsBoilerplate', formData, { headers: { 'token': storeCommon.token } });
	}

	async function deleteSendSmsBoilerplate(obj) {
		return await localApi.delete('/crmSendSmsBoilerplate', {
			query: {
				sms_boilerplate_idx: obj.sms_boilerplate_idx,
				del_id: storeCommon.memberId
			},
			headers: {
				'token': storeCommon.token
			}
		});
	}

	const smsPatientList = ref([]);
	async function getSmsPatientList(obj) {
		this.smsPatientList = await localApi.get('/crmSmsPatientList', {
			query: {
				ptno: obj.ptno,
				name: obj.name,
				hpno: obj.hpno,
				sex: obj.sex,
				birthday: obj.birthday.replaceAll('-', ''),
				scheduleStartDate: obj.scheduleStartDate,
				scheduleEndDate: obj.scheduleEndDate,
				department_idx: obj.department_idx,
				del_yn: obj.del_yn,
				item_idx: obj.item_idx,
				item_detail_idx: obj.item_detail_idx,
			},
			headers: { 'token': storeCommon.token }
		});

		return this.smsPatientList;
	}

	async function sendSmsBoilerplate(obj) {
		let formData = new FormData();
		formData.append('data', JSON.stringify(obj));
		formData.append('write_id', storeCommon.memberId);

		return await localApi.post('/crmSendSmsBoilerplateExecute', formData, { headers: { 'token': storeCommon.token } });
	}

	async function updateSendSmsBoilerplateSort(obj) {
		let formData = new FormData();
		formData.append("arrSms", obj.arrSms)

		return await localApi.put('/crmSendSmsBoilerplateSort', formData, { headers: { 'token': storeCommon.token } });
	}

	return {
		smsDomain,
		sendSmsBoilerplateList,
		getSendSmsBoilerplateList,
		insertSendSmsBoilerplate,
		updateSendSmsBoilerplate,
		deleteSendSmsBoilerplate,
		smsPatientList,
		getSmsPatientList,
		sendSmsBoilerplate,
		updateSendSmsBoilerplateSort,
	};
});
