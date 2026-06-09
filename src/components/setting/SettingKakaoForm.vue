<script setup>
import { ref, onMounted, inject } from 'vue';
import { sendKakaoStore } from '@/stores/sendKakao';
import KakaoMobile from './KakaoMobile.vue';
import Loading from '../common/Loading.vue';

const storeSendKakao = sendKakaoStore();
const refKakaoMobile = ref();

const action = ref('insert');
const loading = ref(false);

const formSendkakao = ref({
	sendsms_idx: '',
	action: 'register',
	send_time: '0000',
	sent_ago_day: '',
	template_code: '',
    template_message: '',
	use_yn: 'Y',
});

const init = obj => {
	formSendkakao.value = { ...formSendkakao.value, ...obj };
	action.value = 'update';

	setTimeout(() => {
		refKakaoMobile.value.init(obj.template_message);
	}, 100);
};

//action에 따라 예약, 이동, 취소 구분 register, move, cancel
const initFormAction = obj => {
	formSendkakao.value = { ...formSendkakao.value, ...obj };
};

const fnInsertformSendkakao = () => {
	if (formSendkakao.value.template_message.trim().length == 0) {
		emit('alertMessage', '템플릿을 선택하세요.');

		return;
	}

	loading.value = true;
	storeSendKakao
		.insertSendKakao(formSendkakao.value)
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

const fnUpdateformSendkakao = () => {
	if (formSendkakao.value.template_message.trim().length == 0) {
		emit('alertMessage', '문자내용을 입력하세요.');

		return;
	}

	loading.value = true;
	storeSendKakao
		.updateSendKakao(formSendkakao.value)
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

const fnGetTemplateDetail = templateCode => {
    if(templateCode == '') {
        formSendkakao.value.template_message = '';
        refKakaoMobile.value.init('');
        return;
    }

    loading.value = true
	storeSendKakao.getSendKakaoTemplateDetail({ templateCode }).then(data => {
		formSendkakao.value.template_message = data.templateContent;
        refKakaoMobile.value.init(data.templateContent);
	}).finally(() => {
		loading.value = false;
	});
};

const fnSetKakaoMessage = val => {
	formSendkakao.value.template_message = val;
};

const ExSendTime = val => {
	if (val === '0000') formSendkakao.value.sent_ago_day = '';
	else formSendkakao.value.sent_ago_day = '1';
};

const emit = defineEmits(['modalClose', 'alertMessage', 'apiComplete']);
defineExpose({ init, initFormAction });
</script>

<template>
	<div class="setting-sendkakao-form-wrap">
		<div class="section-row">
			<div class="section-column">
				<KakaoMobile ref="refKakaoMobile" @setKakaoMessage="fnSetKakaoMessage" />
			</div>
			<div class="section-column ml-10 mt-3">
                <div class="section-row">
					<span class="label">템플릿</span>
					<span>
						<select name="template_code" id="template_code" v-model="formSendkakao.template_code" v-on:change="fnGetTemplateDetail($event.target.value)">
							<option value="">템플릿 선택</option>
							<option v-for="item in storeSendKakao.sendKakaoTemplateList" :key="item.templateCode" :value="item.templateCode">{{ item.templateName }}</option>
						</select>
					</span>
				</div>
				<div class="section-row">
					<span class="label">사용여부</span>
					<span>
						<label for="use_yn1"><input type="radio" id="use_yn1" value="Y" v-model="formSendkakao.use_yn" /> 사용함</label>
						<label for="use_yn2"><input type="radio" id="use_yn2" value="N" v-model="formSendkakao.use_yn" /> 사용안함</label>
					</span>
				</div>
				<div class="section-row">
					<div>
						<span class="label">발송시간</span>
						<select name="sendTime" id="sendTime" v-model="formSendkakao.send_time" v-on:change="ExSendTime($event.target.value)">
							<option value="0000">즉시 전송</option>
							<!-- <option value="0700">07:00</option>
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
							<option value="2100">21:00</option> -->
						</select>
					</div>
				</div>
				<div class="section-row" v-if="formSendkakao.send_time != '0000'">
					<div class="mt-1">
						<span class="label">발송일</span>
						<select name="sentAgoDay" id="sentAgoDay" v-model="formSendkakao.sent_ago_day">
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
			<button v-if="action == 'insert'" class="active" v-on:click="fnInsertformSendkakao">저장하기</button>
			<button v-if="action == 'update'" class="active" v-on:click="fnUpdateformSendkakao">수정하기</button>

			<button v-on:click="emit('modalClose', {})">등록취소</button>
		</div>

		<Loading v-if="loading" />
	</div>
</template>

<style scoped>
.setting-sendkakao-form-wrap {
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
