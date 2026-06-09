<script setup>
import * as bootstrap from 'bootstrap/dist/js/bootstrap.bundle';
import { onMounted, onUnmounted, onUpdated, onActivated, inject, ref, watch } from 'vue';
import { calendarStore } from '@/stores/calendar'
import { reserveStore } from '@/stores/reserve'
import { settingStore } from '@/stores/setting'
import { commonStore } from '@/stores/common'
import { medroomStore } from '@/stores/medroom'
import { workplanStore } from '@/stores/workplan'
import TextSpan from '../common/TextSpan.vue'
import Medroom from '@/components/treatementReserve/Medroom.vue'

import dayjs from "dayjs"

const util = inject('util')
const stringUtil = inject('stringUtil')

const storeCommon = commonStore()
const storeMedroom = medroomStore()
const storeCalendar = calendarStore()
const storeSetting = settingStore()
const storeReserve = reserveStore()
const storeWorkplan = workplanStore()

const arrTimeTable = ref()
const arrWeek = ref()

const today = dayjs().locale('ko')
let tempWeeks = []

const init = () => {
    console.log('CalendarWeek init')
    storeCalendar.setCalendarInfo()

    drawGrid()
}

const drawGrid = () => {
    console.log('CalendarWeek drawGrid')

    tempWeeks = []
    //time table
    arrTimeTable.value = util.getTimeSchedule(storeSetting.openTime[storeCalendar.now.locale('en').format('ddd')], 
                                            storeSetting.closeTime[storeCalendar.now.locale('en').format('ddd')], 60)
    let arrTmepWeek = []
    let arrWeekDay = []

    arrWeekDay.push({'date':'일', 'day':'sunday'},
                        {'date':'월', 'day':'monday'},
                        {'date':'화', 'day':'tuesday'},
                        {'date':'수', 'day':'wednesday'},
                        {'date':'목', 'day':'thursday'},
                        {'date':'금', 'day':'friday'},
                        {'date':'토', 'day':'saturday'})

    arrTmepWeek.push({'day_num': Number(storeCalendar.dayWeekFirst.format('DD')), 
                        'date': arrWeekDay[0].date,
                        'idx': 'day_'+storeCalendar.dayWeekFirst.format('YYYYMMDD'),
                        'day': arrWeekDay[0].day})
    tempWeeks.push(storeCalendar.dayWeekFirst.format('YYYYMMDD'))
    for(let i=1; i<=6; i++) {
        storeCalendar.dayWeekFirst = storeCalendar.dayWeekFirst.add(1, 'day')
        tempWeeks.push(storeCalendar.dayWeekFirst.format('YYYYMMDD'))
        arrTmepWeek.push({'day_num': Number(storeCalendar.dayWeekFirst.format('DD')), 
                        'date': arrWeekDay[i].date,
                        'idx': 'day_'+storeCalendar.dayWeekFirst.format('YYYYMMDD'),
                        'day': arrWeekDay[i].day})
    }
    storeCalendar.dayWeekFirst = storeCalendar.dayWeekFirst.subtract(6, 'day')

    arrWeek.value = arrTmepWeek

    getWorkplan()
    getReserve()

    //점신시간 표시
    let arrLunchTime = util.getTimeSchedule(storeSetting.lunchTime.startTime, storeSetting.lunchTime.endTime)

    //화면이 그려진 후 실행되는 부분
    setTimeout(() => {
        arrLunchTime.forEach((obj) => {
            let blockTd = document.querySelectorAll('.time_'+obj.idx+' td')
            blockTd.forEach(ele => {
                ele.classList.add('lunch')
            })
        })

        let hour = dayjs().format('HH')
        let minute = '00'
        //let minute = dayjs().format('mm')
        //if(minute >= 30) {minute = '30'} else {minute = '00'}

        let nowTimeHead = document.querySelector('.time_'+hour+minute+' th')
        if(nowTimeHead) nowTimeHead.classList.add('nowTime')
    }, 100)                                    
}

const getWorkplan = () => {
    let promiseWorkplan = []

    tempWeeks.forEach((date) => {
        promiseWorkplan.push(storeWorkplan.getWorkplan(storeCommon.memberMedroom, date)
        .then(function(data) {
            return data
        })
        .catch(function (error) {
            // 에러 처리
            console.log(error)
        }))
    })

    Promise.all(promiseWorkplan)
    .then(values => {
        values.forEach(arr => {
            arr.forEach((obj, index) => {

                if(!obj.usableTime.trim()) return
                
                let findQuery = '.day_' + obj.reserveDate + obj.usableTime.substring(0, 2) + '00'

                let ele = document.querySelector(findQuery)
                let minute = ele.querySelector('.minute')
                let btn = document.createElement('button')
                btn.classList.add('btn')
                btn.classList.add('btn_schedule')
                btn.classList.add('btn_'+obj.reserveDate + obj.usableTime)
                if(obj.reserveUsableCount <= 0) btn.classList.add('disable')
                btn.innerHTML = obj.usableTime.substring(2, 4)+'분(<span class="count">'+obj.reserveUsableCount+'</span>)'
                btn.style.fontSize = storeCommon.fontSizeScale + 'em'
                btn.style.lineHeight = storeCommon.fontSizeScale + 'em'
                
                let input = document.createElement('input')
                input.setAttribute("type", "hidden");
                input.setAttribute("name", "reserveUsableCount");
                input.setAttribute("value", obj.reserveUsableCount);
                btn.appendChild(input)

                input = document.createElement('input')
                input.setAttribute("type", "hidden");
                input.setAttribute("name", "datetime");
                input.setAttribute("value", obj.reserveDate + obj.usableTime);
                btn.appendChild(input)
                minute.appendChild(btn)
            })
        })
    })
}

const getReserve = () => {
    emit('setLoading', true)

    let promiseReserve = []

    storeReserve.getReserve(storeCommon.memberMedroom, '', tempWeeks.toString(), '')
    .then(function (data) {
        data.forEach((obj, index) => {
            let objColor = util.getColor(obj.rev_color)
            
            let color = objColor.backgroundColor
            let fontColor = objColor.fontColor

            let tagItem = ''

            tagItem = '<div class="item" style="background-color:'+color+'; color: '+fontColor+'; font-size: '+storeCommon.fontSizeScale + 'em; line-height: '+storeCommon.fontSizeScale+'em; '+'">\
                        <div class="patient-wrap">\
                        ['+stringUtil.toTime(obj.rev_time)+'] '+obj.rev_name+'\
                        ('+obj.rev_yage+'/'+stringUtil.toGender(obj.rev_sex)+')\
                        <input type="hidden" value=\''+JSON.stringify(obj)+'\'>\
                        </div>\
                    </div>'

            if(obj.rev_time) {
                let findQuery = 'day_'+obj.rev_date+obj.rev_time.substring(0, 2) + '00'
                let ele = document.querySelector('.'+findQuery)

                if(ele) ele.querySelector('.schedule').insertAdjacentHTML('beforeend', tagItem)
            }
        })
    })
    .catch(function (error) {
        // 에러 처리
        console.log(error)
    })
    .finally(() => {
        emit('setLoading', false)
    })
}

const fnPeriodChange = (calType) => {
    //일간, 주간, 월간 변경
    storeCommon.setCalType(storeCommon.calType)

    emit('periodChange', {})
}

const fnChangeMedroom = () => {
    console.log('CalendarDay fnChangeMedroom')
    drawGrid()
}

watch(() => storeCommon.fontSizeScale,
(data) => {
    let arrSchedule = document.querySelectorAll('.schedule div.item')
    let arrMinute = document.querySelectorAll('.minute button')

    arrSchedule.forEach(ele => {
        ele.style.fontSize = storeCommon.fontSizeScale + 'em'
        ele.style.lineHeight = storeCommon.fontSizeScale + 'em'
    })

    arrMinute.forEach(ele => {
        ele.style.fontSize = storeCommon.fontSizeScale + 'em'
        ele.style.lineHeight = storeCommon.fontSizeScale + 'em'
    })
    //drawGrid()
})

const emit = defineEmits(['setLoading', 'periodChange'])
defineExpose( {init} )
</script>

<template>
    <div class="calendar-day-wrap">

        <div class="calendar-display">
            <div class="display">
                {{ storeCalendar.dayWeekFirst.format('MM.DD') + ' - ' + storeCalendar.dayWeekFirst.add(6, 'day').format('MM.DD') }}
            </div>
            <div class="cal-type-wrap">
                <div class="label-wrap">
                    <span class="labelGubun" v-for="(gubun, index) in storeReserve.reserveGubunData" v-bind:style="{backgroundColor:util.getColor(gubun.rsv_hcolor).backgroundColor, color:util.getColor(gubun.rsv_hcolor).fontColor}">{{ gubun.rsv_hnm }}</span>
                </div>

                <select class="form-select period" v-model="storeCommon.calType" v-on:change="fnPeriodChange">
                    <option value="day">일간</option>
                    <option value="week">주간</option>
                    <option value="month" selected>월간</option>
                </select>
            </div>
        </div>

        <Medroom class="medroom mx-3" ref="refMedroom" @changeMedroom="fnChangeMedroom"/>
        
        <div class="calendar">
            <table>
                <colgroup>
                    <col width="80px;"/>
                </colgroup>
                <thead>
                    <tr>
                        <th>
                            
                        </th>
                        <th v-for="(day, index) in arrWeek" v-bind:class="day.day">
                            <TextSpan :message="day.day_num + '(' + day.date + ')'" />
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(dayTime, index) in arrTimeTable" :key="dayTime" v-bind:class="'time_'+dayTime.idx">
                        <th class="thTime">
                            <TextSpan :message="dayTime.time" />
                        </th>
                        <td v-for="(day, index) in arrWeek" v-bind:class="day.idx+dayTime.idx">
                            <div class="cell">
                                <div class="schedule"></div>
                                <div class="minute"></div>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<style>
.calendar-day-wrap {
    .calendar-display {
        display: flex;
        line-height: 40px;

        .display {
            flex: 1 1 0;
            text-align: center;
            font-size: 20px;
        }

        .cal-type-wrap {
            display: flex;

            .label-wrap {
                text-align: right;
                margin-right: 5px;

                span {
                    padding: 2px;
                    margin-right: 2px;
                    font-size: 14px;
                    border: 1px solid #000;
                }
            }

            select {
                flex: 1 1 0;
            }
        }
    }
    
    .calendar {
        padding: 0 0 50px 0;
        table {
            width: 100%; 
            border: 1px solid #666;
            table-layout: fixed;

            thead {
                position: sticky;
                top: 0;
                tr {
                    th {
                        padding: 0;
                        border: 1px solid #000;
                        
                        &.sunday {color: #FF2424;}
                        &.holiday {color: #FF2424;}
                        &.saturday {color: #368AFF;}
                    }
                }
            }

            tr {
                th {
                    padding: 0;
                    text-align: center;
                    background-color: #fff;
                    border-right: 1px solid #666;
                    border-bottom: 1px solid #666;

                    &.nowTime {
                        background-image: linear-gradient(-45deg, #e9e9e9 0%,#cfcfcf 84%) !important;
                    }

                    &.guideHeader {
                        background-image: linear-gradient(360deg, #ffeda4 0%,#ffe684 84%) !important;
                    }
                }

                td {
                    padding: 0;
                    text-align: center;
                    border-right: 1px solid #bbb;
                    border-bottom: 1px solid #bbb;

                    &.lunch {
                        background-image: linear-gradient(360deg, #737373 0%,#666 84%) !important;
                    }

                    &.block {
                        background-image: linear-gradient(360deg, #737373 0%,#666 84%) !important;
                    }

                    .cell {
                        cursor: cell;
                        display: flex;
                        padding: 1px 0 0 0;
                        font-size: 12px;

                        .schedule {
                            flex: 2 1 0;

                            .item {
                                padding: 2px;
                            }
                        }
                        .minute {
                            flex: 1 1 0;

                            button {
                                width: 100%;
                                margin: 0 0 1px 0;
                                padding: 3px 0;
                                color: #fff;
                                border-radius: 0px;
                                background-color: #009fe3;
                                border: 1px solid #111111;

                                &.disable {
                                    background-color: #aaa;
                                    border: 1px solid #aaa;
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

.moving {
    position: absolute;
    height: 20px;
}

.item {
    overflow: hidden;
    text-align: left;
    margin: 1px;
    padding: 0 2px;
    border: 1px solid #000;
    background-color: rgb(3, 155, 229);
    color: #fff;
    font-size: 12px;
}
</style>