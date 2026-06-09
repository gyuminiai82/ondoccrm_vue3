import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const treatementItemDetailStore = defineStore('treatementItemDetail', () => {
    const treatementItemDetailData = ref(null)
    async function getTreatementItemDetailList(obj) {
        this.treatementItemDetailData = await localApi.get('/crmTreatementItemDetailList', {
            query: { ...obj, del_yn: 'N' },
            headers: { 'token': storeCommon.token }
        })

        return this.treatementItemDetailData
    }

    async function insertTreatementItemDetail(obj) {
        let formData = new FormData();
        formData.append("treatement_item_idx", obj.treatement_item_idx)
        formData.append("name", obj.name)
        formData.append("price", obj.price)
        formData.append("sale_price", obj.sale_price)
        formData.append("item_count", obj.item_count)
        formData.append("use_yn", obj.use_yn)
        formData.append("write_id", storeCommon.memberId)

        return await localApi.post('/crmTreatementItemDetail', formData, { headers: { 'token': storeCommon.token } });
    }

    async function updateTreatementItemDetail(obj) {
        let formData = new FormData();
        formData.append("treatement_item_detail_idx", obj.treatement_item_detail_idx)
        formData.append("name", obj.name)
        formData.append("price", obj.price)
        formData.append("sale_price", obj.sale_price)
        formData.append("item_count", obj.item_count)
        formData.append("use_yn", obj.use_yn)
        formData.append("modify_id", storeCommon.memberId)

        return await localApi.put('/crmTreatementItemDetail', formData, { headers: { 'token': storeCommon.token } });
    }

    async function updateTreatementItemDetailSort(obj) {
        let formData = new FormData();
        formData.append("arrValue", obj.arrValue)

        return await localApi.put('/crmTreatementItemDetailSort', formData, { headers: { 'token': storeCommon.token } });
    }

    async function deleteTreatementItemDetail(obj) {
        return await localApi.delete('/crmTreatementItemDetail', {
            query: {
                treatement_item_detail_idx: obj.treatement_item_detail_idx,
                del_id: storeCommon.memberId
            },
            headers: {
                'token': storeCommon.token
            }
        });
    }

    return { treatementItemDetailData, getTreatementItemDetailList, insertTreatementItemDetail, updateTreatementItemDetail, updateTreatementItemDetailSort, deleteTreatementItemDetail }
})