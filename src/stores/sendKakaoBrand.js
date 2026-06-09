import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';
import { settingStore } from '@/stores/setting';

const storeCommon = commonStore();
const storeSetting = settingStore();

let localApi = mande('')
if (import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const sendKakaoBrandStore = defineStore('sendKakaoBrand', () => {

    
    async function insertSendKakaoBrand(obj) {
        let formData = new FormData();
        for(let key in obj) {
            // null이거나 undefined인 값은 FormData에 담지 않도록 처리
            if (obj[key] !== null && obj[key] !== undefined) {
                formData.append(key, obj[key]);
            }
        }

        return await localApi.post('/crmKakaoBrandTemplateInsert', formData, {headers: {'token': storeCommon.token}});
    }

    async function updateSendKakaoBrand(obj) {
        let formData = new FormData();
        for(let key in obj) {
            // null이거나 undefined인 값은 FormData에 담지 않도록 처리
            if (obj[key] !== null && obj[key] !== undefined) {
                formData.append(key, obj[key]);
            }
        }

        return await localApi.post('/crmKakaoBrandTemplateUpdate', formData, {headers: {'token': storeCommon.token}});
    }

    const kakaoBrandList = ref([]);
    async function getSelectKakaoBrandList() {
        let kakaoBrandTemplateDataList = await localApi.get('/crmGetKakaoBrandTemplateList', {
            headers: { 'token': storeCommon.token }
        });
        //console.log('원본응답 : ', kakaoBrandTemplateData);
        kakaoBrandList.value = kakaoBrandTemplateDataList;

        return kakaoBrandList.value;
    }

    const kakaoBrandDetail = ref();
    async function getSelectKakaoBrandDetail(obj) {

        let kakaoBrandTemplateDataDetail = await localApi.get('/crmGetKakaoBrandTemplateDetail', {
            query: { 'rkb_templateCode': obj.rkb_templateCode, 'rkb_group': obj.rkb_group, 'rkb_code': obj.rkb_code },
            headers: { 'token': storeCommon.token }
        });
        //console.log('원본응답 : ', kakaoBrandTemplateDataDetail);
        kakaoBrandDetail.value = kakaoBrandTemplateDataDetail;
        

        return kakaoBrandDetail.value;
    }

    async function sendKakaoAlimNBrand(obj) {
        /*
        let formData = new FormData();
        for(let key in obj) {
            // null이거나 undefined인 값은 FormData에 담지 않도록 처리
            if (obj[key] !== null && obj[key] !== undefined) {
                formData.append(key, obj[key]);
            }
        }
        console.log('sendKakaoAlimNBrand obj : ', obj);
        console.log('sendKakaoAlimNBrand formData : ', formData);*/
        return await localApi.post('/crmSendKakaoAlimNBrand', obj, {headers: {'token': storeCommon.token}});
    }



    return {
        insertSendKakaoBrand,
        updateSendKakaoBrand,
        getSelectKakaoBrandList,
        getSelectKakaoBrandDetail,
        sendKakaoAlimNBrand,
        kakaoBrandList,
        kakaoBrandDetail
    };
});