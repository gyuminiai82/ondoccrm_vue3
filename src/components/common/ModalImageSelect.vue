코드를 확인해보니 이미지가 canvas에 그려지지 않는 문제의 원인을 찾았습니다. 주요 문제점들은:

Canvas 요소가 조건부 렌더링됨: v-if="imagePreview"로 인해 canvas가 나중에 생성되는데, 이미지 로드 시점에는 아직 canvas가 DOM에 없을 수 있습니다.
타이밍 이슈: 이미지가 로드되고 canvas에 그리는 시점과 Vue의 DOM 업데이트 타이밍이 맞지 않을 수 있습니다.

아래는 수정된 코드입니다:
vue<script setup>
import { ref, onMounted, nextTick } from 'vue'
import IconClose from '../icons/IconClose.vue'

const props = defineProps({
    dynamicId: String
})

const emit = defineEmits(['modalClose', 'imageSelect'])

const fileInput = ref(null)
const canvas = ref(null)
const imagePreview = ref(null)
const selectedFile = ref(null)

const openFileDialog = () => {
    fileInput.value?.click()
}

const handleFileSelect = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
        alert('이미지 파일만 선택할 수 있습니다.')
        return
    }

    selectedFile.value = file

    const reader = new FileReader()
    reader.onload = async (e) => {
        // 먼저 이미지 미리보기 URL 설정
        imagePreview.value = e.target.result
        
        // DOM 업데이트 대기
        await nextTick()
        
        const img = new Image()
        img.onload = () => {
            const ctx = canvas.value?.getContext('2d')
            if (!ctx || !canvas.value) {
                console.error('Canvas를 찾을 수 없습니다.')
                return
            }

            // Canvas 크기 설정 (최대 800x600)
            const maxWidth = 800
            const maxHeight = 600
            let width = img.width
            let height = img.height

            if (width > maxWidth) {
                height = (height * maxWidth) / width
                width = maxWidth
            }
            if (height > maxHeight) {
                width = (width * maxHeight) / height
                height = maxHeight
            }

            canvas.value.width = width
            canvas.value.height = height
            ctx.drawImage(img, 0, 0, width, height)
        }
        img.onerror = () => {
            console.error('이미지 로드 실패')
            alert('이미지를 불러올 수 없습니다.')
        }
        img.src = e.target.result
    }
    reader.onerror = () => {
        console.error('파일 읽기 실패')
        alert('파일을 읽을 수 없습니다.')
    }
    reader.readAsDataURL(file)
}

const handleConfirm = () => {
    if (selectedFile.value && canvas.value) {
        // Canvas를 base64로 변환
        const imageData = canvas.value.toDataURL('image/png')
        emit('imageSelect', {
            file: selectedFile.value,
            imageData: imageData
        })
        handleClose()
    }
}

const handleClose = () => {
    selectedFile.value = null
    imagePreview.value = null
    if (canvas.value) {
        const ctx = canvas.value.getContext('2d')
        ctx?.clearRect(0, 0, canvas.value.width, canvas.value.height)
    }
    if (fileInput.value) {
        fileInput.value.value = ''
    }
    emit('modalClose', {})
}
</script>

<template>
    <div class="modal-image-select" v-bind:id="dynamicId">
        <div class="popup-wrap">
            <div class="title-wrap">
                <h2>이미지 선택</h2>
                <div class="close">
                    <IconClose v-on:click="handleClose" />
                </div>
            </div>
            <div class="content-wrap">
                <div class="file-select-area">
                    <input 
                        ref="fileInput" 
                        type="file" 
                        accept="image/*" 
                        style="display: none"
                        @change="handleFileSelect"
                    />
                    <button class="btn-select" v-on:click="openFileDialog">
                        이미지 선택
                    </button>
                    <button class="complete" v-on:click="handleConfirm" :disabled="!selectedFile">전송</button>
                </div>
                <div class="canvas-area" v-if="imagePreview">
                    <canvas ref="canvas"></canvas>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.modal-image-select {
    position: absolute;
    display: flex;

    top: -400px;
    left: 0;
    
    align-items: center;
    justify-content: center;

    .popup-wrap {
        width: 285px;
        box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

        min-height: 400px;
        max-height: 90vh;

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
            padding: 20px;
            max-height: calc(90vh - 150px);
            overflow-y: auto;

            .file-select-area {
                margin-bottom: 20px;
                text-align: center;

                button {
                    padding: 10px;
                    font-size: 14px;
                    width: 110px;
                    margin: 5px;
                    background-color: #009fe3;
                    color: #fff;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;

                    &:hover:not(:disabled) {
                        background-color: #0088cc;
                    }

                    &:disabled {
                        opacity: 0.5;
                        cursor: not-allowed;
                    }

                    &.complete {
                        width: 80px;
                    }
                }
            }

            .canvas-area {
                display: flex;
                justify-content: center;
                align-items: center;
                border: 1px solid #ccc;
                border-radius: 5px;
                padding: 10px;
                background-color: #f5f5f5;

                canvas {
                    max-width: 100%;
                    max-height: 500px;
                    border: 1px solid #ddd;
                    border-radius: 3px;
                }
            }
        }
    }
}
</style>

