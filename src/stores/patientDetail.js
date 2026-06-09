import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { mande } from 'mande'
import { useCookies } from 'vue3-cookies'
import { commonStore } from '@/stores/common'

const { cookies } = useCookies()
const storeCommon = commonStore()

//페이지 사용안함
const api = mande('https://on-doc.kr/ondoccrm_api')

export const patientDetailStore = defineStore('patientDetail', () => {
    const reserveData = ref(null)
    const reserveList = ref(null)
    async function getReserveList(obj) {
        this.reserveData = await api.get('/patientDetailReserveList.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort, ...obj } })
        this.reserveList = this.reserveData.data

        return this.reserveData
    }

    const outData = ref(null)
    const outList = ref(null)
    async function getOutList(obj) {
        this.outData = await api.get('/patientDetailOutList.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort, ...obj } })
        this.outList = this.outData.data

        return this.outData
    }

    const ipwonCategoryList = ref(null)
    async function getIpwonCategoryList(obj) {
        return this.ipwonCategoryList = await api.get('/patientDetailIpwonCategoryList.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort, ...obj } })
    }

    const ipwonData = ref(null)
    const ipwonList = ref(null)
    async function getIpwonList(obj) {
        this.ipwonData = await api.get('/patientDetailIpwonList.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort, ...obj } })
        this.ipwonList = this.ipwonData.data

        return this.ipwonData
    }

    return { reserveData, reserveList, getReserveList, outData, outList, ipwonCategoryList, ipwonData, ipwonList, getOutList, getIpwonCategoryList, getIpwonList }
})