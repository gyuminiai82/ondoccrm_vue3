<script setup>
import { ref, onMounted, inject } from 'vue'
import { addressStore } from '@/stores/address'
import IconClose from '../icons/IconClose.vue'
import IconSearch from '../icons/IconSearch.vue'
import Loading from '../common/Loading.vue'

const storeAddress = addressStore()

const formAddress = ref({search_word: ''})
const loading = ref(false)

onMounted(() => {
    document.querySelector('input[name=search_woard]').focus()
})

const fnSearchAddress = () => {
    loading.value = true
    storeAddress.getAddress(formAddress.value)
    .then(data => {
    })
    .catch((error) => {
        emit('alertMessage', '주소검색 API가 정상적으로 작동하지 않습니다.<br> 잠시후 시도하세요')
    })
    .finally(() => {
        loading.value = false
    })
}

const fnSelectAddress = (obj) => {
    emit('selectAddress', obj)

    storeAddress.addressList = []
}

const emit = defineEmits(['modalClose', 'selectAddress'])
</script>

<template>
<div class="modal-form-address">
    <div class="popup-wrap">
        <div class="title-wrap">
            <h2>주소 검색</h2>
            <div class="close">
                <IconClose v-on:click="emit('modalClose', {})" />
            </div>
        </div>
        <div class="content-wrap">
            <div class="search-wrap">
                <input type="text" name="search_woard" placeholder="검색어를 입력하세요" v-model="formAddress.search_word" @keyup.enter="fnSearchAddress" autocomplete="off">
                <button v-on:click="fnSearchAddress">
                    주소 검색
                </button>
            </div>
            <div class="list-wrap">
                <div class="address" v-for="address in storeAddress.addressList">
                    <div class="juso">
                        <div>{{ address.roadAddr }}</div>
                        <div>[지번]{{ address.jibunAddr }}</div>
                    </div>
                    <div>
                        <div>{{ address.zipNo }}</div>
                    </div>
                    <div class="btn-wrap">
                        <button v-on:click="fnSelectAddress(address)">선택</button>
                    </div>
                </div>
                <div class="no-data" v-if="storeAddress.addressList.length == 0">
                    검색된 데이터가 없습니다.
                </div>

                <Loading v-if="loading" />
            </div>
        </div>
    </div>
</div>
</template>

<style>
.modal-form-address {
    z-index: 1000001;
    position: absolute;
    display: flex;
    top: 30px;
    left: 50px;
    
    align-items: center;
    justify-content: center;

    .popup-wrap {
        box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

        width: 600px;
        min-height: 360px;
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
            padding: 5px 10px 5px 10px;

            .search-wrap {
                text-align: right;

                button {
                    display: inline-flex;
                    align-items: center;
                    margin-left: 1px;
                    height: 26px;
                    border: 1px solid #000;
                    background-color: #fff;
                    border-radius: 3px;
                    cursor: pointer;
                }
            }
            .list-wrap {
                position: relative;
                overflow-y: auto;

                margin: 10px 0 0 0;
                padding: 10px;
                border: 1px solid #ccc;
                height: 270px;

                .address {
                    display: flex;
                    padding: 5px;
                    border-bottom: 1px solid #ccc;

                    div {
                        flex: 1 1 0;
                        display: flex;
                        align-items: center;

                        &.juso {
                            display: block;
                            flex: none;
                            width: 440px;
                        }
                    }

                    .btn-wrap {
                        justify-content: end;
                    }
                }

                .no-data {
                    display: flex;
                    height: 100%;
                    align-items: center;
                    justify-content: center;
                    
                }
            }
        }
    }
}
</style>