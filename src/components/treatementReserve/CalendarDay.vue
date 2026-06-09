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
import MedroomAll from '@/components/treatementReserve/MedroomAll.vue'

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
const arrMedroom = ref()

const init = () => {
    console.log('CalendarDay init')
    drawGrid()
}

const drawGrid = () => {
    //time table
    arrTimeTable.value = util.getTimeSchedule(storeSetting.openTime[storeCalendar.now.locale('en').format('ddd')], 
                                            storeSetting.closeTime[storeCalendar.now.locale('en').format('ddd')], 60)
    const medroomWatch = () => {
        if(storeMedroom.medroomData == null) {
            setTimeout(() => {
                medroomWatch()
            }, 100)
        } else {
            let arrTempMedroom = []
            let dayCheckMedroom = JSON.parse(storeCommon.dayCheckedMedroom)
            dayCheckMedroom.forEach(obj => {
                if(obj.checked) {
                    storeMedroom.medroomData.forEach(medroom => {
                        if(medroom.bmr_code == obj.code) {arrTempMedroom.push(medroom)}
                    })
                }
            })

            arrMedroom.value = arrTempMedroom

            getWorkplan()
            getReserve()
        }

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
        }, 1)
    }

    medroomWatch()                                        
}

const getWorkplan = () => {
    let promiseWorkplan = []

    arrMedroom.value.forEach(obj => {
        promiseWorkplan.push(storeWorkplan.getWorkplan(obj.bmr_code, storeCalendar.now.format('YYYYMMDD'))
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

                try {
                    //스케쥴은 등록되어 있으나 근무시간은 줄이면 findQuery에서 element를 못찾아서 에러나서 예외처리
                    let findQuery = '.code_' + obj.code + obj.usableTime.substring(0, 2)+'00'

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
                    input.setAttribute("name", "datetimemed");
                    input.setAttribute("value", obj.reserveDate + obj.usableTime + obj.code);
                    btn.appendChild(input)
                    minute.appendChild(btn)
                } catch (error) {
                    
                }
            })
        })
    })
}

const getReserve = () => {
    storeReserve.getReserve('', storeCalendar.now.format('YYYYMMDD'), '', '')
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
                            
            let findQuery = 'code_'+obj.bmr_code+obj.rev_time.substring(0, 2)+'00'

            let ele = document.querySelector('.'+findQuery+' .schedule')

            if(ele) ele.insertAdjacentHTML('beforeend', tagItem)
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
                {{ storeCalendar.now.format('YYYY.MM.DD') + ' ' + storeCalendar.now.format('ddd') + '요일' }}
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

        <MedroomAll class="medroom mx-3" ref="refMedroom" @changeMedroom="fnChangeMedroom"/>
        
        <div class="calendar">
            <table>
                <colgroup>
                    <col width="80px;"/>
                </colgroup>
                <thead>
                    <tr>
                        <th>
                            
                        </th>
                        <th v-for="(medroom, index) in arrMedroom">
                            <TextSpan :message="medroom.bmr_name + '(' + medroom.bmr_docname + ')'" />
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(dayTime, index) in arrTimeTable" :key="dayTime" v-bind:class="'time_'+dayTime.idx">
                        <th class="thTime">
                            <TextSpan :message="dayTime.time" />
                        </th>
                        <td v-for="(medroom, index) in arrMedroom" v-bind:class="'code_'+medroom.bmr_code+dayTime.idx">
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