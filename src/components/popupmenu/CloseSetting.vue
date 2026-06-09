<script setup>
import { onMounted, onUpdated, ref, inject } from 'vue'

const position = ref({x: -1000, y: -1000})

const setPosition = (obj) => {
    console.log('setPosition')
    
    let docWidth = document.documentElement.clientWidth
    let docHeight = document.documentElement.clientHeight
    let propPopup = document.querySelector('.close-setting-wrap').getBoundingClientRect()

    if(docWidth < obj.x + propPopup.width) obj.x = obj.x - propPopup.width
    if(docHeight < obj.y + propPopup.height) obj.y = obj.y - propPopup.height
    
    position.value = obj
}

defineExpose( {setPosition} )
</script>

<template>
    <div class="close-setting-wrap" v-bind:style="{top: position.y + 'px', left: position.x + 'px'}" style="width: 150px;">
        <div class="popup-menu setting-block">
            휴진설정
        </div>
        <div class="popup-menu setting-block-cancel">
            휴진설정취소
        </div>
    </div>
</template>

<style scoped>
.close-setting-wrap {
    z-index: 99;
    position: absolute;
    top: 0;
    left: 0;

    background-color: #fff;
    border: 1px solid #000;
    border-radius: 5px;

    box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

    .popup-menu {
        border: 1px solid #ccc;
        padding: 0 20px;
        margin: 1px;
        font-size: 16px;

        cursor: pointer;
    }

    .popup-menu:hover {
        color: #fff;
        background-color: #6c757d;
    }
}
</style>