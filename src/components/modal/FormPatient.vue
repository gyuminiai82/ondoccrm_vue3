<script setup>
import { ref, onMounted, inject } from 'vue';
import { settingStore } from '@/stores/setting';
import { patientStore } from '@/stores/patient';
import Loading from '../common/Loading.vue';
import IconClose from '../icons/IconClose.vue';
import ModalConfirm from '@/components/common/ModalConfirm.vue';
import IconSearch from '../icons/IconSearch.vue';
import dayjs from 'dayjs';

const storeSetting = settingStore();
const storePatient = patientStore();

const formPatient = ref({
	name: '',
	birthday: '',
	birthday_year: '',
	birthday_month: '',
	birthday_day: '',
	sex: '',
	hpno: '',
	hpno1: '',
	hpno2: '',
	hpno3: '',
	customer_memo: '',
	visit_path: '',
	event_sms: '',
	resno: '',
	cen: '',
	ptno: '',
	age: '',
	visit_type: 'first',
});

const loading = ref(false);
const confirmMessage = ref();

const init = obj => {
	if (obj.searchType == 'name') formPatient.value.name = obj.searchWord;
};

const initOnlineReserve = obj => {
	formPatient.value.name = obj.name;
	formPatient.value.hpno1 = obj.phone.substring(0, 3);
	formPatient.value.hpno2 = obj.phone.substring(3, 7);
	formPatient.value.hpno3 = obj.phone.substring(7, 11);

	if (obj.reserve_type === 'NAVER') formPatient.value.visit_path = '10';
	else if (obj.reserve_type === 'KAKAO') formPatient.value.visit_path = '11';
	else if (obj.reserve_type === 'DAANGN') formPatient.value.visit_path = '12';
};

const fnActionPatientInsert = () => {
	if (formPatient.value.name == '') {
		emit('alertMessage', '환자명을 입력하세요.');
		return;
	}

	// if(formPatient.value.birthday_year == '' || formPatient.value.birthday_month == '' || formPatient.value.birthday_day == '') {
	//     emit('alertMessage', '생년월일을 입력하세요.')
	//     return
	// }

	// if(isNaN(formPatient.value.birthday_year) || isNaN(formPatient.value.birthday_month) || isNaN(formPatient.value.birthday_day)) {
	//     emit('alertMessage', '생년월일에는 숫자만 입력하세요.')
	//     return
	// }

	if (formPatient.value.hpno1 == '' || formPatient.value.hpno2 == '' || formPatient.value.hpno3 == '') {
		emit('alertMessage', '휴대전화번호를 입력하세요.');
		return;
	}

	if (isNaN(formPatient.value.hpno1) || isNaN(formPatient.value.hpno2) || isNaN(formPatient.value.hpno3)) {
		emit('alertMessage', '휴대전화번호에는 숫자만 입력하세요.');
		return;
	}

	if (formPatient.value.birthday_year && formPatient.value.birthday_month && formPatient.value.birthday_day)
		formPatient.value.birthday = formPatient.value.birthday_year + formPatient.value.birthday_month + formPatient.value.birthday_day;

	formPatient.value.hpno = formPatient.value.hpno1 + '-' + formPatient.value.hpno2 + '-' + formPatient.value.hpno3;

	if (formPatient.value.birthday_year && formPatient.value.sex) {
		let year = formPatient.value.birthday_year;
		let cen = year.substring(0, 2);
		let gender = formPatient.value.sex;
		let juminFirst = '';

		if (cen == '19' && gender == 'M') juminFirst = 1;
		else if (cen == '19' && gender == 'F') juminFirst = 2;
		else if (cen == '20' && gender == 'M') juminFirst = 3;
		else if (cen == '20' && gender == 'F') juminFirst = 4;

		if (formPatient.value.birthday) {
			formPatient.value.resno = formPatient.value.birthday.substring(2, 8) + juminFirst + '******';
			formPatient.value.cen = cen;
		}
	}

	storePatient
		.getPatientCount(formPatient.value)
		.then(data => {
			if (data > 0) {
				confirmMessage.value = '등록된 휴대전화 번호입니다. <br >신규환자로 등록하시겠습니까?';
			} else {
				fnPatientInsert();
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요.');
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnPatientInsert = () => {
	// 1: 1900년대 출생 남성
	// 2: 1900년대 출생 여성
	// 3: 2000년대 출생 남성
	// 4: 2000년대 출생 여성
	// 5: 1900년대 출생 외국인 남성
	// 6: 1900년대 출생 외국인 여성
	// 7: 2000년대 출생 외국인 남성
	// 8: 2000년대 출생 외국인 여성

	loading.value = true;
	storePatient
		.insertPatient(formPatient.value)
		.then(data => {
			formPatient.value.ptno = data.ptno;
			formPatient.value.age = data.age;

			emit('newPatientSelect', formPatient.value);
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요.');
		})
		.finally(() => {
			loading.value = false;
		});
};

const nextFocus = (value, ele, num) => {
	if (value.length == num) {
		if (ele) {
			document.querySelector('.modal-form-patient #' + ele).focus();
		}
	}
};

const emit = defineEmits(['modalClose', 'alertMessage', 'newPatientSelect']);
defineExpose({ init, initOnlineReserve });
</script>

<template>
	<div class="modal-form-patient">
		<div class="popup-wrap">
			<div class="title-wrap">
				<h2>환자 등록</h2>
				<div class="close">
					<IconClose v-on:click="emit('modalClose', {})" />
				</div>
			</div>
			<div class="content-wrap">
				<div class="block-row">
					<span class="patient-item interval-r">
						<label for="name">환자명<small>*</small></label>
						<input type="text" id="name" v-model="formPatient.name" autocomplete="off" />
					</span>
					<span class="patient-item">
						<label for="birthday">생년월일</label>
						<input
							type="text"
							id="birthday_year"
							maxlength="4"
							v-model="formPatient.birthday_year"
							autocomplete="off"
							@keyup="nextFocus(formPatient.birthday_year, 'birthday_month', 4)"
						/>년
						<input
							type="text"
							id="birthday_month"
							maxlength="2"
							v-model="formPatient.birthday_month"
							autocomplete="off"
							@keyup="nextFocus(formPatient.birthday_month, 'birthday_day', 2)"
							@focusout="formPatient.birthday_month = String(formPatient.birthday_month).padStart(2, 0)"
						/>월
						<input
							type="text"
							id="birthday_day"
							maxlength="2"
							v-model="formPatient.birthday_day"
							autocomplete="off"
							@focusout="formPatient.birthday_day = String(formPatient.birthday_day).padStart(2, 0)"
						/>일
					</span>
				</div>
				<div class="block-row">
					<span class="patient-item interval-r">
						<label for="patient_gender">성별</label>
						<label for="patient_gender1" class="none"
							><input type="radio" id="patient_gender1" name="patient_gender" v-model="formPatient.sex" value="M" />
							남자</label
						>
						&nbsp;
						<label for="patient_gender2" class="none"
							><input type="radio" id="patient_gender2" name="patient_gender" v-model="formPatient.sex" value="F" />
							여자</label
						>
					</span>
					<span class="patient-item">
						<label for="telno">휴대전화<small>*</small></label>
						<input
							type="text"
							id="hpno1"
							maxlength="3"
							v-model="formPatient.hpno1"
							autocomplete="off"
							@keyup="nextFocus(formPatient.hpno1, 'hpno2', 3)"
						/>
						<input
							type="text"
							id="hpno2"
							maxlength="4"
							v-model="formPatient.hpno2"
							autocomplete="off"
							@keyup="nextFocus(formPatient.hpno2, 'hpno3', 4)"
						/>
						<input type="text" id="hpno3" maxlength="4" v-model="formPatient.hpno3" autocomplete="off" />
					</span>
				</div>
				<div class="block-row">
					<span class="patient-item full">
						<label for="customer_memo">고객메모</label>
						<textarea name="customer_memo" id="customer_memo" v-model="formPatient.customer_memo"></textarea>
					</span>
				</div>
				<div class="block-row">
					<span class="patient-item full">
						<label for="visit_path">내원경로</label>
						<select id="visit_path" v-model="formPatient.visit_path">
							<option value="">내원경로를 선택하세요.</option>
							<option v-for="path in storeSetting.visitPath" v-bind:value="path.idx">{{ path.name }}</option>
						</select>
					</span>
				</div>
				<!-- <div class="block-row">
                    <span class="patient-item full">
                        <label for="event_sms" class="sms">이벤트문자수신</label>
                        <label for="event_sms_yn1" class="none"><input type="radio" id="event_sms_yn1" name="event_sms" value="Y" v-model="formPatient.event_sms"> 동의</label>
                        &nbsp;
                        <label for="event_sms_yn2" class="none"><input type="radio" id="event_sms_yn2" name="event_sms" value="N" v-model="formPatient.event_sms"> 거부</label>
                    </span>
                </div> -->
				<div class="btn-wrap">
					<button class="active" v-on:click="fnActionPatientInsert">저 장</button>
				</div>
			</div>
			<Loading v-if="loading" />

			<ModalConfirm
				v-if="confirmMessage"
				dynamicId="modalConfirm"
				:msg="confirmMessage"
				@modalClose="confirmMessage = ''"
				@exYes="fnPatientInsert"
			/>
		</div>
	</div>

	<div class="modal-background"></div>
</template>

<style scoped>
.modal-form-patient {
	z-index: 1000001;
	position: absolute;
	display: flex;

	width: 90vw;
	height: 90vh;

	align-items: center;
	justify-content: center;

	.popup-wrap {
		position: relative;
		box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

		width: 450px;
		min-height: 360px;
		margin-bottom: -100px;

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
			padding: 5px 0 5px 10px;

			.block-row {
				margin: 5px 0;

				.interval-r {
					margin-right: 30px;
				}
			}

			label {
				vertical-align: middle;
				width: 65px;
				input {
					vertical-align: middle;
				}

				&.none {
					width: 50px;
				}

				&.sms {
					width: 110px;
				}
			}

			input[type='text'],
			input[type='date'] {
				width: 120px;
			}

			input::placeholder {
				font-size: 12px;
				opacity: 0.5;
				color: #ccc;
			}

			.patient-item {
				display: inline-block;
				width: 200px;
				margin-right: 2px;

				&.full {
					width: 425px;

					textarea {
						resize: none;
						width: 100%;
						height: 120px;
						overflow-y: scroll;

						&:focus {
							outline: none;
						}
					}
				}

				#birthday_year {
					width: 40px;
				}
				#birthday_month {
					width: 23px;
					margin-left: -5px;
				}
				#birthday_day {
					width: 23px;
					margin-left: -5px;
				}
				#hpno1 {
					width: 32px;
					margin-right: 5px;
				}
				#hpno2 {
					width: 40px;
					margin-right: 5px;
				}
				#hpno3 {
					width: 40px;
				}
			}

			.btn-wrap {
				padding: 0 13px;

				text-align: right;

				button {
					padding: 0 20px;

					height: 26px;

					border: 1px solid #000;
					background-color: #fff;
					border-radius: 3px;

					cursor: pointer;
				}
			}
		}
	}

	input {
		height: 26px;
	}

	button {
		margin-left: 1px;

		height: 26px;

		border: 1px solid #000;
		background-color: #fff;

		cursor: pointer;
	}
}

.modal-background {
	z-index: 1000000;
	position: fixed;

	width: 100vw;
	height: 100vh;

	background-color: #ccc;
	opacity: 0.5;
}
</style>
