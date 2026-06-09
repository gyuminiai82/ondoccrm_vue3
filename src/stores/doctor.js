import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';

const storeCommon = commonStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

export const doctorStore = defineStore('doctor', () => {
    const doctorList = ref([])
    async function getList() {
        this.doctorList = await localApi.get('/crmDoctor', { 
            query: {},
            headers: {'token': storeCommon.token}
        });

        return this.doctorList
    }

    async function insert(obj) {
        let formData = new FormData();
        formData.append('bdt_license', obj.bdt_license);
        formData.append('bdt_hosnum', obj.bdt_hosnum);
        formData.append('bdt_hosname', obj.bdt_hosname);
        formData.append('bdt_docjumin', obj.bdt_docjumin);
        formData.append('bdt_docname', obj.bdt_docname);
        formData.append('bdt_kwa', obj.bdt_kwa);
        formData.append('bdt_kwaname', obj.bdt_kwaname);
        formData.append('bdt_tel', obj.bdt_tel);
        formData.append('bdt_addr', obj.bdt_addr);
        formData.append('bdt_drno', obj.bdt_drno);
        formData.append('bdt_mngrno', storeCommon.memberId);
        formData.append('bdt_docename', obj.bdt_docename);

        return await localApi.post('/crmDoctor', formData, {headers: {'token': storeCommon.token}});
    }

    async function update(obj) {
        let formData = new FormData();
        formData.append('bdt_license', obj.bdt_license);
        formData.append('bdt_hosnum', obj.bdt_hosnum);
        formData.append('bdt_hosname', obj.bdt_hosname);
        formData.append('bdt_docjumin', obj.bdt_docjumin);
        formData.append('bdt_docname', obj.bdt_docname);
        formData.append('bdt_kwa', obj.bdt_kwa);
        formData.append('bdt_kwaname', obj.bdt_kwaname);
        formData.append('bdt_tel', obj.bdt_tel);
        formData.append('bdt_addr', obj.bdt_addr);
        formData.append('bdt_drno', obj.bdt_drno);
        formData.append('bdt_docename', obj.bdt_docename);

        return await localApi.put('/crmDoctor', formData, {headers: {'token': storeCommon.token}});
    }

    async function del(obj) {
		return await localApi.delete('/crmDoctor', {
			query: {
				bdt_license: obj.bdt_license
			},
			headers: {
				'token': storeCommon.token
			}
		});
	}

    return {
        doctorList,
        getList,
        insert,
        update,
        del,
    };
});
