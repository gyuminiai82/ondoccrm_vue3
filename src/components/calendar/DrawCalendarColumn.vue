<script setup>
import { onMounted, onUpdated, inject, ref } from 'vue';
import { calendarStore } from '@/stores/calendar'
import { calendarNavbarStore } from '@/stores/calendarNavbar'
import { commonStore } from '@/stores/common'
import { apiHolidayStore } from '@/stores/apiHoliday';
import dayjs from "dayjs"

const storeCalendar = calendarStore()
const storeCalendarNav = calendarNavbarStore()
const storeCommon = commonStore()
const storeHoliday = apiHolidayStore();

const today = dayjs().locale('ko')
const calendarLastDay = ref([])
const nowDay = dayjs().format('DD')

onMounted(() => {
    init()
})

onUpdated(() => {
})

const fnDayClick = (e) => {
    storeCalendarNav.now = dayjs((e.currentTarget).querySelector('input').value).locale('ko')
    storeCalendar.now = storeCalendarNav.now

    emit('calendarInit', {})
    //fnCalDisplay()
     if(document.querySelectorAll('.calendar-column-wrap .holiday').length) document.querySelectorAll('.calendar-column-wrap .holiday').forEach(ele => {
        ele.classList.remove('holiday')
    })

    //setTimeout를 안하면 holiday클래스가 적용안됨
    setTimeout(() => {
        storeHoliday.arrHoliday.item.forEach((obj) => {
            document.querySelector('.top_nav_'+obj.locdate).parentElement.classList.add('holiday')
        })
    }, 1)
}

const drawCalendar = (arrHoliday=[]) => {
    if(document.querySelectorAll('.calendar-column-wrap .holiday').length) 
    document.querySelectorAll('.calendar-column-wrap .holiday').forEach(ele => {
        ele.classList.remove('holiday')
    })

    let tempArrDay = []
    for(let i = 1; i<=storeCalendarNav.now.daysInMonth(); i++) {
        tempArrDay.push({day: i, today: i == parseInt(storeCalendarNav.now.format('DD'))})
    }
    calendarLastDay.value = tempArrDay

    arrHoliday.forEach((obj) => {
        document.querySelector('.top_nav_'+obj.locdate).parentElement.classList.add('holiday')
    })
}

const init = () => {
    if(storeHoliday.arrHoliday === null) {
        setTimeout(init, 50)
    } else {
        try {
            drawCalendar(storeHoliday.arrHoliday.item)
        } catch (error) {
            console.log(error)
            drawCalendar()
        }
    }
}

const emit = defineEmits(['calendarInit'])
defineExpose( {init} )
</script>

<template>
    <div class="calendar-column-wrap">
        <div class="day" v-for="(day, index) in calendarLastDay" 
            :class="{today: String(day.day).padStart(2, '0') == nowDay && storeCalendarNav.now.format('YYYYMM') == dayjs().format('YYYYMM'), 
            selected: String(day.day).padStart(2, '0') == storeCalendar.now.format('DD') && storeCalendar.now.format('YYYYMM') == storeCalendarNav.now.format('YYYYMM'),
            saturday: dayjs(storeCalendarNav.now.format('YYYYMM') + String(day.day).padStart(2, '0')).format('ddd') == 'Sat',
            sunday: dayjs(storeCalendarNav.now.format('YYYYMM') + String(day.day).padStart(2, '0')).format('ddd') == 'Sun'}" 
            v-on:click="fnDayClick">
            {{ day.day }}
            <input type="hidden" :value="storeCalendarNav.now.format('YYYYMM') + String(day.day).padStart(2, '0')" :class="'top_nav_'+storeCalendarNav.now.format('YYYYMM') + String(day.day).padStart(2, '0')">
        </div>
    </div>
</template>

<style>
.calendar-column-wrap {
    display: flex;
    margin: 1px 0;
    height: 38px;
    line-height: 40px;
    border-top: 1px solid #999;
    border-bottom: 1px solid #999;
    .day {
        display: flex;
        flex: 1 1 0;
        cursor: pointer;
        align-items: center;
        justify-content: center;

        &.sunday {
            background-image: linear-gradient(-45deg, #fbf1f1 0%,#ffeded 84%);
            color: #FF2424;
        }
        &.holiday {
            background-image: linear-gradient(-45deg, #fbf1f1 0%,#ffeded 84%);
            color: #FF2424;
        }
        &.saturday {
            background-image: linear-gradient(-45deg, #e5f7fe 0%,#eff9fd 84%);
            background-color: #9bc4ff;
            color: #368AFF;
        }
    }

    .today {
        background-image: none !important;
        background-color: #666 !important;
        color: #fff !important;
    }

    .selected {
        background-image: linear-gradient(-45deg, #7fd9ff 0%,#009fe3 84%) !important;
        color: #fff!important;
    }
}
</style>