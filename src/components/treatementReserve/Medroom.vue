<script setup>
import { onMounted, onUpdated, ref, toRefs } from 'vue';
import { commonStore } from '@/stores/common'
import { medroomStore } from '@/stores/medroom'

const storeCommon = commonStore()
const storeMedroom = medroomStore()
const selectedMedroom = ref()


onMounted(() => {
})

const arrCheckedMedroom = ref([])

const fnMedroomChange = () => {
    storeCommon.setMemberMedroom(storeCommon.memberMedroom)

    emit('changeMedroom', {})
}

const emit = defineEmits(['changeMedroom'])
</script>

<template>
    <div class="medroom-wrap">
        <div class="medroom">
            <span v-for="(medroomData, index) in storeMedroom.medroomData" >
                <input type="radio" class="btn-check" name="medroomCode" v-bind:id="'medroomCode'+medroomData.bmr_code" v-bind:value="medroomData.bmr_code" v-model="storeCommon.memberMedroom" v-on:change="fnMedroomChange">
                <label class="btn btn-outline-secondary" v-bind:for="'medroomCode'+medroomData.bmr_code">
                    {{ medroomData.bmr_name }}<span class="doctor">({{ medroomData.bmr_docname }})</span> 
                </label>
            </span>
        </div>
    </div>
</template>

<style scoped>
.medroom-wrap {
    .medroom {
        text-align: center;
        label {
            padding: 3px;
            margin: 3px;

            line-height: 20px;

            border: 1px solid #000;

            .doctor {
                font-size: 14px;
            }
        }
    }
}
</style>