<script setup>
import { defineProps } from 'vue';
import IconPlus from '@/components/icons/IconPlus.vue';
import IconTrash from '@/components/icons/IconTrash.vue';
import IconModify from '../icons/IconModify.vue';

const props = defineProps({
  munjin: Object,
  index: Number,
});

const fnAddItem = () => {
    props.munjin.items.push({item: ""})
}
</script>

<template>
    <div class="question-wrap">
        <div style="display: flex; align-items: center;">
            <span style="width: 20px; display: inline-block;">{{index+1}}.</span> 
            <input style="flex: 1 1 0;" type="text" name="question" placeholder="질문 입력" autocomplete="off" v-model="munjin.question"></input>
        </div>
        <div class="question-setting">
            <div class="setting-wrap">
                <div>
                    <label :for="`multi-${index}`">다중선택 여부</label>
                    <select :id="`multi-${index}`" v-model="munjin.multi">
                        <option value="Y">예</option>
                        <option value="N">아니오</option>
                    </select>
                </div>

                <div>
                    <label :for="`direction-${index}`">항목출력 방향</label>
                    <select :id="`direction-${index}`" v-model="munjin.direction">
                        <option value="column">세로</option>
                        <option value="row">가로</option>
                    </select>
                </div>
            </div>
            <div>
                <button v-on:click="fnAddItem"><IconPlus /> 항목추가</button>
            </div>
        </div>
        <div class="item-wrap">
            <input type="text" placeholder="항목 입력" autocomplete="off" v-for="item in munjin.items" v-model="item.item">
        </div>
    </div>
</template>

<style scoped>
.question-wrap {
    display: flex;
    flex-direction: column;
    gap: 10px;
    border: 1px solid #999;
    border-radius: 5px;
    box-shadow: 0 0 2px rgba(0,0,0,0.5);
    padding: 10px;

    .question-setting {
        display: flex;
        gap: 10px;
        justify-content: space-between;

        .setting-wrap {
            display: flex;
            gap: 10px;

            div {
                display: flex;
                align-items: center;
                gap: 10px;
            }
        }
    }

    .item-wrap {
        display: flex;
        flex-direction: column;
        gap: 5px;
    }
}
</style>