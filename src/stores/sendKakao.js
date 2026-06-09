import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';
import { settingStore } from '@/stores/setting';

const storeCommon = commonStore();
const storeSetting = settingStore();

let localApi = mande('')
if (import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const sendKakaoStore = defineStore('sendKakao', () => {
    const sendKakaoList = ref([]);
    async function getSendKakaoList(obj) {
        const response = await localApi.get('/crmSendKakaoList', {
            query: { del_yn: 'N' },
            headers: { 'token': storeCommon.token }
        });
        sendKakaoList.value = response;

        return sendKakaoList.value;
    }


    async function insertSendKakao(obj) {
        let formData = new FormData();
        formData.append('action', obj.action);
        formData.append('send_time', obj.send_time);
        formData.append('sent_ago_day', obj.sent_ago_day);
        formData.append('template_code', obj.template_code);
        formData.append('template_message', obj.template_message);
        formData.append('write_id', storeCommon.memberId);

        return await localApi.post('/crmSendKakao', formData, { headers: { 'token': storeCommon.token } });
    }

    async function updateSendKakao(obj) {
        let formData = new FormData();
        formData.append('kakao_idx', obj.kakao_idx);
        formData.append('action', obj.action);
        formData.append('send_time', obj.send_time);
        formData.append('sent_ago_day', obj.sent_ago_day);
        formData.append('template_code', obj.template_code);
        formData.append('template_message', obj.template_message);
        formData.append('use_yn', obj.use_yn);
        formData.append('modify_id', storeCommon.memberId);

        return await localApi.put('/crmSendKakao', formData, { headers: { 'token': storeCommon.token } });
    }

    async function deleteSendKakao(obj) {
        return await localApi.delete('/crmSendKakao', {
            query: {
                kakao_idx: obj.kakao_idx,
                del_id: storeCommon.memberId
            },
            headers: {
                'token': storeCommon.token
            }
        });
    }

    const sendKakaoTemplateList = ref([]);
    async function getSendKakaoTemplateList(obj) {
        let sendKakaoTemplateData = await localApi.get('/crmKakaoMessageTemplate', {
            headers: { 'token': storeCommon.token }
        });
        sendKakaoTemplateList.value = sendKakaoTemplateData.data;

        return sendKakaoTemplateList.value;
    }

    async function getSendKakaoTemplateDetail(obj) {
        return await localApi.get('/crmKakaoMessageTemplateDetail', {
            query: { templateCode: obj.templateCode },
            headers: { 'token': storeCommon.token }
        });
    }

    return { sendKakaoList, getSendKakaoList, insertSendKakao, updateSendKakao, deleteSendKakao, sendKakaoTemplateList, getSendKakaoTemplateList, getSendKakaoTemplateDetail };
});
