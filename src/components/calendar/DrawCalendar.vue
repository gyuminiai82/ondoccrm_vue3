<script setup>
import { onMounted, onUpdated, inject } from 'vue';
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

let page = window.location.pathname.split('/')[window.location.pathname.split('/').length-1]

onMounted(() => {
    init()
})

onUpdated(() => {
})

const drawCalendar = (arrHoliday=[]) => {
    //달이 바뀌면 지워져야 하므로 삭제
    if(document.querySelector('table .today-nav')) document.querySelector('table .today-nav').classList.remove('today-nav')
    if(document.querySelectorAll('table .holiday').length) document.querySelectorAll('table .holiday').forEach(ele => {
        ele.classList.remove('holiday')
    })

    let calTotalNum = document.querySelectorAll('.nav_month_day').length

    //이전달 채우기
    for(let i = storeCalendarNav.firstDayPos - 1; i>=0; i--) {
        let prevDayPosition = (storeCalendarNav.firstDayPos-1) - i
	    let prevDay = storeCalendarNav.prevCalLastDayNum - i
        
        let date = storeCalendarNav.now.subtract(1, 'month').format('YYYYMM')+(String(prevDay).padStart(2, '0'))
        let ele = document.querySelectorAll('.nav_month_day')[prevDayPosition]

        ele.innerHTML = '<input type="hidden" name="nav_date" value="'+date+'" class="nav_date_'+date+'"><span style="opacity: 0.5;">'+prevDay+'</span>'
    }

    let nextDay = 1;
    for(let i=storeCalendarNav.firstDayPos; i<storeCalendarNav.daysInMonth+storeCalendarNav.firstDayPos; i++) {

        let date = storeCalendarNav.now.format('YYYYMM')+(String(nextDay).padStart(2, '0'))
        let ele = document.querySelectorAll('.nav_month_day')[i]

        ele.innerHTML = '<input type="hidden" name="nav_date" value="'+date+'" class="nav_date_'+date+'">'+nextDay++
    }

    //다음달 채우기
    nextDay = 1
    for(let i=storeCalendarNav.firstDayPos + storeCalendarNav.daysInMonth; i<calTotalNum; i++) {

        let date = storeCalendarNav.now.add(1, 'month').format('YYYYMM')+(String(nextDay).padStart(2, '0'))
        let ele = document.querySelectorAll('.nav_month_day')[i]

        ele.innerHTML = '<input type="hidden" name="nav_date" value="'+date+'" class="nav_date_'+date+'"><span style="opacity: 0.5;">'+(nextDay++)+'</span>'
    }

    if(storeCalendarNav.now.format('YYYY.MM') === today.format('YYYY.MM')) {
        document.querySelector('.nav_date_'+today.format('YYYYMMDD')).parentElement.classList.add('today-nav')
    }

    if(document.querySelector('table .selected-nav')) document.querySelector('table .selected-nav').classList.remove('selected-nav')
    
    //현재 지정된 날짜 네비달력에 표시
    if(document.querySelector('.nav_date_'+storeCalendar.now.format('YYYYMMDD')))
            document.querySelector('.nav_date_'+storeCalendar.now.format('YYYYMMDD')).parentElement.classList.add('selected-nav')

    // else if(storeCommon.calType == 'week') {
    //     if(document.querySelector('.nav_date_'+storeCalendar.now.format('YYYYMMDD')))
    //         document.querySelector('.nav_date_'+storeCalendar.now.format('YYYYMMDD')).parentElement.parentElement.classList.add('selected-nav')
    // }
    // else if(storeCommon.calType == 'month') {
    //     if(storeCalendar.now.format('YYYYMM') == storeCalendarNav.now.format('YYYYMM')) document.querySelector('.sidebar table tbody').classList.add('selected-nav')
    // }

    arrHoliday.forEach((obj) => {
        document.querySelector('.nav_date_'+obj.locdate).parentElement.classList.add('holiday')
    })
}

const init = () => {
    //같은 달을 계속 호출할 필요 없음
    if(storeHoliday.nowHoliday !== storeCalendarNav.now.format('YYYYMM')) {
        //데이터센터 화재 이후로 오류나기 시작해서 일단 주석 처리
        // storeHoliday.arrHoliday = null
        // storeHoliday.getHoliday(storeCalendarNav.now.format('YYYY'), storeCalendarNav.now.format('MM'))
        // .then(() => {
        //     drawCalendar(storeHoliday.arrHoliday.item)
        // })
        // .catch((error) => {
        //     //api 죽었을 때 정상적으로 움직이도록 함
        //     storeHoliday.arrHoliday = {}
        //     storeHoliday.arrHoliday.item = []
        //     drawCalendar(storeHoliday.arrHoliday.item)
        // })
        storeHoliday.arrHoliday = {}
        storeHoliday.arrHoliday.item = []
        drawCalendar(storeHoliday.arrHoliday.item)
    } else {
        //달력 날짜 넣기
        drawCalendar(storeHoliday.arrHoliday.item)
    }
}

const fnDayClick = (e) => {
    if(document.querySelector('table .selected-nav')) document.querySelector('table .selected-nav').classList.remove('selected-nav')

    if(storeCommon.calType == 'day' || page == 'counsel') {
        e.currentTarget.classList.add('selected-nav')
    }
    else if(storeCommon.calType == 'week') {
        e.currentTarget.parentElement.classList.add('selected-nav')
    }
    else if(storeCommon.calType == 'month') {
        
    }

    storeCalendarNav.now = dayjs((e.currentTarget).querySelector('input[name=nav_date]').value).locale('ko')
    storeCalendar.now = storeCalendarNav.now

    emit('calendarInit', {})
}

const emit = defineEmits(['calendarInit'])
defineExpose( {init} )
</script>

<template>
    <div class="calendar-wrap">
        <table>
            <thead>
                <tr>
                    <th>일</th>
                    <th>월</th>
                    <th>화</th>
                    <th>수</th>
                    <th>목</th>
                    <th>금</th>
                    <th>토</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="n in 6" :key="n">
                    <td class="nav_month_day sunday" v-on:click="fnDayClick"></td>
                    <td class="nav_month_day" v-on:click="fnDayClick"></td>
                    <td class="nav_month_day" v-on:click="fnDayClick"></td>
                    <td class="nav_month_day" v-on:click="fnDayClick"></td>
                    <td class="nav_month_day" v-on:click="fnDayClick"></td>
                    <td class="nav_month_day" v-on:click="fnDayClick"></td>
                    <td class="nav_month_day saturday" v-on:click="fnDayClick"></td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<style scoped>
.calendar-wrap {
    margin: 0 5px;
    border: 1px solid #999;
    table {
        width: 100%;
        thead {
            tr {
                th {
                    line-height:26px;
                    font-size: 14px;
                    text-align: center;
                }
            }
        }
        tbody {
            &.selected-nav {
                background-color: #efefef;
            }
            
            tr {
                &.selected-nav {
                    background-color: #efefef;
                }
                
                td {
                    line-height:26px;
                    font-size: 14px;
                    text-align: center;
                    cursor: pointer;

                    &.today-nav {
                        background-image: linear-gradient(-45deg, #bebebe 0%,#747474 84%);
                        color: #fff;
                    }

                    &.selected-nav {
                        background-image: linear-gradient(-45deg, #7fd9ff 0%,#009fe3 84%);
                        color: #fff !important;
                    }

                    &.sunday {
                        color: #FF2424;
                    }
                    &.holiday {
                        color: #FF2424;
                    }
                    &.saturday {
                        color: #368AFF;
                    }
                }
            }
        }
    }
}
</style>