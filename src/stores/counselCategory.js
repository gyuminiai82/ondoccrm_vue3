import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

//사용안하는 페이지
const api = mande('https://on-doc.kr/ondoccrm_api')

export const counselCategoryStore = defineStore('counselCategory', () => {
    const doctorData = ref(null)
    async function getDoctor() {
        this.doctorData = await api.get('/doctor.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort } })

        return this.doctorData
    }

    const usrmngrData = ref(null)
    async function getUsrmngr() {
        this.usrmngrData = await api.get('/usrmngr.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort } })

        return this.usrmngrData
    }

    return {
        doctorData, getDoctor,
        usrmngrData, getUsrmngr
    }
})