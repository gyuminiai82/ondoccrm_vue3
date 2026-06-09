import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

//페이지 사용안함
const api = mande('https://on-doc.kr/ondoccrm_api')

export const receiptStore = defineStore('receipt', () => {
    const receiptData = ref(null)
    async function getReceipt(date) {
        this.receiptData = await api.get('/receipt.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort, date: date } })

        return this.receiptData
    }

    return { receiptData, getReceipt }
})