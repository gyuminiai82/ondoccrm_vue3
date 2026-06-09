<script setup>
import { onMounted, onUpdated, ref, inject } from 'vue'
import { commonStore } from '@/stores/common'
import { settingStore } from '@/stores/setting'
import IconClose from '@/components/icons/IconClose.vue'

const util = inject('util')
const stringUtil = inject('stringUtil')

const storeCommon = commonStore()
const storeSetting = settingStore()

const patient = ref({})

const position = ref({x: -1000, y: -1000})

onMounted(() => {
    util.setEvent('mousedown', document.querySelector('.patient-info-wrap'), (e) => {
        if(e.which == 3) {
            emit('closePopup', {})
        }
    })
})

const setPosition = (obj) => {
    let docWidth = document.documentElement.clientWidth
    let docHeight = document.documentElement.clientHeight
    let propPopup = document.querySelector('.patient-info-wrap').getBoundingClientRect()

    if(docWidth < obj.x + propPopup.width) obj.x = docWidth - propPopup.width - 40
    if(docHeight < obj.y + propPopup.height) obj.y = docHeight - propPopup.height - 40

    obj.x = obj.x + 10
    obj.y = obj.y + 10
    
    position.value = obj
}

const init = (obj) => {
    patient.value = obj
}

const emit = defineEmits(['closePopup'])
defineExpose( {init, setPosition} )
</script>

<template><!--v-on:mouseleave="emit('closePopup', {})"-->
    <div class="patient-info-wrap" v-on:mouseleave="emit('closePopup', {})" v-bind:style="{top: position.y + 'px', left: position.x + 'px'}" style="width: 400px;">
        <IconClose class="btn-close" v-on:click="emit('closePopup', {})"/>
        <!-- <div class="block-row">
            <div class="block-column">
                <span class="label">차트번호 </span> <span>{{ patient.ptno }}({{ stringUtil.toVisitType(patient.visit_type) }})</span>
            </div>
        </div>
        <div class="block-row">
            <div class="block-column">
                <span class="label">성 명 </span> <span>{{ patient.name }}</span>
            </div>
        </div>
        <div class="block-row" v-if="patient.birthday">
            <div class="block-column">
                <span class="label">생년월일 </span> <span>{{ stringUtil.toDate(patient.birthday) }}</span>
            </div>
        </div>
        <div class="block-row">
            <div class="block-column">
                <span class="label">나 이 </span> <span>{{ patient.age }}</span>
            </div>
        </div>
        <div class="block-row" v-if="patient.sex">
            <div class="block-column">
                <span class="label">성 별 </span> <span>{{ stringUtil.toGender(patient.sex) }}</span>
            </div>
        </div>
        <div class="block-row">
            <div class="block-column">
            <span class="label">휴대전화 </span> <span>{{ patient.hpno }}</span>
        </div>
        </div>
        <div class="block-row">
            <div class="block-column">
                <span class="label">주 소 </span>
                <div>
                    ({{ patient.zip }})<br> {{ patient.addr }}<br> {{ patient.addr2 }}
                </div>
            </div>
        </div> -->
        <div class="block-row">
            <div class="block-column">
                <span class="label"><strong>환자정보</strong> </span>
                <div>
                    <div>
                        <span>{{ patient.ptno }}({{ stringUtil.toVisitType(patient.visit_type) }})</span> /
                        <span>{{ patient.name }}</span> /
                        <span>{{ patient.age }}({{ stringUtil.toDate(patient.birthday) }})세 /</span> 
                        <span>{{ stringUtil.toGender(patient.sex) }}</span>
                    </div>
                    <div>
                        <span>{{ patient.hpno }}</span>
                        <span v-if="patient.addr"> / {{ patient.addr }} {{ patient.addr2 }}</span>
                    </div>
                </div>
            </div>
        </div>
        <div class="block-row">
            <div class="block-column">
                <span class="label"><strong>진료항목</strong> </span>
                <div>
                    <div v-for="item in patient.item_arr"><strong>{{ item.item_name }} > {{ item.item_detail_name }}</strong></div>
                </div>
            </div>
        </div>
        <div class="block-row" v-if="patient.customer_memo">
            <div class="block-column">
                <span class="label"><strong>고객메모</strong> </span>
                <div>
                    <span v-html="patient.customer_memo.replaceAll('\r\n', '<br>').replaceAll('\n', '<br>')"></span>
                </div>
            </div>
        </div>
        <div class="block-row" v-if="patient.reserve_memo">
            <div class="block-column">
                <span class="label"><strong>예약메모</strong> </span>
                <div>
                    <span v-html="patient.reserve_memo.replaceAll('\r\n', '<br>').replaceAll('\n', '<br>')"></span>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.patient-info-wrap {
    z-index: 999;
    position: absolute;
    top: 0;
    left: 0;
    min-height: 100px;

    padding: 10px;

    background-color: #fff;
    border: 1px solid #000;
    border-radius: 5px;

    box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

    .block-row {
        border-bottom: 1px dotted #ccc;
        .label {
            padding: 0 5px 0 0;

            text-align: right;
        }
        .block-column {
            display: flex;

            .label {
                flex: none;
                width: 65px;
            }
        }
    }

    .btn-close {
        position: absolute; 
        top: 5px; 
        right: 5px;

        cursor: pointer;
    }
}
</style>