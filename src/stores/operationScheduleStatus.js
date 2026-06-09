import { ref, computed } from 'vue'
import { defineStore } from 'pinia' 
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const operationScheduleStatusStore = defineStore('operationScheduleStatus', () => {
    const statusData = ref(null)
    async function getOperationScheduleStatusList() {
        this.statusData = await localApi.get('/crmOperationScheduleStatusList', { 
            query: {},
            headers: {'token': storeCommon.token}
        });

        return this.statusData
    }

    async function insertOperationScheduleStatus(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("name", obj.name)
        formData.append("background_color", obj.background_color)
        formData.append("color", obj.color)
        formData.append("use_yn", obj.use_yn)
        formData.append("write_id", storeCommon.memberId)

        return await localApi.post('/crmOperationScheduleStatus',  formData, {headers: {'token': storeCommon.token}})
    }

    async function updateOperationScheduleStatus(obj) {
        let formData = new FormData();
        formData.append("status_idx", obj.status_idx)
        formData.append("name", obj.name)
        formData.append("background_color", obj.background_color)
        formData.append("color", obj.color)
        formData.append("use_yn", obj.use_yn)
        formData.append("modify_id", storeCommon.memberId)

        return await localApi.put('/crmOperationScheduleStatus',  formData, {headers: {'token': storeCommon.token}})
    }

    async function updateOperationScheduleStatusSort(obj) {
        let formData = new FormData();
        formData.append("arrStatus", obj.arrStatus)

        return await localApi.put('/crmOperationScheduleStatusSort',  formData, {headers: {'token': storeCommon.token}})
    }

    async function deleteOperationScheduleStatus(obj) {
        return await localApi.delete('/crmOperationScheduleStatus', {
			query: {
				status_idx: obj.status_idx,
                del_id: storeCommon.memberId
			},
			headers: {
				'token': storeCommon.token
			}
		});
    }


    return { statusData, getOperationScheduleStatusList, insertOperationScheduleStatus, updateOperationScheduleStatus, updateOperationScheduleStatusSort, deleteOperationScheduleStatus }
})