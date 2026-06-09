<script setup>
defineProps({
    startTime: String,
    endtime: String
})
import { getCurrentInstance , onMounted, onUnmounted, ref, inject } from 'vue'

const util = inject('util')
const stringUtil = inject('stringUtil')

const range = ref([])
const sliding = ref(false)
const startTime = ref('')
const endTime = ref('')

let selectedBar = null
let flatPointTime = 'start'
let instance = getCurrentInstance()

onMounted(() => {
    const arrRange = []

    for(let i=0; i<17; i++) {
        arrRange.push({left: (i*67)-5+'px', time: (i+6)+':00', val: String(i+6).padStart(2, '0')+'00'})
        if(i != 16) arrRange.push({left: (i*67)-5+33+'px', time: (i+6)+':30', val: String(i+6).padStart(2, '0')+'30'})
    }

    range.value = arrRange

    util.setEvent('mousedown', document.querySelector('.'+'range_'+instance.uid+' .bar'), bodyMouseDown)
    util.setEvent('mousemove', document.querySelector('.'+'range_'+instance.uid+' .bar'), bodyMouseMove)
    util.setEvent('mouseup', document.querySelector('.'+'range_'+instance.uid+' .bar').closest('.section-row'), bodyMouseUp)
    util.setEvent('mouseleave', document.querySelector('section'), bodyMouseLeave)
})

onUnmounted(() => {
    let eleBar = document.querySelector('.'+'range_'+instance.uid+' .bar')
    if(eleBar) document.querySelector('.'+'range_'+instance.uid+' .bar').removeEventListener('mousedown', bodyMouseDown)
    if(eleBar) document.querySelector('.'+'range_'+instance.uid+' .bar').removeEventListener('mousemove', bodyMouseMove)
    if(eleBar) document.querySelector('.'+'range_'+instance.uid+' .bar').closest('.section-row').removeEventListener('mouseup', bodyMouseUp)
    if(document.querySelector('section')) document.querySelector('section').removeEventListener('mouseleave', bodyMouseLeave)
})

const bodyMouseDown = (e) => {
    let ele = e.target
    selectedBar = ele

    if(!ele.classList.contains('point-select')) return

    if(ele.classList.contains('start-time')) flatPointTime = 'start'
    if(ele.classList.contains('end-time')) flatPointTime = 'end'

    sliding.value = true
    
    setTimeout(() => {
        document.querySelector('.'+'range_'+instance.uid+' .point-select-slide').style.left = ele.closest('.point').style.left
    }, 1)
}

const bodyMouseMove = (e) => {
    let ele = e.target
    
    if(!selectedBar) return

    if(sliding.value) {
        if(ele.classList.contains('point')) {
            if(flatPointTime == 'start') {
                let startPoint = parseInt(ele.querySelector('input[name=time]').value)
                let endPoint = parseInt(endTime.value)
            
                startTime.value = ele.querySelector('input[name=time]').value

                if(startPoint > endPoint) startTime.value = endPoint
            }
            if(flatPointTime == 'end') {
                let startPoint = parseInt(startTime.value)
                let endPoint = parseInt(ele.querySelector('input[name=time]').value)

                endTime.value = ele.querySelector('input[name=time]').value

                if(startPoint > endPoint) endTime.value = startPoint
            }

            setTimeout(() => {
                fnDrawBar()

                document.querySelector('.'+'range_'+instance.uid+' .point-select-slide').style.left = ele.style.left
            }, 1)
            
        }
    }
}

const bodyMouseUp = (e) => {
    if(!selectedBar) return

    selectedBar = null
    emit('rangeChange', {startTime: startTime.value, endTime: endTime.value})
    if(sliding.value) sliding.value = false
}

const bodyMouseLeave = (e) => {

    if(!selectedBar) return

    selectedBar = null
    emit('rangeChange', {startTime: startTime.value, endTime: endTime.value})
    if(sliding.value) sliding.value = false
}

const setDefaultTime = (obj) => {
    startTime.value = obj.start_time
    endTime.value = obj.end_time

    setTimeout(() => {
        fnDrawBar()
    }, 1)
}

const fnDrawBar = () => {
    let eleStartTime = document.querySelector('.'+'range_'+instance.uid+' .start-time')
    let eleEndTime = document.querySelector('.'+'range_'+instance.uid+' .end-time')

    let eleRangeBar = document.querySelector('.'+'range_'+instance.uid+' .range-bar')

    try {
        let left = parseInt(eleStartTime.closest('.point').style.left)
        let width = parseInt(eleEndTime.closest('.point').style.left) - left

        eleRangeBar.style.left = left + 5 + 'px'
        eleRangeBar.style.width = width + 'px'
    } catch (error) {
        eleRangeBar.style.width = 0
    }
}

let emit = defineEmits(['rangeChange'])
defineExpose( {setDefaultTime, startTime, endTime} )
</script>

<template>
    <div class="range-wrap" v-bind:class="'range_'+instance.uid">
        <div class="bar">
            <div class="point" v-for="point in range" v-bind:style="{left: point.left}" v-bind:class="'point_'+point.val">
                <div class="point-wrap">
                    <span class="time">
                        {{ point.time }}
                        <input type="hidden" name="time" v-model="point.val">
                    </span>
                </div>
                <div v-if="startTime && startTime==point.val" class="point-select start-time"></div>
                <div v-if="endTime && endTime==point.val" class="point-select end-time"></div>
            </div>
            <div v-if="sliding" class="point-select-slide"></div>
            <div class="range-bar"></div>
        </div>
    </div>
</template>

<style scoped>
.range-wrap {
    display: flex;
    width: 100%;
    height: 20px;

    align-items: center;

    .bar {
        position: relative;
        display: inline-block;
        margin: 5px 0;
        width: 1080px;
        height: 14px;
        border-radius: 5px;

        background-color: #efefef;

        .point {
            position: absolute;
            top: -2px;
            display: inline-block;
            width: 18px;
            height: 18px;

            border-radius: 6px;

            background-color: #ddd;
            cursor: pointer;

            .point-wrap {
                position: relative;

                .time {
                    position: absolute;

                    top: 15px;
                    left: -6px;

                    font-size: 10px;
                    color: #333;
                }
            }

            .point-select {
                position: absolute;
                display: inline-block;
                width: 18px;
                height: 18px;

                border-radius: 6px;

                background-color: #0189c3;
            }
        }

        .point-select-slide {
            z-index: 1;
            position: absolute;
            display: inline-block;

            top: -2px;
            left: -1000px;
            width: 18px;
            height: 18px;

            border-radius: 6px;

            background-color: #003e58;

            cursor: pointer;
        }

        .range-bar {
            pointer-events: none;
            
            position: absolute;
            top: 0;
            left: 0;

            width: 0;
            height: 14px;

            background-color: #0189c3;
        }
    }
}
</style>