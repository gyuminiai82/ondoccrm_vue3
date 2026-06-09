<script setup>
import { ref, onMounted, onUnmounted, inject, watch } from 'vue'
import { settingStore } from '@/stores/setting'
import { operationScheduleStore } from '@/stores/operationSchedule'
import Loading from '../common/Loading.vue'
const propPtno = defineProps({
    ptno: String
})

const util = inject('util')
const stringUtil = inject('stringUtil')

const storeSetting = settingStore()
const storeOperationSchedule = operationScheduleStore()
const listOperationSchedule = ref([])

const loading = ref(false)

onMounted(() => {
    fnOperationSchedule()
})

watch(() => propPtno.ptno, (data) => {
    fnOperationSchedule()
})

const fnSelectItem = (obj, event) => {
    //console.log(obj, event.target)

    emit('selectItem', obj)
}

const fnOperationSchedule = () => {
    if (!propPtno.ptno) return
    loading.value = true
    storeOperationSchedule.getOperationScheduleList(propPtno.ptno)
        .then(data => {
            listOperationSchedule.value = data
        })
        .finally(() => {
            loading.value = false
        })
}

const emit = defineEmits(['selectItem'])
</script>

<template>
    <div class="table-reserve-wrap">
        <table>
            <colgroup>
                <col width="90px" />
                <col width="50px" />
                <col width="120px" />
                <col width="160px" />
                <col width="80px" />
                <col width="80px" />
                <col width="80px" />
                <col width="*" />
            </colgroup>
            <thead>
                <tr>
                    <th>예약일자</th>
                    <th>시간</th>
                    <th>부서</th>
                    <th>진료항목</th>
                    <th>접수자</th>
                    <th>상담자</th>
                    <th>담당의</th>
                    <th>예약메모</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="schedule in listOperationSchedule" v-on:dblclick="fnSelectItem(schedule, $event)">
                    <td>{{ stringUtil.toDashDate(schedule.schedule_date) }}</td>
                    <td>{{ stringUtil.toTime(schedule.schedule_time) }}</td>
                    <td>{{ schedule.department_name }} > {{ schedule.department_number }}</td>
                    <td>
                        <div v-if="schedule.item_arr" v-for="item in JSON.parse(schedule.item_arr)">
                            {{ item.item_name }} - {{ item.item_detail_name }}
                        </div>
                    </td>
                    <td>{{ (stringUtil.toIdName(schedule.receptionist_id, 'xur_id',
                        storeSetting.receptionistList)).xur_name }}</td>
                    <td>{{ (stringUtil.toIdName(schedule.counselor_id, 'xur_id', storeSetting.counselorList)).xur_name
                        }}</td>
                    <td>{{ (stringUtil.toIdName(schedule.doctor_id, 'bdt_license', storeSetting.doctorList)).bdt_docname
                        }}</td>
                    <td>
                        <span v-html="schedule.reserve_memo.replaceAll('\r\n', '<br>').replaceAll('\n', '<br>')"></span>
                    </td>
                </tr>
                <tr v-if="listOperationSchedule.length == 0">
                    <td colspan="8">
                        등록된 데이터가 없습니다.
                    </td>
                </tr>
            </tbody>
        </table>

        <Loading v-if="loading" />
    </div>
</template>

<style scoped>
.table-reserve-wrap {
    position: relative;

    table {
        width: 100%;
        border-collapse: separate;
        border-spacing: 0;

        border-left: 1px solid #000;

        thead {
            position: sticky;
            background-color: #efefef;
            top: 0;

            tr {
                th {
                    border-top: none !important;
                    border-bottom: none !important;
                    box-shadow: inset 0 1px 0 #000000, inset 0 -1px 0 #000000;
                    padding: 1px 0;
                }
            }
        }

        tbody:nth-of-type(1) {
            tr:nth-of-type(1) {
                td {
                    border-top: none !important;
                }
            }
        }

        tr {

            th,
            td {
                text-align: center;
                border-right: 1px solid #000;
                border-bottom: 1px solid #000;
            }

            &:hover {
                background-color: #f7f7f7;
            }
        }
    }
}
</style>