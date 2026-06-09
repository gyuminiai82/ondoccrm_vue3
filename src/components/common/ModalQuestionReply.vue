<script setup>
import { defineProps, computed } from 'vue';
import IconClose from '../icons/IconClose.vue'

const props = defineProps({
  question_reply: String
});

const parsedQuestionReply = computed(() => {
  if (!props.question_reply) return null;
  try {
    return JSON.parse(props.question_reply);
  } catch (error) {
    console.error('JSON 파싱 에러:', error);
    return null;
  }
});

const emit = defineEmits(['modalClose'])
</script>

<template>
    <div class="modal-alert">
        <div class="popup-wrap">
            <div class="title-wrap">
                <h2>문진 내역</h2>
                <div class="close">
                    <IconClose v-on:click="emit('modalClose', {})" />
                </div>
            </div>
            <div class="content-wrap">
              <div v-if="parsedQuestionReply">
                <div class="reply-title" v-if="parsedQuestionReply.reply_title">
                  <h3>{{ parsedQuestionReply.reply_title }}</h3>
                </div>
                <div class="reply-content" v-if="parsedQuestionReply.reply_content && parsedQuestionReply.reply_content.length > 0">
                  <div v-for="(question, index) in parsedQuestionReply.reply_content" :key="index" class="question-item">
                    <div class="question-title">{{ question.question_title }}</div>
                    <div class="question-items" :class="'direction-' + question.direction">
                      <div v-for="(item, itemIndex) in question.items" :key="itemIndex" class="item">
                        <input class="mr-1" :type="(question.multi=='N') ? 'radio' : 'checkbox'" :id="`item-${index}${itemIndex}`" :name="`item-${index}`" :checked="item.checked" disabled>
                        {{ item.item }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div v-else>
                문진 내역이 없습니다.
              </div>
            </div>
            <div class="btn-wrap">
                <button class="active" v-on:click="emit('modalClose', {})">확 인</button>
            </div>
        </div>
    </div>

    <div class="modal-background">

    </div>
</template>

<style scoped>
.modal-alert {
    z-index: 100000001;
    position: fixed;
    display: flex;

    top: 0;
    left: 0;

    width: 90vw;
    height: 90vh;
    
    align-items: center;
    justify-content: center;

    .popup-wrap {
        box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

        width: 600px;
        min-height: 100px;

        margin-bottom: 200px;
        margin-left: 200px;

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
            padding: 20px 20px 0 20px;
            max-height: 50vh;
            overflow-y: auto;

            .reply-title {
                margin-bottom: 20px;
                
                h3 {
                    margin: 0;
                    font-size: 18px;
                    font-weight: bold;
                    color: #333;
                }
            }

            .reply-content {
                .question-item {
                    margin-bottom: 20px;
                    padding-bottom: 15px;
                    border-bottom: 1px solid #eee;

                    &:last-child {
                        border-bottom: none;
                    }

                    .question-title {
                        font-size: 16px;
                        font-weight: bold;
                        margin-bottom: 10px;
                    }

                    .question-items {
                        &.direction-row {
                            display: flex;
                            flex-wrap: wrap;
                            gap: 10px;
                        }

                        &.direction-column {
                            display: flex;
                            flex-direction: column;
                            gap: 8px;
                        }

                        .item {
                            display: flex;
                            align-items: center;
                            gap: 8px;
                            padding: 5px 10px;
                            border: 1px solid #ccc;
                            border-radius: 4px;

                            input {
                                accent-color: #009fe3;
                                margin-right: 6px;

                                &:disabled {
                                    opacity: 1;
                                }
                            }

                            .item-check {
                                color: #009fe3;
                                font-weight: bold;
                            }

                            .item-text {
                                font-size: 14px;
                                color: #333;
                            }
                        }
                    }
                }
            }
        }

        .btn-wrap {
            padding: 20px 0 20px 0;

            text-align: center;

            button {
                font-size: 24px;
                width: 100px; margin: 5px 20px; padding: 10px;}
        }
    }
}

.modal-background {
    z-index: 100000000;
    position: fixed;
    
    top: 0;
    left: 0;

    width: 100vw;
    height: 100vh;

    background-color: #ccc;
    opacity: 0.5;
}
</style>