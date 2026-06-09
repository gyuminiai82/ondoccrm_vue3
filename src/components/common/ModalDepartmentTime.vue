<script setup>
import { ref } from 'vue'
import IconClose from '../icons/IconClose.vue'

const arrTimeTable = ref([]);
const arrNumber = ref([]);

const init = (obj) => {
    let tempArr = [];

    for (let i = 1; i <= obj.number; i++) {
        let tempObj = {number: i};
        tempArr.push(tempObj);
    }
    arrNumber.value = tempArr;
    arrTimeTable.value = obj.timeTable;

    let arrTempTimeCal = [
        [30, 100, 130, 200, 230, 300, 330, 400, 430, 500, 530, 600, 630, 700, 730],
        [70, 100, 170, 200, 270, 300, 370, 400, 470, 500, 570, 600, 670, 700, 770],
    ];
    let tempTimeCal = [];

    setTimeout(() => {
        obj.reserveTime.forEach(tempObj => {
            let tempIdx = 'time_' + tempObj.department_number + '_';

            document.querySelector('.'+tempIdx + tempObj.schedule_time).classList.add('disabled');

            let minute = tempObj.schedule_time.substring(2, 4);
            if (minute == '00') tempTimeCal = arrTempTimeCal[0];
            else if (minute == '30') tempTimeCal = arrTempTimeCal[1];
            
            for (let i = 1; i <= tempObj.treatement_time / 30 - 1; i++) {
                let tempTime = (Number(tempObj.schedule_time) + Number(tempTimeCal[i - 1])).toString().padStart(4, '0');

                document.querySelector('.'+tempIdx + tempTime).classList.add('disabled');
            }
        })
    })
}

const fnClickDepartTime = (e, number, idx) => {
    let ele = e.target;

    if(ele.classList.contains('disabled')) return;
    emit('selDepartmentTime', {departmentNumber: number, timeIdx: idx});
}

const emit = defineEmits(['modalClose', 'selDepartmentTime'])
defineExpose({init})
</script>

<template>
    <div class="modal-department-time">
        <div class="popup-wrap">
            <div class="title-wrap">
                <h2>부서번호/예약시간 선택</h2>
                <div class="close">
                    <IconClose v-on:click="emit('modalClose', {})" />
                </div>
            </div>
            <div class="content-wrap">
                <table>
                    <thead>
                       <tr>
                            <th v-for="obj in arrNumber">{{ obj.number }}</th>
                       </tr>
                    </thead>
                    <tbody>
                        <tr v-for="objTime in arrTimeTable">
                            <td v-for="obj in arrNumber" v-bind:class="'time_' + obj.number + '_' + objTime.idx" v-on:click="fnClickDepartTime($event, obj.number, objTime.idx)">{{ objTime.time }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</template>

<style>
.modal-department-time {
    position: absolute;
    top: 78px;
    left: 5px;

    .popup-wrap {
        box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

        min-width: 300px;
        min-height: 100px;

        margin-bottom: 200px;
        margin-left: 200px;

        background-color: #fff;
        border: 3px solid #009fe3;
        border-radius: 5px;

        .title-wrap {
            display: flex;
            height: 30px;

            background-color: #009fe3;
            color: #fff;

            h2 {
                display: flex;
                flex: 1 1 0;
                margin: 0 0 3px 0;

                align-items: center;
                justify-content: center;

                font-size: 16px;
            }

            .close {
                display: flex;
                align-items: center;

                text-align: right;
                width: 20px;

                cursor: pointer;
            }
        }

        .content-wrap {
            span {
                font-size: 24px;
            }

            table {
                width: 100%;
                border-collapse: collapse;
                border: 1px solid #000;

                thead {
                    tr {
                        th {
                            border: 1px solid #000;
                            padding: 2px;
                            text-align: center;
                            background-color: #efefef;
                        }
                    }
                }

                tbody {
                    tr {
                        td {
                            cursor: pointer;
                            border: 1px solid #000;
                            padding: 5px 10px;
                            text-align: center;

                            &:hover {
                                background-color: #efefef;
                            }

                            &.disabled {
                                background-color: rgb(165, 165, 165);
                                color: #d1d1d1;
                            }
                        }
                    }
                }
            }
        }

        .btn-wrap {
            padding: 20px 0 20px 0;

            text-align: center;

            button {
                font-size: 24px;
                width: 100px; margin: 5px 20px; padding: 10px;}
        }
    }
}
</style>