import { ref, computed } from 'vue'
import { defineStore } from 'pinia' 
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const operationScheduleClosedStore = defineStore('operationScheduleClosed', () => {
    const operationScheduleClosedList = ref(null)
    async function getOperationScheduleClosedList(date) {
        return await localApi.get('/crmOperationScheduleClosed', { 
            query: { schedule_date: date},
            headers: {'token': storeCommon.token}
        });
    }

    async function insertOperationScheduleClosed(obj) {
        let formData = new FormData();
        formData.append("arrOperationScheduleClosed", obj.arrOperationScheduleClosed)
        formData.append("write_id", storeCommon.memberId)

        return await localApi.post('/crmOperationScheduleClosed', formData, {headers: {'token': storeCommon.token}})
    }

    async function deleteOperationScheduleClosed(obj) {
        return await localApi.delete('/crmOperationScheduleClosed', {
			query: {
				arrOperationScheduleClosed: obj.arrOperationScheduleClosed
			},
			headers: {
				'token': storeCommon.token
			}
		});
    }

    return { operationScheduleClosedList, getOperationScheduleClosedList, insertOperationScheduleClosed, deleteOperationScheduleClosed }
})