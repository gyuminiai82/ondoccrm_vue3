import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

//사용안하는 페이지
const api = mande('https://on-doc.kr/ondoccrm_api')

export const dashStore = defineStore('dash', () => {
    const outDaegiData = ref([])
    async function getOutDaegi(date) {
        this.outDaegiData = await api.get('/dashOutDaegi.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort, date: date } })

        return this.outDaegiData
    }

    const reserveData = ref([])
    async function getReserve(date) {
        this.reserveData = await api.get('/dashReserve.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort, date: date } })

        return this.reserveData
    }

    const sunapData = ref([])
    async function getSunap(date) {
        this.sunapData = await api.get('/dashSunap.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort, date: date } })

        return this.sunapData
    }

    return { outDaegiData, getOutDaegi, reserveData, getReserve, sunapData, getSunap }
})