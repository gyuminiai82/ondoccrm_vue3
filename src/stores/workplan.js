import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

//사용 안하는 페이지
const api = mande('https://on-doc.kr/ondoccrm_api')

export const workplanStore = defineStore('workplan', () => {
    async function getWorkplan(medroomCode, reserveDate) {
        return api.get('/workplan.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort, code: medroomCode, reserveDate: reserveDate } })
    }

    return { getWorkplan }
})