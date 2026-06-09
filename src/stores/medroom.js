import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

//사용안하는 페이지
const api = mande('https://on-doc.kr/ondoccrm_api')

export const medroomStore = defineStore('medroom', () => {
    const medroomData = ref(null)
    async function getMedroom() {
        this.medroomData = await api.get('/medroom.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort } })

        return this.medroomData
    }

    return { medroomData, getMedroom }
})