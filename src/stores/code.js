import { ref, computed } from 'vue'
import { defineStore } from 'pinia' 
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

//사용안하는 페이지로 판단됨
const api = mande('https://on-doc.kr/ondoccrm_api')

export const codeStore = defineStore('code', () => {

    const fieldkindData = ref(null)
    async function getFieldkind() {
        this.fieldkindData = await api.get('/fieldkind.php', { query: { hospital: storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort}})

        return this.fieldkindData
    }

    const fieldkindAllData = ref(null)
    async function getFieldkindAll() {
        this.fieldkindAllData = await api.get('/fieldkindAll.php', { query: { hospital: storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort}})

        return this.fieldkindAllData
    }

    const fieldData = ref(null)
    async function getField(val) {
        this.fieldData = await api.get('/field.php', { query: { hospital: storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort, code: val}})

        return this.fieldData
    }

    const partData = ref(null)
    async function getPart() {
        this.partData = await api.get('/part.php', { query: { hospital: storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort}})

        return this.partData
    }

    const partAllData = ref(null)
    async function getPartAll() {
        this.partAllData = await api.get('/partAll.php', { query: { hospital: storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort}})

        return this.partAllData
    }

    const opcodeData = ref(null)
    async function getOpcode() {
        this.opcodeData = await api.get('/opcode.php', { query: { hospital: storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort}})

        return this.opcodeData
    }

    const opcodeAllData = ref(null)
    async function getOpcodeAll() {
        this.opcodeAllData = await api.get('/opcodeAll.php', { query: { hospital: storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort}})

        return this.opcodeAllData
    }

    async function insertFieldkind(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("code", obj.code)
        formData.append("name", obj.name)
        formData.append("use", obj.use)

        return await api.post('/fieldkindInsert.php',  formData)
    }

    async function updateFieldkind(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("code", obj.code)
        formData.append("name", obj.name)
        formData.append("use", obj.use)

        return await api.post('/fieldkindUpdate.php',  formData)
    }

    async function updateSortFieldkind(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("code", obj.code)
        formData.append("seq", obj.seq)

        return await api.post('/fieldkindUpdateSort.php',  formData)
    }

    async function updateSortFieldkindLast(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("code", obj.code)

        return await api.post('/fieldkindUpdateSortLast.php',  formData)
    }

    async function deleteFieldkind(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("code", obj.code)

        return await api.post('/fieldkindDelete.php',  formData)
    }

    async function insertPart(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("code", obj.code)
        formData.append("name", obj.name)
        formData.append("use", obj.use)

        return await api.post('/partInsert.php',  formData)
    }

    async function updatePart(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("code", obj.code)
        formData.append("name", obj.name)
        formData.append("use", obj.use)

        return await api.post('/partUpdate.php',  formData)
    }

    async function updateSortPart(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("code", obj.code)
        formData.append("seq", obj.seq)

        return await api.post('/partUpdateSort.php',  formData)
    }

    async function updateSortPartLast(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("code", obj.code)

        return await api.post('/partUpdateSortLast.php',  formData)
    }

    async function deletePart(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("code", obj.code)

        return await api.post('/partDelete.php',  formData)
    }

    async function insertOpcode(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("code", obj.code)
        formData.append("name", obj.name)
        formData.append("use", obj.use)

        return await api.post('/opcodeInsert.php',  formData)
    }

    async function updateOpcode(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("code", obj.code)
        formData.append("name", obj.name)
        formData.append("use", obj.use)

        return await api.post('/opcodeUpdate.php',  formData)
    }

    async function updateSortOpcode(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("code", obj.code)
        formData.append("seq", obj.seq)

        return await api.post('/opcodeUpdateSort.php',  formData)
    }

    async function updateSortOpcodeLast(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("code", obj.code)

        return await api.post('/opcodeUpdateSortLast.php',  formData)
    }

    async function deleteOpcode(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort)
        formData.append("code", obj.code)

        return await api.post('/opcodeDelete.php',  formData)
    }

    return {
        fieldkindData, getFieldkind,
        fieldkindAllData, getFieldkindAll,
        insertFieldkind,
        updateFieldkind,
        updateSortFieldkind,
        updateSortFieldkindLast,
        deleteFieldkind,

        fieldData, getField,

        partData, getPart,
        partAllData, getPartAll,
        insertPart,
        updatePart,
        updateSortPart,
        updateSortPartLast,
        deletePart,

        opcodeData, getOpcode,
        opcodeAllData, getOpcodeAll,
        insertOpcode,
        updateOpcode,
        updateSortOpcode,
        updateSortOpcodeLast,
        deleteOpcode,
     }
})