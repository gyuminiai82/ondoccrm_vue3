import { ref, computed } from 'vue'
import { defineStore } from 'pinia' 
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const installStore = defineStore('install', () => {

    async function procInstall() {
        return await localApi.get('/crmInstall', { 
            query: { },
            headers: {'token': storeCommon.token}
        });
    }

    return { procInstall }
})