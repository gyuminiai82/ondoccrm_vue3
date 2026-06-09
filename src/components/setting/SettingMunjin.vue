<script setup>
import { onMounted, ref } from 'vue';
import { manlessQuestionStore } from '@/stores/manlessQuestion';
import MunjinQuestion from './MunjinQuestion.vue';
import Loading from '../common/Loading.vue';
import ModalConfirm from '../common/ModalConfirm.vue';
import IconPlus from '@/components/icons/IconPlus.vue';
import IconTrash from '@/components/icons/IconTrash.vue';
import IconModify from '../icons/IconModify.vue';
import IconArrowUp from '../icons/IconArrowUp.vue';
import IconArrowDown from '../icons/IconArrowDown.vue';

const storeManlessQuestion = manlessQuestionStore()

const confirmMessage = ref('');
const loading = ref(false);
const type = ref('insert');
const form = ref({"question_idx":"", "question_title":"", "use_yn":"Y", "question_content":[
        {"question":"","multi":"N","direction":"column","items":[{"item":""},{"item":""}]}
    ]
});

const initForm = {"question_idx":"", "question_title":"", "use_yn":"Y", "question_content":[
        {"question":"","multi":"N","direction":"column","items":[{"item":""},{"item":""}]}
    ]
}

onMounted(() => {
    actionComplete()
})

const actionComplete = () => {
    storeManlessQuestion.getList()
}

const fnNewInsert = () => {
    type.value = 'insert'
    form.value = {...initForm}
}

const fnAddQuestion = () => {
    form.value.question_content.push({"question":"","multi":"N","direction":"column","items":[{"item":""},{"item":""}]})
    setTimeout(() => {
        window.scrollTo(0, document.body.scrollHeight)
    }, 100)
}

const fnQuestionSort = (direction, obj, idx) => {
	let tempObj = null;
	if (direction == 'up') {
		tempObj = storeManlessQuestion.list[idx - 1];
	} else if (direction == 'down') {
		tempObj = storeManlessQuestion.list[idx + 1];
	}

	let arrTemp = [];
	arrTemp.push({ question_idx: obj.question_idx, sort: tempObj.sort });
	arrTemp.push({ question_idx: tempObj.question_idx, sort: obj.sort });

	loading.value = true;
	storeManlessQuestion
		.updateSort({ arrManlessQuestion: JSON.stringify(arrTemp) })
		.then(data => {
			if (data.status == '200') {
				actionComplete()
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnUpdate = (obj) => {
    type.value = 'update'

    form.value.question_idx = obj.question_idx
    form.value.question_title = obj.question_title
    form.value.use_yn = obj.use_yn
    form.value.question_content = JSON.parse(decodeURIComponent(obj.question_content))
}

let tempObjDelete = null;
const fnDelete = obj => {
	tempObjDelete = obj;

	confirmMessage.value = '정말로 삭제하시겠습니까?';
};

const fnDeleteComplete = () => {
    confirmMessage.value = '';
    loading.value = true
    storeManlessQuestion.del(tempObjDelete)
    .then(data => {
        actionComplete()
    })
    .finally(() => {
        loading.value = false
    })
}

const fnNewSave = () => {
    if(form.value.question_title.trim().length === 0) emit('alertMessage', '문진명을 입력하세요.')

    loading.value = true
    storeManlessQuestion.insert(form.value)
    .then(data => {
        actionComplete()
        form.value = {...initForm}
    })
    .finally(() => {
        loading.value = false
    })
}

const fnModifySave = () => {
    if(form.value.question_title.trim().length === 0) emit('alertMessage', '문진명을 입력하세요.')

    loading.value = true
    storeManlessQuestion.update(form.value)
    .then(data => {
        actionComplete()
        setTimeout(() => {
            form.value = {...initForm}
        })
    })
    .finally(() => {
        loading.value = false
    })
}

const emit = defineEmits(['alertMessage']);
</script>

<template>
    <div class="munjin-wrap">
        <section>
            <h2>문진리스트</h2>
            <div class="wrap">
				<div class="section-column">
                    <div class="item-wrap">
                        <table>
                            <colgroup>
                                <col width="*" />
                                <col width="80px" />
                                <col width="80px" />
                                <col width="80px" />
                            </colgroup>
                            <thead>
                                <tr>
                                    <th>문진명</th>
                                    <th>사용여부</th>
                                    <th>순서</th>
                                    <th>관리</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(question, index) in storeManlessQuestion.list">
                                    <td>{{ question.question_title }}</td>
                                    <td>{{ question.use_yn }}</td>
                                    <td>
                                        <button
                                            v-if="index != 0"
                                            v-bind:class="index != storeManlessQuestion.list.length - 1 ? 'mr-5' : ''"
                                            v-on:click="fnQuestionSort('up', question, index)"
                                        >
                                            <IconArrowUp />
                                        </button>
                                        <button
                                            v-if="index != storeManlessQuestion.list.length - 1"
                                            v-on:click="fnQuestionSort('down', question, index)"
                                        >
                                            <IconArrowDown />
                                        </button>
                                    </td>
                                    <td>
                                        <button class="mr-5" v-on:click="fnUpdate(question)">
                                            <IconModify />
                                        </button>
                                        <button v-on:click="fnDelete(question)"><IconTrash /></button>
                                    </td>
                                </tr>
                                <tr v-if="storeManlessQuestion.list.length == 0">
                                    <td colspan="5">등록된 데이터가 없습니다.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>

        <section>
            <h2>문진등록</h2>
            <div class="detail-wrap">
				<div class="btn-wrap">
                    <button class="right" v-on:click="fnNewInsert"><IconPlus /> 신규등록</button>

                    <div style="display: flex; gap: 5px;">
                        <label for="use_yn">문진 사용여부</label>
                        <select id="use_yn" v-model="form.use_yn">
                            <option value="Y">사용함</option>
                            <option value="N">사용안함</option>
                        </select>
                    </div>
                </div>
                <div class="input-title-wrap">
                    <input type="text" placeholder="문진명" autocomplete="off" v-model="form.question_title">
                </div>
                <div class="input-wrap">
                    <MunjinQuestion v-for="(munjin, index) in form.question_content" :munjin :index />
                    
                    <div class="question-button-wrap">
                        <button v-on:click="fnAddQuestion"><IconPlus /> 질문추가</button>
                    </div>
                </div>
            </div>

            <div class="btn-save-wrap">
                <button v-if="type == 'insert'" class="right active" v-on:click="fnNewSave">저장하기</button>
                <button v-if="type ==  'update'" class="right active" v-on:click="fnModifySave">수정하기</button>
            </div>
        </section>

        <Loading v-if="loading" />
        <ModalConfirm
            v-if="confirmMessage"
            dynamicId="modalConfirm"
            :msg="confirmMessage"
            @modalClose="confirmMessage = ''"
            @exYes="fnDeleteComplete"
        />
    </div>
</template>

<style scoped>
.munjin-wrap {
    section {
		box-shadow: 5px 5px 5px 5px #efefef;

		width: 800px;
		margin-top: 30px;
		position: relative;
		padding: 10px;

		border: 1px solid #ccc;
		border-radius: 5px;

		h2 {
			position: absolute;
			top: -10px;

			padding: 0 5px;

			font-size: 14px;
			font-weight: bold;
			color: #999;

			background-color: #fff;
		}

        .wrap {
			display: flex;

			.section-column {
				flex: 1 1 0;

				padding: 10px;

				.item-wrap {
					margin: 10px 0 0 0;
					padding: 10px;

					border: 1px solid #ccc;
					border-radius: 5px;

					.scroll-wrap {
					}

					table {
						width: 100%;
						border-collapse: separate;
						border-spacing: 0;

						border-left: 1px solid #000;

						thead {
							position: sticky;
							background-color: #efefef;
							top: 0;

							tr {
								th {
									border-top: none !important;
									border-bottom: none !important;
									box-shadow: inset 0 1px 0 #000000, inset 0 -1px 0 #000000;
									padding: 1px 0;
								}
							}
						}

						tbody:nth-of-type(1) {
							tr:nth-of-type(1) {
								td {
									border-top: none !important;
								}
							}
						}

						tr {
							th,
							td {
								padding: 5px 0;
								text-align: center;
								border-right: 1px solid #000;
								border-bottom: 1px solid #000;

								button {
									border: 1px solid #000;
									background-color: #fff;

									svg {
										display: flex;
									}
								}

								svg {
									cursor: pointer;
								}
							}

							td .color {
								display: inline-block;
								padding: 1px 10px;
								width: 70px;
								vertical-align: middle;
								border: 1px solid #000;
							}
						}
					}
				}
            }
        }

        .detail-wrap {
            .btn-wrap {
                position: relative;

                width: 100%;
                padding: 10px 5px;

                button {
                    display: block;
                    margin: 0 5px;
                    padding: 9 5px;
                    height: 30px;

                    border: 1px solid #000;

                    background-color: #fff;

                    &.right {
                        margin-left: auto;
                    }
                }
            }

            .input-title-wrap {
            }

            .input-wrap {
                margin: 30px 0 0 0;
                
                label {
                    padding-right: 5px;
                }
                
                .question-wrap:not(:first-of-type) {
                    margin-top: 10px;
                }

                .question-button-wrap {
                    padding: 10px 0;
                    text-align: right;
                }
            }

            input {
                width: 100%;
                padding: 5px;
            }
        }

        .btn-save-wrap {
            position: relative;

            width: 100%;
            padding: 10px 0;
            text-align: center;

            button {
                padding: 5px 10px;
                font-size: 1.2rem;
            }
        }
    }

}
</style>
