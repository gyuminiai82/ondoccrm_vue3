import { ref, computed } from 'vue'
import { defineStore } from 'pinia' 
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const departmentStore = defineStore('department', () => {
    const departmentData = ref(null)
    async function getDepartmentList() {
        this.departmentData = await localApi.get('/crmDepartmentList', { 
            query: {del_yn: 'N'},
            headers: {'token': storeCommon.token}
        });

        if(storeCommon.memberDepartment == null) {
            let tempArr = []
            this.departmentData.forEach(obj => {
                tempArr.push(obj.department_idx)
            })

            storeCommon.setMemberDepartment(JSON.stringify(tempArr))
        }

        return this.departmentData
    }

    async function insertDepartment(obj) {
        let formData = new FormData();
        formData.append("department_name", obj.department_name)
        formData.append("department_number", obj.department_number)
        formData.append("online_reserve_yn", obj.online_reserve_yn)
        formData.append("manless_reserve_yn", obj.manless_reserve_yn)
        formData.append("use_yn", obj.use_yn)
        formData.append("write_id", storeCommon.memberId)

        return await localApi.post('/crmDepartment',  formData, {headers: {'token': storeCommon.token}})
    }

    async function updateDepartment(obj) {
        let formData = new FormData();
        formData.append("department_idx", obj.department_idx)
        formData.append("department_name", obj.department_name)
        formData.append("department_number", obj.department_number)
        formData.append("online_reserve_yn", obj.online_reserve_yn)
        formData.append("manless_reserve_yn", obj.manless_reserve_yn)
        formData.append("use_yn", obj.use_yn)
        formData.append("modify_id", storeCommon.memberId)

        return await localApi.put('/crmDepartment',  formData, {headers: {'token': storeCommon.token}})
    }

    async function updateDepartmentSort(obj) {
        let formData = new FormData();
        formData.append("arrDepartment", obj.arrDepartment)

        return await localApi.put('/crmDepartmentSort',  formData, {headers: {'token': storeCommon.token}})
    }

    async function updateDepartmentReceiptDefaultYn(obj) {
        let formData = new FormData();
        formData.append("department_idx", obj.department_idx)

        return await localApi.put('/crmDepartmentReceiptDefaultYn',  formData, {headers: {'token': storeCommon.token}})
    }

    async function deleteDepartment(obj) {
        return await localApi.delete('/crmDepartment', {
			query: {
				department_idx: obj.department_idx,
                del_id: storeCommon.memberId
			},
			headers: {
				'token': storeCommon.token
			}
		});
    }

    return { departmentData, getDepartmentList, insertDepartment, updateDepartment, updateDepartmentSort, updateDepartmentReceiptDefaultYn, deleteDepartment }
})