<script setup>
import { ref, onMounted, inject } from 'vue';
import { useRoute } from 'vue-router';
import { sendSmsBoilerplateGroupStore } from '@/stores/sendSmsBoilerplateGroup';
import { sendSmsBoilerplateStore } from '@/stores/sendSmsBoilerplate';
import { commonStore } from '@/stores/common';
import { usrmngrStore } from '@/stores/usrmngr';
import { settingStore } from '@/stores/setting';
import { departmentStore } from '@/stores/department';
import { treatementItemStore } from '@/stores/treatementItem';
import { treatementItemDetailStore } from '@/stores/treatementItemDetail';
import Loading from '@/components/common/Loading.vue';
import ModalAlert from '@/components/common/ModalAlert.vue';
import ModalConfirm from '@/components/common/ModalConfirm.vue';
import IconSearch from '@/components/icons/IconSearch.vue';
import IconRefresh from '@/components/icons/IconRefresh.vue';
import SmsMobile from '@/components/setting/SmsMobile.vue';
import NoAuth from '@/components/common/NoAuth.vue';
import ModalSms from '@/components/common/ModalSms.vue';

import dayjs from 'dayjs';

const util = inject('util');
const stringUtil = inject('stringUtil');
const route = useRoute();

const storeCommon = commonStore();
const storeSetting = settingStore();
const storeDepartment = departmentStore();
const storeSendSmsBoilerplateGroup = sendSmsBoilerplateGroupStore();
const storeSendSmsBoilerplate = sendSmsBoilerplateStore();
const storeUsrmngr = usrmngrStore();
const storeTreatementItem = treatementItemStore();
const storeTreatementItemDetail = treatementItemDetailStore();

const refSmsMobile = ref();

const loading = ref(false);
const flagSms = ref(false);
const alertMessage = ref('');
const confirmMessage = ref('');

const today = dayjs().locale('ko');

const formSendsms = ref({
	send_type: 'instant',
	sms_message: '',
	send_datetime: '',
	send_date: today.add(1, 'day').format('YYYY-MM-DD'),
	send_time: '0700',
	send_hour: '07',
	send_minute: '00',
	send_number: '',
});

const formSmsPatient = ref({
	ptno: '',
	name: '',
	hpno: '',
	sex: '',
	birthday: '',
	scheduleStartDate: '',
	scheduleEndDate: '',
	department_idx: '',
	del_yn: '',
	item_idx: '',
	item_detail_idx: ''
});

const scheduleDatePeriod = ref({
	startYear: '',
	startMonth: '',
	startDay: '',
	endYear: '',
	endMonth: '',
	endDay: '',
});

const defaultScheduleDatePeriod = ref({
	startDate: today.subtract(1, 'month').format('YYYY-MM-DD'),
	endDate: today.format('YYYY-MM-DD'),
});

const arrYear = ref(util.getYearsArray(today.format('YYYY')));
const arrMonth = ref(['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12']);
const arrStartDay = ref([]);
const arrEndDay = ref([]);

const dataLoading = () => {
	try {
		storeSetting.departmentCate.forEach(() => { });
	} catch (error) {
		let tempArr = [];

		//부서정보 가져오기기
		storeDepartment
			.getDepartmentList()
			.then(arr => {
				arr.forEach(obj => {
					if (obj.use_yn == 'Y')
						tempArr.push({ name: obj.department_name, idx: obj.department_idx, number: obj.department_number });
				});

				storeSetting.departmentCate = ref(tempArr);
			})
			.catch(error => {
				//에러시에 값을 넣어줘야 무한루프에 빠지지 않음
				storeSetting.departmentCate = ref([]);
			})
			.finally(() => { });
	}

	return true;
};

const authMenu = ref(false);
const reservePeriod = ref(true);

onMounted(() => {
	storeCommon.setPath(route.path.split('/')[1]);

	if (storeCommon.arrAuthMenu.length == 0) {
		storeUsrmngr.getAuthMenuList(storeCommon.memberId).then(data => {
			checkAuth();
		});
	} else {
		checkAuth();
	}

	const dataLoadingComplete = () => {
		if (dataLoading()) {
		} else {
			tempCount++;
			if (tempCount > 5) return;
			setTimeout(() => {
				dataLoadingComplete();
			}, 500);
		}
	};

	dataLoadingComplete();

	//storeSendSmsBoilerplate.getSendSmsBoilerplateList({ use_yn: 'Y' });

	storeSetting.getSetting().then(data => {
		formSendsms.value.send_number = data[0].sms_send_number;
	});

	storeSendSmsBoilerplate.smsPatientList = [];

	scheduleDatePeriod.value.startYear = today.format('YYYY');
	scheduleDatePeriod.value.startMonth = today.format('MM');

	fnChangeGetStartDays();

	scheduleDatePeriod.value.endYear = today.format('YYYY');
	scheduleDatePeriod.value.endMonth = today.format('MM');

	fnChangeGetEndDays();

	storeSendSmsBoilerplateGroup.getSendSmsBoilerplateGroupList({ use_yn: 'Y' });

	fnChangeBoilerplateGroup('')

	fnListTreatementItem()
});

const fnAlertMessage = value => {
	alertMessage.value = value;
};

const checkAuth = () => {
	if (storeCommon.arrAuthMenu.filter(obj => obj.menu_code == storeCommon.path).length == 0) {
		authMenu.value = true;
	}
};

const fnChangeGetStartDays = () => {
	arrStartDay.value = [];
	if (scheduleDatePeriod.value.startYear && scheduleDatePeriod.value.startMonth)
		arrStartDay.value = util.getDaysArray(scheduleDatePeriod.value.startYear, scheduleDatePeriod.value.startMonth);
};

const fnChangeGetEndDays = () => {
	arrEndDay.value = [];
	if (scheduleDatePeriod.value.endYear && scheduleDatePeriod.value.endMonth)
		arrEndDay.value = util.getDaysArray(scheduleDatePeriod.value.endYear, scheduleDatePeriod.value.endMonth);
};

//문자발송 확인 관리자 새창열기
const fnSmsAdmin = () => {
	if(!storeSetting.settingData[0].sms_member_id) {
		alertMessage.value = '문자발송 기본정보를 확인해주세요.';
		return;
	}
	window.open(
		`${storeSendSmsBoilerplate.smsDomain}/${util
			.stringToHex(storeSetting.settingData[0].sms_member_id)
			.substr(0, 16)
			.padStart(24, '0')}`,
		'messagelab',
		''
	);
};

const fnSimpleSms = () => {
	if(!storeSetting.settingData[0].sms_member_id) {
		alertMessage.value = '문자발송 기본정보를 확인해주세요.';
		return;
	}
	flagSms.value = true;
};

const fnChangeBoilerplateGroup = val => {
	// if (val === '') {
	// 	storeSendSmsBoilerplate.sendSmsBoilerplateList = [];
	// 	return;
	// }
	storeSendSmsBoilerplate.getSendSmsBoilerplateList({ use_yn: 'Y', sms_boilerplate_group_idx: val });
};

const fnChangeBoilerplate = val => {
	if (val === '') return;
	refSmsMobile.value.init(JSON.parse(val).sms_message);
};

//항목(대)
const fnListTreatementItem = () => {
	storeTreatementItem
		.getTreatementItemList()
		.then(data => {
		})
};

const fnClickTreatementItem = (event) => {
	storeTreatementItemDetail
		.getTreatementItemDetailList({treatement_item_idx: event.target.value})
		.then(data => {
		})
};


const fnCheckboxReset = val => {
	let arrEle = document.querySelectorAll('.list-wrap tbody .check_patient');
	arrEle.forEach(ele => {
		ele.checked = val;
	});
};

const fnSearch = () => {
	if (!reservePeriod.value) {
		formSmsPatient.value.scheduleStartDate = '';
		formSmsPatient.value.scheduleEndDate = '';
	}

	formSmsPatient.value.scheduleStartDate = defaultScheduleDatePeriod.value.startDate.replaceAll('-', '');
	formSmsPatient.value.scheduleEndDate = defaultScheduleDatePeriod.value.endDate.replaceAll('-', '');

	loading.value = true;
	storeSendSmsBoilerplate.getSmsPatientList(formSmsPatient.value).finally(() => {
		loading.value = false;
	});
};

const fnSetSmsMessage = val => {
	formSendsms.value.sms_message = val;
};

const fnSendMessageConfirm = () => {
	if(!storeSetting.settingData[0].sms_member_id) {
		alertMessage.value = '문자발송 기본정보를 확인해주세요.';
		return;
	}
	
	if (formSendsms.value.sms_message.length === 0) {
		alertMessage.value = '문자 내용을 입력하세요.';

		return;
	}

	if (document.querySelectorAll('.list-wrap tbody .check_patient:checked').length === 0) {
		alertMessage.value = '문자전송할 환자를 선택하세요.';

		return;
	}

	let message = '';
	if (formSendsms.value.send_type === 'instant') {
		message = '즉시발송';
	} else if (formSendsms.value.send_type === 'reserve') {
		message = '예약발송[' + formSendsms.value.send_date + ' ' + formSendsms.value.send_hour + ':' + formSendsms.value.send_minute + ']';
	}
	confirmMessage.value =
		document.querySelectorAll('.list-wrap tbody .check_patient:checked').length + '건의 문자(' + message + ')를 전송하시겠습니까?';
};

//버튼-문자전송
const fnSendMessage = () => {
	confirmMessage.value = '';

	let objSendMessage = {
		toPatient: [],
		datetime: '',
		message: '',
	};

	if (formSendsms.value.send_type === 'reserve') {
		let date = formSendsms.value.send_date;
		let time = formSendsms.value.send_hour + formSendsms.value.send_minute;

		let datetime = date + 'T' + stringUtil.toTime(time) + '';

		objSendMessage.datetime = datetime;
	}

	if (formSendsms.value.sms_message.length === 0) {
		alertMessage.value = '문자 내용을 입력하세요.';

		return;
	}

	if (document.querySelectorAll('.list-wrap tbody .check_patient:checked').length === 0) {
		alertMessage.value = '문자전송할 환자를 선택하세요.';

		return;
	}

	let arrEle = document.querySelectorAll('.list-wrap tbody .check_patient:checked');

	let arrPatient = [];
	arrEle.forEach(ele => {
		let eleObj = JSON.parse(ele.value);

		arrPatient.push({
			toHpno: eleObj.bpt_hpno.replaceAll(/[^0-9]/g, ''),
			toName: eleObj.bpt_name,
		});
	});

	objSendMessage.toPatient = arrPatient;
	objSendMessage.message = formSendsms.value.sms_message;

	loading.value = true;
	storeSendSmsBoilerplate
		.sendSmsBoilerplate(objSendMessage)
		.then(data => {
			alertMessage.value = '문자전송이 완료되었습니다.';
		})
		.catch(error => {
			alertMessage.value = '문자전송중 오류가 발생했습니다.';
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnReservePeriodChange = () => {
	if (reservePeriod.value) {
		scheduleDatePeriod.value.startYear = today.format('YYYY');
		scheduleDatePeriod.value.startMonth = today.format('MM');

		fnChangeGetStartDays();

		scheduleDatePeriod.value.endYear = today.format('YYYY');
		scheduleDatePeriod.value.endMonth = today.format('MM');

		fnChangeGetEndDays();
	}
};
</script>
<template>
	<div class="sms-page-wrap">
		<section class="mobile-setting-wrap">
			<div class="block-row text-center mb-3">
				<button class="btn mr-5" v-on:click="fnSmsAdmin">문자발송 내역확인</button>
				<button class="btn" v-on:click="fnSimpleSms">간편문자발송</button>
			</div>

			<SmsMobile ref="refSmsMobile" @setSmsMessage="fnSetSmsMessage" />
			<div class="mobile-input-wrap">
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
				<div class="block-row">
					<label for="sms_datetime1">전송시간 : </label>
					<input type="radio" id="sms_datetime1" name="sms_datetime" v-model="formSendsms.send_type"
						value="instant" />
					<label for="sms_datetime1">즉시발송</label>&nbsp;
					<input type="radio" id="sms_datetime2" name="sms_datetime" v-model="formSendsms.send_type"
						value="reserve" />
					<label for="sms_datetime2"> 예약발송</label>
				</div>
				<div class="block-row" v-if="formSendsms.send_type === 'reserve'">
					<label for="send_hour">&nbsp;</label>
					<input type="date" name="send_date" v-model="formSendsms.send_date" />
					<select name="send_hour" v-model="formSendsms.send_hour">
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
					<select name="send_minute" v-model="formSendsms.send_minute">
						<option value="00">00</option>
						<option value="00">10</option>
						<option value="20">20</option>
						<option value="30">30</option>
						<option value="40">40</option>
						<option value="50">50</option>
					</select>
				</div>
				<div class="block-row">
					<label for="send_number">발신번호 : </label>
					<input type="text" id="send_number" v-model="formSendsms.send_number" disabled />
				</div>
			</div>

			<div class="mobile-btn-wrap">
				<div class="block-row">
					<button class="btn" v-on:click="fnSendMessageConfirm">문자전송</button>
				</div>
			</div>
		</section>
		<section class="sender-wrap">
			<div class="section">
				<h2>검색 조건</h2>
				<form id="formSubmit" v-on:submit.prevent="fnSearch">
					<div class="searchCondition">
						<div class="mb-1 flex">
							<div>
								<label for="ptno">차트번호 : <input type="text" id="ptno" name="ptno"
										v-model="formSmsPatient.ptno" autocomplete="off" /></label>
								<label for="name">환자명 : <input type="text" id="name" name="name"
										v-model="formSmsPatient.name" autocomplete="off" /></label>
								<label for="hpno">이동전화 : <input type="text" id="hpno" name="hpno"
										v-model="formSmsPatient.hpno" autocomplete="off" /></label>

								성별 :

								<select name="" id="" v-model="formSmsPatient.sex">
									<option value="">전체</option>
									<option value="M">남자</option>
									<option value="F">여자</option>
								</select>
							</div>

							<div>
								<label for="reservePeriod">
									<input type="checkbox" id="reservePeriod" v-model="reservePeriod" />
									예약기간 설정
								</label>
							</div>
						</div>

						<div v-if="reservePeriod">
							예약기간 :

							<!-- <select name="scheduleStartYear" v-model="scheduleDatePeriod.startYear" v-on:change="fnChangeGetStartDays">
								<option value="">전체</option>
								<option v-for="year in arrYear" :value="year">{{ year }}</option>
							</select>
							년
							<select name="scheduleStartMonth" v-model="scheduleDatePeriod.startMonth" v-on:change="fnChangeGetStartDays">
								<option value="">전체</option>
								<option v-for="month in arrMonth" :value="month">{{ month }}</option>
							</select>
							월
							<select name="scheduleStartDay" v-model="scheduleDatePeriod.startDay">
								<option value="">전체</option>
								<option v-for="day in arrStartDay" :value="day">{{ day }}</option>
							</select>
							일 ~
							<select name="scheduleEndYear" v-model="scheduleDatePeriod.endYear" v-on:change="fnChangeGetEndDays">
								<option value="">전체</option>
								<option v-for="year in arrYear" :value="year">{{ year }}</option>
							</select>
							년
							<select name="scheduleEndMonth" v-model="scheduleDatePeriod.endMonth" v-on:change="fnChangeGetEndDays">
								<option value="">전체</option>
								<option v-for="month in arrMonth" :value="month">{{ month }}</option>
							</select>
							월
							<select name="scheduleEndDay" v-model="scheduleDatePeriod.endDay">
								<option value="">전체</option>
								<option v-for="day in arrEndDay" :value="day">{{ day }}</option>
							</select>
							일  -->
							<input type="date" v-model="defaultScheduleDatePeriod.startDate" /> ~
							<input type="date" v-model="defaultScheduleDatePeriod.endDate" />

							&nbsp;&nbsp; 예약부서 :
							<select name="department_idx" v-model="formSmsPatient.department_idx">
								<option value="">전체</option>
								<option v-for="department in storeSetting.departmentCate" :value="department.idx">
									{{ department.name }}
								</option>
							</select>

							&nbsp;&nbsp; 예약삭제여부 :
							<select name="del_yn" v-model="formSmsPatient.del_yn">
								<option value="">전체</option>
								<option value="N">삭제안함</option>
								<option value="Y">삭제함</option>
							</select>
						</div>
						<div class="mb-1" v-if="reservePeriod"></div>
						<div v-if="reservePeriod">
							진료항목 :
							<select name="item_idx" v-model="formSmsPatient.item_idx" v-on:change="fnClickTreatementItem">
								<option value="">전체</option>
								<option v-for="item in storeTreatementItem.treatementItemData" :value="item.treatement_item_idx">{{ item.name }}</option>
							</select>
							&nbsp;
							<select name="item_detail_idx" v-model="formSmsPatient.item_detail_idx">
								<option value="">전체</option>
								<option v-for="item in storeTreatementItemDetail.treatementItemDetailData" :value="item.treatement_item_detail_idx">{{ item.name }}</option>
							</select>
						</div>
					</div>
					<div class="btn-wrap">
						<button type="submit" class="btn m-1">
							<IconSearch /> 검색
						</button>
						<button class="btn" onclick="window.location.reload()">
							<IconRefresh /> 초기화
						</button>
					</div>
				</form>
			</div>
			<div class="section">
				<div class="list-wrap">
					<table class="table table-bordered">
						<colgroup>
							<col width="60px" />
							<col width="30px" />
							<col width="100px" />
							<col width="70px" />
							<col width="100px" />
							<col width="50px" />
							<col width="120px" />
							<col width="*" />
						</colgroup>
						<thead>
							<tr>
								<th>번호</th>
								<th>
									<input type="checkbox" checked
										v-on:click="fnCheckboxReset($event.target.checked)" />
								</th>
								<th>차트번호</th>
								<th>환자명</th>
								<th>생년월일</th>
								<th>성별</th>
								<th>이동전화</th>
								<th>주소</th>
							</tr>
						</thead>
						<tbody>
							<tr v-for="(patient, index) in storeSendSmsBoilerplate.smsPatientList">
								<td class="center">{{ index + 1 }}</td>
								<td class="center">
									<input type="checkbox" checked :value="JSON.stringify(patient)"
										class="check_patient" />
								</td>
								<td class="center">{{ patient.bpt_ptno }}</td>
								<td class="center">{{ patient.bpt_name }}</td>
								<td class="center">{{ stringUtil.toDate(patient.bpt_birth) }}</td>
								<td class="center">{{ stringUtil.toGender(patient.bpt_sex) }}</td>
								<td class="center">{{ patient.bpt_hpno }}</td>
								<td>{{ patient.bpt_addr }} {{ patient.bpt_addr2 }}</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
		</section>

		<ModalSms v-if="flagSms"
			@modalClose="flagSms = false" @alertMessage="fnAlertMessage" />

		<ModalAlert v-if="alertMessage" dynamicId="modalAlert" :msg="alertMessage" @modalClose="alertMessage = ''" />

		<ModalConfirm v-if="confirmMessage" dynamicId="modalConfirm" :msg="confirmMessage"
			@modalClose="confirmMessage = ''" @exYes="fnSendMessage" />

		<Loading v-if="loading" />

		<NoAuth v-if="authMenu" />

	</div>
</template>

<style scoped>
.sms-page-wrap {
	position: relative;
	padding: 10px 10px;

	width: 100%;
	display: flex;

	section {
		.section {
			box-shadow: 5px 5px 5px 5px #efefef;
			margin-top: 10px;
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
		}

		&.mobile-setting-wrap {
			min-width: 280px;
			margin-right: 10px;

			.mobile-input-wrap {
				padding: 5px;
				min-height: 160px;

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

					.space {
						display: inline-block;
						width: 10px;
						text-align: center;
					}
				}
			}

			.mobile-btn-wrap {
				text-align: center;

				.btn {
					width: 80%;

					font-size: 2rem;
					background-color: rgb(57, 90, 200);
					color: #fff;
				}
			}
		}

		&.sender-wrap {
			max-width: 1000px;

			flex: 5 1 0;

			.searchCondition {
				div {
					margin: 5px 0;
				}
			}
		}

		.list-wrap {
			overflow: auto;
			height: calc(100vh - 300px);
		}

		table {
			thead {
				tr {
					th {
						position: sticky;
						top: 0;

						text-align: center;
						vertical-align: middle;
						background-color: #efefef;

						&.under {
							text-decoration: underline;
						}

						.sort-wrap {
							vertical-align: text-top;
							display: inline-block;

							div {
								line-height: 0;

								.active {
									color: #009fe3;
								}
							}
						}
					}
				}
			}

			tbody {
				tr {
					td {
						&.no_data {
							padding: 200px;
							text-align: center;
						}

						&.center {
							text-align: center;
						}

						span {
							.word {
								font-weight: bold;
								color: #0d7bcb;
							}
						}

						button {
							background-color: #fff;
							border: 1px solid #000;
							border-radius: 5px;
							margin-right: 3px;
						}
					}
				}
			}
		}

		.btn-wrap {
			display: flex;
			flex: none;

			width: 100%;

			justify-content: right;

			align-items: center;

			button {
				display: flex;
				align-items: center;
				height: 30px;
				border: 1px solid #000;
			}
		}

		label {
			margin-right: 10px;
		}

		#ptno {
			width: 70px;
		}

		#name {
			width: 80px;
		}

		#hpno {
			width: 80px;
		}

		#resno {
			width: 80px;
		}

		#jubsumemo {
			width: 150px;
		}
	}

	.text-center {
		justify-content: center;
	}

	button {
		border: 1px solid #000;
	}

	input[type='text'],
	input[type='date'] {
		height: 30px;
	}

	select {
		height: 30px;
	}

	.flex {
		display: flex;

		justify-content: space-between;
		align-items: center;
	}
}
</style>
