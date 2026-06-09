<script setup>
import { ref, onMounted, onUnmounted, inject, watch } from 'vue'
import { settingStore } from '@/stores/setting'
import { treatementStore } from '@/stores/treatement'
import Loading from '../common/Loading.vue'
const propPtno = defineProps({
    ptno: String
})

const util = inject('util')
const stringUtil = inject('stringUtil')

const storeSetting = settingStore()
const storeTreatement = treatementStore()
const listTreatement = ref([])

const loading = ref(false)

onMounted(() => {
    fnTreatement()
})

watch(() => propPtno.ptno, (data) => {
    fnTreatement()
})

const fnTreatement = () => {
    if (!propPtno.ptno) return
    loading.value = true
    storeTreatement.getTreatementList({ ptno: propPtno.ptno, treatement_date: '' })
        .then(data => {
            listTreatement.value = data
        })
        .finally(() => {
            loading.value = false
        })
}

const fnSelectItem = (obj, event) => {
    let eleTr = event.currentTarget
    eleTr.closest('table').querySelectorAll('tr').forEach(ele => {
        ele.classList.remove('active')
    })
    eleTr.classList.add('active')

    emit('selectItem', obj)
}

const fnSelectCancel = () => {
    document.querySelectorAll('.table-treatement-wrap table tr').forEach(ele => {
        ele.classList.remove('active')
    })
}

const emit = defineEmits(['selectItem'])
defineExpose({ fnTreatement, fnSelectCancel })
</script>

<template>
    <div class="table-treatement-wrap">
        <table>
            <colgroup>
                <col width="90px">
                <col width="160px">
                <col width="100px">
                <col width="80px" />
                <col width="80px" />
                <col width="80px" />
                <col width="*">
            </colgroup>
            <thead>
                <tr>
                    <th>진료일자</th>
                    <th>진료항목</th>
                    <th>접수자</th>
                    <th>상담자</th>
                    <th>치료사</th>
                    <th>담당의</th>
                    <th>진료메모</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="treatement in listTreatement" v-on:dblclick="fnSelectItem(treatement, $event)">
                    <td>{{ stringUtil.toDashDate(treatement.treatement_date) }}</td>
                    <td>
                        <div v-if="treatement.item_arr" v-for="item in JSON.parse(treatement.item_arr)">
                            {{ item.item_name }} - {{ item.item_detail_name }}
                        </div>
                    </td>
                    <td>{{ (stringUtil.toIdName(treatement.receptionist_id, 'xur_id',
                        storeSetting.receptionistList)).xur_name }}</td>
                    <td>{{ (stringUtil.toIdName(treatement.counselor_id, 'xur_id', storeSetting.counselorList)).xur_name
                        }}</td>
                    <td>{{ stringUtil.toIdName(treatement.therapist_id, 'xur_id', storeSetting.therapistList).xur_name }}
					</td>
                    <td>{{ (stringUtil.toIdName(treatement.doctor_id, 'bdt_license',
                        storeSetting.doctorList)).bdt_docname }}</td>
                    <td><span
                            v-html="treatement.treatement_memo.replaceAll('\r\n', '<br>').replaceAll('\n', '<br>')"></span>
                    </td>
                </tr>
                <tr v-if="listTreatement.length == 0">
                    <td colspan="7">
                        등록된 데이터가 없습니다.
                    </td>
                </tr>
            </tbody>
        </table>

        <Loading v-if="loading" />
    </div>
</template>

<style scoped>
.table-treatement-wrap {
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
            &:hover {
                background-color: #f7f7f7;
            }

            th,
            td {
                text-align: center;
                border-right: 1px solid #000;
                border-bottom: 1px solid #000;
            }

            &.active {
                background-color: rgb(218, 218, 218);
            }
        }
    }
}
</style>