<script setup>
import { ref, onMounted, onUpdated, inject } from 'vue'
import { calendarStore } from '@/stores/calendar'
import { calendarNavbarStore } from '@/stores/calendarNavbar'
import { commonStore } from '@/stores/common'

import dayjs from "dayjs"

const util = inject('util')

const storeCalendar = calendarStore()
const storeCalendarNavbar = calendarNavbarStore()

const fnCalMonthPrev = () => {
    storeCalendarNavbar.calMonthPrev()

    emit('calendarOnlyInit', {})
}
const fnCalMonthNext = () => {
    storeCalendarNavbar.calMonthNext()

    emit('calendarOnlyInit', {})
}

const fnCalToday = () => {
    storeCalendar.resetCalendar()
    storeCalendarNavbar.resetCalendar()

    emit('calendarInit', {})
}

const fnCalWeekLater = () => {
    storeCalendar.calWeekNext()

    storeCalendarNavbar.now = storeCalendar.now
    //달 변경시 달력 새로 그리기
    storeCalendarNavbar.setCalendarInfo()

    emit('calendarInit', {})
}

const fnCalMonthLater = () => {
    storeCalendar.calMonthNext()

    storeCalendarNavbar.now = storeCalendar.now
    //달 변경시 달력 새로 그리기
    storeCalendarNavbar.setCalendarInfo()

    emit('calendarInit', {})
}

const emit = defineEmits(['calendarInit', 'calendarOnlyInit'])
</script>

<template>
<div class="calendar-control-wrap">
    <div class="arrow-control">
        <span class="btn_small cursor" v-on:click="fnCalMonthPrev">
            <svg focusable="false" width="24" height="24" viewBox="0 0 24 24">
                <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12l4.58-4.59z"></path>
            </svg>
        </span>
        
        <span class="today">{{ storeCalendarNavbar.now.format('YYYY.MM') }} </span>

        <span class="btn_small cursor" v-on:click="fnCalMonthNext">
            <svg focusable="false" width="24" height="24" viewBox="0 0 24 24">
                <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6-6-6z"></path>
            </svg>
        </span>
    </div>

    <div class="etc-control">
        <button v-on:click="fnCalToday">오늘</button>
        <button v-on:click="fnCalWeekLater">1주후</button>
        <button v-on:click="fnCalMonthLater">1달후</button>
    </div>
</div>
</template>

<style scoped>
.calendar-control-wrap {
    display: flex;
    height: 40px;

    .arrow-control {
        flex: none;
        display: flex;
        align-items: center;
    }

    .etc-control {
        flex: 1 1 0;
        display: flex;
        align-items: center;
        justify-content: end;

        button {
            margin-right: 5px;
            padding: 0 2px;
            border: 1px solid #000;
            border-radius: 3px;
            color: #fff;
            background-color: #028fcb;
        }
    }
}
</style>