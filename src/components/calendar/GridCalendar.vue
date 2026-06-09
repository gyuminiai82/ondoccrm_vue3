<script setup>
import { ref, onMounted, onUpdated, inject } from 'vue'
import { calendarStore } from '@/stores/calendar'
import { calendarNavbarStore } from '@/stores/calendarNavbar'
import { commonStore } from '@/stores/common'
import DrawCalendar from '@/components/calendar/DrawCalendar.vue'
import CalendarControl from './CalendarControl.vue'

import dayjs from "dayjs"

const util = inject('util')

const refCalendar = ref()

const fnCalendarInit = () => {
    emit('calendarInit', {})
}

const fnCalendarOnlyInit = () => {
    emit('calendarOnlyInit', {})
}

const init = () => {
    refCalendar.value.init()
}

const emit = defineEmits(['calendarInit', 'calendarOnlyInit'])
defineExpose( {init} )
</script>

<template>
    <div class="grid-calendar-wrap">
        <CalendarControl @calendarInit="fnCalendarInit" @calendarOnlyInit="fnCalendarOnlyInit" />
        <DrawCalendar ref="refCalendar" @calendarInit="fnCalendarInit" />
    </div>
</template>

<style>
.grid-calendar-wrap {
    overflow: hidden;
    width: 300px;

    .control-day {
        display: flex;
        justify-content: center;
        align-items: center;

        .btn_small {
            cursor: pointer;
        }
    }
}
</style>