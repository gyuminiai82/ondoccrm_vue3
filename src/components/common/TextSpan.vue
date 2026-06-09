<script setup>
defineProps({
    message: String
})
import { ref, onMounted, inject } from 'vue'
import { commonStore } from '@/stores/common'

const storeCommon = commonStore()
</script>

<template>
    <span v-html="message" :style="{fontSize: storeCommon.fontSizeScale + 'em', lineHeight: storeCommon.fontSizeScale + 'em'}"></span>
</template>

<style scoped>
span {
    display: flex;
    justify-content: center;
    padding: 5px 0;
}
</style>