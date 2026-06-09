import { ref, computed } from 'vue'
import { defineStore } from 'pinia' 
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

//사용안하는 페이지
const api = mande('https://on-doc.kr/ondoccrm_api')

export const apiHolidayStore = defineStore('apiHoliday', () => {
    const arrHoliday = null
    const nowHoliday = null
    async function getHoliday(year, month) {
        const holidayData = await api.get('/getRestDeInfo.php', { query: { solYear: year, solMonth: month}})
        
        this.nowHoliday = String(year) + String(month)
        this.arrHoliday = holidayData.body.items
        if(!this.arrHoliday) this.arrHoliday = []
    }

    return { arrHoliday, nowHoliday, getHoliday }
})