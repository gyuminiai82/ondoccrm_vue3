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

let tempOtherDay = []

const init = () => {
    console.log('CalendarMonth init')
    storeCalendar.setCalendarInfo()

    drawGrid()
}

const drawGrid = () => {
    console.log('CalendarMonth drawGrid')

    tempOtherDay = []
    let arrTempWeek = []
    arrTempWeek.push({'date':'일', 'day':'sunday'},
                        {'date':'월', 'day':'monday'},
                        {'date':'화', 'day':'tuesday'},
                        {'date':'수', 'day':'wednesday'},
                        {'date':'목', 'day':'thursday'},
                        {'date':'금', 'day':'friday'},
                        {'date':'토', 'day':'saturday'}
                    )

    arrWeek.value = arrTempWeek

    setTimeout(() => {
        let tempHtml = '<div class="day">\
                        <div class="day_header"></div>\
                        <div class="day_content">\
                            <div class="schedule">\
                            </div>\
                        </div>\
                    </div>'

        document.querySelectorAll('.cell').forEach((ele) => {
            ele.innerHTML = tempHtml
        })

        let calTotalNum = document.querySelectorAll('.cell').length

        //이전달 채우기
        for(let i = storeCalendar.firstDayPos - 1; i>=0; i--) {
            let prevDayPosition = (storeCalendar.firstDayPos-1) - i
            let prevDay = storeCalendar.prevCalLastDayNum - i

            let date = storeCalendar.now.subtract(1, 'month').format('YYYYMM')+(String(prevDay).padStart(2, '0'))
            tempOtherDay.push(date)
            date = 'date_'+date

            let ele = document.querySelectorAll('.cell')[prevDayPosition]

            ele.classList.add(date)
            ele.querySelector('.day_content').insertAdjacentHTML('beforeend', '<input type="hidden" name="date" value="'+date.substring(5)+'">')

            ele.querySelector('.day_header').innerHTML = '<span style="opacity: 0.5;">'+prevDay+'</span>'
            ele.style.fontSize = storeCommon.fontSizeScale + 'em'
            ele.style.lineHeight = storeCommon.fontSizeScale + 'em'
        }

        let nextDay = 1;
        for(let i=storeCalendar.firstDayPos; i<storeCalendar.daysInMonth+storeCalendar.firstDayPos; i++) {

            let date = 'date_'+storeCalendar.now.format('YYYYMM')+(String(nextDay).padStart(2, '0'))

            let ele = document.querySelectorAll('.cell')[i]
            ele.classList.add(date)
            ele.querySelector('.day_content').insertAdjacentHTML('beforeend', '<input type="hidden" name="date" value="'+date.substring(5)+'">')

            ele.querySelector('.day_header').innerHTML = nextDay++
            ele.style.fontSize = storeCommon.fontSizeScale + 'em'
            ele.style.lineHeight = storeCommon.fontSizeScale + 'em'
        }

        //다음달 채우기
        nextDay = 1
        for(let i=storeCalendar.firstDayPos + storeCalendar.daysInMonth; i<calTotalNum; i++) {
            let date = storeCalendar.now.add(1, 'month').format('YYYYMM')+(String(nextDay).padStart(2, '0'))
            tempOtherDay.push(date)
            date = 'date_'+date

            let ele = document.querySelectorAll('.cell')[i]
            ele.classList.add(date)
            ele.querySelector('.day_content').insertAdjacentHTML('beforeend', '<input type="hidden" name="date" value="'+date.substring(5)+'">')

            ele.querySelector('.day_header').innerHTML = '<span style="opacity: 0.5;">'+(nextDay++)+'</span>'
            ele.style.fontSize = storeCommon.fontSizeScale + 'em'
            ele.style.lineHeight = storeCommon.fontSizeScale + 'em'
        }
        
        getReserve()   
    }, 1)                              
}

const getReserve = () => {
    emit('setLoading', true)

    let promiseReserve = []

    promiseReserve.push(storeReserve.getReserve(storeCommon.memberMedroom, '', '', storeCalendar.now.format('YYYYMM'))
    .then(function (data) {
        return data
    })
    .catch(function (error) {
        // 에러 처리
        console.log(error)
    }))

    promiseReserve.push(storeReserve.getReserve(storeCommon.memberMedroom, '', tempOtherDay.toString(), '')
    .then(function (data) {
        return data
    })
    .catch(function (error) {
        // 에러 처리
        console.log(error)
    }))

    Promise.all(promiseReserve)
    .then(values => {
        values.forEach(arr => {
            arr.forEach((obj, index) => {
                let objColor = util.getColor(obj.rev_color)
                
                let color = objColor.backgroundColor
                let fontColor = objColor.fontColor

                let tagItem = ''

                tagItem = '<div class="item" style="background-color:'+color+'; color: '+fontColor+'">\
                                <div class="patient-wrap">\
                                ['+stringUtil.toTime(obj.rev_time)+'] '+obj.rev_name+'\
                                ('+obj.rev_yage+'/'+stringUtil.toGender(obj.rev_sex)+')\
                                <input type="hidden" value=\''+JSON.stringify(obj)+'\'>\
                                </div>\
                            </div>'

                let findQuery = 'date_'+obj.rev_date
                let ele = document.querySelector('.'+findQuery)
                if(ele) ele.querySelector('.schedule').insertAdjacentHTML('beforeend', tagItem)
            })
        })
        
        emit('setLoading', false)
    })

    // storeReserve.getReserve('', storeCalendar.now.format('YYYYMMDD'), '', '')
    // .then(function (data) {
    //     data.forEach((obj, index) => {
    //         let objColor = util.getColor(obj.rev_color)
    
                
    //         let color = objColor.backgroundColor
    //         let fontColor = objColor.fontColor

    //         let tagItem = ''

    //         tagItem = '<div class="item" style="background-color:'+color+'; color: '+fontColor+'; font-size: '+storeCommon.fontSizeScale + 'em; line-height: '+storeCommon.fontSizeScale+'em; '+'">\
    //                     <div class="patient-wrap">\
    //                     ['+stringUtil.toTime(obj.rev_time)+'] '+obj.rev_name+'\
    //                     ('+obj.rev_yage+'/'+stringUtil.toGender(obj.rev_sex)+')\
    //                     <input type="hidden" value=\''+JSON.stringify(obj)+'\'>\
    //                     </div>\
    //                 </div>'
                            
    //         let findQuery = 'code_'+obj.bmr_code+obj.rev_time.substring(0, 2)+'00'

    //         let ele = document.querySelector('.'+findQuery+' .schedule')

    //         if(ele) ele.insertAdjacentHTML('beforeend', tagItem)
    //     })
    // })
    // .catch(function (error) {
    //     // 에러 처리
    //     console.log(error)
    // })
    // .finally(() => {
    //     emit('setLoading', false)
    // })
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
    let arrCell = document.querySelectorAll('.cell')

    arrCell.forEach(ele => {
        ele.style.fontSize = storeCommon.fontSizeScale + 'em'
        ele.style.lineHeight = storeCommon.fontSizeScale + 'em'
    })
    //drawGrid()
})

const emit = defineEmits(['setLoading', 'periodChange'])
defineExpose( {init} )
</script>

<template>
    <div class="calendar-month-wrap">

        <div class="calendar-display">
            <div class="display">
                {{ storeCalendar.now.format('YYYY.MM') }}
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
                <thead>
                    <tr>
                        <th v-for="(day, index) in arrWeek" v-bind:class="day.day">
                            <TextSpan :message="day.date" />
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="n in 6" :key="n">
                        <td v-for="(day, index) in arrWeek">
                            <div class="cell" v-bind:class="day.day">
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<style>
.calendar-month-wrap {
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
                    }
                }
            }

            tr {
                td {
                    padding: 0;
                    text-align: center;
                    border-right: 1px solid #666;
                    border-bottom: 1px solid #666;

                    .day_header {
                        text-align: center;
                    }
                    .day_content {
                        display: flex;
                        min-height: 100px;
                        height: 100%;

                        .schedule {
                            flex: 1 1 0%;
                            
                            .item {
                                display: flex;
                                align-items: center;
                                overflow: hidden;
                                height: 30px;
                                line-height: 13px;
                                margin: 1px;
                                padding: 0 2px;
                                border: 1px solid #000;
                                box-shadow: 0 3px 3px rgba(0,0,0,0.2);
                                background-color: rgb(3, 155, 229);
                                color: #fff;
                                font-size: 12px;

                                div {
                                    flex: 1 1 0;

                                    &.btn-wrap {
                                        flex: none;

                                        button {
                                            float: right;
                                            vertical-align: middle;
                                            padding: 5px;
                                            line-height: 0;
                                            border: 1px solid #000;
                                            background-color: #fff;
                                        }
                                    }
                                }
                            }
                        }
                    }

                    .sunday {color: #FF2424;}
                    .holiday {color: #FF2424;}
                    .saturday {color: #368AFF;}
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