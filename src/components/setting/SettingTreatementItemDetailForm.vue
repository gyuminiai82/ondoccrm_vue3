<script setup>
import { ref, onMounted, inject } from 'vue'
import { treatementItemDetailStore } from '@/stores/treatementItemDetail'
import { departmentStore } from '@/stores/department'
import Loading from '../common/Loading.vue'

const storeTreatementItemDetail = treatementItemDetailStore()
const util = inject('util')
const stringUtil = inject('stringUtil')

const storeDepartment = departmentStore()
const action = ref('insert')
const loading = ref(false)

const formTreatementItemDetail = ref({
    treatement_item_detail_idx: '', treatement_item_idx: '', name: '', price: '0', sale_price: '0', item_count: '0', sort: '1', use_yn: 'Y'
})

const init = (type, obj) => {
    if (obj.price) obj.price = stringUtil.comma(obj.price)
    if (obj.sale_price) obj.sale_price = stringUtil.comma(obj.sale_price)
    if (obj.item_count) obj.item_count = stringUtil.comma(obj.item_count)

    formTreatementItemDetail.value = { ...formTreatementItemDetail.value, ...obj }
    action.value = type
}

const fnInsertformTreatementItemDetail = () => {
    if (formTreatementItemDetail.value.name.trim().length == 0) {
        emit('alertMessage', '항목명을 입력하세요.')

        return
    }

    formTreatementItemDetail.value.price = formTreatementItemDetail.value.price.replaceAll(',', '')
    formTreatementItemDetail.value.sale_price = formTreatementItemDetail.value.sale_price.replaceAll(',', '')
    formTreatementItemDetail.value.item_count = formTreatementItemDetail.value.item_count.replaceAll(',', '')

    loading.value = true
    storeTreatementItemDetail.insertTreatementItemDetail(formTreatementItemDetail.value)
        .then((data) => {
            if (data.status == '200') {
                emit('insertTreatementItemDetailComplete')
            } else {
                emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요')
            }
        })
        .catch((error) => {
            emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요')
        })
        .finally(() => {
            loading.value = false
        })
}

const fnUpdateformTreatementItemDetail = () => {
    if (formTreatementItemDetail.value.name.trim().length == 0) {
        emit('alertMessage', '항목명을 입력하세요.')

        return
    }

    formTreatementItemDetail.value.price = formTreatementItemDetail.value.price.replaceAll(',', '')
    formTreatementItemDetail.value.sale_price = formTreatementItemDetail.value.sale_price.replaceAll(',', '')
    formTreatementItemDetail.value.item_count = formTreatementItemDetail.value.item_count.replaceAll(',', '')


    loading.value = true
    storeTreatementItemDetail.updateTreatementItemDetail(formTreatementItemDetail.value)
        .then((data) => {
            if (data.status == '200') {
                emit('insertTreatementItemDetailComplete')
            } else {
                emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요')
            }
        })
        .catch((error) => {
            emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요')
        })
        .finally(() => {
            loading.value = false
        })
}

const comma = (gubun) => {
    let str = formTreatementItemDetail.value[gubun].replaceAll(',', '');
    formTreatementItemDetail.value[gubun] = str.replace(/(\d)(?=(?:\d{3})+(?!\d))/g, '$1,');
}

const emit = defineEmits(['modalClose', 'alertMessage', 'insertTreatementItemDetailComplete'])
defineExpose({ init })
</script>

<template>
    <div class="setting-treatement-item-detail-form-wrap">
        <div class="section-row">
            <span class="label">항목명</span><input type="text" id="name" v-model="formTreatementItemDetail.name"
                autocomplete="off">
        </div>
        <div class="section-row">
            <span class="label">총진료비</span><input type="text" id="price" v-model="formTreatementItemDetail.price"
                @input="comma('price')" autocomplete="off"> 원
        </div>
        <div class="section-row">
            <span class="label">할인액</span><input type="text" id="sale_price" v-model="formTreatementItemDetail.sale_price"
                @input="comma('sale_price')" autocomplete="off"> 원
        </div>
        <div class="section-row">
            <span class="label">진료횟수</span><input type="text" id="item_count" v-model="formTreatementItemDetail.item_count"
                @input="comma('item_count')" autocomplete="off"> 회
        </div>
        <div class="section-row">
            <span class="label">사용여부</span>
            <span>
                <label for="use_yn1"><input type="radio" id="use_yn1" value="Y"
                        v-model="formTreatementItemDetail.use_yn"> 사용함</label>
                <label for="use_yn2"><input type="radio" id="use_yn2" value="N"
                        v-model="formTreatementItemDetail.use_yn"> 사용안함</label>
            </span>
        </div>
        <div class="btn-wrap">
            <button v-if="action == 'insert'" class="active" v-on:click="fnInsertformTreatementItemDetail">저장하기</button>
            <button v-if="action == 'update'" class="active" v-on:click="fnUpdateformTreatementItemDetail">수정하기</button>

            <button v-on:click="emit('modalClose', {})">등록취소</button>
        </div>

        <Loading v-if="loading" />
    </div>
</template>

<style scoped>
.setting-treatement-item-detail-form-wrap {
    z-index: 9;
    position: absolute;
    padding: 10px 20px 20px 20px;
    top: 36px;
    right: 10px;

    border: 1px solid #000;
    border-radius: 5px;

    background-color: #fff;

    text-align: initial;

    .section-row {
        padding: 5px 0;

        span.label {
            display: inline-block;
            width: 70px;
        }

        span {
            label {
                input {
                    vertical-align: middle;
                }

                margin-left: 5px;
            }
        }

        input[id=price] {
            width: 100px;
        }

        input[id=sale_price] {
            width: 100px;
        }

        input[id=item_count] {
            width: 40px;
        }
    }

    .btn-wrap {
        margin: 10px 0 0 0;
        text-align: center;

        button {
            margin: 0 10px;
        }
    }
}
</style>