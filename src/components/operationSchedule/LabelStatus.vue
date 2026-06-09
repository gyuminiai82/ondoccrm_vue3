<script setup>
defineProps({
    status: Object
})
</script>
<template>
    <div class="label-status-wrap" v-bind:style="{backgroundColor:status.background_color, color:status.color}">
        {{ status.name }}
    </div>
</template>

<style scoped>
.label-status-wrap {
    display: inline-block;

    border: 1px solid #000;
    padding: 0 5px;
    margin: 0 1px;

    font-size: 12px;
}
</style>