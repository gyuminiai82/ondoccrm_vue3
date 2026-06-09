import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const treatementItemStore = defineStore('treatementItem', () => {
    const treatementItemData = ref(null)

    async function getTreatementItemList() {
        this.treatementItemData = await localApi.get('/crmTreatementItemList', {
            query: { del_yn: 'N' },
            headers: { 'token': storeCommon.token }
        });

        return this.treatementItemData
    }

    async function getTreatementItemListSearch() {
        return await localApi.get('/crmTreatementItemListSearch', {
            query: {},
            headers: { 'token': storeCommon.token }
        });
    }

    async function insertTreatementItem(obj) {
        let formData = new FormData();
        formData.append("name", obj.name)
        formData.append("use_yn", obj.use_yn)
        formData.append("write_id", storeCommon.memberId)

        return await localApi.post('/crmTreatementItem', formData, { headers: { 'token': storeCommon.token } });
    }

    async function updateTreatementItem(obj) {
        let formData = new FormData();
        formData.append("treatement_item_idx", obj.treatement_item_idx)
        formData.append("name", obj.name)
        formData.append("use_yn", obj.use_yn)
        formData.append("modify_id", storeCommon.memberId)

        return await localApi.put('/crmTreatementItem', formData, { headers: { 'token': storeCommon.token } });
    }

    async function updateTreatementItemSort(obj) {
        let formData = new FormData();
        formData.append("arrValue", obj.arrValue)

        return await localApi.put('/crmTreatementItemSort', formData, { headers: { 'token': storeCommon.token } });
    }

    async function deleteTreatementItem(obj) {
        return await localApi.delete('/crmTreatementItem', {
            query: {
                treatement_item_idx: obj.treatement_item_idx,
                del_id: storeCommon.memberId
            },
            headers: {
                'token': storeCommon.token
            }
        });
    }


    return { treatementItemData, getTreatementItemList, insertTreatementItem, updateTreatementItem, updateTreatementItemSort, deleteTreatementItem, getTreatementItemListSearch }
})