<script setup>
import { ref, onMounted, inject } from 'vue';
import { sendSmsBoilerplateGroupStore } from '@/stores/sendSmsBoilerplateGroup';
import SmsMobile from './SmsMobile.vue';
import Loading from '../common/Loading.vue';

const storeSendSmsBoilerplateGroup = sendSmsBoilerplateGroupStore();

const action = ref('insert');
const loading = ref(false);

const formSendSmsBoilerplateGroup = ref({
	sms_boilerplate_group_idx: '',
	group_title: '',
	use_yn: 'Y',
});

const init = obj => {
	formSendSmsBoilerplateGroup.value = { ...formSendSmsBoilerplateGroup.value, ...obj };
	action.value = 'update';
};

const fnInsertformSendSmsBoilerplateGroup = () => {
	if (formSendSmsBoilerplateGroup.value.group_title.trim().length == 0) {
		emit('alertMessage', '그룹명을 입력하세요.');

		return;
	}

	loading.value = true;
	storeSendSmsBoilerplateGroup
		.insertSendSmsBoilerplateGroup(formSendSmsBoilerplateGroup.value)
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

const fnUpdateformSendSmsBoilerplateGroup = () => {
	if (formSendSmsBoilerplateGroup.value.group_title.trim().length == 0) {
		emit('alertMessage', '그룹명을 입력하세요.');

		return;
	}

	loading.value = true;
	storeSendSmsBoilerplateGroup
		.updateSendSmsBoilerplateGroup(formSendSmsBoilerplateGroup.value)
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

const emit = defineEmits(['modalClose', 'alertMessage', 'apiComplete']);
defineExpose({ init });
</script>

<template>
	<div class="setting-sendsms-boilerplate-form-wrap">
		<div class="section-row">
			<div class="section-column ml-10">
				<div class="section-row">
					<span class="label">그룹명</span
					><input type="text" id="group_title" v-model="formSendSmsBoilerplateGroup.group_title" autocomplete="off" />
				</div>
				<div class="section-row">
					<span class="label">사용여부</span>
					<span>
						<label for="use_yn1"
							><input type="radio" id="use_yn1" value="Y" v-model="formSendSmsBoilerplateGroup.use_yn" /> 사용함</label
						>
						<label for="use_yn2"
							><input type="radio" id="use_yn2" value="N" v-model="formSendSmsBoilerplateGroup.use_yn" /> 사용안함</label
						>
					</span>
				</div>
			</div>
		</div>
		<div class="section-row"></div>
		<div class="btn-wrap">
			<button v-if="action == 'insert'" class="active" v-on:click="fnInsertformSendSmsBoilerplateGroup">저장하기</button>
			<button v-if="action == 'update'" class="active" v-on:click="fnUpdateformSendSmsBoilerplateGroup">수정하기</button>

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
