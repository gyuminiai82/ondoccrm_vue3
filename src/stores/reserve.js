import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

//페이지 사용안함
const api = mande('https://on-doc.kr/ondoccrm_api')

export const reserveStore = defineStore('reserve', () => {
    async function getReserve(medroomCode, reserveDate, reserveDates, reserveMonth) {
        return api.get('/reserve.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort, code: medroomCode, date: reserveDate, dates: reserveDates, month: reserveMonth } })
    }

    const reserveGubunData = ref(null)
    async function getReserveGubun() {
        this.reserveGubunData = await api.get('/reserveGubun.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort } })

        return this.reserveGubunData
    }

    const reserveCancelData = ref(null)
    async function getReserveCancel() {
        this.reserveCancelData = await api.get('/reserveCancel.php', { query: { hospital: storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort } })

        return this.reserveCancelData
    }

    async function putTimeReserve(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort)
        formData.append("seq", obj.seq)
        formData.append("date", obj.date)
        formData.append("time", obj.time)
        formData.append("medroom", obj.medroom)

        return await api.post('/reserveUpdate.php', formData)
    }

    async function putReserve(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort)
        formData.append("seq", obj.seq)
        formData.append("ptno", obj.ptno)
        formData.append("date", obj.date)
        formData.append("time", obj.time)
        formData.append("medroom", obj.medroom)
        formData.append("kwa", obj.kwa)
        formData.append("name", obj.name)
        formData.append("resno", obj.resno)
        formData.append("tel", obj.tel)
        formData.append("hpno", obj.hpno)
        formData.append("memo", obj.memo)
        formData.append("email", obj.email)
        formData.append("gubun", obj.gubun)
        formData.append("yage", obj.yage)
        formData.append("sex", obj.sex)
        formData.append("color", obj.color)
        formData.append("sendchk", obj.sendchk)
        formData.append("hcode", obj.hcode)

        formData.append("upid", storeCommon.memberId)
        formData.append("uphcode", obj.uphcode)
        formData.append("upsendchk", obj.upsendchk)

        return await api.post('/reserveUpdate.php', formData)
    }

    async function postReserve(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort)
        formData.append("seq", obj.seq)
        formData.append("ptno", obj.ptno)
        formData.append("date", obj.date)
        formData.append("time", obj.time)
        formData.append("medroom", obj.medroom)
        formData.append("kwa", obj.kwa)
        formData.append("name", obj.name)
        formData.append("resno", obj.resno)
        formData.append("tel", obj.tel)
        formData.append("hpno", obj.hpno)
        formData.append("memo", obj.memo)
        formData.append("email", obj.email)
        formData.append("gubun", obj.gubun)
        formData.append("yage", obj.yage)
        formData.append("sex", obj.sex)
        formData.append("color", obj.color)
        formData.append("sendchk", obj.sendchk)
        formData.append("hcode", obj.hcode)
        formData.append("id", storeCommon.memberId)

        formData.append("con_seq", obj.con_seq)

        return await api.post('/reserveInsert.php', formData)
    }

    async function deleteReserve(obj) {
        let formData = new FormData();
        formData.append("hospital", storeCommon.hospital.hospitalIp + ":" + storeCommon.hospital.hospitalPort)
        formData.append("seq", obj.seq)

        formData.append("canid", storeCommon.memberId)
        formData.append("reccode", obj.reccode)
        formData.append("canmemo", obj.canmemo)
        formData.append("cansendchk", obj.cansendchk)

        return await api.post('/reserveUpdate.php', formData)
    }

    return { reserveGubunData, reserveCancelData, getReserve, getReserveGubun, getReserveCancel, putTimeReserve, putReserve, postReserve, deleteReserve }
})