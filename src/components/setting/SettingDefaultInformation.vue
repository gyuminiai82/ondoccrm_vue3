<script setup>
import { ref, onMounted, inject } from 'vue';
import { settingStore } from '@/stores/setting';
import { onlineReserveStore } from '@/stores/onlineReserve';
import { sendSmsBoilerplateStore } from '@/stores/sendSmsBoilerplate';
import Range from './Range.vue';

const util = inject('util');
const stringUtil = inject('stringUtil');

const storeSetting = settingStore();
const storeOnlineReserve = onlineReserveStore();
const storeSendSmsBoilerplate = sendSmsBoilerplateStore();

//문자발송 확인 관리자 새창열기
const fnSmsAdmin = () => {
	window.open(
		`${storeSendSmsBoilerplate.smsDomain}/${util
			.stringToHex(storeSetting.settingData[0].sms_member_id)
			.substr(0, 16)
			.padStart(24, '0')}`,
		'messagelab',
		''
	);
};

const refMonRange = ref();
const refTueRange = ref();
const refWedRange = ref();
const refThuRange = ref();
const refFriRange = ref();
const refSatRange = ref();
const refSunRange = ref();
const refLunchRange = ref();

const formSetting = ref({
	mon_check: false,
	tue_check: false,
	wed_check: false,
	thu_check: false,
	fri_check: false,
	sat_check: false,
	sun_check: false,
	lunch_check: false,
});

let formDefault = ref({
	open_time_monday: '',
	close_time_monday: '',
	open_time_tuesday: '',
	close_time_tuesday: '',
	open_time_wednesday: '',
	close_time_wednesday: '',
	open_time_thursday: '',
	close_time_thursday: '',
	open_time_friday: '',
	close_time_friday: '',
	open_time_saturday: '',
	close_time_saturday: '',
	open_time_sunday: '',
	close_time_sunday: '',
	lunch_start_time: '',
	lunch_end_time: '',
	online_reserve_yn: '',
	sms_member_id: '',
	sms_send_number: '',
	sms_use_yn: '',
	sms_kakao_hospitalCode: '',
	sms_kakao_use_yn: '',
});

onMounted(() => {
	storeSetting
		.getSetting()
		.then(obj => {
			let tempObjSetting = obj[0];
			formDefault.value = tempObjSetting;

			if (tempObjSetting.open_time_monday) formSetting.value.mon_check = true;
			refMonRange.value.setDefaultTime({ start_time: tempObjSetting.open_time_monday, end_time: tempObjSetting.close_time_monday });

			if (tempObjSetting.open_time_tuesday) formSetting.value.tue_check = true;
			refTueRange.value.setDefaultTime({ start_time: tempObjSetting.open_time_tuesday, end_time: tempObjSetting.close_time_tuesday });

			if (tempObjSetting.open_time_wednesday) formSetting.value.wed_check = true;
			refWedRange.value.setDefaultTime({
				start_time: tempObjSetting.open_time_wednesday,
				end_time: tempObjSetting.close_time_wednesday,
			});

			if (tempObjSetting.open_time_thursday) formSetting.value.thu_check = true;
			refThuRange.value.setDefaultTime({
				start_time: tempObjSetting.open_time_thursday,
				end_time: tempObjSetting.close_time_thursday,
			});

			if (tempObjSetting.open_time_friday) formSetting.value.fri_check = true;
			refFriRange.value.setDefaultTime({ start_time: tempObjSetting.open_time_friday, end_time: tempObjSetting.close_time_friday });

			if (tempObjSetting.open_time_saturday) formSetting.value.sat_check = true;
			refSatRange.value.setDefaultTime({
				start_time: tempObjSetting.open_time_saturday,
				end_time: tempObjSetting.close_time_saturday,
			});

			if (tempObjSetting.open_time_sunday) formSetting.value.sun_check = true;
			refSunRange.value.setDefaultTime({ start_time: tempObjSetting.open_time_sunday, end_time: tempObjSetting.close_time_sunday });

			if (tempObjSetting.lunch_start_time) formSetting.value.lunch_check = true;
			refLunchRange.value.setDefaultTime({ start_time: tempObjSetting.lunch_start_time, end_time: tempObjSetting.lunch_end_time });

			storeSetting.onlineReserveYn = ref(tempObjSetting.online_reserve_yn);

			if (tempObjSetting.online_reserve_yn === 'Y') {
				formSetting.value.online_reserve_yn = true;
			}

			if (tempObjSetting.sms_use_yn === 'Y') {
				formSetting.value.sms_use_yn = true;
			}

			if (tempObjSetting.sms_kakao_use_yn === 'Y') {
				formSetting.value.sms_kakao_use_yn = true;
			}
		})
		.catch(error => {
			emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
		})
		.finally(() => {});
});

const fnRangeChangeMon = obj => {
	formDefault.value.open_time_monday = obj.startTime;
	formDefault.value.close_time_monday = obj.endTime;

	fnUpdateSetting(formDefault.value);

	if (storeSetting.openTime) {
		storeSetting.openTime.Mon = obj.startTime;
		storeSetting.closeTime.Mon = obj.endTime;
	}
};

const fnRangeChangeTue = obj => {
	formDefault.value.open_time_tuesday = obj.startTime;
	formDefault.value.close_time_tuesday = obj.endTime;

	fnUpdateSetting(formDefault.value);

	if (storeSetting.openTime) {
		storeSetting.openTime.Tue = obj.startTime;
		storeSetting.closeTime.Tue = obj.endTime;
	}
};

const fnRangeChangeWed = obj => {
	formDefault.value.open_time_wednesday = obj.startTime;
	formDefault.value.close_time_wednesday = obj.endTime;

	fnUpdateSetting(formDefault.value);

	if (storeSetting.openTime) {
		storeSetting.openTime.Wed = obj.startTime;
		storeSetting.closeTime.Wed = obj.endTime;
	}
};

const fnRangeChangeThu = obj => {
	formDefault.value.open_time_thursday = obj.startTime;
	formDefault.value.close_time_thursday = obj.endTime;

	fnUpdateSetting(formDefault.value);

	if (storeSetting.openTime) {
		storeSetting.openTime.Thu = obj.startTime;
		storeSetting.closeTime.Thu = obj.endTime;
	}
};

const fnRangeChangeFri = obj => {
	formDefault.value.open_time_friday = obj.startTime;
	formDefault.value.close_time_friday = obj.endTime;

	fnUpdateSetting(formDefault.value);

	if (storeSetting.openTime) {
		storeSetting.openTime.Fri = obj.startTime;
		storeSetting.closeTime.Fri = obj.endTime;
	}
};

const fnRangeChangeSat = obj => {
	formDefault.value.open_time_saturday = obj.startTime;
	formDefault.value.close_time_saturday = obj.endTime;

	fnUpdateSetting(formDefault.value);

	if (storeSetting.openTime) {
		storeSetting.openTime.Sat = obj.startTime;
		storeSetting.closeTime.Sat = obj.endTime;
	}
};

const fnRangeChangeSun = obj => {
	formDefault.value.open_time_sunday = obj.startTime;
	formDefault.value.close_time_sunday = obj.endTime;

	fnUpdateSetting(formDefault.value);

	if (storeSetting.openTime) {
		storeSetting.openTime.Sun = obj.startTime;
		storeSetting.closeTime.Sun = obj.endTime;
	}
};

const fnRangeChangeLunch = obj => {
	formDefault.value.lunch_start_time = obj.startTime;
	formDefault.value.lunch_end_time = obj.endTime;

	fnUpdateSetting(formDefault.value);

	if (storeSetting.lunchTime) {
		storeSetting.lunchTime.startTime = obj.startTime;
		storeSetting.lunchTime.endTime = obj.endTime;
	}
};

const fnUpdateSetting = obj => {
	storeSetting
		.updateSetting(obj)
		.then(data => {
			//console.log(data)
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {});
};

const fnCheckClick = e => {
	let ele = e.target;
	let tempObj = {};

	if (ele.checked) {
		tempObj.start_time = '0900';
		tempObj.end_time = '1800';
	} else {
		tempObj.start_time = '';
		tempObj.end_time = '';
	}

	if (ele.id == 'mon') {
		formDefault.value.open_time_monday = tempObj.start_time;
		formDefault.value.close_time_monday = tempObj.end_time;
		refMonRange.value.setDefaultTime(tempObj);
	} else if (ele.id == 'tue') {
		formDefault.value.open_time_tuesday = tempObj.start_time;
		formDefault.value.close_time_tuesday = tempObj.end_time;
		refTueRange.value.setDefaultTime(tempObj);
	} else if (ele.id == 'wed') {
		formDefault.value.open_time_wednesday = tempObj.start_time;
		formDefault.value.close_time_wednesday = tempObj.end_time;
		refWedRange.value.setDefaultTime(tempObj);
	} else if (ele.id == 'thu') {
		formDefault.value.open_time_thursday = tempObj.start_time;
		formDefault.value.close_time_thursday = tempObj.end_time;
		refThuRange.value.setDefaultTime(tempObj);
	} else if (ele.id == 'fri') {
		formDefault.value.open_time_friday = tempObj.start_time;
		formDefault.value.close_time_friday = tempObj.end_time;
		refFriRange.value.setDefaultTime(tempObj);
	} else if (ele.id == 'sat') {
		formDefault.value.open_time_saturday = tempObj.start_time;
		formDefault.value.close_time_saturday = tempObj.end_time;
		refSatRange.value.setDefaultTime(tempObj);
	} else if (ele.id == 'sun') {
		formDefault.value.open_time_sunday = tempObj.start_time;
		formDefault.value.close_time_sunday = tempObj.end_time;
		refSunRange.value.setDefaultTime(tempObj);
	} else if (ele.id == 'lunch') {
		if (ele.checked) {
			tempObj.start_time = '1300';
			tempObj.end_time = '1400';

			formDefault.value.lunch_start_time = tempObj.start_time;
			formDefault.value.lunch_end_time = tempObj.end_time;
			refLunchRange.value.setDefaultTime(tempObj);
		} else {
			formDefault.value.lunch_start_time = tempObj.start_time;
			formDefault.value.lunch_end_time = tempObj.end_time;
			refLunchRange.value.setDefaultTime(tempObj);
		}
	} else if (ele.id == 'online_reserve_yn') {
		if (ele.checked) {
			formDefault.value.online_reserve_yn = 'Y';
			setTimeout(() => {
				storeOnlineReserve.onlineReserveSchedulerStart();
			}, 1000);
		} else {
			formDefault.value.online_reserve_yn = 'N';
			setTimeout(() => {
				storeOnlineReserve.onlineReserveSchedulerStop();
			}, 1000);
		}
	} else if (ele.id == 'sms_use_yn') {
		if (ele.checked) {
			formDefault.value.sms_use_yn = 'Y';
			storeSetting.smsUseYn = ref('Y');
		} else {
			formDefault.value.sms_use_yn = 'N';
			storeSetting.smsUseYn = ref('N');
		}
	} else if (ele.id == 'sms_kakao_use_yn') {
		if (ele.checked) {
			formDefault.value.sms_kakao_use_yn = 'Y';
			storeSetting.smsKakaoUseYn = ref('Y');
		} else {
			formDefault.value.sms_kakao_use_yn = 'N';
			storeSetting.smsKakaoUseYn = ref('N');
		}
	}

	storeSetting
		.updateSetting(formDefault.value)
		.then(data => {
			storeSetting
				.getSetting()
				.then(obj => {
					let tempObjSetting = obj[0];

					let openTime = {
						Mon: tempObjSetting.open_time_monday,
						Tue: tempObjSetting.open_time_tuesday,
						Wed: tempObjSetting.open_time_wednesday,
						Thu: tempObjSetting.open_time_thursday,
						Fri: tempObjSetting.open_time_friday,
						Sat: tempObjSetting.open_time_saturday,
						Sun: tempObjSetting.open_time_sunday,
					};

					let closeTime = {
						Mon: tempObjSetting.close_time_monday,
						Tue: tempObjSetting.close_time_tuesday,
						Wed: tempObjSetting.close_time_wednesday,
						Thu: tempObjSetting.close_time_thursday,
						Fri: tempObjSetting.close_time_friday,
						Sat: tempObjSetting.close_time_saturday,
						Sun: tempObjSetting.close_time_sunday,
					};

					let lunchTime = { startTime: tempObjSetting.lunch_start_time, endTime: tempObjSetting.lunch_end_time };

					storeSetting.openTime = ref(openTime);
					storeSetting.closeTime = ref(closeTime);
					storeSetting.lunchTime = ref(lunchTime);

					storeSetting.onlineReserveYn = ref(tempObjSetting.online_reserve_yn);
				})
				.catch(error => {
					//에러시에 값을 넣어줘야 무한루프에 빠지지 않음
					storeSetting.openTime = ref({});
					storeSetting.closeTime = ref({});
					storeSetting.lunchTime = ref({});
				})
				.finally(() => {});
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {});
};

const fnUpdateValue = () => {
	storeSetting
		.updateSetting(formDefault.value)
		.then(data => {
			console.log(data);
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {});
};
</script>

<template>
	<div class="default-information-wrap">
		<section>
			<h2>진료시간</h2>
			<div class="wrap">
				<div class="section-row">
					<div class="day">
						<label for="mon"
							><input
								class="form-check-input"
								type="checkbox"
								id="mon"
								v-model="formSetting.mon_check"
								v-on:click="fnCheckClick($event)"
							/>
							월요일</label
						>
					</div>
					<div class="range">
						<Range ref="refMonRange" @rangeChange="fnRangeChangeMon" />
					</div>
				</div>
				<div class="section-row">
					<div class="day">
						<label for="tue"
							><input
								class="form-check-input"
								type="checkbox"
								id="tue"
								v-model="formSetting.tue_check"
								v-on:click="fnCheckClick($event)"
							/>
							화요일</label
						>
					</div>
					<div class="range">
						<Range ref="refTueRange" @rangeChange="fnRangeChangeTue" />
					</div>
				</div>
				<div class="section-row">
					<div class="day">
						<label for="wed"
							><input
								class="form-check-input"
								type="checkbox"
								id="wed"
								v-model="formSetting.wed_check"
								v-on:click="fnCheckClick($event)"
							/>
							수요일</label
						>
					</div>
					<div class="range">
						<Range ref="refWedRange" @rangeChange="fnRangeChangeWed" />
					</div>
				</div>
				<div class="section-row">
					<div class="day">
						<label for="thu"
							><input
								class="form-check-input"
								type="checkbox"
								id="thu"
								v-model="formSetting.thu_check"
								v-on:click="fnCheckClick($event)"
							/>
							목요일</label
						>
					</div>
					<div class="range">
						<Range ref="refThuRange" @rangeChange="fnRangeChangeThu" />
					</div>
				</div>
				<div class="section-row">
					<div class="day">
						<label for="fri"
							><input
								class="form-check-input"
								type="checkbox"
								id="fri"
								v-model="formSetting.fri_check"
								v-on:click="fnCheckClick($event)"
							/>
							금요일</label
						>
					</div>
					<div class="range">
						<Range ref="refFriRange" @rangeChange="fnRangeChangeFri" />
					</div>
				</div>
				<div class="section-row">
					<div class="day">
						<label for="sat"
							><input
								class="form-check-input"
								type="checkbox"
								id="sat"
								v-model="formSetting.sat_check"
								v-on:click="fnCheckClick($event)"
							/>
							토요일</label
						>
					</div>
					<div class="range">
						<Range ref="refSatRange" @rangeChange="fnRangeChangeSat" />
					</div>
				</div>
				<div class="section-row">
					<div class="day">
						<label for="sun"
							><input
								class="form-check-input"
								type="checkbox"
								id="sun"
								v-model="formSetting.sun_check"
								v-on:click="fnCheckClick($event)"
							/>
							일요일</label
						>
					</div>
					<div class="range">
						<Range ref="refSunRange" @rangeChange="fnRangeChangeSun" />
					</div>
				</div>
			</div>
		</section>

		<section>
			<h2>점심시간</h2>
			<div class="wrap">
				<div class="section-row">
					<div class="day">
						<label for="lunch"
							><input
								class="form-check-input"
								type="checkbox"
								value=""
								id="lunch"
								v-model="formSetting.lunch_check"
								v-on:click="fnCheckClick($event)"
							/>
							사용</label
						>
					</div>
					<div class="range">
						<Range ref="refLunchRange" @rangeChange="fnRangeChangeLunch" />
					</div>
				</div>
			</div>
		</section>

		<section>
			<h2>온라인 예약</h2>
			<div class="wrap">
				<div class="section-row">
					<label for="online_reserve_yn">
						<input
							class="form-check-input"
							type="checkbox"
							value=""
							id="online_reserve_yn"
							v-model="formSetting.online_reserve_yn"
							v-on:click="fnCheckClick($event)"
						/>
						온라인예약(네이버, 카카오, 당근) 사용여부
					</label>
				</div>
			</div>
		</section>

		<section>
			<h2>문자발송 기본정보</h2>
			<div class="wrap">
				<div class="section-row">
					<label for="sms_use_yn">
						<input
							class="form-check-input"
							type="checkbox"
							value=""
							id="sms_use_yn"
							v-model="formSetting.sms_use_yn"
							v-on:click="fnCheckClick($event)"
						/>
						문자발송 사용여부
					</label>
				</div>
				<div class="section-row flex">
					<div class="section-item">
						<span class="label">회원ID</span
						><input type="text" id="sms_member_id" v-model="formDefault.sms_member_id" v-on:blur="fnUpdateValue" />
					</div>
					<div class="section-item">
						<span class="label">발신번호</span
						><input type="text" id="sms_send_number" v-model="formDefault.sms_send_number" v-on:blur="fnUpdateValue" />
					</div>
					<div class="section-item">
						<span class="label">문자정보</span>
						<button v-on:click="fnSmsAdmin">문자가입 / 발송확인</button>
					</div>
				</div>
			</div>
		</section>
		<section>
			<h2>카카오메시지 기본정보</h2>
			<div class="wrap">
				<div class="section-row">
					<label for="sms_kakao_use_yn">
						<input
							class="form-check-input"
							type="checkbox"
							value=""
							id="sms_kakao_use_yn"
							v-model="formSetting.sms_kakao_use_yn"
							v-on:click="fnCheckClick($event)"
						/>
						카카오메시지 사용여부
					</label>
				</div>
				<div class="section-row flex">
					<div class="section-item">
						<span class="label">병원코드</span
						><input type="text" id="sms_kakao_hospitalCode" v-model="formDefault.sms_kakao_hospitalCode" v-on:blur="fnUpdateValue" />
					</div>
					<div class="section-item">
						<span class="label">발신번호</span
						><input type="text" id="sms_kakao_send_number" v-model="formDefault.sms_kakao_send_number" v-on:blur="fnUpdateValue" />
					</div>
				</div>
			</div>
		</section>
	</div>
</template>

<style scoped>
.default-information-wrap {
	section {
		box-shadow: 5px 5px 5px 5px #efefef;

		width: 1200px;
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
			.section-row {
				display: flex;
				padding: 20px 0;
				width: 100%;
				span.label {
					display: inline-block;
					width: 70px;
				}

				.section-item {
					flex: 1 1 0;
				}

				.day {
					width: 80px;
				}
				.range {
					flex: 1 1 0;
				}
			}
		}
	}
}
</style>
