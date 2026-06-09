import { ref } from 'vue'
import { defineStore } from 'pinia'
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const loginStore = defineStore('login', () => {
    async function getHospital(hosnum) {
        return localApi.get('/crmHosinfo', { 
            query: { hosnum: hosnum },
            headers: { 'token': storeCommon.token }
        });
    }

    async function getLogin(id, pass) {
        return localApi.get('/crmLogin', { 
            query: { xur_id: id, xur_pass: pass },
            headers: { 'token': storeCommon.token }
         })
    }

    return { getHospital, getLogin }
})