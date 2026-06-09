import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const patientJonginfoStore = defineStore('patientJonginfo', () => {
    const patientJonginfoData = ref(null)
    async function getPatientJonginfo() {
        this.patientJonginfoData = await api.get('/crmPatientJonginfo', { query: { del_yn: 'N' }, headers: { 'token': storeCommon.token } })

        return this.patientJonginfoData
    }

    return { patientJonginfoData, getPatientJonginfo }
})