import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

//페이지 사용안함
const api = mande('https://on-doc.kr/ondoccrm_api')

export const reserveOperationStore = defineStore('reserveOperation', () => {
    async function getReserveOperation(date) {
        return api.get('/reserveOperation.php',
            { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort, rev_date: date } })
    }

    async function putTimeReserveOperation(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort)
        formData.append("rev_seq", obj.rev_seq)
        formData.append("rev_date", obj.rev_date)
        formData.append("rev_time_start", obj.rev_time_start)
        formData.append("rev_time_end", obj.rev_time_end)

        return await api.post('/reserveOperationUpdate.php', formData)
    }

    async function putReserveOperation(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort)
        formData.append("rev_seq", obj.rev_seq)
        formData.append("rev_date", obj.rev_date)
        formData.append("rev_ptno", obj.rev_ptno)
        formData.append("rev_time_start", obj.rev_time_start)
        formData.append("rev_time_end", obj.rev_time_end)
        formData.append("rev_name", obj.rev_name)
        formData.append("rev_birth", obj.rev_birth)
        formData.append("rev_age", obj.rev_age)
        formData.append("rev_sex", obj.rev_sex)
        formData.append("rev_hpno", obj.rev_hpno)
        formData.append("rev_telno", obj.rev_telno)
        formData.append("rev_email", obj.rev_email)
        // formData.append("rev_revchk", obj.rev_revchk)
        // formData.append("rev_opcode", obj.rev_opcode)
        formData.append("rev_up_uid", obj.rev_up_uid)
        formData.append("rev_cancel_uid", obj.rev_cancel_uid)

        // formData.append("rev_sms", storeCommon.rev_sms)
        // formData.append("rev_reserved_id", obj.rev_reserved_id)

        return await api.post('/reserveOperationUpdate.php', formData)
    }

    async function postReserveOperation(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort)
        formData.append("rev_seq", obj.rev_seq)
        formData.append("rev_date", obj.rev_date)
        formData.append("rev_ptno", obj.rev_ptno)
        formData.append("rev_time_start", obj.rev_time_start)
        formData.append("rev_time_end", obj.rev_time_end)
        formData.append("rev_name", obj.rev_name)
        formData.append("rev_age", obj.rev_age)
        formData.append("rev_sex", obj.rev_sex)
        formData.append("rev_hpno", obj.rev_hpno)
        formData.append("rev_telno", obj.rev_telno)
        formData.append("rev_email", obj.rev_email)
        // formData.append("rev_revchk", obj.rev_revchk)
        // formData.append("rev_opcode", obj.rev_opcode)
        formData.append("rev_in_uid", storeCommon.memberId)

        // formData.append("rev_sms", obj.rev_sms)
        // formData.append("rev_reserved_id", obj.rev_reserved_id)

        formData.append("con_seq", obj.con_seq)

        return await api.post('/reserveOperationInsert.php', formData)
    }

    async function deleteReserveOperation(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort)
        formData.append("rev_seq", obj.seq)

        formData.append("rev_cancel_uid", storeCommon.memberId)
        formData.append("rev_cancel_code", obj.reccode)
        formData.append("rev_cancel_memo", obj.canmemo)

        return await api.post('/reserveOperationUpdate.php', formData)
    }

    return { getReserveOperation, putTimeReserveOperation, putReserveOperation, postReserveOperation, deleteReserveOperation }
})