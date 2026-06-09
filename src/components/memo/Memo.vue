<script setup>
import { ref, onMounted, inject, watch } from 'vue'
import { commonStore } from '@/stores/common'
import { memoStore } from '@/stores/memo'
import { calendarStore } from '@/stores/calendar'
import Loading from '../common/Loading.vue'
import IconPerson from '../icons/IconPerson.vue'
import IconX from '../icons/IconX.vue'
import IconPlus from '../icons/IconPlus.vue'
import IconMegaphone from '../icons/IconMegaphone.vue'
import ModalImageSelect from '../common/ModalImageSelect.vue'
import dayjs from 'dayjs'

const util = inject('util')
const stringUtil = inject('stringUtil')

const today = dayjs()

const storeCommon = commonStore()
const storeMemo = memoStore()
const storeCalendar = calendarStore()

const formMemo = ref({
    memo_idx: '', memo_date: today.format('YYYYMMDD'), notice_yn: 'N', memo: '', memo_image: ''
})

const defaultMemo = ref({
    memo_idx: '', memo_date: today.format('YYYYMMDD'), notice_yn: 'N', memo: '', memo_image: ''
})

const loading = ref(false)
const showImageModal = ref(false)

onMounted(() => {
    fnMemoList()
})

const fnMemoRefreshList = () => {
    storeMemo.getMemoMonthList(today.format('YYYYMMDD'))
    .then((data) => {
        if(JSON.stringify(data) != JSON.stringify(storeMemo.memoMonthList)) {
            storeMemo.memoMonthList = data
        }
    })

    storeMemo.getMemoDayList(today.format('YYYYMMDD'))
    .then((data) => {
        if(JSON.stringify(data) != JSON.stringify(storeMemo.memoDayList)) {
            storeMemo.memoDayList = data
        }
    })

}

const fnMemoList = () => {
    loading.value = true

    let promiseMemo = []

    promiseMemo.push(storeMemo.getMemoMonthList(today.format('YYYYMMDD'))
    .then((data) => {
        storeMemo.memoMonthList = data

        return true
    }))

    promiseMemo.push(storeMemo.getMemoDayList(today.format('YYYYMMDD'))
    .then((data) => {
        storeMemo.memoDayList = data

        return true
    })
    .finally(() => {
        // setTimeout(() => {
        //     document.querySelector('.memo-list-wrap').scrollTo(0, document.querySelector('.memo-list-wrap').scrollHeight)
        //     document.querySelector('.memo-list-wrap').scrollTop = 0
        // }, 1)
    }))

    Promise.all(promiseMemo)
    .then(values => {
        console.log(values);
    })
    .catch(error => {
        emit('alertMessage', '서버가 정상적으로 작동하지 않습니다.')
    })
    .finally(() => {
        loading.value = false
    })
}

const fnMemoInsert = () => {
    if(formMemo.value.memo.length == 0) {
        emit('alertMessage', '메모내용을 입력하세요.')

        return
    }
    
    loading.value = true

    formMemo.value.notice_yn = (formMemo.value.notice_yn == true) ? 'Y': 'N'

    storeMemo.insertMemo(formMemo.value)
    .then((data) => {
        if(data.status == '200') {
            fnMemoList()
            
            formMemo.value = {...defaultMemo.value}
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

let tempObjDelete = null
const fnMemoDelete = (obj) => {
    tempObjDelete = obj

    emit('confirmMessage', '정말로 삭제하시겠습니까?')
}

const fnMemoDeleteComplete = () => {
    loading.value = true
    storeMemo.deleteMemo(tempObjDelete)
    .then((data) => {
        if(data.status == '200') {
            fnMemoList()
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

const fnOpenImageModal = () => {
    showImageModal.value = true
}

const fnImageSelect = (imageData) => {
    loading.value = true

    formMemo.value.notice_yn = 'N';
    formMemo.value.memo_image = imageData.imageData;

    storeMemo.insertMemo(formMemo.value)
    .then((data) => {
        if(data.status == '200') {
            fnMemoList()
            
            formMemo.value = {...defaultMemo.value}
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

const fnImageModalClose = () => {
    showImageModal.value = false
}

const largeImageUrl = ref('')
const fnShowLargeImage = (url) => {
    largeImageUrl.value = url
}

const fnCloseLargeImage = () => {
    largeImageUrl.value = ''
}

const emit = defineEmits(['alertMessage', 'confirmMessage'])
defineExpose({fnMemoRefreshList, fnMemoDeleteComplete})
</script>

<template>
<div class="memo-wrap">
    <h2>일일메모</h2>
    <div class="memo-list-wrap">
        <div class="notice-wrap">
            <div v-for="memo in storeMemo.memoMonthList" class="memo" >
                <div class="info" v-bind:class="(storeCommon.memberId == memo.write_id)? 'me': ''">
                    
                    <div class="person">
                        <IconPerson /> 
                    </div>
                    <div class="writer" v-if="storeCommon.memberId != memo.write_id">
                        {{memo.write_id}}({{memo.write_name}}) / <small>{{stringUtil.toDateTime(memo.write_date)}}</small>
                    </div>
                    <div class="writer" v-if="storeCommon.memberId == memo.write_id">
                        <small>{{stringUtil.toDateTime(memo.write_date)}}</small> / {{memo.write_id}}({{memo.write_name}}) 
                    </div>
                </div>
                <div class="memo-content" v-bind:class="(storeCommon.memberId == memo.write_id)? 'me': '', (memo.notice_yn == 'Y')? 'notice': ''">
                    <div class="notice" v-if="memo.notice_yn == 'Y'">
                        <IconMegaphone />
                    </div>
                    <span v-html="memo.memo.replaceAll('\r\n', '<br>').replaceAll('\n', '<br>')"></span>
                    
                    <button class="btn-del" v-if="storeCommon.memberId == memo.write_id" v-on:click="fnMemoDelete(memo)">
                        <IconX />
                    </button>
                </div>
            </div>
        </div>
        <div class="day-wrap">
            <div v-for="memo in storeMemo.memoDayList" class="memo" >
                <div class="info" v-bind:class="(storeCommon.memberId == memo.write_id)? 'me': ''">
                    
                    <div class="person">
                        <IconPerson /> 
                    </div>
                    <div class="writer" v-if="storeCommon.memberId != memo.write_id">
                        {{memo.write_id}}({{memo.write_name}}) / <small>{{stringUtil.toDateTime(memo.write_date)}}</small>
                    </div>
                    <div class="writer" v-if="storeCommon.memberId == memo.write_id">
                        <small>{{stringUtil.toDateTime(memo.write_date)}}</small> / {{memo.write_id}}({{memo.write_name}}) 
                    </div>
                </div>
                <div v-if="memo.memo" class="memo-content" v-bind:class="(storeCommon.memberId == memo.write_id)? 'me': '', (memo.notice_yn == 'Y')? 'notice': ''">
                    <div class="notice" v-if="memo.notice_yn == 'Y'">
                        <IconMegaphone />
                    </div>
                    <span v-html="memo.memo.replaceAll('\r\n', '<br>').replaceAll('\n', '<br>')"></span>
                    
                    <button class="btn-del" v-if="storeCommon.memberId == memo.write_id" v-on:click="fnMemoDelete(memo)">
                        <IconX />
                    </button>
                </div>
                <div v-if="memo.memo_image" class="memo-content" v-bind:class="(storeCommon.memberId == memo.write_id)? 'me': '', (memo.notice_yn == 'Y')? 'notice': ''">
                    <div class="notice" v-if="memo.notice_yn == 'Y'">
                        <IconMegaphone />
                    </div>
                    <img :src="memo.memo_image" style="width: 100%; cursor: pointer;" @click="fnShowLargeImage(memo.memo_image)">
                    
                    <button class="btn-del" v-if="storeCommon.memberId == memo.write_id" v-on:click="fnMemoDelete(memo)">
                        <IconX />
                    </button>
                </div>
            </div>
        </div>
    </div>
    <div class="memo-write-wrap">
        <div>
            <label for="notice_yn">공지</label>
            <input type="checkbox" id="notice_yn" v-model="formMemo.notice_yn">
            <input type="text" v-model="formMemo.memo" @keyup.enter="fnMemoInsert">
        </div>
        <div class="flex">
            <button class="plus" v-on:click="fnOpenImageModal">
                <IconPlus />
            </button>
            <button v-on:click="fnMemoInsert">
                메모작성
            </button>
        </div>

        <ModalImageSelect 
            v-if="showImageModal" 
            dynamicId="modalImageSelect" 
            @modalClose="fnImageModalClose"
            @imageSelect="fnImageSelect"
        />
    </div>

    <Loading v-if="loading" />
    
    <Teleport to="body">
        <div v-if="largeImageUrl" class="image-viewer-modal" @click.self="fnCloseLargeImage">
            <div class="image-viewer-content">
                <button class="btn-close" @click="fnCloseLargeImage">
                    <IconX />
                </button>
                <img :src="largeImageUrl" />
            </div>
        </div>
    </Teleport>
</div>
</template>

<style scoped>
.image-viewer-modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.7);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 999999;
}

.image-viewer-content {
    position: relative;
    max-width: 90%;
    max-height: 90%;
    background: transparent;
    
    img {
        max-width: 100%;
        max-height: 80vh;
        object-fit: contain;
        border-radius: 5px;
    }

    .btn-close {
        position: absolute;
        top: -40px;
        right: 0;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: none;
        background-color: #fff;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
    }
}

.memo-wrap {
    margin: 10px 5px;
    overflow: hidden;
    width: 290px;

    h2 {
        font-size: 16px;
        font-weight: bold;
    }

    .memo-list-wrap {
        margin: 5px 0;
        padding: 5px;

        overflow-y: auto;

        border: 1px solid #999;
        border-radius: 5px;
        height: 45vh;

        display: flex;
        flex-direction: column;
        
        .notice-wrap {
        }

        .day-wrap {
        }

        .memo {
            .info {
                display: flex;

                &.me {
                    justify-content: end;
                }

                .person {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 1.6rem;
                    height: 1.6rem;
                    margin-right: 2px;
                    border: 1px solid #000;
                    border-radius: 50%;

                    background-color: #fff9b7;
                }
                .writer {
                    margin: 0 2px;
                }
            }

            .memo-content {
                display: flex;
                position: relative;
                margin: 2px 50px 10px 0;
                padding: 5px 20px 5px 5px;
                border: 1px solid #000;
                border-radius: 5px;

                box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

                &.me {
                    margin: 2px 0 10px 50px;
                }

                &.notice {
                    background-color: #fff1e2;
                }

                .notice {
                    margin: 0 5px 0 0;
                }

                button {
                    position: absolute;
                    display: flex;
                    top: 3px;
                    right: 3px;
                    border: none;
                    padding: 0;
                    background-color: rgba(0, 0, 0, 0);
                    box-shadow: none;
                }
            }
        }
    }

    .memo-write-wrap {
        position: relative;
        display: flex;
        flex-direction: column;

        div {
            margin: 3px;
            display: flex;
            align-items: center;
            flex: 2 1 0;

            #notice_yn {
                margin: 3px;
                width: 20px;
                height: 20px;
            }

            div {
                &.flex {
                    display: flex;

                    button {
                        flex: 1;
                    }
                }
            }
        }
        input[type=text] {
            flex: 5 1 0;
        }

        button {
            margin-left: 5px;
            height: 30px;
            line-height: 14px;
            flex: 1 1 0;

            background-color: #fff;

            &.plus {
                width: 30px;
                min-width: 30px;
                max-width: 30px;
                flex: 0 0 30px;
                margin-left: 0;
            }
        }
    }
}
</style>
