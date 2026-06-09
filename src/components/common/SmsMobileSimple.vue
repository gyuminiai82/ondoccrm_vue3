<script setup>
import { ref, onMounted } from 'vue';
import { commonStore } from '@/stores/common';

const storeCommon = commonStore();

const smsByte = ref(0);
const smsMaxByte = ref(90);
const smsGubun = ref('단문');
const smsMessage = ref('');

let eleTextarea = null;

onMounted(() => {
	eleTextarea = document.querySelector('textarea[name=sms-simple-message]');
	eleTextarea.focus();

	getByteLength(smsMessage.value);
});

const init = val => {
	smsMessage.value = val;

	setTimeout(() => {
		smsMessage.value = eleTextarea.value;

		getByteLength(smsMessage.value);
	}, 100);
};

const setInsertMessageSimple = type => {
	switch (type) {
		case 'ad':
			eleTextarea.value = '(광고)\r\n' + eleTextarea.value + '\r\n무료수신거부 0801394009';
			break;
		case 'datetime':
			insertAtCursor(eleTextarea, '{MM월DD 오전HH시MM분}');
			break;
		case 'date':
			insertAtCursor(eleTextarea, '{MM월DD일}');
			break;
		case 'timeperiod':
			insertAtCursor(eleTextarea, '{HH시MM분~HH시MM분}');
			break;
		case 'hosname':
			insertAtCursor(eleTextarea, '{병원명}');
			break;
		case 'patientname':
			insertAtCursor(eleTextarea, '{환자명}');
			break;
		case 'noreceive':
			insertAtCursor(eleTextarea, '무료수신거부 0801394009');
			break;
	}

	smsMessage.value = eleTextarea.value;

	getByteLength(smsMessage.value);
};

const getByteLength = val => {
	let str = val;
	str = str.replaceAll('{MM월DD 오전HH시MM분}', 'MM월DD 오전HH시MM분');
	str = str.replaceAll('{MM월DD일}', 'MM월DD');
	str = str.replaceAll('{HH시MM분~HH시MM분}', 'HH시MM분~HH시MM분');
	str = str.replaceAll('{환자명}', '환자명');
	str = str.replaceAll('{병원명}', storeCommon.hospital.hospitalName);

	let byteLength = 0;
	for (let i = 0; i < str.length; i++) {
		const code = str.charCodeAt(i);
		if (code <= 0x7f) byteLength += 1; // 영문, 숫자 등 (1바이트)
		else if (code <= 0x7ff) byteLength += 2; // 일부 특수문자 (2바이트)
		else if (code <= 0xffff) byteLength += 2; // 한글 등 (2바이트)
	}

	if (byteLength > 90) {
		smsGubun.value = '장문';
		smsMaxByte.value = 2000;
	} else {
		smsGubun.value = '단문';
		smsMaxByte.value = 90;
	}

	smsByte.value = byteLength;

	smsMessage.value = val;

	setTimeout(() => {
		emit('setSmsMessage', smsMessage.value);
	}, 1);
};

const insertAtCursor = (textarea, text) => {
	const start = textarea.selectionStart;
	const end = textarea.selectionEnd;
	const value = textarea.value;

	textarea.value = value.substring(0, start) + text + value.substring(end);

	textarea.selectionStart = textarea.selectionEnd = start + text.length;
	textarea.focus();
};

const emit = defineEmits(['setSmsMessage']);
defineExpose({ init, setInsertMessageSimple });
</script>

<template>
	<div class="mobile-simple-wrap">
		<div class="mobile">
			<textarea name="sms-simple-message" v-on:keyup="getByteLength($event.target.value)" v-model="smsMessage"></textarea>
			<div class="flex">
				<div class="column">
					{{ smsGubun }}
				</div>
				<div class="column text-right">
					{{ smsByte }}/<strong>{{ smsMaxByte }}</strong
					>Bytes
				</div>
			</div>
		</div>
	</div>
</template>

<style scope>
.mobile-simple-wrap {
	margin: 0 auto;
	width: 250px;
	height: 300px;
	padding: 10px;
	border: 1px solid #000;
	background-color: #009fe3;
	border-radius: 1rem;

	.mobile {
		text-align: left;
		width: 100%;
		height: 100%;
		border: 1px solid #000;
		background-color: #fff;

		textarea {
			margin: 0;
			padding: 0 5px;
			width: 100%;
			height: 250px;
			resize: none;
		}

		textarea:focus {
			outline: none;
		}

		.flex {
			display: flex;

			.column {
				padding: 0 5px;
				flex: 1 1 0;
			}
		}
	}
}
</style>
