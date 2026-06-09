import { ref, computed } from 'vue'
import { defineStore } from 'pinia' 
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

//사용안하는 페이지로 판단됨
const api = mande('https://on-doc.kr/ondoccrm_api')

export const noticeStore = defineStore('notice', () => {

    const noticeData = ref(null)
    async function getNotice(date) {
        this.noticeData = await api.get('/notice.php', { query: { hospital: storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort, date: date}})
    
        return this.noticeData
    }

    async function postNotice(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("content", obj.content)
        formData.append("name", storeCommon.memberName)
        formData.append("uid", storeCommon.memberId)

        return await api.post('/noticeInsert.php',  formData)
    }

    async function deleteNotice(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("seq", obj.seq)

        return await api.post('/noticeDelete.php',  formData)
    }

    return { noticeData, getNotice, postNotice, deleteNotice }
})