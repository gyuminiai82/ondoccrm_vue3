import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';
import { settingStore } from '@/stores/setting';

const storeCommon = commonStore();
const storeSetting = settingStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const sendSmsStore = defineStore('sendSms', () => {
	const smsDomain = 'http://xxxx';
	const sendSmsList = ref([]);
	async function getSendSmsList(obj) {
		this.sendSmsList = await localApi.get('/crmSendSmsList', {
			query: { del_yn: 'N' },
			headers: { 'token': storeCommon.token }
		});

		return this.sendSmsList;
	}

	async function insertSendSms(obj) {
		let formData = new FormData();
		formData.append('action', obj.action);
		formData.append('send_time', obj.send_time);
		formData.append('sent_ago_day', obj.sent_ago_day);
		formData.append('sms_message', obj.sms_message);
		formData.append('write_id', storeCommon.memberId);

		return await localApi.post('/crmSendSms', formData, { headers: { 'token': storeCommon.token } });
	}

	async function updateSendSms(obj) {
		let formData = new FormData();
		formData.append('sms_idx', obj.sms_idx);
		formData.append('action', obj.action);
		formData.append('send_time', obj.send_time);
		formData.append('sent_ago_day', obj.sent_ago_day);
		formData.append('sms_message', obj.sms_message);
		formData.append('use_yn', obj.use_yn);
		formData.append('modify_id', storeCommon.memberId);

		return await localApi.put('/crmSendSms', formData, { headers: { 'token': storeCommon.token } });
	}

	async function deleteSendSms(obj) {
		return await localApi.delete('/crmSendSms', {
			query: {
				sms_idx: obj.sms_idx,
				del_id: storeCommon.memberId
			},
			headers: {
				'token': storeCommon.token
			}
		});
	}

	return { smsDomain, sendSmsList, getSendSmsList, insertSendSms, updateSendSms, deleteSendSms };
});
