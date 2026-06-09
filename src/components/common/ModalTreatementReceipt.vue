<script setup>
import { ref } from 'vue';
defineProps({
    dynamicId: String,
    msg: String
})
import Loading from './Loading.vue';
import IconClose from '../icons/IconClose.vue'
import { treatementReceiptStore } from '@/stores/treatementReceipt';

const objPatient = ref({});
const storeTreatementReceipt = treatementReceiptStore();
const loading = ref(false);

const init = (obj) => {
    objPatient.value = obj
}

const fnTreatementReceipt = () => {
    loading.value = true;
    storeTreatementReceipt
        .insertTreatementReceipt(objPatient.value)
        .then((data) => {
            if (data.status == '200') {
                emit('modalClose', {})
                emit('alertMessage', '접수가 완료되었습니다.')
            } else {
                emit('alertMessage', '접수가 실패하였습니다.')
            }
        })
        .catch((error) => {
            emit('alertMessage', '접수가 실패하였습니다.')
        })
        .finally(() => {
            loading.value = false;
        })
}

const emit = defineEmits(['modalClose', 'alertMessage']);
defineExpose( {init} )
</script>

<template>
    <div class="modal-treatement-receipt">
        <div class="popup-wrap">
            <div class="title-wrap">
                <h2>진료 접수</h2>
                <div class="close">
                    <IconClose v-on:click="emit('modalClose', {})" />
                </div>
            </div>
            <div class="content-wrap">
                <span>접수를 처리 하시겠습니까?</span>
            </div>
            <div class="btn-wrap">
				<button v-on:click="emit('modalClose', {})">아니오</button>
				<button v-on:click="fnTreatementReceipt" class="active">예</button>
			</div>
        </div>
    </div>

    <div class="modal-background">

    </div>

    <Loading v-if="loading" />
</template>

<style scoped>
.modal-treatement-receipt {
    z-index: 100000001;
    position: fixed;
    display: flex;

    top: 0;
    left: 0;

    width: 90vw;
    height: 90vh;
    
    align-items: center;
    justify-content: center;

    .popup-wrap {
        box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

        width: 600px;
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
            padding: 20px 20px 0 20px;

            span {
                font-size: 24px;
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

.modal-background {
    z-index: 100000000;
    position: fixed;
    
    top: 0;
    left: 0;

    width: 100vw;
    height: 100vh;

    background-color: #ccc;
    opacity: 0.5;
}
</style>