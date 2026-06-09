import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const manlessQuestionStore = defineStore('manlessQuestion', () => {

    const list = ref([])
    async function getList() {
        this.list = await localApi.get('/crmManlessQuestionList', {
            query: { del_yn: 'N' },
            headers: { 'token': storeCommon.token }
        })

        return this.list
    }

    async function insert(obj) {
        let formData = new FormData();
        formData.append("question_title", obj.question_title)
        formData.append("question_content", encodeURIComponent(JSON.stringify(obj.question_content)))
        formData.append("use_yn", obj.use_yn)
        formData.append("write_id", storeCommon.memberId)

        return await localApi.post('/crmManlessQuestion', formData, { headers: { 'token': storeCommon.token } });
    }

    async function update(obj) {
        let formData = new FormData();
        formData.append("question_idx", obj.question_idx)
        formData.append("question_title", obj.question_title)
        formData.append("question_content", encodeURIComponent(JSON.stringify(obj.question_content)))
        formData.append("use_yn", obj.use_yn)
        formData.append("modify_id", storeCommon.memberId)

        return await localApi.put('/crmManlessQuestion', formData, { headers: { 'token': storeCommon.token } });
    }

    async function updateSort(obj) {
        let formData = new FormData();
        formData.append("arrManlessQuestion", obj.arrManlessQuestion)

        return await localApi.put('/crmManlessQuestionSort', formData, { headers: { 'token': storeCommon.token } });
    }

    async function del(obj) {
        return await localApi.delete('/crmManlessQuestion', {
            query: {
                question_idx: obj.question_idx,
                del_id: storeCommon.memberId
            },
            headers: {
                'token': storeCommon.token
            }
        });
    }

    return { list, getList, insert, update, updateSort, del }
})