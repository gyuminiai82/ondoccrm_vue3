import { ref, computed } from 'vue'
import { defineStore } from 'pinia' 
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

const api = mande('https://www.juso.go.kr/addrlink')

export const addressStore = defineStore('address', () => {
    const addressList = ref([])
    async function getAddress(obj) {
        let formData = new FormData();
        formData.append("currentPage", 1)
        formData.append("countPerPage", 100)
        formData.append("resultType", 'json')
        formData.append("confmKey", 'U01TX0FVVEgyMDE4MDgxMzEwNDEzMTEwODA3MzA=')
        formData.append("keyword", obj.search_word)

        let tempList = await api.post('addrLinkApi.do',  formData)
        this.addressList = tempList.results.juso
        
        return this.addressList
    }

    return { addressList, getAddress }
})