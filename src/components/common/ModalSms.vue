<script setup>
import { ref, onMounted, inject } from 'vue';
import { settingStore } from '@/stores/setting';
import IconClose from '../icons/IconClose.vue'
import { sendSmsBoilerplateGroupStore } from '@/stores/sendSmsBoilerplateGroup';
import { sendSmsBoilerplateStore } from '@/stores/sendSmsBoilerplate';
import SmsMobileSimple from './SmsMobileSimple.vue';
import IconTrash from '@/components/icons/IconTrash.vue';
import ModalConfirm from './ModalConfirm.vue';
import Loading from './Loading.vue';

import dayjs from 'dayjs';

const util = inject('util');
const stringUtil = inject('stringUtil');

const today = dayjs().locale('ko');

const storeSetting = settingStore();
const storeSendSmsBoilerplateGroup = sendSmsBoilerplateGroupStore();
const storeSendSmsBoilerplate = sendSmsBoilerplateStore();

const refSmsSimpleMobile = ref();

const loading = ref(false);
const confirmMessage = ref('');

const formSendSimpleSms = ref({
	send_type: 'instant',
	sms_message: '',
	send_datetime: '',
	send_date: today.add(1, 'day').format('YYYY-MM-DD'),
	send_time: '0700',
	send_hour: '07',
	send_minute: '00',
	send_number: '',
});

const listReceiver = ref([
])

onMounted(() => {
    if(storeSetting.settingData) formSendSimpleSms.value.send_number = storeSetting.settingData[0].sms_send_number;
})

const setInsertMessage = type => {
	refSmsSimpleMobile.value.setInsertMessageSimple(type);
};

const fnAlertMessage = value => {
	emit('alertMessage', value);
};

let objReceiver = {
    name: '',
    value: '',
}

const fnAddReceiver = () => {
    if(!objReceiver.name) {
        fnAlertMessage('환자명을 입력하세요.')
        return
    }

    if(!objReceiver.hpno) {
        fnAlertMessage('수신번호를 입력하세요.')
        return
    }

    listReceiver.value.push(objReceiver)

    objReceiver = {
        name: '',
        hpno: '',
    }
}

const fnReceiverDelete = (idx) => {
    listReceiver.value.splice(idx, 1);
}

const fnSetSmsMessage = val => {
	formSendSimpleSms.value.sms_message = val;
};

const fnSendSimpleSmsConfirm = () => {
    if (formSendSimpleSms.value.sms_message.length === 0) {
        emit('alertMessage', '문자 내용을 입력하세요.');

		return;
	}

	if (listReceiver.value.length === 0) {
        emit('alertMessage', '수신자를 입력하세요.');

		return;
	}

    let message = '';
	if (formSendSimpleSms.value.send_type === 'instant') {
		message = '즉시발송';
	} else if (formSendSimpleSms.value.send_type === 'reserve') {
		message = '예약발송[' + formSendSimpleSms.value.send_date + ' ' + formSendSimpleSms.value.send_hour + ':' + formSendSimpleSms.value.send_minute + ']';
	}
	confirmMessage.value =
		listReceiver.value.length + '건의 문자(' + message + ')를 전송하시겠습니까?';
}

const fnSendSimpleSms = () => {
    confirmMessage.value = '';

	let objSendMessage = {
		toPatient: [],
		datetime: '',
		message: '',
	};

    if (formSendSimpleSms.value.send_type === 'reserve') {
		let date = formSendSimpleSms.value.send_date;
		let time = formSendSimpleSms.value.send_hour + formSendSimpleSms.value.send_minute;

		let datetime = date + 'T' + stringUtil.toTime(time) + '';

		objSendMessage.datetime = datetime;
	}

    let arrPatient = [];

    listReceiver.value.forEach(eleObj => {
        arrPatient.push({
			toHpno: eleObj.hpno.replaceAll(/[^0-9]/g, ''),
			toName: eleObj.name,
		});
    })

    objSendMessage.toPatient = arrPatient;
	objSendMessage.message = formSendSimpleSms.value.sms_message;

    loading.value = true
    storeSendSmsBoilerplate
		.sendSmsBoilerplate(objSendMessage)
		.then(data => {
            emit('alertMessage', '문자전송이 완료되었습니다.');
		})
		.catch(error => {
            emit('alertMessage', '문자전송중 오류가 발생했습니다.');
		})
		.finally(() => {
			loading.value = false;
            emit('modalClose', {})
		});
}

const fnChangeBoilerplateGroup = val => {
	// if (val === '') {
	// 	storeSendSmsBoilerplate.sendSmsBoilerplateList = [];
	// 	return;
	// }
	storeSendSmsBoilerplate.getSendSmsBoilerplateList({ use_yn: 'Y', sms_boilerplate_group_idx: val });
};

const fnChangeBoilerplate = val => {
	if (val === '') return;
	refSmsSimpleMobile.value.init(JSON.parse(val).sms_message);
};

const emit = defineEmits(['modalClose', 'alertMessage'])
</script>

<template>
    <div class="modal-sms">
        <div class="popup-wrap">
            <div class="title-wrap">
                <h2>간편발송</h2>
                <div class="close">
                    <IconClose v-on:click="emit('modalClose', {})" />
                </div>
            </div>
            <div class="content-wrap">
                <div class="sms-message-wrap">
                    <SmsMobileSimple ref="refSmsSimpleMobile" @setSmsMessage="fnSetSmsMessage"  />
                </div>
                <div class="receive-wrap">
                    <div class="block-row">
                        <button v-on:click="setInsertMessage('hosname')">병원명 추가</button>&nbsp;&nbsp;
                        <button v-on:click="setInsertMessage('patientname')">환자명 추가</button>
                    </div>

                    <hr />

                    <div class="block-row">
                        <label for="sms_simple_datetime1">전송시간 : </label>
                        <input type="radio" id="sms_simple_datetime1" name="sms_simple_datetime" v-model="formSendSimpleSms.send_type"
                            value="instant" />
                        <label for="sms_simple_datetime1">즉시발송</label>&nbsp;
                        <input type="radio" id="sms_simple_datetime2" name="sms_simple_datetime" v-model="formSendSimpleSms.send_type"
                            value="reserve" />
                        <label for="sms_simple_datetime2"> 예약발송</label>
                    </div>
                    <div class="block-row" v-if="formSendSimpleSms.send_type === 'reserve'">
                        <label>&nbsp;</label>
                        <input type="date" v-model="formSendSimpleSms.send_date" />
                        <select v-model="formSendSimpleSms.send_hour">
                            <option value="07">07</option>
                            <option value="08">08</option>
                            <option value="09">09</option>
                            <option value="10">10</option>
                            <option value="11">11</option>
                            <option value="12">12</option>
                            <option value="13">13</option>
                            <option value="14">14</option>
                            <option value="15">15</option>
                            <option value="16">16</option>
                            <option value="17">17</option>
                            <option value="18">18</option>
                            <option value="19">19</option>
                            <option value="20">20</option>
                            <option value="21">21</option>
                        </select>
                        <span class="space">:</span>
                        <select v-model="formSendSimpleSms.send_minute">
                            <option value="00">00</option>
                            <option value="00">10</option>
                            <option value="20">20</option>
                            <option value="30">30</option>
                            <option value="40">40</option>
                            <option value="50">50</option>
                        </select>
                    </div>
                    <div class="block-row">
                        <label for="sms_title">발신번호 : </label>
                        <input type="text" v-model="formSendSimpleSms.send_number" disabled />
                    </div>

                    <div class="block-row">
					<label for="sms_title">그룹선택 : </label>
					<select name="sms_title" id="sms_title" v-on:change="fnChangeBoilerplateGroup($event.target.value)">
						<option value="">그룹을 선택하세요.</option>
						<option v-for="group in storeSendSmsBoilerplateGroup.sendSmsBoilerplateGroupList"
							v-bind:value="group.sms_boilerplate_group_idx">
							{{ group.group_title }}
						</option>
					</select>
				</div>
				<div class="block-row">
					<label for="sms_title">상용구 : </label>
					<select name="sms_title" id="sms_title" v-on:change="fnChangeBoilerplate($event.target.value)">
						<option value="">상용구를 선택하세요.</option>
						<option v-for="sms in storeSendSmsBoilerplate.sendSmsBoilerplateList"
							v-bind:value="JSON.stringify(sms)">
							{{ sms.sms_title }}
						</option>
					</select>
				</div>

                    <hr>

                    <div class="block-row">
                        <label for="sms_title">수신자 : </label>
                        <input type="text" name="receiverName" placeholder="환자명" v-model="objReceiver.name" autocomplete="off" />&nbsp;
                        <input type="text" name="receiverHpno" placeholder="수신번호" v-model="objReceiver.hpno" autocomplete="off" />&nbsp;
                        <button v-on:click="fnAddReceiver">추가</button>
                    </div>

                    <div class="scroll-wrap">
                        <table>
                            <colgroup>
                                <col width="70px" />
                                <col width="120px" />
                                <col width="*" />
                            </colgroup>
                            <thead>
                                <tr>
                                    <th>환자명</th>
                                    <th>수신번호</th>
                                    <th>관리</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(receive, index) in listReceiver">
                                    <td>
                                        {{receive.name}}
                                    </td>
                                    <td>
                                        {{receive.hpno}}
                                    </td>
                                    <td>
                                        <button v-on:click="fnReceiverDelete(index)"><IconTrash /></button>
                                    </td>
                                </tr>
                                <tr v-if="listReceiver.length === 0">
                                    <td colspan="3">수신자 내역이 없습니다.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                </div>
            </div>
            <div class="btn-wrap">
                <button class="active" v-on:click="fnSendSimpleSmsConfirm">문자전송</button>
            </div>
            <Loading v-if="loading" />
        </div>
    </div>

    <div class="modal-background">

    </div>

    <ModalConfirm v-if="confirmMessage" dynamicId="modalConfirm" :msg="confirmMessage"
			@modalClose="confirmMessage = ''" @exYes="fnSendSimpleSms" />
</template>

<style scoped>
.modal-sms {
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
        position: relative;
        box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

        width: 620px;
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
            padding: 20px 20px 0 40px;
            display: flex;
            gap: 20px;

            .receive-wrap {
                .block-row {
					display: flex;
					align-items: center;
					padding: 5px 0;

					label {
						display: inline-block;
						width: 70px;
						margin: 0;
						padding-right: 5px;
						text-align: right;
					}

					input[type=date] {
						width: 100px;
					}

                    input[name=receiverName] {
                        width: 50px;
                    }
                    input[name=receiverHpno] {
                        width: 100px;
                    }

					.space {
						display: inline-block;
						width: 10px;
						text-align: center;
					}

                    table {
                        width: 100%;
                    }
				}

                .scroll-wrap {
						overflow: auto;
						height: 152px;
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
									position: sticky;
									top: 0;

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
						}
					}
            }

            hr {
                margin: 5px 0;
            }
        }

        .btn-wrap {
            padding: 20px 0 20px 0;

            text-align: center;

            button {
                font-size: 24px;
                width: auto; margin: 5px 20px; padding: 10px 20px;}
        }
    }

    input[type='text'],
	input[type='date'] {
		height: 30px;
	}

    select {
		height: 30px;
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