<script setup>
import { ref, onMounted, inject } from 'vue';
import { sendSmsBoilerplateStore } from '@/stores/sendSmsBoilerplate';
import { sendSmsBoilerplateGroupStore } from '@/stores/sendSmsBoilerplateGroup';
import SmsMobile from './SmsMobile.vue';
import Loading from '../common/Loading.vue';

const storeSendSmsBoilerplate = sendSmsBoilerplateStore();
const storeSendSmsBoilerplateGroup = sendSmsBoilerplateGroupStore();
const refSmsMobile = ref();

const action = ref('insert');
const loading = ref(false);

const formSendsmsBoilerplate = ref({
	sms_boilerplate_idx: '',
	sms_boilerplate_group_idx: '',
	sms_title: '',
	sms_message: '',
	use_yn: 'Y',
});
const init = obj => {
	formSendsmsBoilerplate.value = { ...formSendsmsBoilerplate.value, ...obj };
	action.value = 'update';

	setTimeout(() => {
		refSmsMobile.value.init(obj.sms_message);
	}, 100);
};

//action에 따라 예약, 이동, 취소 구분 register, move, cancel
const initFormAction = obj => {
	formSendsmsBoilerplate.value = { ...formSendsmsBoilerplate.value, ...obj };
};

const fnInsertformSendsmsBoilerplate = () => {
	if (formSendsmsBoilerplate.value.sms_message.trim().length == 0) {
		emit('alertMessage', '문자내용을 입력하세요.');

		return;
	}

	loading.value = true;
	storeSendSmsBoilerplate
		.insertSendSmsBoilerplate(formSendsmsBoilerplate.value)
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

const fnUpdateformSendsmsBoilerplate = () => {
	if (formSendsmsBoilerplate.value.sms_message.trim().length == 0) {
		emit('alertMessage', '문자내용을 입력하세요.');

		return;
	}

	loading.value = true;
	storeSendSmsBoilerplate
		.updateSendSmsBoilerplate(formSendsmsBoilerplate.value)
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
	formSendsmsBoilerplate.value.sms_message = val;
};

const emit = defineEmits(['modalClose', 'alertMessage', 'apiComplete']);
defineExpose({ init, initFormAction });
</script>

<template>
	<div class="setting-sendsms-boilerplate-form-wrap">
		<div class="section-row">
			<div class="section-column">
				<SmsMobile ref="refSmsMobile" @setSmsMessage="fnSetSmsMessage" />
			</div>
			<div class="section-column ml-10">
				<div class="section-row border-bottom">
					<span>
						<div>
							<button v-on:click="setInsertMessage('ad')">광고 추가</button>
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
					</span>
				</div>
				<div class="section-row">
					<span class="label">그룹</span
					><select v-model="formSendsmsBoilerplate.sms_boilerplate_group_idx">
						<option value="">선택안함</option>
						<option
							v-for="group in storeSendSmsBoilerplateGroup.sendSmsBoilerplateGroupList"
							v-bind:value="group.sms_boilerplate_group_idx"
						>
							{{ group.group_title }}
						</option>
					</select>
				</div>
				<div class="section-row">
					<span class="label">상용구명칭</span
					><input type="text" id="sms_title" v-model="formSendsmsBoilerplate.sms_title" autocomplete="off" />
				</div>
				<div class="section-row">
					<span class="label">사용여부</span>
					<span>
						<label for="use_yn1"
							><input type="radio" id="use_yn1" value="Y" v-model="formSendsmsBoilerplate.use_yn" /> 사용함</label
						>
						<label for="use_yn2"
							><input type="radio" id="use_yn2" value="N" v-model="formSendsmsBoilerplate.use_yn" /> 사용안함</label
						>
					</span>
				</div>
			</div>
		</div>
		<div class="section-row"></div>
		<div class="btn-wrap">
			<button v-if="action == 'insert'" class="active" v-on:click="fnInsertformSendsmsBoilerplate">저장하기</button>
			<button v-if="action == 'update'" class="active" v-on:click="fnUpdateformSendsmsBoilerplate">수정하기</button>

			<button v-on:click="emit('modalClose', {})">등록취소</button>
		</div>

		<Loading v-if="loading" />
	</div>
</template>

<style scoped>
.setting-sendsms-boilerplate-form-wrap {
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
			width: 80px;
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
				padding-bottom: 10px;
				margin-bottom: 10px;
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
