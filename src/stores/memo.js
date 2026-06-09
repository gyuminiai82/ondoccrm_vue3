import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { mande } from 'mande'
import { commonStore } from '@/stores/common'
import { useCookies } from 'vue3-cookies'

const { cookies } = useCookies()

const storeCommon = commonStore()

let localApi = mande('')
if (import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)
const memoListCount = ref((cookies.get('ondoccrm.memoListCount')) ? cookies.get('ondoccrm.memoListCount') : '10')

function setMemoListCount(value) {
    cookies.set('ondoccrm.memoListCount', value, '3y')

    memoListCount.value = value
}

export const memoStore = defineStore('memo', () => {
    const memoData = ref(null)
    const memoList = ref(null)
    async function getMemoList(obj) {
        this.memoData = await localApi.get('/crmMemoList', {
            signal: createTimeoutSignal(5000),
            query: { ...obj },
            headers: { 'token': storeCommon.token }
        });
        this.memoList = this.memoData.data

        return this.memoData
    }

    const memoDayList = ref(null)
    async function getMemoDayList(date) {
        return await localApi.get('/crmMemoDayList', {
            signal: createTimeoutSignal(5000),
            query: { memo_date: date, notice_yn: 'N', del_yn: 'N' },
            headers: { 'token': storeCommon.token }
        });
    }

    const memoMonthList = ref(null)
    async function getMemoMonthList(date) {
        return await localApi.get('/crmMemoMonthList', {
            signal: createTimeoutSignal(3000),
            query: { memo_date: date.substring(0, 6), notice_yn: 'Y', del_yn: 'N' },
            headers: { 'token': storeCommon.token }
        });
    }

    async function insertMemo(obj) {
        let formData = new FormData();
        formData.append("notice_yn", obj.notice_yn)
        formData.append("memo_date", obj.memo_date)
        formData.append("memo", obj.memo)
        formData.append("memo_image", obj.memo_image)
        formData.append("write_id", storeCommon.memberId)
        formData.append("write_name", storeCommon.memberName)

        return await localApi.post('/crmMemo', formData, { headers: { 'token': storeCommon.token } })
    }

    async function deleteMemo(obj) {
        return await localApi.delete('/crmMemo', {
            query: {
                memo_idx: obj.memo_idx,
                del_id: storeCommon.memberId
            },  // DELETE에서 body를 보내려면 data 속성 사용
            headers: {
                'token': storeCommon.token
            }
        });
    }

    // timeout 함수 생성
    function createTimeoutSignal(timeout) {
        const controller = new AbortController()
        setTimeout(() => controller.abort(), timeout)
        return controller.signal
    }

    return {
        memoDayList, getMemoDayList, memoMonthList, getMemoMonthList, insertMemo, deleteMemo,
        memoData, memoList, memoListCount, setMemoListCount, getMemoList
    }
})