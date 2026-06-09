import { ref, computed } from 'vue'
import { defineStore } from 'pinia' 
import { mande } from 'mande'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()

const api = mande('https://emr.doctalk.co.kr')
const emrAccessKey = 'OfJQp3pF-fzcc-5gZH-aS3m-hALdVqMANfTA'


export const onlineReserveDoctalkStore = defineStore('onlineReserveDoctalk', () => {
    const doctalkToken = ''

    async function getToken() {
        let hosnum = storeCommon.hosnum
        let emrAccountId = 'n'+storeCommon.hosnum
        let emrAccountPw = 'n'+storeCommon.hosnum

        if(storeCommon.hosnum === '12341237') {
            hosnum = '90760021'
            emrAccountId = 'testdasom2'
            emrAccountPw = 'n85322'
        }

        let objDocTalk = {
            "emrAccessKey": emrAccessKey,
            "accountId": emrAccountId,
            "password": emrAccountPw,
            "emrHospitalId": hosnum
        }

        if(this.doctalkToken) {
            let result = await api.get('/apis/v1/accounts/sso/valid?token='+this.doctalkToken)

            if(result.header.code === '0000') return this.doctalkToken
            else {
                this.doctalkToken = ''
            }
        }

        if(!this.doctalkToken) {
            let result = await api.post('/apis/v1/accounts/sso/token', objDocTalk)

            this.doctalkToken = result.body.authToken

            return this.doctalkToken
        }
    }

    async function postMedroom(obj) {
        let hosnum = storeCommon.hosnum
        let emrAccountId = 'n'+storeCommon.hosnum
        let emrAccountPw = 'n'+storeCommon.hosnum

        if(storeCommon.hosnum === '12341237') {
            hosnum = '90760021'
            emrAccountId = 'testdasom2'
            emrAccountPw = 'n85322'
        }

        let objDocTalk = {
            "emrAccessKey": emrAccessKey,
            "examinationRooms": obj
        }

        return await api.post('/apis/v1/emr/hospitals/'+hosnum+'/examination-rooms/sync',  objDocTalk)
    }

    //예약 완료후 닥톡으로 정보 보냄(예약 완료 푸시 발송)
    async function postUpdateBookingInfo(obj) {
        let hosnum = storeCommon.hosnum
        let emrAccountId = 'n'+storeCommon.hosnum
        let emrAccountPw = 'n'+storeCommon.hosnum

        if(storeCommon.hosnum === '12341237') {
            hosnum = '90760021'
            emrAccountId = 'testdasom2'
            emrAccountPw = 'n85322'
        }

        let objDocTalk = {
            "accessKey": emrAccessKey,
            "hospitalId": hosnum,
            "reservationKey": obj.reservationKey,
            "bookingKey": obj.bookingKey,
            "datetime": obj.datetime,
            "state": obj.state,
        }

        let formData = new FormData();
        formData.append("accessKey", emrAccessKey)
        formData.append("hospitalId", hosnum)
        formData.append("reservationKey", obj.reservationKey)
        formData.append("bookingKey", obj.bookingKey)
        formData.append("datetime", obj.datetime)
        formData.append("state", obj.state)

        return await api.post('/apis/emr/v1/update-booking-info',  formData)
    }

    return { doctalkToken, getToken, postMedroom, postUpdateBookingInfo }
})