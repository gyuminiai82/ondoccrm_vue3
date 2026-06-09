import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

//사용안하는 페이지
const api = mande('https://on-doc.kr/ondoccrm_api')

export const counselStore = defineStore('counsel', () => {
    async function getCounsel(counselDate) {
        return api.get('/counsel.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort, date: counselDate } })
    }

    async function getCounselSubRevpt(seqs) {
        return api.get('/counselSubRevpt.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort, seqs: seqs } })
    }

    const counselCancelData = ref(null)
    async function getCounselCancel() {
        this.counselCancelData = await api.get('/counselCancel.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort } })

        return this.counselCancelData
    }

    async function putTimeCounsel(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort)
        formData.append("con_seq", obj.seq)
        formData.append("con_time", obj.time)
        formData.append("con_" + obj.counselGubun, obj.code)

        return await api.post('/counselUpdate.php', formData)
    }

    async function putCounsel(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort)
        formData.append("con_seq", obj.con_seq)
        formData.append("con_date", obj.con_date)
        formData.append("con_time", obj.con_time)
        formData.append("con_no", obj.con_no)
        formData.append("con_ptno", obj.con_ptno)
        formData.append("con_doctor", obj.con_doctor)
        formData.append("con_manager", obj.con_manager)
        formData.append("con_verifier", obj.con_verifier)
        formData.append("con_name", obj.con_name)
        formData.append("con_birth", obj.con_birth)
        formData.append("con_age", obj.con_age)
        formData.append("con_sex", obj.con_sex)
        formData.append("con_hpno", obj.con_hpno)
        formData.append("con_telno", obj.con_telno)
        formData.append("con_memo", obj.con_memo)
        formData.append("con_memo2", obj.con_memo2)
        formData.append("con_gubun", obj.con_gubun)
        formData.append("con_fieldkind", obj.con_fieldkind)
        formData.append("con_field", obj.con_field)
        formData.append("con_part", obj.con_part)
        formData.append("con_opcode", obj.con_opcode)
        formData.append("con_up_uid", storeCommon.memberId)

        return await api.post('/counselUpdate.php', formData)
    }

    async function postCounsel(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort)
        formData.append("con_seq", obj.con_seq)
        formData.append("con_date", obj.con_date)
        formData.append("con_time", obj.con_time)
        formData.append("con_no", obj.con_no)
        formData.append("con_ptno", obj.con_ptno)
        formData.append("con_doctor", obj.con_doctor)
        formData.append("con_manager", obj.con_manager)
        formData.append("con_verifier", obj.con_verifier)
        formData.append("con_name", obj.con_name)
        formData.append("con_birth", obj.con_birth)
        formData.append("con_age", obj.con_age)
        formData.append("con_sex", obj.con_sex)
        formData.append("con_hpno", obj.con_hpno)
        formData.append("con_telno", obj.con_telno)
        formData.append("con_memo", obj.con_memo)
        formData.append("con_memo2", obj.con_memo2)
        formData.append("con_gubun", obj.con_gubun)
        formData.append("con_fieldkind", obj.con_fieldkind)
        formData.append("con_field", obj.con_field)
        formData.append("con_part", obj.con_part)
        formData.append("con_opcode", obj.con_opcode)
        formData.append("con_uid", storeCommon.memberId)

        return await api.post('/counselInsert.php', formData)
    }

    async function deleteCounsel(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort)
        formData.append("con_seq", obj.con_seq)

        formData.append("con_cancel_uid", storeCommon.memberId)
        formData.append("con_cancel_memo", obj.con_cancel_memo)

        return await api.post('/counselUpdate.php', formData)
    }

    return { counselCancelData, getCounsel, getCounselSubRevpt, getCounselCancel, putTimeCounsel, putCounsel, postCounsel, deleteCounsel }
})