<script setup>
import * as bootstrap from 'bootstrap/dist/js/bootstrap.bundle'
import { ref, onMounted, inject } from 'vue'
import { useRoute } from 'vue-router'
import { calendarStore } from '@/stores/calendar'
import { calendarNavbarStore } from '@/stores/calendarNavbar'
import { commonStore } from '@/stores/common'
import { medroomStore } from '@/stores/medroom'
import { reserveStore } from '@/stores/reserve'
import GridCalendar from '@/components/calendar/GridCalendar.vue'
import ColumnCalendar from '@/components/calendar/ColumnCalendar.vue'
import CalendarDay from '@/components/treatementReserve/CalendarDay.vue'
import CalendarWeek from '@/components/treatementReserve/CalendarWeek.vue'
import CalendarMonth from '@/components/treatementReserve/CalendarMonth.vue'

import Medroom from '@/components/treatementReserve/Medroom.vue'
import MedroomAll from '@/components/treatementReserve/MedroomAll.vue'
import Loading from '@/components/common/Loading.vue'
import ModalAlert from '@/components/common/ModalAlert.vue'
import IconArrowLeft from '@/components/icons/IconArrowLeft.vue'
import IconArrowRight from '@/components/icons/IconArrowRight.vue'
//import PopupPatientDetail from '@/components/PopupPatientDetail.vue'
//import PopupPatientSearch from '@/components/PopupPatientSearch.vue'

const util = inject('util')
const stringUtil = inject('stringUtil')
const route = useRoute()

const storeCommon = commonStore()
const storeMedroom = medroomStore()
const storeReserve = reserveStore()

const CalType = ref(storeCommon.calType)
const refCalDay = ref()
const refCalWeek = ref()
const refCalMonth = ref()
const calDisplay = ref()
const refMedroom = ref()
const refGridCalendar = ref()
const refColumnCalendar = ref()
const patient = ref({})
const loading = ref(false)
let modalAlert = null

const alertMessage = ref('')
const selectedPatient = ref(null)

onMounted(() => {
    storeCommon.setPath(route.path.split('/')[1])
    
    //병원 등록된 진료실 가져오기
    if(!storeMedroom.medroomData) storeMedroom.getMedroom()
    if(!storeReserve.reserveGubunData) storeReserve.getReserveGubun()

    if(storeCommon.calType == 'day') {refCalDay.value.init()}
    else if(storeCommon.calType == 'week') {refCalWeek.value.init()}
    else if(storeCommon.calType == 'month') {refCalMonth.value.init()}


    modalAlert = new bootstrap.Modal(document.getElementById('modalAlert'), {
        keyboard: false
    })
})

const fnPeriodChange = () => {
    console.log('TreatementReservePage fnPeriodChange')

    CalType.value = storeCommon.calType

    setTimeout(() => {
        if(storeCommon.calType == 'day') {refCalDay.value.init()}
        else if(storeCommon.calType == 'week') {refCalWeek.value.init()}
        else if(storeCommon.calType == 'month') {refCalMonth.value.init()}
    }, 1)
}

const fnShowModalMessage = (value) => {
    alertMessage.value = value
    modalAlert.show()
}

const fnSetLoading = (val) => {
    console.log('fnSetLoading', val)
    loading.value = val
}

const btnFlagCalendar = () => {
    storeCommon.setFlagCalendar((Boolean(storeCommon.flagCalendar) ? false : true))
}

const fnCalendarInit = () => {
    //달력 컨트롤 조작으로 인한 이벤트 발생

    console.log('fnCalendarInit')

    refGridCalendar.value.init()
    if(storeCommon.flagCalendarColumn) refColumnCalendar.value.init()

    if(storeCommon.calType == 'day') {refCalDay.value.init()}
    else if(storeCommon.calType == 'week') {refCalWeek.value.init()}
    else if(storeCommon.calType == 'month') {refCalMonth.value.init()}
}
</script>

<template>
<div class="treatement-reservation-wrap">
    <div v-if="true" class="sidebar" v-bind:class="storeCommon.flagCalendar ? 'open': ''">
        <div class="btn-wrap" v-on:click="btnFlagCalendar">
            <IconArrowLeft v-if="storeCommon.flagCalendar" />
            <IconArrowRight v-if="!storeCommon.flagCalendar" />
        </div>
        
        <GridCalendar ref="refGridCalendar" @calendarInit="fnCalendarInit"/>
    </div>
    <div class="content-wrap">
        <ColumnCalendar v-if="storeCommon.flagCalendarColumn" ref="refColumnCalendar" @calendarInit="fnCalendarInit"/>

        <div class="content">
            <CalendarDay v-if="CalType == 'day'" ref="refCalDay" @setLoading="fnSetLoading" @periodChange="fnPeriodChange"/>
            <CalendarWeek v-if="CalType == 'week'" ref="refCalWeek" @setLoading="fnSetLoading" @periodChange="fnPeriodChange"/>
            <CalendarMonth v-if="CalType == 'month'" ref="refCalMonth" @setLoading="fnSetLoading" @periodChange="fnPeriodChange"/>

            <Loading v-if="loading" />
        </div>
    </div>

    <ModalAlert dynamicId="modalAlert" :msg="alertMessage"/>
</div>
</template>

<style scoped>
.treatement-reservation-wrap {
    display: flex;

    .sidebar {
        z-index: 999999;
        position: relative;
        width: 0;
        
        height: calc(100vh - 40px);
        border-right: 1px solid #ccc;

        &.open {
            min-width: 330px;
            width: 330px;
        }

        .btn-wrap {
            position: absolute;

            width: 20px;
            top: 10px;
            right: -20px;

            display: flex;
            height: 30px;

            justify-content: center;
            align-items: center;

            border-radius: 0 5px 5px 0;

            background-color: #009fe3;

            cursor: pointer;
        }
    }

    .content-wrap {
        flex: 1 1 0;

        .content {
            position: relative;

            padding: 5px;

            .calendar-display {
                text-align: center;
                font-size: 20px;
                border-bottom: 1px solid #efefef;
            }
        }
    }
}



</style>