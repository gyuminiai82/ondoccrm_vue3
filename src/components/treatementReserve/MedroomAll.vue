<script setup>
import { onMounted, onUpdated, ref, toRefs } from 'vue';
import { commonStore } from '@/stores/common'
import { medroomStore } from '@/stores/medroom'

const storeCommon = commonStore()
const storeMedroom = medroomStore()

onMounted(() => {
    //medroom watch
    const medroomWatch = () => {
        if(storeMedroom.medroomData == null) {
            setTimeout(() => {
                medroomWatch()
            }, 100)
        } else {
            //medroomData 비동기 가져왔을때
            if(storeCommon.dayCheckedMedroom == null) {
                let arrMedroom = []

                storeMedroom.medroomData.forEach((obj) => {
                    arrMedroom.push({code: obj.bmr_code, checked: true})
                })

                storeCommon.setDayCheckedMedroom(JSON.stringify(arrMedroom))
            }

            let dayCheckMedroom = JSON.parse(storeCommon.dayCheckedMedroom)

            let arrTempMedroom = []

            dayCheckMedroom.forEach(obj => {
                arrTempMedroom['medroom_'+obj.code] = obj.checked
            })

            arrCheckedMedroom.value = arrTempMedroom
        }
    }
    //medroom watch

    medroomWatch()
})

const arrCheckedMedroom = ref([])

const fnMedroomChange = () => {
    let arrMedroom = []

    document.querySelectorAll('input[name=medroomCode]').forEach((ele) => {
        arrMedroom.push({code: ele.value, checked: ele.checked})
    })

    storeCommon.setDayCheckedMedroom(JSON.stringify(arrMedroom))

    emit('changeMedroom', {})
}

const emit = defineEmits(['changeMedroom'])
</script>

<template>
    <div class="medroom-wrap">
        <div class="medroom">
            <span v-for="(medroomData, index) in storeMedroom.medroomData" >
                <input type="checkbox" class="btn-check" name="medroomCode" v-bind:id="'medroomCode'+medroomData.bmr_code" v-bind:value="medroomData.bmr_code" v-model="arrCheckedMedroom['medroom_'+medroomData.bmr_code]" v-on:change="fnMedroomChange">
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