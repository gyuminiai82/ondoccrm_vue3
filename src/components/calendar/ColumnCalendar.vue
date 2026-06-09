<script setup>
import { ref, onMounted, onUpdated, inject } from 'vue'
import DrawCalendarColumn from './DrawCalendarColumn.vue'
import CalendarControl from './CalendarControl.vue'

const refCalendarColumn = ref()

const fnCalendarInit = () => {
    emit('calendarInit', {})
}

const fnCalendarOnlyInit = () => {
    console.log('fnCalendarOnlyInit')
    emit('calendarOnlyInit', {})
}

const init = () => {
    refCalendarColumn.value.init()
}

const emit = defineEmits(['calendarInit', 'calendarOnlyInit'])
defineExpose( {init} )
</script>

<template>
    <div class="column-calendar-wrap">
        <div class="null"></div>
        <div class="calendar-column">
            <DrawCalendarColumn ref="refCalendarColumn" @calendarInit="fnCalendarInit"/>
        </div>
        <div class="calendar-controll">
            <CalendarControl @calendarInit="fnCalendarInit" @calendarOnlyInit="fnCalendarOnlyInit" />
        </div>
    </div>
</template>

<style>
.column-calendar-wrap {
    display: flex;

    .null {flex: 1 1 0; max-width: 20px;}

    .calendar-column {
        flex: 1 1 0;
    }
    
    .calendar-controll {
        flex: none;
        width: 240px;
    }
}
</style>