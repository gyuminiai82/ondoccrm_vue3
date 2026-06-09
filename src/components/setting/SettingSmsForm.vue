<script setup>
import { ref, onMounted, inject } from 'vue';
import { sendSmsStore } from '@/stores/sendSms';
import SmsMobile from './SmsMobile.vue';
import Loading from '../common/Loading.vue';

const storeSendSms = sendSmsStore();
const refSmsMobile = ref();

const action = ref('insert');
const loading = ref(false);

const formSendsms = ref({
	sendsms_idx: '',
	action: 'register',
	send_time: '0000',
	sent_ago_day: '',
	sms_message: '',
	use_yn: 'Y',
});

const init = obj => {
	formSendsms.value = { ...formSendsms.value, ...obj };
	action.value = 'update';

	setTimeout(() => {
		refSmsMobile.value.init(obj.sms_message);
	}, 100);
};

//action에 따라 예약, 이동, 취소 구분 register, move, cancel
const initFormAction = obj => {
	formSendsms.value = { ...formSendsms.value, ...obj };
};

const fnInsertFormSendsms = () => {
	if (formSendsms.value.sms_message.trim().length == 0) {
		emit('alertMessage', '문자내용을 입력하세요.');

		return;
	}

	loading.value = true;
	storeSendSms
		.insertSendSms(formSendsms.value)
		.then(data => {
			if (data.status == '200') {
				emit('apiComplete');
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

const fnUpdateFormSendsms = () => {
	if (formSendsms.value.sms_message.trim().length == 0) {
		emit('alertMessage', '문자내용을 입력하세요.');

		return;
	}

	loading.value = true;
	storeSendSms
		.updateSendSms(formSendsms.value)
		.then(data => {
			if (data.status == '200') {
				emit('apiComplete');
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

const setInsertMessage = type => {
	refSmsMobile.value.setInsertMessage(type);
};

const fnSetSmsMessage = val => {
	formSendsms.value.sms_message = val;
};

const ExSendTime = val => {
	if (val === '0000') formSendsms.value.sent_ago_day = '';
	else formSendsms.value.sent_ago_day = '1';
};

const emit = defineEmits(['modalClose', 'alertMessage', 'apiComplete']);
defineExpose({ init, initFormAction });
</script>

<template>
	<div class="setting-sendsms-form-wrap">
		<div class="section-row">
			<div class="section-column">
				<SmsMobile ref="refSmsMobile" @setSmsMessage="fnSetSmsMessage" />
			</div>
			<div class="section-column ml-10">
				<div class="section-row border-bottom">
					<div>
						<div>
							<button v-on:click="setInsertMessage('datetime')">예약일 시간 (MM월DD일 오전HH시MM분) 추가</button>
						</div>
						<div>
							<button v-on:click="setInsertMessage('date')">예약일 (MM월DD일) 추가</button>
						</div>
						<div>
							<button v-on:click="setInsertMessage('timeperiod')">예약시간구간 (HH시MM분~HH시MM분) 추가</button>
						</div>
						<div>
							<button v-on:click="setInsertMessage('hosname')">병원명 추가</button>
						</div>
						<div>
							<button v-on:click="setInsertMessage('patientname')">환자명 추가</button>
						</div>
						<div>
							<button v-on:click="setInsertMessage('noreceive')">무료수신거부 추가</button>
						</div>
					</div>
				</div>
				<div class="section-row">
					<span class="label">사용여부</span>
					<span>
						<label for="use_yn1"><input type="radio" id="use_yn1" value="Y" v-model="formSendsms.use_yn" /> 사용함</label>
						<label for="use_yn2"><input type="radio" id="use_yn2" value="N" v-model="formSendsms.use_yn" /> 사용안함</label>
					</span>
				</div>
				<div class="section-row">
					<div>
						<span class="label">발송시간</span>
						<select name="sendTime" id="sendTime" v-model="formSendsms.send_time" v-on:change="ExSendTime($event.target.value)">
							<option value="0000">즉시 전송</option>
							<option value="0700">07:00</option>
							<option value="0800">08:00</option>
							<option value="0900">09:00</option>
							<option value="1000">10:00</option>
							<option value="1100">11:00</option>
							<option value="1200">12:00</option>
							<option value="1300">13:00</option>
							<option value="1400">14:00</option>
							<option value="1500">15:00</option>
							<option value="1600">16:00</option>
							<option value="1700">17:00</option>
							<option value="1800">18:00</option>
							<option value="1900">19:00</option>
							<option value="2000">20:00</option>
							<option value="2100">21:00</option>
						</select>
					</div>
				</div>
				<div class="section-row" v-if="formSendsms.send_time != '0000'">
					<div class="mt-1">
						<span class="label">발송일</span>
						<select name="sentAgoDay" id="sentAgoDay" v-model="formSendsms.sent_ago_day">
							<option value="1">1</option>
							<option value="2">2</option>
							<option value="3">3</option>
							<option value="4">4</option>
							<option value="5">5</option>
							<option value="6">6</option>
							<option value="7">7</option>
						</select>
						일전
					</div>
				</div>
			</div>
		</div>
		<div class="section-row"></div>
		<div class="btn-wrap">
			<button v-if="action == 'insert'" class="active" v-on:click="fnInsertFormSendsms">저장하기</button>
			<button v-if="action == 'update'" class="active" v-on:click="fnUpdateFormSendsms">수정하기</button>

			<button v-on:click="emit('modalClose', {})">등록취소</button>
		</div>

		<Loading v-if="loading" />
	</div>
</template>

<style scoped>
.setting-sendsms-form-wrap {
	z-index: 9;
	position: absolute;
	padding: 10px 20px 20px 20px;
	top: 0;
	right: 130px;

	border: 1px solid #000;
	border-radius: 5px;

	background-color: #fff;

	text-align: initial;

	.section-row {
		display: flex;
		padding: 1px 0;
		span.label {
			display: inline-block;
			width: 70px;
			font-weight: bold;
		}

		input[type='checkbox'] {
			transform: scale(1.6);
		}

		span {
			div {
				display: flex;
				align-items: center;

				white-space: nowrap;

				margin: 6px 0;
			}

			label {
				cursor: pointer;

				input {
					vertical-align: middle;
				}
				margin-left: 5px;
			}
		}

		.section-column {
			height: 100%;
			flex: 1 1 0;

			.border-bottom {
				border-bottom: 1px solid #ccc;
			}
		}

		select {
			width: 100px;
			height: 23px;
			option {
				border: 1px solid #000;
			}
		}
	}

	.btn-wrap {
		margin: 10px 0 0 0;
		text-align: center;

		button {
			margin: 0 10px;
		}
	}
}
</style>
