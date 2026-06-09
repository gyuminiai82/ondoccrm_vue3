<script setup>
import { ref, onMounted, inject, watch } from 'vue'
import { treatementPaymentStore } from '@/stores/treatementPayment';
import { commonStore } from '@/stores/common';
import IconClose from '../icons/IconClose.vue'
import IconSearch from '../icons/IconSearch.vue'
import Loading from '../common/Loading.vue'

const stringUtil = inject('stringUtil');

const storeTreatementPayment = treatementPaymentStore();
const storeCommon = commonStore();

const formUnpaidPayment = ref({
	payment_idx: '',
	payment_price: '',
    payment_type: 'card',
    card_gubun: '',
});

let init_payment_price = null;

watch(() => formUnpaidPayment.value.payment_price, (newVal, oldVal) => {
    if(newVal != oldVal) {
        let val = String(newVal).replaceAll(',', '');
	    formUnpaidPayment.value.payment_price = stringUtil.comma(val);
    }
})

watch(() => formUnpaidPayment.value.payment_type, (newVal, oldVal) => {
    if(newVal != 'card') {
        formUnpaidPayment.value.card_gubun = '';
    }
})

onMounted(() => {
})

const init = (obj) => {
    init_payment_price = obj.unpaid_price;
	formUnpaidPayment.value.payment_idx = obj.payment_idx;
    formUnpaidPayment.value.payment_price = stringUtil.comma(obj.unpaid_price);
}

const fnSubmit = () => {
    if(init_payment_price > formUnpaidPayment.value.payment_price.replaceAll(',', '')) {
        emit('alertMessage', '수납액을 미납액보다 크게 입력하실 수 없습니다.');
        return;
    }
    storeTreatementPayment.insertTreatementPaymentUnpaidLog({
        payment_idx: formUnpaidPayment.value.payment_idx,
        payment_price: formUnpaidPayment.value.payment_price.replaceAll(',', ''),
        payment_type: formUnpaidPayment.value.payment_type,
        card_gubun: formUnpaidPayment.value.card_gubun,
    }).then(() => {
        emit('unpaidPaymentComplete', {});
    }).catch(() => {
        emit('alertMessage', '처리중 에러가 발생하였습니다. \u003cbr\u003e잠시후 시도하세요');
    })
}

const emit = defineEmits(['alertMessage', 'modalClose', 'unpaidPaymentComplete'])
defineExpose({ init });
</script>

<template>
<div class="modal-form-unpaid-payment">
    <div class="popup-wrap">
        <div class="title-wrap">
            <h2>미수내역 수납</h2>
            <div class="close">
                <IconClose v-on:click="emit('modalClose', {})" />
            </div>
        </div>
        <div class="content-wrap">
            <span class="input-item">
                <label for="card-gubun">결제구분</label>
                <select id="card-gubun" v-model="formUnpaidPayment.payment_type">
                    <option value="card" selected>카드</option>
                    <option value="cash" selected>현금</option>
                    <option value="bank" selected>통장</option>
                </select>
            </span>

            <span class="input-item" v-if="formUnpaidPayment.payment_type == 'card'">
                <label for="card-gubun">카드종류</label>
                <select id="card-gubun" v-model="formUnpaidPayment.card_gubun">
                    <option value="" selected>선택안함</option>
                    <option v-for="card in storeCommon.arrCardGubun" v-bind:value="card.code">{{ card.name }}</option>
                </select>
            </span>

            <span class="input-item">
                <label for="payment_price">수납액 : </label><input type="text" id="payment_price" v-model="formUnpaidPayment.payment_price">
            </span>
        </div>
        <div class="btn-wrap">
            <button v-on:click="fnSubmit" class="active">수납확인</button>
        </div>
    </div>
</div>
</template>

<style>
.modal-form-unpaid-payment {
    z-index: 1000001;
    position: absolute;
    display: flex;
    top: 300px;
    right: 200px;
    
    align-items: center;
    justify-content: center;

    .popup-wrap {
        box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

        width: 700px;
        min-height: 130px;
        margin-bottom: -100px;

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
            padding: 12px 10px 5px 10px;

            text-align: center;

            .input-item { margin-right: 15px; }

            label {margin-right: 5px;}
            input {text-align: right; width: 100px;}
        }

        .btn-wrap {
			padding: 20px 0 20px 0;

			text-align: center;

			button {
				font-size: 24px;
				width: 150px;
				margin: 5px 20px;
				padding: 10px;
			}
		}
    }
}
</style>