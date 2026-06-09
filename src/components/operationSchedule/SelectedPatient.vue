<script setup>
defineProps({
    patient: Object
})
</script>

<template>
    <div v-if="patient.name" class="selected-patient-wrap item-move">
        {{ patient.name }}
        <input type="hidden" name="item" v-bind:value="encodeURI(JSON.stringify(patient))">
    </div>
</template>

<style scoped>
.selected-patient-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 60px;
    height: 40px;
    border: 1px solid #bbb;

    background-color: #efefef;
    cursor: cell;
}
</style>